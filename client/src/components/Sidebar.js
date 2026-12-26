import React from 'react';
import { BookOpen, ArrowUpRight, PhoneCall, Settings, Users } from 'lucide-react';
import BrandMark from './BrandMark';

const Sidebar = ({
  view,
  aboutOpen,
  onNavigate,
  onOpenAbout,
  onOpenSettings,
  contactCount = 0,
  dueCount = 0,
  assistantName = 'Angelina'
}) => {
  const isDialer = view === 'dialer' && !aboutOpen;
  const isCrm = view === 'crm' && !aboutOpen;

  return (
    <aside className="sidebar">
      <button type="button" className="sidebar-brand" onClick={() => onNavigate('dialer')} aria-label="Call Control home">
        <BrandMark size={38} />
        <span className="sidebar-brand-text">
          <span className="sidebar-brand-name">Call Control</span>
          <span className="sidebar-brand-sub">by Nikhil Lohia</span>
        </span>
      </button>

      <nav className="sidebar-nav" aria-label="Workspace navigation">
        <span className="sidebar-label">Workspace</span>
        <button
          type="button"
          className={`nav-item ${isDialer ? 'is-active' : ''}`}
          onClick={() => onNavigate('dialer')}
          aria-current={isDialer ? 'page' : undefined}
        >
          <PhoneCall size={17} />
          <span className="nav-item-label">Dialer</span>
          {isDialer && <span className="nav-active-marker" aria-hidden="true" />}
        </button>

        <button
          type="button"
          className={`nav-item ${isCrm ? 'is-active' : ''}`}
          onClick={() => onNavigate('crm')}
          aria-current={isCrm ? 'page' : undefined}
        >
          <Users size={17} />
          <span className="nav-item-label">Contacts</span>
          {dueCount > 0 && <span className="nav-count" title={`${dueCount} follow-ups due`}>{dueCount}</span>}
        </button>

        <span className="sidebar-label sidebar-label--second">Explore</span>
        <button
          type="button"
          className={`nav-item ${aboutOpen ? 'is-active' : ''}`}
          onClick={onOpenAbout}
          aria-current={aboutOpen ? 'page' : undefined}
        >
          <BookOpen size={17} />
          <span className="nav-item-label">About</span>
          <ArrowUpRight size={14} className="nav-external" />
        </button>
      </nav>

      <div className="sidebar-bottom">
        <div className="agent-card">
          <div className="agent-card-top">
            <span className="agent-dot" />
            <span>AI assistant on duty</span>
          </div>
          <strong>{assistantName}</strong>
          <p>Appointment follow-up · live steering</p>
          <button type="button" className="agent-card-link" onClick={() => onNavigate('dialer')}>
            Open dialer
            <ArrowUpRight size={13} />
          </button>
        </div>

        <button
          type="button"
          className="sidebar-settings"
          onClick={onOpenSettings}
          aria-label="Provider settings"
          title="Provider settings"
        >
          <Settings size={16} />
          Provider settings
        </button>

        <div className="sidebar-credit">
          <span>Portfolio project</span>
          <strong>{contactCount} contacts in workspace</strong>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
