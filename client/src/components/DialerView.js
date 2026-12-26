import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  Headphones,
  PhoneCall,
  Users
} from 'lucide-react';
import CallForm from './CallForm';
import ActiveCallBanner from './ActiveCallBanner';
import CallControls from './CallControls';
import LiveListening from './LiveListening';
import CallSummary from './CallSummary';
import { formatAppointment, initialsFor, relativeTime, statusTone } from '../utils/format';

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
};

const KpiCard = ({ label, value, hint, accent }) => (
  <motion.div className={`kpi-card ${accent ? 'kpi-card--accent' : ''}`} variants={fadeUp}>
    <span className="kpi-label">{label}</span>
    <strong className="kpi-value">{value}</strong>
    <span className="kpi-hint">{hint}</span>
  </motion.div>
);

const IdleState = ({ onNavigate, onOpenAbout, contacts, onCallContact }) => {
  const nextContact = contacts.find((c) => ['New', 'Due', 'Follow-up'].includes(c.followUpStatus));

  return (
    <motion.div className="card idle-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="idle-copy">
        <h2>Ready for the next call</h2>
        <p>
          Pick a follow-up from the list or dial any number. Angelina handles the conversation, while
          you listen live, step in with context, or take the call over at any point.
        </p>

        <div className="idle-steps">
          <div className="idle-step">
            <span className="step-num">01</span>
            <span>Choose a contact or enter a number</span>
          </div>
          <div className="idle-step">
            <span className="step-num">02</span>
            <span>Angelina introduces herself and follows up</span>
          </div>
          <div className="idle-step">
            <span className="step-num">03</span>
            <span>Listen, inject context, or transfer to you</span>
          </div>
          <div className="idle-step">
            <span className="step-num">04</span>
            <span>The outcome, transcript and recording land in the CRM</span>
          </div>
        </div>

        <div className="idle-actions">
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('crm')}>
            <Users size={15} />
            Browse contacts
          </button>
          {nextContact && (
            <button type="button" className="btn btn-secondary" onClick={() => onCallContact(nextContact)}>
              Call {nextContact.name.split(' ')[0]}
              <ArrowRight size={15} />
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onOpenAbout}>
            <BookOpen size={15} />
            Why I built this
          </button>
        </div>
      </div>

      <div className="idle-visual" aria-hidden="true">
        <div className="mini-console">
          <div className="mini-console-head">
            <span className="mini-console-dots"><i /><i /><i /></span>
            <span className="mini-console-title">Live call preview</span>
            <span className="mini-console-live">Live</span>
          </div>
          <div className="mini-console-agent">
            <span className="mini-avatar">A</span>
            <div>
              <strong>Angelina</strong>
              <small>Appointment follow-up</small>
            </div>
            <div className="mini-wave" aria-hidden="true">
              {[10, 18, 8, 22, 14, 26, 12, 20, 9, 16].map((h, i) => (
                <span key={i} style={{ height: `${h}px` }} />
              ))}
            </div>
          </div>
          <div className="mini-lines">
            <div className="mini-line mini-line--ai">“Hi, this is Angelina calling about your appointment follow-up. Is now a good time?”</div>
            <div className="mini-line mini-line--user">“Yes, I can talk.”</div>
            <div className="mini-line mini-line--ai">“Great — may I confirm your name and appointment details?”</div>
          </div>
          <div className="mini-console-foot">
            <span className="mini-chip"><Headphones size={13} /> Live transcript</span>
            <span className="mini-chip mini-chip--dark">Logged to HubSpot</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const UpNext = ({ contacts, loading, onCallContact, onNavigate }) => {
  const due = contacts
    .filter((contact) => ['New', 'Due', 'Follow-up'].includes(contact.followUpStatus))
    .slice(0, 4);

  return (
    <section className="card upnext-card">
      <div className="upnext-head">
        <div>
          <span className="eyebrow">Queue</span>
          <h3 className="card-title card-title--sm">Follow-ups due</h3>
        </div>
        <button type="button" className="link-button" onClick={() => onNavigate('crm')}>
          All contacts
          <ArrowUpRight size={14} />
        </button>
      </div>

      {loading ? (
        <div className="upnext-skeleton" aria-busy="true" aria-label="Loading contacts">
          <span /><span /><span />
        </div>
      ) : due.length === 0 ? (
        <p className="upnext-empty">Nothing due right now. Your queue is clear.</p>
      ) : (
        <ul className="upnext-list">
          {due.map((contact) => (
            <li key={contact.id} className="upnext-item">
              <span className="avatar avatar--sm">{initialsFor(contact.name)}</span>
              <span className="upnext-copy">
                <strong>{contact.name}</strong>
                <small>
                  {formatAppointment(contact.appointmentTime)}
                  {contact.lastCallAt ? ` · ${relativeTime(contact.lastCallAt)}` : ''}
                </small>
              </span>
              <span className={`status-badge status-badge--${statusTone(contact.followUpStatus)}`}>
                {contact.followUpStatus}
              </span>
              <button
                type="button"
                className="icon-button icon-button--call"
                onClick={() => onCallContact(contact)}
                aria-label={`Call ${contact.name}`}
                title={`Call ${contact.name}`}
              >
                <PhoneCall size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const DialerView = ({
  assistantName,
  transferNumber,
  contacts,
  contactsLoading,
  stats,
  hubspot,
  activeCall,
  finalCall,
  presetContact,
  crmLog,
  onCallInitiated,
  onCallEnded,
  onClearPreset,
  onCallContact,
  onNavigate,
  onOpenAbout,
  onViewContact,
  onClearSummary
}) => {
  const activeContact = contacts.find((contact) => contact.id === activeCall?.contactId) || null;
  const finalContact = contacts.find((contact) => contact.id === finalCall?.contactId) || null;

  return (
    <motion.div className="view dialer-view" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05 } } }}>
      <header className="page-intro">
        <div>
          <h1>Call workspace</h1>
          <p>
            {assistantName} runs the conversation. You stay close to it — listening live, steering
            when needed, and keeping every follow-up in sync with your CRM.
          </p>
        </div>
        <div className="page-intro-actions">
          <span className="today-chip">
            <CalendarClock size={15} />
            {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
          </span>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('crm')}>
            <Users size={15} />
            Open contacts
          </button>
        </div>
      </header>

      <motion.div className="kpi-grid" variants={{ show: { transition: { staggerChildren: 0.05 } } }}>
        <KpiCard
          label="Contacts"
          value={stats?.total ?? contacts.length}
          hint="in your follow-up list"
        />
        <KpiCard
          label="Follow-ups due"
          value={stats?.due ?? 0}
          hint="ready to call now"
          accent={(stats?.due ?? 0) > 0}
        />
        <KpiCard
          label="Calls logged"
          value={stats?.callsLogged ?? 0}
          hint="from this workspace"
        />
        <KpiCard
          label="CRM sync"
          value={hubspot?.connected ? 'Live' : 'Local'}
          hint={hubspot?.connected ? 'HubSpot connected' : 'demo mode · connect in Contacts'}
          accent={Boolean(hubspot?.connected)}
        />
      </motion.div>

      <div className="dialer-grid">
        <aside className="dialer-rail">
          <CallForm
            onCallInitiated={onCallInitiated}
            isCallActive={Boolean(activeCall)}
            assistantName={assistantName}
            transferNumber={transferNumber}
            presetContact={presetContact}
            onClearPreset={onClearPreset}
          />
          <UpNext
            contacts={contacts}
            loading={contactsLoading}
            onCallContact={onCallContact}
            onNavigate={onNavigate}
          />
        </aside>

        <section className="dialer-main" aria-live="polite" aria-label="Call workspace">
          {activeCall ? (
            <>
              <ActiveCallBanner activeCall={activeCall} assistantName={assistantName} contact={activeContact} />
              <CallControls
                callData={activeCall}
                defaultTransferNumber={transferNumber}
                onCallEnded={onCallEnded}
              />
              <LiveListening callData={activeCall} assistantName={assistantName} />
            </>
          ) : finalCall ? (
            <CallSummary
              call={finalCall}
              contact={finalContact}
              assistantName={assistantName}
              crmLog={crmLog}
              onViewContact={finalCall.contactId ? () => onViewContact(finalCall.contactId) : null}
              onClear={onClearSummary}
            />
          ) : (
            <IdleState
              onNavigate={onNavigate}
              onOpenAbout={onOpenAbout}
              contacts={contacts}
              onCallContact={onCallContact}
            />
          )}
        </section>
      </div>
    </motion.div>
  );
};

export default DialerView;
