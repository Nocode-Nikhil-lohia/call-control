import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Link2,
  Loader2,
  PhoneCall,
  RefreshCw,
  Search,
  Settings2,
  Users,
  X
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import ContactDetail from './ContactDetail';
import {
  STATUS_LABELS,
  formatAppointment,
  initialsFor,
  isDemoPlaceholderPhone,
  relativeTime
} from '../utils/format';

const CrmView = ({
  contacts,
  contactsLoading,
  crmError,
  stats,
  hubspot,
  hubspotBusy,
  crmNotice,
  onClearNotice,
  selectedContactId,
  onSelectContact,
  onCallContact,
  onUpdateContact,
  onRefreshContacts,
  onOpenHubspot,
  onSyncHubspot,
  onOpenAbout
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    if (!selectedContactId && contacts.length > 0) {
      onSelectContact(contacts[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contacts.length, selectedContactId]);

  const selectedContact = contacts.find((contact) => contact.id === selectedContactId) || null;

  const statusCounts = useMemo(() => {
    const counts = { All: contacts.length };
    STATUS_LABELS.forEach((status) => {
      counts[status] = contacts.filter((contact) => contact.followUpStatus === status).length;
    });
    return counts;
  }, [contacts]);

  const visibleStatuses = STATUS_LABELS.filter((status) => statusCounts[status] > 0);

  const filteredContacts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return contacts.filter((contact) => {
      if (statusFilter !== 'All' && contact.followUpStatus !== statusFilter) return false;
      if (!needle) return true;
      return [contact.name, contact.company, contact.phone, contact.email, contact.jobTitle]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle));
    });
  }, [contacts, query, statusFilter]);

  const handleSelect = (id) => {
    onSelectContact(id);
    if (typeof window !== 'undefined' && window.innerWidth < 980) {
      setTimeout(() => {
        document.getElementById('contact-detail-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  return (
    <motion.div className="view crm-view" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <header className="page-intro">
        <div>
          <span className="kicker">
            <Users size={13} />
            CRM workspace
          </span>
          <h1>Contacts &amp; follow-ups</h1>
          <p>
            One working list for every appointment follow-up. Open a record for call history, update
            status, or call directly with Angelina.
          </p>
        </div>
        <div className="page-intro-actions">
          <button type="button" className="btn btn-ghost" onClick={onOpenAbout}>
            <BookOpen size={15} />
            Why this exists
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRefreshContacts}
            disabled={contactsLoading}
          >
            <RefreshCw size={15} className={contactsLoading ? 'spin' : ''} />
            Refresh
          </button>
        </div>
      </header>

      <div className="crm-snapshot" aria-label="CRM overview">
        <div className="crm-snapshot-item">
          <span>Total contacts</span>
          <strong>{stats?.total ?? contacts.length}</strong>
        </div>
        <div className="crm-snapshot-item">
          <span>Follow-ups due</span>
          <strong>{stats?.due ?? 0}</strong>
        </div>
        <div className="crm-snapshot-item">
          <span>Confirmed / rescheduled</span>
          <strong>{stats?.confirmed ?? 0}</strong>
        </div>
        <div className="crm-snapshot-item">
          <span>Calls logged</span>
          <strong>{stats?.callsLogged ?? 0}</strong>
        </div>
      </div>

      <div className={`integration-strip ${hubspot?.connected ? 'is-connected' : ''}`}>
        <div className="integration-main">
          <span className="integration-icon" aria-hidden="true">
            <Link2 size={18} />
          </span>
          <div>
            <div className="integration-title">
              {hubspot?.connected ? 'HubSpot connected' : 'Local CRM · demo workspace'}
              {hubspot?.connected && <CheckCircle2 size={15} className="integration-check" />}
            </div>
            <p>
              {hubspot?.connected
                ? `Portal ${hubspot.portalId || '—'} · Every logged call is written back to the contact timeline as a note.`
                : '10 sample contacts are ready. Connect HubSpot to push them into your CRM and sync call outcomes automatically.'}
            </p>
          </div>
        </div>
        <div className="integration-actions">
          {hubspot?.connected && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSyncHubspot}
              disabled={hubspotBusy}
            >
              {hubspotBusy ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />}
              {hubspotBusy ? 'Syncing...' : 'Sync contacts'}
            </button>
          )}
          <button
            type="button"
            className={`btn btn-sm ${hubspot?.connected ? 'btn-secondary' : 'btn-primary'}`}
            onClick={onOpenHubspot}
          >
            {hubspot?.connected ? <Settings2 size={14} /> : <Link2 size={14} />}
            {hubspot?.connected ? 'Manage' : 'Connect HubSpot'}
          </button>
        </div>
      </div>

      {crmNotice && (
        <div
          className={`banner ${crmNotice.type === 'error' ? 'banner--error' : 'banner--success'} crm-notice`}
          role={crmNotice.type === 'error' ? 'alert' : 'status'}
        >
          {crmNotice.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
          <span>{crmNotice.message}</span>
          {onClearNotice && (
            <button type="button" className="banner-close" onClick={onClearNotice} aria-label="Dismiss message">
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {crmError && (
        <div className="banner banner--error" role="alert">
          <AlertCircle size={15} />
          <span>{crmError}</span>
        </div>
      )}

      <div className="crm-grid">
        <section className="card crm-list-card" aria-label="Contacts list">
          <div className="crm-toolbar">
            <div className="search-field">
              <Search size={16} className="search-field-icon" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, company, phone..."
                aria-label="Search contacts"
              />
              {query && (
                <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>
            <span className="crm-count">
              {filteredContacts.length} of {contacts.length}
            </span>
          </div>

          <div className="filter-chips" role="tablist" aria-label="Filter by follow-up status">
            <button
              type="button"
              role="tab"
              aria-selected={statusFilter === 'All'}
              className={`filter-chip ${statusFilter === 'All' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('All')}
            >
              All <span>{statusCounts.All}</span>
            </button>
            {visibleStatuses.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`filter-chip ${statusFilter === status ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status} <span>{statusCounts[status]}</span>
              </button>
            ))}
          </div>

          <div className="contact-table-head" aria-hidden="true">
            <span>Contact</span>
            <span>Phone</span>
            <span>Follow-up</span>
            <span>Appointment</span>
            <span>Last call</span>
            <span />
          </div>

          {contactsLoading ? (
            <div className="contact-skeleton" aria-busy="true" aria-label="Loading contacts">
              {Array.from({ length: 5 }).map((_, index) => (
                <div className="skeleton-row" key={index}>
                  <span className="skeleton skeleton--avatar" />
                  <span className="skeleton skeleton--line" />
                  <span className="skeleton skeleton--short" />
                </div>
              ))}
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="empty-state empty-state--compact">
              <span className="empty-icon">
                <Search size={18} />
              </span>
              <h3>No contacts match</h3>
              <p>Try a different name, number, or clear the status filter.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('All');
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="contact-table" role="table" aria-label="Contacts">
              {filteredContacts.map((contact) => {
                const selected = contact.id === selectedContactId;
                return (
                  <div
                    key={contact.id}
                    className={`contact-row ${selected ? 'is-selected' : ''}`}
                    role="row"
                    onClick={() => handleSelect(contact.id)}
                  >
                    <button
                      type="button"
                      className="contact-identity"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleSelect(contact.id);
                      }}
                      aria-label={`Open details for ${contact.name}`}
                    >
                      <span className="avatar avatar--sm">{initialsFor(contact.name)}</span>
                      <span className="contact-name-block">
                        <strong>{contact.name}</strong>
                        <small>
                          {contact.company || 'No company'}
                          {contact.hubspotId ? <span className="row-hubspot-dot" title="Synced to HubSpot" /> : null}
                        </small>
                      </span>
                    </button>

                    <span className="contact-cell contact-cell--phone">
                      <span className="mono">{contact.phone || '—'}</span>
                      {isDemoPlaceholderPhone(contact.phone) && <small>demo number</small>}
                    </span>

                    <span className="contact-cell">
                      <StatusBadge status={contact.followUpStatus} />
                    </span>

                    <span className="contact-cell contact-cell--appt">
                      {formatAppointment(contact.appointmentTime)}
                    </span>

                    <span className="contact-cell contact-cell--last">
                      {contact.lastCallAt ? relativeTime(contact.lastCallAt) : '—'}
                      <small>
                        {contact.callCount > 0
                          ? `${contact.callCount} call${contact.callCount === 1 ? '' : 's'} logged`
                          : 'No calls yet'}
                      </small>
                    </span>

                    <span className="contact-cell contact-cell--action">
                      <button
                        type="button"
                        className="icon-button icon-button--call"
                        onClick={(event) => {
                          event.stopPropagation();
                          onCallContact(contact);
                        }}
                        aria-label={`Call ${contact.name}`}
                        title={`Call ${contact.name}`}
                      >
                        <PhoneCall size={15} />
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div id="contact-detail-anchor" className="contact-detail-wrap">
          <ContactDetail
            contact={selectedContact}
            onCallContact={onCallContact}
            onUpdateContact={onUpdateContact}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default CrmView;
