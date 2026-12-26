import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Edit3,
  Link2,
  Mail,
  PhoneCall,
  Save,
  StickyNote,
  UserRound,
  X
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import {
  STATUS_LABELS,
  formatAppointment,
  formatCost,
  formatDateTime,
  formatDuration,
  initialsFor,
  isDemoPlaceholderPhone,
  toDateTimeLocalValue
} from '../utils/format';

const emptyForm = (contact) => ({
  name: contact?.name || '',
  phone: contact?.phone || '',
  email: contact?.email || '',
  company: contact?.company || '',
  jobTitle: contact?.jobTitle || '',
  appointmentTime: toDateTimeLocalValue(contact?.appointmentTime),
  followUpStatus: contact?.followUpStatus || 'New',
  followUpNote: contact?.followUpNote || ''
});

const ContactDetail = ({ contact, assistantName = 'Angelina', onCallContact, onUpdateContact }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm(contact));
  const [saving, setSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setEditing(false);
    setError('');
    setForm(emptyForm(contact));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contact?.id]);

  if (!contact) {
    return (
      <aside className="card contact-detail contact-detail--empty" aria-label="Contact details">
        <span className="empty-icon">
          <UserRound size={20} />
        </span>
        <h3>Select a contact</h3>
        <p>Open a record to see appointment details, follow-up status, and every call logged against it.</p>
      </aside>
    );
  }

  const setField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    if (error) setError('');
  };

  const handleQuickStatus = async (value) => {
    setStatusSaving(true);
    setError('');
    try {
      await onUpdateContact(contact.id, { followUpStatus: value });
    } catch (err) {
      setError(err.message || 'Could not update status.');
    } finally {
      setStatusSaving(false);
    }
  };

  const startEditing = () => {
    setForm(emptyForm(contact));
    setError('');
    setEditing(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form };
      if (!payload.appointmentTime) {
        payload.appointmentTime = '';
      } else {
        const parsed = new Date(payload.appointmentTime);
        if (!Number.isNaN(parsed.getTime())) payload.appointmentTime = parsed.toISOString();
      }
      await onUpdateContact(contact.id, payload);
      setEditing(false);
    } catch (err) {
      setError(err.message || 'Could not save contact.');
    } finally {
      setSaving(false);
    }
  };

  const activities = contact.activities || [];
  const demoPhone = isDemoPlaceholderPhone(contact.phone);

  return (
    <aside className="card contact-detail" aria-label={`Contact details for ${contact.name}`}>
      <div className="detail-head">
        <span className="avatar avatar--xl">{initialsFor(contact.name)}</span>
        <div className="detail-head-copy">
          <div className="detail-head-tags">
            <span className={`source-chip ${contact.hubspotId ? 'source-chip--hubspot' : ''}`}>
              {contact.hubspotId ? <Link2 size={11} /> : null}
              {contact.hubspotId ? 'HubSpot' : 'Local demo'}
            </span>
            <StatusBadge status={contact.followUpStatus} />
          </div>
          <h2>{contact.name}</h2>
          <p className="detail-role">
            {[contact.jobTitle, contact.company].filter(Boolean).join(' · ') || 'No company added'}
          </p>
        </div>
      </div>

      {error && (
        <div className="banner banner--error" role="alert">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <div className="detail-actions">
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => onCallContact(contact)}
        >
          <PhoneCall size={15} />
          Call {contact.name.split(' ')[0]} with {assistantName}
        </button>
        {!editing ? (
          <button type="button" className="btn btn-secondary" onClick={startEditing}>
            <Edit3 size={14} />
            Edit
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
            <X size={14} />
            Cancel
          </button>
        )}
      </div>

      {demoPhone && !editing && (
        <p className="detail-demo-hint">
          Demo placeholder number — click Edit to add a real number before dialing.
        </p>
      )}

      {editing ? (
        <form className="detail-form form-stack" onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label" htmlFor="detail-name">Full name</label>
            <input id="detail-name" className="form-input" value={form.name} onChange={(e) => setField('name', e.target.value)} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="detail-phone">Phone</label>
              <input id="detail-phone" className="form-input" type="tel" value={form.phone} onChange={(e) => setField('phone', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="detail-status">Follow-up status</label>
              <select id="detail-status" className="form-select" value={form.followUpStatus} onChange={(e) => setField('followUpStatus', e.target.value)}>
                {STATUS_LABELS.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="detail-email">Email</label>
            <input id="detail-email" className="form-input" type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="detail-company">Company</label>
              <input id="detail-company" className="form-input" value={form.company} onChange={(e) => setField('company', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="detail-role">Role</label>
              <input id="detail-role" className="form-input" value={form.jobTitle} onChange={(e) => setField('jobTitle', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="detail-appointment">Appointment</label>
            <input id="detail-appointment" className="form-input" type="datetime-local" value={form.appointmentTime} onChange={(e) => setField('appointmentTime', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="detail-note">Follow-up note</label>
            <textarea id="detail-note" className="form-input form-textarea" rows={3} value={form.followUpNote} onChange={(e) => setField('followUpNote', e.target.value)} placeholder="What should Angelina keep in mind?" />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
            <Save size={15} />
            {saving ? 'Saving...' : 'Save contact'}
          </button>
        </form>
      ) : (
        <>
          <dl className="detail-facts">
            <div className="detail-fact">
              <dt><PhoneCall size={13} /> Phone</dt>
              <dd className="mono">{contact.phone || '—'}</dd>
            </div>
            <div className="detail-fact detail-fact--email">
              <dt><Mail size={13} /> Email</dt>
              <dd>{contact.email || '—'}</dd>
            </div>
            <div className="detail-fact">
              <dt><Building2 size={13} /> Company</dt>
              <dd>{contact.company || '—'}</dd>
            </div>
            <div className="detail-fact">
              <dt><CalendarClock size={13} /> Appointment</dt>
              <dd>{formatAppointment(contact.appointmentTime)}</dd>
            </div>
            <div className="detail-fact detail-fact--wide">
              <dt>Follow-up status</dt>
              <dd className="detail-status-row">
                <select
                  className="form-select form-select--sm"
                  value={contact.followUpStatus}
                  onChange={(e) => handleQuickStatus(e.target.value)}
                  disabled={statusSaving}
                  aria-label="Update follow-up status"
                >
                  {STATUS_LABELS.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
                {statusSaving && <span className="detail-saving">Saving…</span>}
              </dd>
            </div>
            {contact.followUpNote && (
              <div className="detail-fact detail-fact--wide">
                <dt><StickyNote size={13} /> Follow-up note</dt>
                <dd className="detail-note-text">{contact.followUpNote}</dd>
              </div>
            )}
          </dl>

          <div className="detail-timeline">
            <div className="detail-section-head">
              <h3>
                <Clock3 size={15} />
                Call history
              </h3>
              <span className="count-chip">{activities.length}</span>
            </div>

            {activities.length === 0 ? (
              <div className="timeline-empty">
                <span className="timeline-empty-icon"><PhoneCall size={16} /></span>
                <p>No calls logged yet. Start the first call and the outcome, summary and transcript will show up here.</p>
              </div>
            ) : (
              <div className="timeline">
                {activities.map((activity) => (
                  <article className="timeline-item" key={activity.id}>
                    <span className="timeline-dot" aria-hidden="true">
                      <PhoneCall size={13} />
                    </span>
                    <div className="timeline-body">
                      <div className="timeline-head">
                        <strong>{activity.outcomeLabel}</strong>
                        <time dateTime={activity.timestamp}>{formatDateTime(activity.timestamp)}</time>
                      </div>
                      <div className="timeline-meta">
                        <span><Clock3 size={12} /> {formatDuration(activity.durationSeconds)}</span>
                        {typeof activity.cost === 'number' && <span>{formatCost(activity.cost)}</span>}
                        {activity.recordingAvailable && <span>Recording saved</span>}
                        {activity.hubspotNoteId ? (
                          <span className="synced-tag"><CheckCircle2 size={12} /> Synced to HubSpot</span>
                        ) : (
                          <span className="local-tag">Local log</span>
                        )}
                      </div>
                      {activity.summary && <p className="timeline-summary">{activity.summary}</p>}
                      {activity.transcriptExcerpt && (
                        <details className="timeline-transcript">
                          <summary>View transcript excerpt</summary>
                          <pre>{activity.transcriptExcerpt}</pre>
                        </details>
                      )}
                      {activity.callId && (
                        <span className="timeline-callid">Call ID · {activity.callId}</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </aside>
  );
};

export default ContactDetail;
