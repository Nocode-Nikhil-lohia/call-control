import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Database,
  Download,
  FileText,
  PhoneForwarded,
  UserRound
} from 'lucide-react';
import { formatCost, formatDuration, initialsFor } from '../utils/format';

const END_REASON_LABELS = {
  'customer-ended-call': 'Ended by caller',
  'assistant-ended-call': 'Ended by assistant',
  'assistant-ended-call-after-message-spoken': 'Ended by assistant',
  'assistant-forwarded-call': 'Transferred to operator',
  'customer-busy': 'Recipient was busy',
  'no-answer': 'No answer',
  'customer-did-not-answer': 'No answer',
  'assistant-error': 'Assistant error',
  'call.start.error-vapi-number-international': 'Number does not support international calls',
  'phone-call-provider-closed': 'Phone provider closed the call'
};

const buildTranscriptItems = (call) => {
  if (Array.isArray(call.messages) && call.messages.length > 0) {
    return call.messages
      .filter((item) => item && (item.role === 'assistant' || item.role === 'user') && item.content)
      .map((item) => ({ role: item.role, text: item.content, partial: false }));
  }

  if (typeof call.transcript === 'string' && call.transcript.trim()) {
    return call.transcript
      .split('\n')
      .map((line) => {
        const match = line.match(/^\s*(AI|Assistant|Bot|Agent|User|Caller):\s*(.+)$/i);
        if (!match) return null;
        const rawRole = match[1].toLowerCase();
        const role = ['ai', 'assistant', 'bot', 'agent'].includes(rawRole) ? 'assistant' : 'user';
        return { role, text: match[2].trim(), partial: false };
      })
      .filter(Boolean);
  }

  return [];
};

const CallSummary = ({
  call,
  contact,
  assistantName = 'Angelina',
  crmLog,
  onViewContact,
  onClear
}) => {
  if (!call) return null;

  const transcriptItems = buildTranscriptItems(call);
  const reasonLabel = END_REASON_LABELS[call.endedReason] || call.endedReason || 'Call ended';
  const isTransferred = call.endedReason === 'assistant-forwarded-call';
  const recordingUrl = call.recordingUrl
    ? `/api/calls/${encodeURIComponent(call.id)}/recording?type=mono`
    : '';
  const stereoRecordingUrl = call.stereoRecordingUrl
    ? `/api/calls/${encodeURIComponent(call.id)}/recording?type=stereo`
    : '';
  const downloadUrl = recordingUrl ? `${recordingUrl}&download=1` : '';
  const hasArtifacts = Boolean(recordingUrl || transcriptItems.length || call.transcript);
  const displayName = call.customerName?.trim() || contact?.name || call.customer?.name || 'Outbound call';
  const displayPhone = call.phoneNumber || contact?.phone || call.customer?.number || 'Unknown number';

  return (
    <div className="card summary-card">
      <div className="summary-head">
        <div className="summary-head-main">
          <span className="avatar avatar--lg">{initialsFor(displayName)}</span>
          <div>
            <span className="eyebrow">Call summary</span>
            <h2 className="card-title">{displayName}</h2>
            <span className="summary-number">
              {displayPhone}
              {contact?.company ? ` · ${contact.company}` : ''}
            </span>
          </div>
        </div>
        <div className="summary-head-actions">
          <span className={`status-badge status-badge--${isTransferred ? 'info' : 'success'}`}>
            {isTransferred ? <PhoneForwarded size={13} /> : <CheckCircle2 size={13} />}
            {reasonLabel}
          </span>
          {onViewContact && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onViewContact}>
              <UserRound size={14} />
              Open contact
            </button>
          )}
          {onClear && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
              Dismiss
            </button>
          )}
        </div>
      </div>

      {crmLog?.state === 'logging' && (
        <div className="banner banner--info" role="status">
          <Clock3 size={15} />
          <span>Logging this call to your CRM…</span>
        </div>
      )}
      {crmLog?.state === 'synced' && (
        <div className="banner banner--success" role="status">
          <CheckCircle2 size={15} />
          <span>
            Call outcome logged to HubSpot{contact ? ` on ${contact.name}'s timeline` : ''}. Follow-up status
            updated.
          </span>
        </div>
      )}
      {crmLog?.state === 'local' && (
        <div className="banner banner--neutral" role="status">
          <Database size={15} />
          <span>
            Saved to the local CRM. Connect HubSpot in Contacts to write this call into your workspace
            automatically.
          </span>
        </div>
      )}
      {crmLog?.state === 'error' && (
        <div className="banner banner--error" role="alert">
          <AlertCircle size={15} />
          <span>
            Saved locally, but the HubSpot sync failed.{crmLog.error ? ` ${crmLog.error}` : ''}
          </span>
        </div>
      )}
      {!call.contactId && !crmLog && (
        <div className="banner banner--neutral" role="status">
          <UserRound size={15} />
          <span>
            This call was dialed manually and is not linked to a CRM contact. Dial from Contacts to log
            outcomes automatically.
          </span>
        </div>
      )}

      <div className="summary-meta">
        <div className="summary-meta-item">
          <span className="summary-meta-label">Duration</span>
          <span className="summary-meta-value">{formatDuration(call.durationSeconds)}</span>
        </div>
        <div className="summary-meta-item">
          <span className="summary-meta-label">Cost</span>
          <span className="summary-meta-value">{formatCost(call.cost)}</span>
        </div>
        <div className="summary-meta-item">
          <span className="summary-meta-label">Assistant</span>
          <span className="summary-meta-value">{assistantName}</span>
        </div>
        <div className="summary-meta-item summary-meta-item--wide">
          <span className="summary-meta-label">Call ID</span>
          <span className="summary-meta-value summary-meta-value--mono">{call.id}</span>
        </div>
      </div>

      {call.analysis?.summary && (
        <div className="summary-analysis">
          <h3>Call notes</h3>
          <p>{call.analysis.summary}</p>
        </div>
      )}

      <div className="summary-section">
        <div className="summary-section-head">
          <h3>
            <FileText size={15} />
            Recording
          </h3>
          {recordingUrl && (
            <a className="summary-download" href={downloadUrl} download>
              <Download size={14} />
              Download
            </a>
          )}
        </div>

        {recordingUrl ? (
          <>
            <audio className="recording-player" controls preload="metadata" src={recordingUrl}>
              Your browser does not support audio playback.
            </audio>
            <div className="recording-links">
              <a href={downloadUrl} download>Mono recording</a>
              {stereoRecordingUrl && (
                <a href={`${stereoRecordingUrl}&download=1`} download>Stereo recording</a>
              )}
            </div>
          </>
        ) : (
          <p className="summary-placeholder">No recording available for this call.</p>
        )}
      </div>

      <div className="summary-section">
        <div className="summary-section-head">
          <h3>
            <FileText size={15} />
            Transcript
          </h3>
        </div>

        {transcriptItems.length > 0 ? (
          <div className="summary-transcript">
            {transcriptItems.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`transcript-line transcript-line--${item.role}`}
              >
                <span className="transcript-role">
                  {item.role === 'assistant' ? assistantName : 'Caller'}
                </span>
                <span className="transcript-text">{item.text}</span>
              </div>
            ))}
          </div>
        ) : hasArtifacts && call.transcript ? (
          <pre className="summary-transcript-raw">{call.transcript}</pre>
        ) : (
          <p className="summary-placeholder">
            {call.status === 'ended'
              ? 'Transcript is being finalized. It will appear here shortly.'
              : 'Transcript will appear here after the call ends.'}
          </p>
        )}
      </div>
    </div>
  );
};

export default CallSummary;
