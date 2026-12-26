const fs = require('fs');
const path = require('path');

const STORE_PATH = path.join(__dirname, 'crm.json');

const STATUSES = ['New', 'Due', 'Follow-up', 'Contacted', 'Confirmed', 'Rescheduled', 'No answer', 'Closed'];

const DEMO_CONTACTS = [
  {
    id: 'demo-01',
    name: 'Aarav Mehta',
    firstName: 'Aarav',
    lastName: 'Mehta',
    email: 'aarav.mehta@example.com',
    phone: '+91 00000 00001',
    company: 'Pinnacle Dental Studio',
    jobTitle: 'Patient',
    appointmentTime: '2026-12-26T10:30:00+05:30',
    followUpStatus: 'Due',
    followUpNote: 'Confirm the root canal follow-up and check whether insurance details are ready.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-02',
    name: 'Ananya Sharma',
    firstName: 'Ananya',
    lastName: 'Sharma',
    email: 'ananya.sharma@example.com',
    phone: '+91 00000 00002',
    company: 'BrightPath Coaching',
    jobTitle: 'Programme applicant',
    appointmentTime: '2026-12-26T14:00:00+05:30',
    followUpStatus: 'Due',
    followUpNote: 'Discovery call follow-up. Confirm interest and offer a new slot if needed.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-03',
    name: 'Rohan Verma',
    firstName: 'Rohan',
    lastName: 'Verma',
    email: 'rohan.verma@example.com',
    phone: '+91 00000 00003',
    company: 'Northline Realty',
    jobTitle: 'Home buyer',
    appointmentTime: '2026-12-27T11:00:00+05:30',
    followUpStatus: 'New',
    followUpNote: 'First follow-up after the site visit. Ask if the shortlist has changed.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-04',
    name: 'Priya Nair',
    firstName: 'Priya',
    lastName: 'Nair',
    email: 'priya.nair@example.com',
    phone: '+91 00000 00004',
    company: 'Nova Wellness Clinic',
    jobTitle: 'Patient',
    appointmentTime: '2026-12-27T16:30:00+05:30',
    followUpStatus: 'Confirmed',
    followUpNote: 'Annual wellness review. Confirm the time the day before.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-05',
    name: 'Kabir Singh',
    firstName: 'Kabir',
    lastName: 'Singh',
    email: 'kabir.singh@example.com',
    phone: '+91 00000 00005',
    company: 'Atlas Fitness Studio',
    jobTitle: 'Member',
    appointmentTime: '2026-12-28T09:00:00+05:30',
    followUpStatus: 'Follow-up',
    followUpNote: 'Asked for evening slots. Check evening availability and confirm one.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-06',
    name: 'Sneha Iyer',
    firstName: 'Sneha',
    lastName: 'Iyer',
    email: 'sneha.iyer@example.com',
    phone: '+91 00000 00006',
    company: 'Vertex Financial',
    jobTitle: 'Client',
    appointmentTime: '2026-12-28T15:15:00+05:30',
    followUpStatus: 'Due',
    followUpNote: 'Portfolio review. Remind the client to keep the documents handy.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-07',
    name: 'Dev Malhotra',
    firstName: 'Dev',
    lastName: 'Malhotra',
    email: 'dev.malhotra@example.com',
    phone: '+91 00000 00007',
    company: 'Cedar Interiors',
    jobTitle: 'Homeowner',
    appointmentTime: '2026-12-29T12:00:00+05:30',
    followUpStatus: 'New',
    followUpNote: 'Post-consultation follow-up. Confirm the estimate walkthrough.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-08',
    name: 'Ishita Rao',
    firstName: 'Ishita',
    lastName: 'Rao',
    email: 'ishita.rao@example.com',
    phone: '+91 00000 00008',
    company: 'Loom Learning',
    jobTitle: 'Programme lead',
    appointmentTime: '2026-12-29T17:00:00+05:30',
    followUpStatus: 'Contacted',
    followUpNote: 'Spoke last week. Waiting for the team decision on rescheduling.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-09',
    name: 'Arjun Kapoor',
    firstName: 'Arjun',
    lastName: 'Kapoor',
    email: 'arjun.kapoor@example.com',
    phone: '+91 00000 00009',
    company: 'FinEdge Advisors',
    jobTitle: 'Finance lead',
    appointmentTime: '2026-12-30T10:00:00+05:30',
    followUpStatus: 'Confirmed',
    followUpNote: 'Confirm the product demo and make sure the wider team is invited.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  },
  {
    id: 'demo-10',
    name: 'Meera Joshi',
    firstName: 'Meera',
    lastName: 'Joshi',
    email: 'meera.joshi@example.com',
    phone: '+91 00000 00010',
    company: 'Saffron Hospitality',
    jobTitle: 'Operations manager',
    appointmentTime: '2026-12-30T13:30:00+05:30',
    followUpStatus: 'Rescheduled',
    followUpNote: 'Moved from Dec 26 to Dec 30. Confirm the new slot works.',
    owner: 'Nikhil Lohia',
    source: 'demo'
  }
].map((contact) => ({
  ...contact,
  hubspotId: null,
  lastCallAt: null,
  lastOutcome: null,
  callCount: 0,
  activities: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}));

function readStore() {
  if (!fs.existsSync(STORE_PATH)) {
    const seeded = {
      seededAt: new Date().toISOString(),
      contacts: DEMO_CONTACTS
    };
    writeStore(seeded);
    return seeded;
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
    if (!parsed || !Array.isArray(parsed.contacts)) throw new Error('Invalid CRM store.');
    return parsed;
  } catch (error) {
    console.warn('Could not read CRM store, reseeding demo contacts:', error.message);
    const seeded = { seededAt: new Date().toISOString(), contacts: DEMO_CONTACTS };
    writeStore(seeded);
    return seeded;
  }
}

function writeStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), { mode: 0o600 });
  try {
    fs.chmodSync(STORE_PATH, 0o600);
  } catch (error) {
    // Ignore permission errors on file systems without chmod support.
  }
}

function listContacts() {
  const store = readStore();
  return [...store.contacts].sort((a, b) => {
    const aTime = a.appointmentTime ? new Date(a.appointmentTime).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.appointmentTime ? new Date(b.appointmentTime).getTime() : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  });
}

function getContact(id) {
  return readStore().contacts.find((contact) => contact.id === id) || null;
}

function updateContact(id, patch = {}) {
  const store = readStore();
  const contact = store.contacts.find((item) => item.id === id);
  if (!contact) return null;

  const allowed = ['name', 'firstName', 'lastName', 'phone', 'email', 'company', 'jobTitle', 'appointmentTime', 'followUpStatus', 'followUpNote', 'owner'];
  allowed.forEach((field) => {
    if (!(field in patch)) return;
    const value = typeof patch[field] === 'string' ? patch[field].trim() : '';
    if (field === 'followUpStatus' && value && !STATUSES.includes(value)) return;
    contact[field] = value;
  });

  if ('name' in patch && !('firstName' in patch) && !('lastName' in patch)) {
    const parts = String(contact.name || '').trim().split(/\s+/);
    contact.firstName = parts[0] || '';
    contact.lastName = parts.slice(1).join(' ');
  }

  contact.updatedAt = new Date().toISOString();
  writeStore(store);
  return contact;
}

function markContactHubspot(id, hubspotId, extra = {}) {
  const store = readStore();
  const contact = store.contacts.find((item) => item.id === id);
  if (!contact) return null;

  contact.hubspotId = hubspotId ? String(hubspotId) : contact.hubspotId;
  if (extra.syncedAt) contact.hubspotSyncedAt = extra.syncedAt;
  contact.updatedAt = new Date().toISOString();
  writeStore(store);
  return contact;
}

function mergeRemoteContacts(remoteContacts = []) {
  const store = readStore();
  let added = 0;
  let updated = 0;

  remoteContacts.forEach((remote) => {
    if (!remote || !remote.id) return;
    const props = remote.properties || {};
    const email = props.email || '';
    const hubspotId = String(remote.id);

    let local = store.contacts.find((item) => item.hubspotId === hubspotId);
    if (!local && email) {
      local = store.contacts.find((item) => cleanEmail(item.email) === cleanEmail(email));
    }

    const fullName = [props.firstname, props.lastname].filter(Boolean).join(' ').trim() || props.email || `HubSpot contact ${hubspotId}`;

    if (local) {
      if (hubspotId && !local.hubspotId) local.hubspotId = hubspotId;
      if (props.phone && (!local.phone || local.source !== 'demo')) local.phone = props.phone;
      if (props.company) local.company = props.company;
      if (props.jobtitle) local.jobTitle = props.jobtitle;
      if (props.email) local.email = props.email;
      if (fullName && local.source !== 'demo') local.name = fullName;
      local.hubspotSyncedAt = new Date().toISOString();
      local.updatedAt = new Date().toISOString();
      updated += 1;
    } else {
      store.contacts.push({
        id: `hs-${hubspotId}`,
        hubspotId,
        name: fullName,
        firstName: props.firstname || fullName.split(' ')[0] || '',
        lastName: props.lastname || fullName.split(' ').slice(1).join(' '),
        email,
        phone: props.phone || '',
        company: props.company || '',
        jobTitle: props.jobtitle || '',
        appointmentTime: '',
        followUpStatus: mapHubspotLeadStatus(props.hs_lead_status),
        followUpNote: '',
        owner: 'HubSpot',
        source: 'hubspot',
        lastCallAt: null,
        lastOutcome: null,
        callCount: 0,
        activities: [],
        hubspotSyncedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      added += 1;
    }
  });

  writeStore(store);
  return { added, updated };
}

function cleanEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function mapHubspotLeadStatus(status) {
  const map = {
    NEW: 'New',
    OPEN: 'Due',
    IN_PROGRESS: 'Follow-up',
    CONNECTED: 'Contacted',
    ATTEMPTED_TO_CONTACT: 'Follow-up',
    OPEN_DEAL: 'Contacted'
  };
  return map[String(status || '').toUpperCase()] || 'New';
}

const OUTCOME_LABELS = {
  'customer-ended-call': 'Caller ended the call',
  'assistant-ended-call': 'Angelina ended the call',
  'assistant-ended-call-after-message-spoken': 'Angelina ended the call',
  'assistant-forwarded-call': 'Transferred to human operator',
  'customer-busy': 'Recipient was busy',
  'no-answer': 'No answer',
  'customer-did-not-answer': 'No answer',
  'assistant-error': 'Assistant error',
  'call.start.error-vapi-number-international': 'Number does not support international calls',
  'phone-call-provider-closed': 'Phone provider closed the call'
};

function labelForReason(reason) {
  return OUTCOME_LABELS[reason] || reason || 'Call ended';
}

function recordCall(contactId, callData = {}) {
  const store = readStore();
  const contact = store.contacts.find((item) => item.id === contactId);
  if (!contact) return null;

  const reason = callData.endedReason || 'unknown';
  const outcomeLabel = labelForReason(reason);
  const endedWithoutConnecting = ['no-answer', 'customer-busy', 'customer-did-not-answer', 'assistant-error', 'phone-call-provider-closed'].includes(reason) ||
    reason.startsWith('call.start.error');
  const durationSeconds = typeof callData.durationSeconds === 'number' ? callData.durationSeconds : null;
  const transcript = typeof callData.transcript === 'string' ? callData.transcript : '';
  const summary = callData.analysis?.summary || '';
  const messages = Array.isArray(callData.messages) ? callData.messages : [];
  const timestamp = callData.endedAt || new Date().toISOString();

  const activity = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: 'call',
    callId: callData.callId || null,
    timestamp,
    outcome: reason,
    outcomeLabel,
    durationSeconds,
    cost: typeof callData.cost === 'number' ? callData.cost : null,
    summary,
    transcriptExcerpt: transcript.slice(-2200),
    transcriptLength: transcript.length,
    messageCount: messages.length,
    assistantName: callData.assistantName || 'Angelina',
    recordingAvailable: Boolean(callData.recordingAvailable),
    transferDestination: callData.transferDestination || null,
    hubspotNoteId: null
  };

  contact.activities = [activity, ...(contact.activities || [])].slice(0, 100);
  contact.lastCallAt = timestamp;
  contact.lastOutcome = outcomeLabel;
  contact.callCount = (contact.callCount || 0) + 1;

  const canAutoUpdateStatus = ['New', 'Due', 'Follow-up', 'Contacted', 'No answer'].includes(contact.followUpStatus);
  if (canAutoUpdateStatus) {
    if (endedWithoutConnecting) {
      contact.followUpStatus = 'No answer';
    } else if (reason === 'assistant-forwarded-call') {
      contact.followUpStatus = 'Follow-up';
    } else {
      contact.followUpStatus = 'Contacted';
    }
  }

  contact.updatedAt = new Date().toISOString();
  writeStore(store);
  return { contact, activity };
}

function attachActivityNote(contactId, activityId, noteId) {
  const store = readStore();
  const contact = store.contacts.find((item) => item.id === contactId);
  if (!contact) return null;
  const activity = (contact.activities || []).find((item) => item.id === activityId);
  if (activity) activity.hubspotNoteId = noteId ? String(noteId) : null;
  contact.updatedAt = new Date().toISOString();
  writeStore(store);
  return contact;
}

function statsFor(contacts) {
  const total = contacts.length;
  const due = contacts.filter((c) => ['New', 'Due', 'Follow-up'].includes(c.followUpStatus)).length;
  const confirmed = contacts.filter((c) => ['Confirmed', 'Rescheduled'].includes(c.followUpStatus)).length;
  const callsLogged = contacts.reduce((sum, c) => sum + (c.callCount || 0), 0);
  return { total, due, confirmed, callsLogged };
}

module.exports = {
  STATUSES,
  listContacts,
  getContact,
  updateContact,
  markContactHubspot,
  mergeRemoteContacts,
  recordCall,
  attachActivityNote,
  statsFor,
  labelForReason
};
