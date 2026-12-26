import React, { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import { formatDuration, initialsFor } from '../utils/format';

const ActiveCallBanner = ({ activeCall, assistantName = 'Angelina', contact }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const startedAt = activeCall?.startedAt ? new Date(activeCall.startedAt).getTime() : Date.now();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeCall?.callId, activeCall?.startedAt]);

  const displayName = activeCall?.customerName || contact?.name || 'Outbound call';
  const company = contact?.company || '';

  return (
    <section className="card live-banner" aria-label="Active call">
      <div className="live-banner-main">
        <span className="avatar avatar--xl avatar--live">
          {initialsFor(displayName)}
          <span className="avatar-ping" aria-hidden="true" />
        </span>
        <div className="live-banner-copy">
          <span className="eyebrow">Active call</span>
          <h2>{displayName}</h2>
          <div className="live-banner-meta">
            <span className="mono">{activeCall?.phoneNumber}</span>
            {company && (
              <>
                <span className="dot-sep" aria-hidden="true">·</span>
                <span>{company}</span>
              </>
            )}
            {activeCall?.contactId && (
              <span className="mini-tag mini-tag--emerald">CRM contact</span>
            )}
          </div>
        </div>
      </div>

      <div className="live-banner-status">
        <div className="live-timer" aria-label={`Call duration ${formatDuration(elapsed)}`}>
          <span className="live-timer-value">{formatDuration(elapsed)}</span>
          <span className="live-timer-label">elapsed</span>
        </div>
        <span className="status-pill status-pill--live">
          <Radio size={13} />
          Live · {assistantName}
        </span>
      </div>
    </section>
  );
};

export default ActiveCallBanner;
