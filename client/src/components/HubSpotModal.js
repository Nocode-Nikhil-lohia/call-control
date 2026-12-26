import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Unplug,
  X
} from 'lucide-react';
import { formatDateTime } from '../utils/format';

const SCOPES = [
  'crm.objects.contacts.read',
  'crm.objects.contacts.write',
  'crm.objects.notes.write'
];

const HubSpotModal = ({
  open,
  onClose,
  hubspot,
  onConnect,
  onSync,
  onDisconnect,
  syncing
}) => {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const tokenRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setToken('');
    setShowToken(false);
    setError('');
    setResult(null);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && !hubspot?.connected && tokenRef.current) {
      const id = setTimeout(() => tokenRef.current?.focus(), 60);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [open, hubspot?.connected]);

  if (!open) return null;

  const connected = Boolean(hubspot?.connected);

  const handleConnect = async (event) => {
    event.preventDefault();
    if (!token.trim()) {
      setError('Paste your HubSpot private app access token to continue.');
      return;
    }
    setConnecting(true);
    setError('');
    setResult(null);
    try {
      await onConnect(token.trim());
      setToken('');
      try {
        const summary = await onSync();
        setResult(summary);
      } catch (syncError) {
        setError(syncError.message || 'Connected, but the first contact sync failed. Try Sync now.');
      }
    } catch (connectError) {
      setError(connectError.message || 'Could not connect HubSpot.');
    } finally {
      setConnecting(false);
    }
  };

  const handleSync = async () => {
    setError('');
    try {
      const summary = await onSync();
      setResult(summary);
    } catch (syncError) {
      setError(syncError.message || 'Could not sync contacts.');
    }
  };

  const handleDisconnect = async () => {
    setError('');
    setResult(null);
    try {
      await onDisconnect();
    } catch (disconnectError) {
      setError(disconnectError.message || 'Could not disconnect HubSpot.');
    }
  };

  const busy = connecting || syncing;

  return (
    <div className="modal-layer">
      <div className="modal-backdrop" onClick={onClose} />
      <div
        className="modal hubspot-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hubspot-modal-title"
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">Integrations</span>
            <h2 id="hubspot-modal-title">{connected ? 'HubSpot is connected' : 'Connect HubSpot'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close HubSpot settings">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {connected ? (
            <>
              <div className="hubspot-connected-hero">
                <span className="hubspot-connected-icon">
                  <CheckCircle2 size={22} />
                </span>
                <div>
                  <strong>Contacts and call notes sync automatically</strong>
                  <p>
                    Demo contacts are pushed to HubSpot, and each logged call is written back as a note on
                    the contact timeline.
                  </p>
                </div>
              </div>

              <dl className="hubspot-facts">
                <div>
                  <dt>Portal ID</dt>
                  <dd>{hubspot.portalId || '—'}</dd>
                </div>
                <div>
                  <dt>Account</dt>
                  <dd>{hubspot.accountName || hubspot.uiDomain || 'HubSpot workspace'}</dd>
                </div>
                <div>
                  <dt>Token</dt>
                  <dd className="mono">{hubspot.tokenHint || '••••'}</dd>
                </div>
                <div>
                  <dt>Last sync</dt>
                  <dd>{hubspot.lastSyncAt ? formatDateTime(hubspot.lastSyncAt) : 'Not synced yet'}</dd>
                </div>
              </dl>

              {result && (
                <div className="banner banner--success" role="status">
                  <CheckCircle2 size={15} />
                  <span>
                    Sync complete · {result.pushed} pushed · {result.pulled} pulled · {result.updated} updated
                    {result.failed > 0 ? ` · ${result.failed} failed` : ''}
                  </span>
                </div>
              )}
              {result?.errors?.length > 0 && (
                <div className="banner banner--warning" role="status">
                  <AlertCircle size={15} />
                  <span>{result.errors[0]}</span>
                </div>
              )}
              {error && (
                <div className="banner banner--error" role="alert">
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-danger-ghost" onClick={handleDisconnect} disabled={busy}>
                  <Unplug size={15} />
                  Disconnect
                </button>
                <div className="modal-actions-right">
                  <button type="button" className="btn btn-secondary" onClick={onClose}>
                    Done
                  </button>
                  <button type="button" className="btn btn-primary" onClick={handleSync} disabled={busy}>
                    {syncing ? <Loader2 size={15} className="spin" /> : <RefreshCw size={15} />}
                    {syncing ? 'Syncing...' : 'Sync contacts now'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="modal-lede">
                Connect your HubSpot workspace so the 10 demo contacts live in your CRM and every call
                outcome is written back to the contact record as a note.
              </p>

              <div className="hubspot-steps">
                <div className="hubspot-step">
                  <span className="hubspot-step-num">1</span>
                  <div>
                    <strong>Create a free HubSpot account or open your workspace</strong>
                    <p>
                      Go to{' '}
                      <a href="https://app.hubspot.com/signup" target="_blank" rel="noreferrer">
                        app.hubspot.com/signup <ExternalLink size={11} />
                      </a>{' '}
                      if you do not have one yet.
                    </p>
                  </div>
                </div>
                <div className="hubspot-step">
                  <span className="hubspot-step-num">2</span>
                  <div>
                    <strong>Create a private app</strong>
                    <p>
                      In HubSpot, open <em>Settings → Integrations → Private Apps</em>, create an app called
                      “Call Control”, and open its Scopes tab.
                    </p>
                  </div>
                </div>
                <div className="hubspot-step">
                  <span className="hubspot-step-num">3</span>
                  <div>
                    <strong>Enable these scopes</strong>
                    <div className="scope-list">
                      {SCOPES.map((scope) => (
                        <code key={scope}>{scope}</code>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="hubspot-step">
                  <span className="hubspot-step-num">4</span>
                  <div>
                    <strong>Copy the access token and paste it below</strong>
                    <p>Call Control stores the token on your server and only shows a masked hint in the UI.</p>
                  </div>
                </div>
              </div>

              <form className="hubspot-form" onSubmit={handleConnect}>
                <label className="form-label" htmlFor="hubspot-token">
                  Private app access token
                </label>
                <div className="token-input-shell">
                  <Link2 size={15} className="input-shell-icon" aria-hidden="true" />
                  <input
                    ref={tokenRef}
                    id="hubspot-token"
                    className="form-input form-input--with-icon form-input--with-action"
                    type={showToken ? 'text' : 'password'}
                    value={token}
                    onChange={(e) => {
                      setToken(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="pat-na1-••••••••-••••-••••-••••-••••••••••••"
                    autoComplete="off"
                    spellCheck="false"
                    disabled={busy}
                  />
                  <button
                    type="button"
                    className="input-action-button"
                    onClick={() => setShowToken((visible) => !visible)}
                    aria-label={showToken ? 'Hide token' : 'Show token'}
                  >
                    {showToken ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                <p className="provider-security-note">
                  <ShieldCheck size={14} />
                  Stored server-side in a gitignored file. Never included in client bundles or chat messages.
                </p>

                {error && (
                  <div className="banner banner--error" role="alert">
                    <AlertCircle size={15} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={busy || !token.trim()}>
                    {connecting ? <Loader2 size={15} className="spin" /> : <Link2 size={15} />}
                    {connecting ? 'Connecting & syncing...' : 'Connect & sync 10 contacts'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HubSpotModal;
