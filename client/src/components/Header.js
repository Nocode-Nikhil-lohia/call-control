import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Link2, Settings } from 'lucide-react';
import BrandMark from './BrandMark';
import { initialsFor } from '../utils/format';

const PROVIDER_ORDER = ['vapi', 'retell', 'custom'];

const Header = ({
  providerState,
  activeProviderId,
  onSelectProvider,
  onOpenSettings,
  view,
  hubspot,
  onOpenCrm,
  onOpenHubspot
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const providers = PROVIDER_ORDER
    .map((id) => providerState?.providers?.[id])
    .filter(Boolean);

  const activeProvider =
    providerState?.providers?.[activeProviderId] || providers[0] || null;

  const isConfigured = Boolean(activeProvider?.configured);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <button type="button" className="topbar-mobile-brand" onClick={onOpenCrm} aria-label="Call Control">
            <BrandMark size={28} />
            <span>Call Control</span>
          </button>
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <span className="breadcrumbs-root">Workspace</span>
            <ChevronRight size={13} aria-hidden="true" />
            <strong>{view === 'crm' ? 'Contacts & follow-ups' : 'Dialer'}</strong>
          </nav>
        </div>

        <div className="topbar-right">
          <button
            type="button"
            className={`crm-status-pill ${hubspot?.connected ? 'is-live' : ''}`}
            onClick={view === 'crm' ? onOpenHubspot : onOpenCrm}
            title={hubspot?.connected ? 'HubSpot is connected' : 'Local CRM demo mode — connect HubSpot in Contacts'}
          >
            <span className="crm-status-dot" aria-hidden="true" />
            <Link2 size={14} />
            <span>{hubspot?.connected ? 'HubSpot connected' : 'Local CRM'}</span>
          </button>

          <div className="provider-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="provider-button"
              onClick={() => setIsOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={isOpen}
            >
              <span className="provider-avatar">
                {initialsFor(activeProvider?.name)}
              </span>
              <span className="provider-button-text">
                <span className="provider-button-label">
                  {activeProvider?.name || 'Provider'}
                </span>
                <span className="provider-button-status">
                  <span
                    className={`status-dot ${
                      isConfigured ? 'status-dot--success' : 'status-dot--warning'
                    }`}
                  />
                  {isConfigured ? 'Connected' : 'Setup required'}
                </span>
              </span>
              <ChevronDown
                size={16}
                className={`provider-chevron ${isOpen ? 'provider-chevron--open' : ''}`}
              />
            </button>

            {isOpen && (
              <div className="provider-menu" role="menu">
                <div className="provider-menu-label">Active provider</div>

                {providers.map((provider) => {
                  const isActive = provider.id === activeProviderId;
                  return (
                    <button
                      key={provider.id}
                      type="button"
                      role="menuitem"
                      className={`provider-menu-item ${isActive ? 'is-active' : ''}`}
                      onClick={() => {
                        setIsOpen(false);
                        if (provider.configured) {
                          onSelectProvider(provider.id);
                        } else {
                          onOpenSettings(provider.id);
                        }
                      }}
                    >
                      <span className="provider-avatar provider-avatar--sm">
                        {initialsFor(provider.name)}
                      </span>
                      <span className="provider-menu-item-text">
                        <span className="provider-menu-item-name">{provider.name}</span>
                        <span className="provider-menu-item-status">
                          {provider.configured
                            ? isActive
                              ? 'Connected'
                              : 'Configured'
                            : 'Setup required'}
                        </span>
                      </span>
                      {isActive && provider.configured && (
                        <Check size={15} className="provider-menu-check" />
                      )}
                    </button>
                  );
                })}

                <div className="provider-menu-divider" />

                <button
                  type="button"
                  role="menuitem"
                  className="provider-menu-item provider-menu-manage"
                  onClick={() => {
                    setIsOpen(false);
                    onOpenSettings(activeProviderId || 'vapi');
                  }}
                >
                  <Settings size={15} />
                  Manage providers
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
