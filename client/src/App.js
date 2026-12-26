import React, { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ProviderSettings from './components/ProviderSettings';
import DialerView from './components/DialerView';
import CrmView from './components/CrmView';
import Footer from './components/Footer';
import AboutPage from './components/AboutPage';
import HubSpotModal from './components/HubSpotModal';
import { normalizePhone } from './utils/format';
import './App.css';

function App() {
  const [activeCall, setActiveCall] = useState(null);
  const [finalCall, setFinalCall] = useState(null);
  const [providerState, setProviderState] = useState(null);
  const [providerError, setProviderError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsProvider, setSettingsProvider] = useState('vapi');

  const [view, setView] = useState('dialer');
  const [aboutOpen, setAboutOpen] = useState(false);
  const [hubspotModalOpen, setHubspotModalOpen] = useState(false);

  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [crmError, setCrmError] = useState('');
  const [stats, setStats] = useState({ total: 0, due: 0, confirmed: 0, callsLogged: 0 });
  const [hubspot, setHubspot] = useState({ connected: false });
  const [hubspotBusy, setHubspotBusy] = useState(false);
  const [crmNotice, setCrmNotice] = useState(null);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [presetContactId, setPresetContactId] = useState(null);
  const [crmLog, setCrmLog] = useState(null);

  const loggedCallIdsRef = useRef(new Set());
  const finalCallIdRef = useRef(null);

  const assistantName = providerState?.assistantName || 'Angelina';
  const transferNumber = providerState?.transferNumber || '+919289671390';
  const presetContact = contacts.find((contact) => contact.id === presetContactId) || null;

  // ---------- provider state ----------

  useEffect(() => {
    let cancelled = false;

    fetch('/api/providers')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load provider settings.');
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setProviderState(data);
      })
      .catch((err) => {
        if (!cancelled) setProviderError(err.message || 'Could not load provider settings.');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectProvider = async (providerId) => {
    setProviderError('');
    try {
      const response = await fetch('/api/providers/active', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not switch provider.');
      setProviderState(data);
    } catch (err) {
      setProviderError(err.message || 'Could not switch provider.');
    }
  };

  const saveProvider = async (providerId, values) => {
    setProviderError('');

    const saveResponse = await fetch(`/api/providers/${providerId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });
    const saveData = await saveResponse.json();
    if (!saveResponse.ok) {
      throw new Error(saveData.error || 'Could not save provider settings.');
    }

    const activeResponse = await fetch('/api/providers/active', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId })
    });
    const activeData = await activeResponse.json();
    if (!activeResponse.ok) {
      throw new Error(activeData.error || 'Could not switch provider.');
    }

    setProviderState(activeData);
  };

  const openSettings = (providerId) => {
    setSettingsProvider(providerId || providerState?.active || 'vapi');
    setSettingsOpen(true);
  };

  // ---------- CRM state ----------

  const applyCrmPayload = useCallback((data) => {
    if (data.contacts) setContacts(data.contacts);
    if (data.stats) setStats(data.stats);
    if (data.hubspot) setHubspot(data.hubspot);
  }, []);

  const loadCrm = useCallback(
    async ({ quiet = false } = {}) => {
      if (!quiet) setContactsLoading(true);
      try {
        const response = await fetch('/api/crm/contacts', { cache: 'no-store' });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || 'Could not load contacts.');
        applyCrmPayload(data);
        setCrmError('');
      } catch (err) {
        setCrmError(err.message || 'Could not load contacts.');
      } finally {
        setContactsLoading(false);
      }
    },
    [applyCrmPayload]
  );

  useEffect(() => {
    loadCrm();
  }, [loadCrm]);

  useEffect(() => {
    if (!crmNotice) return undefined;
    const timer = setTimeout(() => setCrmNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [crmNotice]);

  const updateContact = useCallback(async (id, patch) => {
    const response = await fetch(`/api/crm/contacts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.error || 'Could not update contact.');
    setContacts((previous) => previous.map((contact) => (contact.id === id ? data.contact : contact)));
    if (data.stats) setStats(data.stats);
    return data.contact;
  }, []);

  const connectHubspot = useCallback(async (token) => {
    const response = await fetch('/api/crm/hubspot/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token })
    });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.error || 'Could not connect HubSpot.');
    setHubspot(data.hubspot);
    return data.hubspot;
  }, []);

  const syncHubspot = useCallback(async () => {
    setHubspotBusy(true);
    try {
      const response = await fetch('/api/crm/hubspot/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not sync HubSpot.');
      applyCrmPayload(data);
      const summary = data.summary || {};
      setCrmNotice({
        type: summary.failed > 0 ? 'error' : 'success',
        message: `HubSpot sync complete: ${summary.pushed || 0} pushed, ${summary.pulled || 0} pulled from HubSpot${
          summary.failed > 0 ? `, ${summary.failed} failed` : ''
        }.`
      });
      return summary;
    } finally {
      setHubspotBusy(false);
    }
  }, [applyCrmPayload]);

  const disconnectHubspot = useCallback(async () => {
    const response = await fetch('/api/crm/hubspot/disconnect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.error || 'Could not disconnect HubSpot.');
    setHubspot(data.hubspot);
    setCrmNotice({ type: 'success', message: 'HubSpot disconnected. Local CRM is still active.' });
  }, []);

  // ---------- call lifecycle ----------

  const finalizeCall = useCallback((call, meta) => {
    setFinalCall({
      ...call,
      phoneNumber: meta?.phoneNumber || call.customer?.number || '',
      customerName: meta?.customerName || call.customer?.name || '',
      contactId: meta?.contactId || null
    });
    setActiveCall(null);
  }, []);

  const refreshActiveCall = async () => {
    if (!activeCall?.callId) return;
    try {
      const response = await fetch(`/api/calls/${activeCall.callId}`, { cache: 'no-store' });
      const data = await response.json();
      if (response.ok && data.success && data.call?.status === 'ended') {
        finalizeCall(data.call, activeCall);
      }
    } catch (err) {
      // Polling will retry.
    }
  };

  const activeCallId = activeCall?.callId;
  const activePhoneNumber = activeCall?.phoneNumber;
  const activeCustomerName = activeCall?.customerName;
  const activeContactId = activeCall?.contactId || null;

  useEffect(() => {
    if (!activeCallId) return undefined;
    let cancelled = false;
    let intervalId;

    const checkCall = async () => {
      try {
        const response = await fetch(`/api/calls/${activeCallId}`, { cache: 'no-store' });
        const data = await response.json();
        if (cancelled || !response.ok || !data.success || !data.call) return;

        if (data.call.status === 'ended') {
          finalizeCall(data.call, {
            phoneNumber: activePhoneNumber,
            customerName: activeCustomerName,
            contactId: activeContactId
          });
          return;
        }

        if (data.call.status) {
          setActiveCall((previous) => {
            if (!previous || previous.callId !== activeCallId) return previous;
            if (previous.status === data.call.status) return previous;
            return { ...previous, status: data.call.status };
          });
        }
      } catch (err) {
        // Ignore temporary network errors; the next poll will retry.
      }
    };

    const initialId = setTimeout(checkCall, 1200);
    intervalId = setInterval(checkCall, 2000);

    return () => {
      cancelled = true;
      clearTimeout(initialId);
      clearInterval(intervalId);
    };
  }, [activeCallId, activePhoneNumber, activeCustomerName, activeContactId, finalizeCall]);

  // Vapi finalizes artifacts shortly after a call ends. Refresh until the
  // recording and transcript are available.
  const finalCallId = finalCall?.id;

  useEffect(() => {
    finalCallIdRef.current = finalCallId || null;
  }, [finalCallId]);

  useEffect(() => {
    if (!finalCallId) return undefined;
    let cancelled = false;
    let tries = 0;

    const refreshArtifacts = async () => {
      tries += 1;
      try {
        const response = await fetch(`/api/calls/${finalCallId}`, { cache: 'no-store' });
        const data = await response.json();
        if (!cancelled && response.ok && data.success && data.call) {
          setFinalCall((previous) => {
            if (!previous || previous.id !== finalCallId) return previous;
            return {
              ...previous,
              ...data.call,
              phoneNumber: previous.phoneNumber,
              customerName: previous.customerName,
              contactId: previous.contactId
            };
          });
          if ((data.call.recordingUrl && data.call.transcript) || tries >= 10) {
            clearInterval(intervalId);
          }
        }
      } catch (err) {
        if (tries >= 10) clearInterval(intervalId);
      }
    };

    const initialId = setTimeout(refreshArtifacts, 1500);
    const intervalId = setInterval(refreshArtifacts, 2500);

    return () => {
      cancelled = true;
      clearTimeout(initialId);
      clearInterval(intervalId);
    };
  }, [finalCallId]);

  const handleCallInitiated = (data) => {
    let contactId = data.contactId || null;
    if (!contactId && data.phoneNumber) {
      const dialed = normalizePhone(data.phoneNumber);
      const match = contacts.find((contact) => {
        const stored = normalizePhone(contact.phone);
        if (!stored || !dialed) return false;
        return stored === dialed || stored.slice(-10) === dialed.slice(-10);
      });
      if (match) contactId = match.id;
    }

    setFinalCall(null);
    setCrmLog(null);
    setPresetContactId(null);
    if (contactId) setSelectedContactId(contactId);
    setActiveCall({
      ...data,
      contactId,
      status: data.status || 'in-progress',
      startedAt: data.startedAt || new Date().toISOString()
    });
  };

  // Write the finished call into the CRM once artifacts are ready and the
  // final call object has settled. HubSpot sync happens server-side.
  useEffect(() => {
    if (!finalCall?.id || !finalCall.contactId) return;
    if (loggedCallIdsRef.current.has(finalCall.id)) return;
    loggedCallIdsRef.current.add(finalCall.id);

    const contactId = finalCall.contactId;
    const loggedCallId = finalCall.id;
    setCrmLog({ state: 'logging' });

    const payload = {
      callId: finalCall.id,
      endedReason: finalCall.endedReason,
      durationSeconds: finalCall.durationSeconds,
      cost: finalCall.cost,
      startedAt: finalCall.startedAt,
      endedAt: finalCall.endedAt,
      transcript: finalCall.transcript,
      messages: finalCall.messages,
      analysis: finalCall.analysis,
      assistantName,
      recordingAvailable: Boolean(finalCall.recordingUrl),
      transferDestination: finalCall.transfers?.[0]?.destination?.number || null
    };

    (async () => {
      try {
        const response = await fetch(`/api/crm/contacts/${contactId}/log-call`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.error || 'Could not log the call.');

        // Artifact polling can refresh finalCall while this request is in
        // flight; always apply the result so the debrief never stays stuck on
        // "logging", but ignore it if the user has moved on to another call.
        setCrmLog((previous) => {
          if (finalCallIdRef.current && finalCallIdRef.current !== loggedCallId) return previous;
          if (data.hubspot?.synced) return { state: 'synced' };
          if (data.hubspot?.error) return { state: 'hubspot-error', error: data.hubspot.error };
          return { state: 'local' };
        });
        if (data.contact) {
          setContacts((previous) => previous.map((contact) => (contact.id === data.contact.id ? data.contact : contact)));
        }
        if (data.stats) setStats(data.stats);
      } catch (err) {
        setCrmLog({ state: 'error', error: err.message || 'Could not log the call.' });
      }
    })();
  }, [finalCall, assistantName]);

  // ---------- navigation & handlers ----------

  const openAbout = useCallback(() => {
    window.location.hash = 'about';
    setAboutOpen(true);
  }, []);

  const closeAbout = useCallback(() => {
    if (window.location.hash === '#about') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setAboutOpen(false);
  }, []);

  useEffect(() => {
    const syncFromHash = () => setAboutOpen(window.location.hash === '#about');
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const navigate = useCallback(
    (nextView) => {
      closeAbout();
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [closeAbout]
  );

  const handleCallContact = useCallback(
    (contact) => {
      if (!contact) return;
      setPresetContactId(contact.id);
      setSelectedContactId(contact.id);
      setView('dialer');
      closeAbout();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [closeAbout]
  );

  const handleSelectContact = useCallback((id) => setSelectedContactId(id), []);
  const handleClearPreset = useCallback(() => setPresetContactId(null), []);
  const handleClearSummary = useCallback(() => {
    setFinalCall(null);
    setCrmLog(null);
  }, []);

  const handleViewContactFromSummary = useCallback(
    (contactId) => {
      setSelectedContactId(contactId);
      setView('crm');
      closeAbout();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [closeAbout]
  );

  return (
    <div className="app-shell">
      <Sidebar
        view={view}
        aboutOpen={aboutOpen}
        onNavigate={navigate}
        onOpenAbout={openAbout}
        onOpenSettings={() => openSettings(providerState?.active || 'vapi')}
        contactCount={contacts.length}
        dueCount={stats.due}
        assistantName={assistantName}
      />

      <div className="app-frame">
        <Header
          providerState={providerState}
          activeProviderId={providerState?.active || 'vapi'}
          onSelectProvider={selectProvider}
          onOpenSettings={openSettings}
          view={view}
          hubspot={hubspot}
          onOpenHome={() => navigate('dialer')}
          onOpenCrm={() => navigate('crm')}
          onOpenHubspot={() => setHubspotModalOpen(true)}
        />

        <main className="page">
          {providerError && (
            <div className="banner banner--error page-banner" role="alert">
              {providerError}
            </div>
          )}

          {view === 'crm' ? (
            <CrmView
              contacts={contacts}
              contactsLoading={contactsLoading}
              crmError={crmError}
              stats={stats}
              hubspot={hubspot}
              hubspotBusy={hubspotBusy}
              crmNotice={crmNotice}
              onClearNotice={() => setCrmNotice(null)}
              selectedContactId={selectedContactId}
              onSelectContact={handleSelectContact}
              onCallContact={handleCallContact}
              onUpdateContact={updateContact}
              onRefreshContacts={() => loadCrm({ quiet: true })}
              onOpenHubspot={() => setHubspotModalOpen(true)}
              onSyncHubspot={syncHubspot}
              onOpenAbout={openAbout}
            />
          ) : (
            <DialerView
              assistantName={assistantName}
              transferNumber={transferNumber}
              contacts={contacts}
              contactsLoading={contactsLoading}
              stats={stats}
              hubspot={hubspot}
              activeCall={activeCall}
              finalCall={finalCall}
              presetContact={presetContact}
              crmLog={crmLog}
              onCallInitiated={handleCallInitiated}
              onCallEnded={refreshActiveCall}
              onClearPreset={handleClearPreset}
              onCallContact={handleCallContact}
              onNavigate={navigate}
              onOpenAbout={openAbout}
              onViewContact={handleViewContactFromSummary}
              onClearSummary={handleClearSummary}
            />
          )}
        </main>

        <Footer onOpenAbout={openAbout} />
      </div>

      <ProviderSettings
        open={settingsOpen}
        initialProvider={settingsProvider}
        providerState={providerState}
        onClose={() => setSettingsOpen(false)}
        onSave={saveProvider}
      />

      {aboutOpen && <AboutPage onClose={closeAbout} />}

      <HubSpotModal
        open={hubspotModalOpen}
        onClose={() => setHubspotModalOpen(false)}
        hubspot={hubspot}
        onConnect={connectHubspot}
        onSync={syncHubspot}
        onDisconnect={disconnectHubspot}
        syncing={hubspotBusy}
      />
    </div>
  );
}

export default App;
