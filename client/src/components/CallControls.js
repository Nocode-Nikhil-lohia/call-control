import React, { useEffect, useState } from 'react';
import {
  Plus,
  Mic,
  MicOff,
  Play,
  PhoneOff,
  PhoneForwarded,
  Send,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const SUCCESS_MESSAGES = {
  say: 'Message queued for the assistant to speak.',
  'add-message': 'Context added to the conversation.',
  transfer: 'Transfer initiated. The call is being handed off.',
  takeover: 'Transferring the caller to your phone. You can take over the conversation there.',
  'mute-assistant': 'Assistant muted.',
  'unmute-assistant': 'Assistant unmuted.',
  'say-first-message': 'Initial greeting replayed.',
  'end-call': 'Call ended.'
};

const CallControls = ({ callData, defaultTransferNumber = '', onCallEnded }) => {
  const [sayMessage, setSayMessage] = useState('');
  const [addMessageContent, setAddMessageContent] = useState('');
  const [addMessageRole, setAddMessageRole] = useState('system');
  const [triggerResponse, setTriggerResponse] = useState(true);
  const [transferNumber, setTransferNumber] = useState(defaultTransferNumber || '');
  const [transferMessage, setTransferMessage] = useState('Transferring your call now.');
  const [isLoading, setIsLoading] = useState({});
  const [submitted, setSubmitted] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setTransferNumber((previous) => previous || defaultTransferNumber || '');
  }, [defaultTransferNumber]);

  const sendControlRequest = async (payload, actionType) => {
    setIsLoading((prev) => ({ ...prev, [actionType]: true }));
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/control-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          callId: callData.callId,
          controlUrl: callData.controlUrl,
          ...payload
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(SUCCESS_MESSAGES[actionType] || 'Command sent successfully.');
        setTimeout(() => setSuccess(''), 5000);

        if (actionType === 'say') setSayMessage('');
        if (actionType === 'add-message') setAddMessageContent('');
        if (actionType === 'transfer' || actionType === 'takeover') {
          setTransferNumber(defaultTransferNumber || '');
          setTransferMessage('Transferring your call now.');
          setSubmitted('transfer');
          setTimeout(() => setSubmitted(''), 10000);
          setTimeout(() => onCallEnded?.(), 2500);
        }
        if (actionType === 'end-call') {
          setSubmitted('end-call');
          setTimeout(() => onCallEnded?.(), 1200);
        }
      } else {
        setError(data.error || 'Failed to run action.');
      }
    } catch (err) {
      console.error(`Error with ${actionType}:`, err);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading((prev) => ({ ...prev, [actionType]: false }));
    }
  };

  const handleSay = () => {
    if (!sayMessage.trim()) return;
    sendControlRequest({
      type: 'say',
      content: sayMessage.trim(),
      endCallAfterSpoken: false,
      interruptAssistantEnabled: true
    }, 'say');
  };

  const handleAddMessage = () => {
    if (!addMessageContent.trim()) return;
    sendControlRequest({
      type: 'add-message',
      message: { role: addMessageRole, content: addMessageContent.trim() },
      triggerResponseEnabled: triggerResponse
    }, 'add-message');
  };

  const handleTransfer = () => {
    if (!transferNumber.trim()) return;
    const payload = {
      type: 'transfer',
      destination: {
        type: 'number',
        number: transferNumber.trim()
      }
    };
    if (transferMessage.trim()) payload.content = transferMessage.trim();
    sendControlRequest(payload, 'transfer');
  };

  const handleTakeOver = () => {
    const destinationNumber = (defaultTransferNumber || transferNumber || '').trim();
    if (!destinationNumber) {
      setError('No operator transfer number is configured.');
      return;
    }
    sendControlRequest({
      type: 'transfer',
      destination: {
        type: 'number',
        number: destinationNumber
      },
      content: "I'm connecting you to a team member now."
    }, 'takeover');
  };

  const handleAssistantControl = (controlType) => {
    sendControlRequest({ type: 'control', control: controlType }, controlType);
  };

  const handleEndCall = () => {
    sendControlRequest({ type: 'end-call' }, 'end-call');
  };

  const actionDisabled = (key) => Boolean(isLoading[key]);

  return (
    <div className="card controls-card">
      <div className="card-head">
        <span className="eyebrow">Live controls</span>
        <h2 className="card-title">Conversation controls</h2>
      </div>

      {success && (
        <div className="banner banner--success" role="status">
          <CheckCircle2 size={15} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="banner banner--error" role="alert">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <div className="control-grid">
        <section className="control-block">
          <h3>Speak to caller</h3>
          <p className="hint">Have the assistant say a message right now.</p>
          <input
            type="text"
            value={sayMessage}
            onChange={(e) => setSayMessage(e.target.value)}
            placeholder="Enter a message..."
            className="form-input"
            aria-label="Message for the assistant to speak"
            disabled={actionDisabled('say')}
          />
          <button
            onClick={handleSay}
            className="btn btn-primary btn-block"
            disabled={!sayMessage.trim() || actionDisabled('say')}
          >
            <Send size={15} />
            {isLoading.say ? 'Sending...' : 'Say message'}
          </button>
        </section>

        <section className="control-block">
          <h3>Add context</h3>
          <p className="hint">Add a system, user or assistant message to the conversation.</p>
          <select
            value={addMessageRole}
            onChange={(e) => setAddMessageRole(e.target.value)}
            className="form-select"
            aria-label="Message role"
            disabled={actionDisabled('add-message')}
          >
            <option value="system">System message</option>
            <option value="user">User message</option>
            <option value="assistant">Assistant message</option>
          </select>
          <input
            type="text"
            value={addMessageContent}
            onChange={(e) => setAddMessageContent(e.target.value)}
            placeholder="Context to inject..."
            className="form-input"
            aria-label="Context message to inject"
            disabled={actionDisabled('add-message')}
          />
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={triggerResponse}
              onChange={(e) => setTriggerResponse(e.target.checked)}
              disabled={actionDisabled('add-message')}
            />
            <span>Assistant responds immediately</span>
          </label>
          <button
            onClick={handleAddMessage}
            className="btn btn-secondary btn-block"
            disabled={!addMessageContent.trim() || actionDisabled('add-message')}
          >
            <Plus size={15} />
            {isLoading['add-message'] ? 'Adding...' : 'Inject message'}
          </button>
        </section>

        <section className="control-block">
          <h3>Take over call</h3>
          <p className="hint">
            Transfer the caller to your phone ({defaultTransferNumber || 'operator number'}) so you can speak with them directly.
          </p>
          <button
            onClick={handleTakeOver}
            className="btn btn-primary btn-block"
            disabled={!defaultTransferNumber || actionDisabled('takeover') || submitted === 'transfer'}
          >
            <PhoneForwarded size={15} />
            {isLoading.takeover ? 'Transferring...' : 'Take over call'}
          </button>
        </section>

        <section className="control-block">
          <h3>Transfer call</h3>
          <p className="hint">Warm transfer with an optional spoken announcement.</p>
          <input
            type="tel"
            value={transferNumber}
            onChange={(e) => setTransferNumber(e.target.value)}
            placeholder="Destination number (+91...)"
            className="form-input"
            aria-label="Transfer destination number"
            disabled={actionDisabled('transfer')}
          />
          <input
            type="text"
            value={transferMessage}
            onChange={(e) => setTransferMessage(e.target.value)}
            placeholder="Transfer announcement"
            className="form-input"
            aria-label="Transfer announcement"
            disabled={actionDisabled('transfer')}
          />
          <button
            onClick={handleTransfer}
            className="btn btn-secondary btn-block"
            disabled={!transferNumber.trim() || actionDisabled('transfer') || submitted === 'transfer'}
          >
            <PhoneForwarded size={15} />
            {isLoading.transfer ? 'Transferring...' : 'Transfer call'}
          </button>
        </section>

        <section className="control-block">
          <h3>Assistant audio</h3>
          <p className="hint">Mute the assistant or replay the opening greeting.</p>
          <div className="button-row">
            <button
              onClick={() => handleAssistantControl('mute-assistant')}
              className="btn btn-secondary"
              disabled={actionDisabled('mute-assistant')}
            >
              <MicOff size={15} />
              Mute
            </button>
            <button
              onClick={() => handleAssistantControl('unmute-assistant')}
              className="btn btn-secondary"
              disabled={actionDisabled('unmute-assistant')}
            >
              <Mic size={15} />
              Unmute
            </button>
          </div>
          <button
            onClick={() => handleAssistantControl('say-first-message')}
            className="btn btn-secondary btn-block"
            disabled={actionDisabled('say-first-message')}
          >
            <Play size={15} />
            Replay greeting
          </button>
        </section>
      </div>

      <div className="end-call-row">
        <div>
          <h3>End call</h3>
          <p className="hint">Disconnect the caller immediately.</p>
        </div>
        <button
          onClick={handleEndCall}
          className="btn btn-danger"
          disabled={actionDisabled('end-call') || submitted === 'end-call'}
        >
          <PhoneOff size={15} />
          {isLoading['end-call'] ? 'Ending...' : 'End call'}
        </button>
      </div>
    </div>
  );
};

export default CallControls;
