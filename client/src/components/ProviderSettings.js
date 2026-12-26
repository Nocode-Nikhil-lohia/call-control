import React, { useEffect, useState } from 'react';
import { AlertCircle, Lock, X } from 'lucide-react';

const PROVIDER_ORDER = ['vapi', 'retell', 'custom'];

const PROVIDER_META = {
  vapi: {
    name: 'Vapi',
    description: 'Connect a Vapi assistant for outbound calls, live listening, and real-time call control.'
  },
  retell: {
    name: 'Retell',
    description: 'Store your Retell workspace credentials. Live call control is not supported for Retell yet.'
  },
  custom: {
    name: 'Custom',
    description: 'Connect a Vapi-compatible API endpoint using your own base URL, phone number ID, and assistant ID.'
  }
};

const PROVIDER_FIELDS = {
  vapi: [
    {
      key: 'apiKey',
      label: 'API key',
      type: 'password',
      placeholder: 'Enter your private API key',
      secret: true,
      required: true
    },
    {
      key: 'phoneNumberId',
      label: 'Phone number ID',
      placeholder: 'Phone number ID',
      required: true
    },
    {
      key: 'assistantId',
      label: 'Assistant ID',
      placeholder: 'Assistant ID',
      required: true
    },
    {
      key: 'apiBaseUrl',
      label: 'API base URL',
      placeholder: 'https://api.vapi.ai',
      required: true
    }
  ],
  retell: [
    {
      key: 'apiKey',
      label: 'API key',
      type: 'password',
      placeholder: 'Enter your Retell API key',
      secret: true,
      required: true
    },
    {
      key: 'fromNumber',
      label: 'From number',
      placeholder: '+1 555 123 4567',
      required: true
    },
    {
      key: 'agentId',
      label: 'Agent ID',
      placeholder: 'Retell agent ID',
      required: true
    },
    {
      key: 'apiBaseUrl',
      label: 'API base URL',
      placeholder: 'https://api.retellai.com',
      required: true
    }
  ],
  custom: [
    {
      key: 'name',
      label: 'Provider name',
      placeholder: 'Custom provider',
      required: false
    },
    {
      key: 'apiBaseUrl',
      label: 'API base URL',
      placeholder: 'https://api.example.com',
      required: true
    },
    {
      key: 'apiKey',
      label: 'API key',
      type: 'password',
      placeholder: 'Enter your API key',
      secret: true,
      required: true
    },
    {
      key: 'phoneNumberId',
      label: 'Phone number ID',
      placeholder: 'Phone number ID',
      required: true
    },
    {
      key: 'assistantId',
      label: 'Assistant ID',
      placeholder: 'Assistant ID',
      required: true
    }
  ]
};

const ProviderSettings = ({
  open,
  initialProvider,
  providerState,
  onClose,
  onSave
}) => {
  const [selected, setSelected] = useState('vapi');
  const [values, setValues] = useState({});
  const [apiKey, setApiKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const startId =
      initialProvider && PROVIDER_ORDER.includes(initialProvider)
        ? initialProvider
        : providerState?.active || 'vapi';
    setSelected(startId);
    setError('');
    setIsSaving(false);
  }, [open, initialProvider, providerState?.active]);

  useEffect(() => {
    if (!open) return;

    const provider = providerState?.providers?.[selected];
    const nextValues = {};

    PROVIDER_FIELDS[selected].forEach((field) => {
      if (field.key === 'apiKey') return;
      nextValues[field.key] = provider?.[field.key] || '';
    });

    setValues(nextValues);
    setApiKey('');
    setError('');
  }, [open, selected, providerState]);

  if (!open) return null;

  const provider = providerState?.providers?.[selected];
  const fields = PROVIDER_FIELDS[selected];

  const handleFieldChange = (key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      const payload = { ...values };
      if (apiKey.trim()) payload.apiKey = apiKey.trim();

      await onSave(selected, payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save provider settings.');
      setIsSaving(false);
    }
  };

  return (
    <div className="drawer-layer">
      <div className="drawer-backdrop" onClick={onClose} />

      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="provider-settings-title"
      >
        <div className="drawer-head">
          <div>
            <span className="eyebrow">Configuration</span>
            <h2 className="drawer-title" id="provider-settings-title">
              Provider settings
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close provider settings"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="provider-tabs" role="tablist" aria-label="Provider">
            {PROVIDER_ORDER.map((id) => {
              const meta = PROVIDER_META[id];
              const item = providerState?.providers?.[id];
              const isSelected = selected === id;

              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`provider-tab ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelected(id)}
                >
                  <span
                    className={`status-dot ${
                      item?.configured ? 'status-dot--success' : ''
                    }`}
                  />
                  {meta.name}
                </button>
              );
            })}
          </div>

          <p className="provider-description">{PROVIDER_META[selected].description}</p>

          {error && (
            <div className="banner banner--error" role="alert">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <form id="provider-settings-form" className="form-stack" onSubmit={handleSubmit}>
            {fields.map((field) => {
              const isSecret = Boolean(field.secret);
              const hasStoredKey = isSecret && Boolean(provider?.apiKeyHint);
              const inputValue = isSecret ? apiKey : values[field.key] || '';

              return (
                <div className="form-group" key={field.key}>
                  <label className="form-label" htmlFor={`provider-${field.key}`}>
                    {field.label}
                    {!field.required && (
                      <span className="form-optional">Optional</span>
                    )}
                  </label>
                  <input
                    id={`provider-${field.key}`}
                    name={field.key}
                    type={field.type || 'text'}
                    className="form-input"
                    value={inputValue}
                    onChange={(event) =>
                      isSecret
                        ? setApiKey(event.target.value)
                        : handleFieldChange(field.key, event.target.value)
                    }
                    placeholder={
                      isSecret && hasStoredKey
                        ? 'Leave blank to keep the current key'
                        : field.placeholder
                    }
                    autoComplete={isSecret ? 'new-password' : 'off'}
                    required={field.required && !hasStoredKey}
                    disabled={isSaving}
                  />
                  {isSecret && hasStoredKey && (
                    <p className="field-help">
                      Saved key: {provider.apiKeyHint}. Leave blank to keep it.
                    </p>
                  )}
                </div>
              );
            })}
          </form>

          <p className="provider-security-note">
            <Lock size={13} />
            Credentials are stored on your server. API keys are never sent back to the browser.
          </p>
        </div>

        <div className="drawer-foot">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="provider-settings-form"
            className="btn btn-primary"
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save & use provider'}
          </button>
        </div>
      </aside>
    </div>
  );
};

export default ProviderSettings;
