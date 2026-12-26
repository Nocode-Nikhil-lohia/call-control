import React, { useEffect, useState } from 'react';
import { AlertCircle, Info, Loader2, Phone, PhoneCall, PhoneOutgoing, UserRound, X } from 'lucide-react';
import { initialsFor, isDemoPlaceholderPhone } from '../utils/format';

const CallForm = ({
  onCallInitiated,
  isCallActive,
  assistantName = 'Angelina',
  transferNumber = '',
  presetContact = null,
  onClearPreset
}) => {
  const [formData, setFormData] = useState({
    phoneNumber: '',
    customerName: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const presetContactId = presetContact?.id;
  const presetPhone = presetContact?.phone;
  const presetName = presetContact?.name;

  useEffect(() => {
    if (presetContactId) {
      setFormData({
        phoneNumber: presetPhone || '',
        customerName: presetName || ''
      });
    }
  }, [presetContactId, presetPhone, presetName]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleClear = () => {
    setFormData({ phoneNumber: '', customerName: '' });
    setError('');
    if (onClearPreset) onClearPreset();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.phoneNumber.trim()) {
      setError('Phone number is required.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/initiate-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phoneNumber: formData.phoneNumber.trim(),
          customerName: formData.customerName.trim() || 'Unknown'
        })
      });

      const data = await response.json();

      if (data.success) {
        onCallInitiated({
          callId: data.callId,
          listenUrl: data.listenUrl,
          controlUrl: data.controlUrl,
          status: data.status,
          assistantId: data.assistantId,
          phoneNumber: formData.phoneNumber.trim(),
          customerName: formData.customerName.trim(),
          contactId: presetContact?.id || null
        });

        setFormData({
          phoneNumber: '',
          customerName: ''
        });
        if (onClearPreset) onClearPreset();
      } else {
        setError(data.error || 'Failed to initiate call.');
      }
    } catch (err) {
      console.error('Error initiating call:', err);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const demoPhoneWarning = presetContact && isDemoPlaceholderPhone(formData.phoneNumber);

  return (
    <section className="card call-form-card">
      <div className="panel-head">
        <span className="panel-icon" aria-hidden="true">
          <PhoneOutgoing size={17} />
        </span>
        <div>
          <span className="eyebrow">New call</span>
          <h2 className="card-title">Start an outbound call</h2>
        </div>
      </div>
      <p className="card-subtitle">
        Dial any number, or pick a follow-up from your CRM. {assistantName} takes it from there.
      </p>

      {presetContact && (
        <div className="preset-chip">
          <span className="avatar avatar--sm">{initialsFor(presetContact.name)}</span>
          <span className="preset-chip-text">
            <strong>{presetContact.name}</strong>
            <small>{presetContact.company || 'CRM contact'}</small>
          </span>
          <button
            type="button"
            className="preset-chip-clear"
            onClick={handleClear}
            aria-label="Clear selected contact"
            disabled={isLoading || isCallActive}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="phoneNumber" className="form-label">
            Phone number
          </label>
          <div className="input-shell">
            <Phone size={15} className="input-shell-icon" aria-hidden="true" />
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              placeholder="+91 98765 43210"
              className="form-input form-input--with-icon"
              autoComplete="tel"
              disabled={isLoading || isCallActive}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="customerName" className="form-label">
            Recipient name
            <span className="form-optional">Optional</span>
          </label>
          <div className="input-shell">
            <UserRound size={15} className="input-shell-icon" aria-hidden="true" />
            <input
              type="text"
              id="customerName"
              name="customerName"
              value={formData.customerName}
              onChange={handleInputChange}
              placeholder="Aarav Mehta"
              className="form-input form-input--with-icon"
              autoComplete="name"
              disabled={isLoading || isCallActive}
            />
          </div>
        </div>

        {demoPhoneWarning && (
          <div className="banner banner--info" role="status">
            <Info size={15} />
            <span>Demo placeholder number. Edit it to a real number before dialing.</span>
          </div>
        )}

        {error && (
          <div className="banner banner--error" role="alert">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-block btn-lg"
          disabled={isLoading || isCallActive}
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="spin" />
              Connecting...
            </>
          ) : isCallActive ? (
            'Call in progress'
          ) : (
            <>
              <PhoneCall size={16} />
              {presetContact ? `Call ${presetContact.name.split(' ')[0]}` : 'Start call'}
            </>
          )}
        </button>

        {isCallActive ? (
          <p className="form-note">End the current call before starting another one.</p>
        ) : (
          <p className="form-note">
            {assistantName} introduces herself · transfer to {transferNumber || 'your operator'} when needed
          </p>
        )}
      </form>
    </section>
  );
};

export default CallForm;
