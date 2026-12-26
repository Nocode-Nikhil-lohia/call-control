const fs = require('fs');
const path = require('path');
const axios = require('axios');
const crmStore = require('./crmStore');

const STORE_PATH = path.join(__dirname, 'hubspot.json');
const BASE_URL = 'https://api.hubapi.com';
const CONTACT_PROPERTIES = 'firstname,lastname,email,phone,company,jobtitle,hs_lead_status,lifecyclestage';

function readState() {
  if (!fs.existsSync(STORE_PATH)) {
    return { accessToken: '' };
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : { accessToken: '' };
  } catch (error) {
    console.warn('Could not read HubSpot settings:', error.message);
    return { accessToken: '' };
  }
}

function writeState(state) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), { mode: 0o600 });
  try {
    fs.chmodSync(STORE_PATH, 0o600);
  } catch (error) {
    // Ignore permission errors on file systems without chmod support.
  }
}

function maskToken(token) {
  if (!token) return '';
  return `••••${token.slice(-4)}`;
}

function publicStatus() {
  const state = readState();
  const connected = Boolean(state.accessToken);
  return {
    connected,
    tokenHint: maskToken(state.accessToken),
    portalId: state.portalId || null,
    uiDomain: state.uiDomain || null,
    accountName: state.accountName || null,
    connectedAt: state.connectedAt || null,
    lastSyncAt: state.lastSyncAt || null,
    demoContactsCount: 10
  };
}

function clientFor(token) {
  return axios.create({
    baseURL: BASE_URL,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    timeout: 20000
  });
}

function hubspotErrorMessage(error) {
  const status = error.response?.status;
  const data = error.response?.data;
  const detail = data?.message || data?.error || error.message || 'HubSpot request failed.';

  if (status === 401) {
    return 'HubSpot rejected this access token. Copy the token from your private app and try again.';
  }
  if (status === 403) {
    return `The token is missing a required scope. Enable crm.objects.contacts.read, crm.objects.contacts.write and crm.objects.notes.write in your HubSpot private app. (${detail})`;
  }
  if (status === 429) {
    return 'HubSpot rate limit reached. Wait a moment and try again.';
  }
  if (status === 404) {
    return 'HubSpot could not find that record.';
  }
  return detail;
}

async function verifyToken(token) {
  const client = clientFor(token);
  const account = await client.get('/account-info/v3/details');
  // Confirm the token actually has contacts read access; account-info alone
  // can succeed even when CRM scopes are missing.
  await client.get('/crm/v3/objects/contacts', { params: { limit: 1 } });
  return {
    portalId: account.data?.portalId ? String(account.data.portalId) : null,
    uiDomain: account.data?.uiDomain || null,
    accountName: account.data?.accountName || null
  };
}

async function connect(token) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken) {
    throw new Error('Paste your HubSpot private app access token to connect.');
  }
  if (cleanToken.length < 20) {
    throw new Error('That token looks too short. Copy the full access token from your HubSpot private app.');
  }

  let details;
  try {
    details = await verifyToken(cleanToken);
  } catch (error) {
    throw new Error(hubspotErrorMessage(error));
  }

  const state = {
    accessToken: cleanToken,
    ...details,
    connectedAt: new Date().toISOString(),
    lastSyncAt: null
  };
  writeState(state);
  return publicStatus();
}

function disconnect() {
  writeState({ accessToken: '' });
  return publicStatus();
}

function contactProperties(contact) {
  const props = {};
  if (contact.email) props.email = contact.email;
  if (contact.firstName) props.firstname = contact.firstName;
  if (contact.lastName) props.lastname = contact.lastName;
  if (contact.phone) props.phone = contact.phone;
  if (contact.company) props.company = contact.company;
  if (contact.jobTitle) props.jobtitle = contact.jobTitle;
  if (!props.firstname && contact.name) props.firstname = contact.name;
  return props;
}

function numericId(id) {
  const value = Number(id);
  return Number.isFinite(value) ? value : id;
}

async function upsertContact(client, contact) {
  const properties = contactProperties(contact);

  if (contact.hubspotId) {
    const response = await client.patch(`/crm/v3/objects/contacts/${encodeURIComponent(contact.hubspotId)}`, {
      properties
    });
    return String(response.data.id);
  }

  if (contact.email) {
    try {
      const existing = await client.get(`/crm/v3/objects/contacts/${encodeURIComponent(contact.email)}`, {
        params: { idProperty: 'email', properties: CONTACT_PROPERTIES }
      });
      const existingId = String(existing.data.id);
      await client.patch(`/crm/v3/objects/contacts/${encodeURIComponent(existingId)}`, { properties });
      return existingId;
    } catch (error) {
      if (error.response?.status !== 404) throw error;
    }
  }

  const created = await client.post('/crm/v3/objects/contacts', {
    properties: { ...properties, lifecyclestage: 'lead' }
  });
  return String(created.data.id);
}

async function fetchRemoteContacts(client) {
  const response = await client.get('/crm/v3/objects/contacts', {
    params: {
      limit: 100,
      properties: CONTACT_PROPERTIES,
      archived: false
    }
  });
  return response.data?.results || [];
}

async function syncContacts() {
  const status = publicStatus();
  if (!status.connected) {
    throw new Error('Connect HubSpot before syncing contacts.');
  }

  const state = readState();
  const client = clientFor(state.accessToken);
  const localContacts = crmStore.listContacts();
  const results = { pushed: 0, failed: 0, errors: [] };

  for (const contact of localContacts) {
    try {
      const hubspotId = await upsertContact(client, contact);
      if (hubspotId !== contact.hubspotId) {
        crmStore.markContactHubspot(contact.id, hubspotId, { syncedAt: new Date().toISOString() });
      }
      results.pushed += 1;
    } catch (error) {
      results.failed += 1;
      results.errors.push(`${contact.name}: ${hubspotErrorMessage(error)}`);
    }
  }

  let merged = { added: 0, updated: 0 };
  try {
    const remote = await fetchRemoteContacts(client);
    merged = crmStore.mergeRemoteContacts(remote);
  } catch (error) {
    results.errors.push(`Could not pull HubSpot contacts: ${hubspotErrorMessage(error)}`);
  }

  state.lastSyncAt = new Date().toISOString();
  writeState(state);

  return {
    pushed: results.pushed,
    failed: results.failed,
    pulled: merged.added,
    updated: merged.updated,
    errors: results.errors
  };
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDuration(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds)) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function buildNoteBody(contact, activity) {
  const lines = [];
  lines.push('<h3>Call logged from Call Control</h3>');
  lines.push('<p>');
  lines.push(`<strong>Contact:</strong> ${escapeHtml(contact.name)}<br>`);
  lines.push(`<strong>Assistant:</strong> ${escapeHtml(activity.assistantName || 'Angelina')}<br>`);
  lines.push(`<strong>Outcome:</strong> ${escapeHtml(activity.outcomeLabel)}<br>`);
  lines.push(`<strong>Duration:</strong> ${escapeHtml(formatDuration(activity.durationSeconds))}<br>`);
  lines.push(`<strong>Follow-up status:</strong> ${escapeHtml(contact.followUpStatus)}<br>`);
  if (activity.transferDestination) {
    lines.push(`<strong>Transferred to:</strong> ${escapeHtml(activity.transferDestination)}<br>`);
  }
  lines.push(`<strong>Call ID:</strong> ${escapeHtml(activity.callId || '—')}`);
  lines.push('</p>');

  if (activity.summary) {
    lines.push(`<p><strong>Call notes</strong><br>${escapeHtml(activity.summary)}</p>`);
  }

  if (activity.transcriptExcerpt) {
    const excerpt = activity.transcriptExcerpt.length > 6000
      ? `${activity.transcriptExcerpt.slice(0, 6000)}…`
      : activity.transcriptExcerpt;
    lines.push(`<p><strong>Transcript excerpt</strong></p><p>${escapeHtml(excerpt).replace(/\n/g, '<br>')}</p>`);
  }

  if (activity.recordingAvailable) {
    lines.push('<p><em>Recording is available in the Call Control call summary.</em></p>');
  }

  return lines.join('');
}

async function createCallNote(client, contact, activity) {
  const properties = {
    hs_timestamp: activity.timestamp || new Date().toISOString(),
    hs_note_body: buildNoteBody(contact, activity)
  };

  try {
    const response = await client.post('/crm/v3/objects/notes', {
      properties,
      associations: [
        {
          to: { id: numericId(contact.hubspotId) },
          types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 202 }]
        }
      ]
    });
    return String(response.data.id);
  } catch (error) {
    if (error.response?.status !== 400) throw error;

    // Fallback for portals where the embedded association is rejected.
    const note = await client.post('/crm/v3/objects/notes', { properties });
    const noteId = String(note.data.id);
    await client.put(`/crm/v4/objects/notes/${encodeURIComponent(noteId)}/associations/default/contacts/${encodeURIComponent(contact.hubspotId)}`);
    return noteId;
  }
}

async function logCall(contact, activity) {
  const state = readState();
  if (!state.accessToken) {
    return { synced: false, skipped: true, reason: 'HubSpot is not connected.' };
  }

  const client = clientFor(state.accessToken);
  let hubspotId = contact.hubspotId;

  if (!hubspotId) {
    hubspotId = await upsertContact(client, contact);
    crmStore.markContactHubspot(contact.id, hubspotId, { syncedAt: new Date().toISOString() });
  }

  const hydrated = { ...contact, hubspotId };
  const noteId = await createCallNote(client, hydrated, activity);
  crmStore.attachActivityNote(contact.id, activity.id, noteId);
  state.lastSyncAt = new Date().toISOString();
  writeState(state);
  return { synced: true, noteId };
}

module.exports = {
  publicStatus,
  connect,
  disconnect,
  syncContacts,
  logCall,
  hubspotErrorMessage
};
