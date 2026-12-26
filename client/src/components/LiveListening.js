import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, Headphones, AlertCircle } from 'lucide-react';

const WAVE_BARS = [12, 22, 16, 28, 18, 24, 14];

function resampleInterleaved(input, channels, fromRate, toRate) {
  if (!input.length || !channels || !fromRate || !toRate || fromRate === toRate) {
    return input;
  }

  const inputFrames = Math.floor(input.length / channels);
  if (inputFrames <= 0) return input;

  const ratio = toRate / fromRate;
  const outputFrames = Math.max(1, Math.round(inputFrames * ratio));
  const output = new Float32Array(outputFrames * channels);

  for (let frame = 0; frame < outputFrames; frame += 1) {
    const sourcePosition = frame / ratio;
    const index0 = Math.min(inputFrames - 1, Math.floor(sourcePosition));
    const index1 = Math.min(inputFrames - 1, index0 + 1);
    const fraction = sourcePosition - index0;

    for (let channel = 0; channel < channels; channel += 1) {
      const sample0 = input[index0 * channels + channel] || 0;
      const sample1 = input[index1 * channels + channel] || 0;
      output[frame * channels + channel] = sample0 + (sample1 - sample0) * fraction;
    }
  }

  return output;
}

const LiveListening = ({ callData, assistantName = 'Angelina' }) => {
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [transcript, setTranscript] = useState([]);
  const [streamInfo, setStreamInfo] = useState(null);

  const audioContextRef = useRef(null);
  const audioNodeRef = useRef(null);
  const wsRef = useRef(null);
  const streamInfoRef = useRef({ sampleRate: 16000, channels: 2 });
  const streamErrorRef = useRef(false);
  const transcriptEndRef = useRef(null);

  const closeAudioContext = () => {
    const node = audioNodeRef.current;
    audioNodeRef.current = null;
    if (node) {
      try {
        node.port.postMessage({ audioData: new Float32Array(0) });
        node.disconnect();
      } catch (err) {
        // Ignore cleanup errors.
      }
    }

    const context = audioContextRef.current;
    audioContextRef.current = null;
    if (context && context.state !== 'closed') {
      context.close().catch(() => {});
    }
  };

  useEffect(() => {
    setTranscript([]);
    setError('');
    setStreamInfo(null);
    streamInfoRef.current = { sampleRate: 16000, channels: 2 };

    return () => {
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws) {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onerror = null;
        ws.onclose = null;
        try {
          ws.close();
        } catch (err) {
          // Ignore cleanup errors.
        }
      }
      closeAudioContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callData?.callId]);

  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollTop = transcriptEndRef.current.scrollHeight;
    }
  }, [transcript]);

  const updateTranscriptFromMessage = (rawEvent) => {
    let event;
    try {
      event = JSON.parse(rawEvent);
    } catch (err) {
      return;
    }

    if (!event || typeof event !== 'object') return;
    const message = event.message && typeof event.message === 'object' ? event.message : event;
    const type = message.type || event.type;

    if (type === 'start') {
      const sampleRate = Number(message.sampleRate) || 16000;
      const channels = Number(message.channels) || 2;
      streamInfoRef.current = { sampleRate, channels };
      if (audioNodeRef.current) {
        audioNodeRef.current.port.postMessage({ channels });
      }
      setStreamInfo({ sampleRate, channels, encoding: message.encoding || 'linear16' });
      return;
    }

    if (type === 'transcript' || (typeof type === 'string' && type.startsWith('transcript['))) {
      const role = message.role === 'assistant' || message.role === 'bot' ? 'assistant' : 'user';
      const text = typeof message.transcript === 'string' ? message.transcript.trim() : '';
      if (!text) return;
      const isFinal = message.transcriptType === 'final' || (typeof type === 'string' && type.includes('final'));

      setTranscript((previous) => {
        const next = [...previous];
        if (next.length > 0) {
          const last = next[next.length - 1];
          if (last.partial && last.role === role) {
            next[next.length - 1] = { role, text, partial: !isFinal };
            return next;
          }
        }

        if (isFinal && next.length > 0) {
          const last = next[next.length - 1];
          if (!last.partial && last.role === role && last.text === text) {
            return next;
          }
        }

        next.push({ role, text, partial: !isFinal });
        return next.slice(-80);
      });
      return;
    }

    if (type === 'conversation-update') {
      const conversation = message.messagesOpenAIFormatted || message.conversation || message.messages;
      if (!Array.isArray(conversation)) return;

      const items = conversation
        .map((item) => {
          if (!item || typeof item !== 'object') return null;
          const rawRole = item.role;
          const role = rawRole === 'assistant' || rawRole === 'bot'
            ? 'assistant'
            : rawRole === 'user'
              ? 'user'
              : null;
          if (!role) return null;

          let content = '';
          if (typeof item.content === 'string') {
            content = item.content;
          } else if (Array.isArray(item.content)) {
            content = item.content.map((part) => (part && part.text) || '').join('');
          } else if (typeof item.message === 'string') {
            content = item.message;
          }

          content = content.trim();
          if (!content) return null;
          return { role, text: content, partial: false };
        })
        .filter(Boolean);

      if (items.length > 0) {
        setTranscript(items.slice(-80));
      }
    }
  };

  const playAudioChunk = (arrayBuffer) => {
    const node = audioNodeRef.current;
    if (!node || !arrayBuffer || !arrayBuffer.byteLength) return;

    const int16 = new Int16Array(arrayBuffer);
    if (!int16.length) return;

    const channels = Math.max(1, streamInfoRef.current.channels || 2);
    const usableSamples = int16.length - (int16.length % channels);
    if (usableSamples <= 0) return;

    const float32 = new Float32Array(usableSamples);
    for (let i = 0; i < usableSamples; i += 1) {
      float32[i] = int16[i] / 32768;
    }

    const context = audioContextRef.current;
    const sourceRate = streamInfoRef.current.sampleRate || 16000;
    const output = context && context.sampleRate !== sourceRate
      ? resampleInterleaved(float32, channels, sourceRate, context.sampleRate)
      : float32;

    node.port.postMessage({ audioData: output });
  };

  const stopAudio = () => {
    const ws = wsRef.current;
    wsRef.current = null;
    if (ws) {
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      try {
        ws.close();
      } catch (err) {
        // Ignore close errors.
      }
    }
    closeAudioContext();
    setIsListening(false);
    setIsLoading(false);
  };

  const startAudio = async () => {
    if (wsRef.current) return;
    if (!callData?.listenUrl) {
      setError('Live audio is not available for this call.');
      return;
    }

    setIsLoading(true);
    setError('');
    streamErrorRef.current = false;
    streamInfoRef.current = { sampleRate: 16000, channels: 2 };

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      let context;
      try {
        context = new AudioContextClass({ sampleRate: 16000 });
      } catch (err) {
        context = new AudioContextClass();
      }

      if (context.state === 'suspended') {
        await context.resume();
      }

      await context.audioWorklet.addModule('/audioProcessor.js');

      const audioNode = new AudioWorkletNode(context, 'audio-processor', {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      });
      audioNode.port.postMessage({ channels: streamInfoRef.current.channels });
      audioNode.connect(context.destination);

      audioContextRef.current = context;
      audioNodeRef.current = audioNode;

      const ws = new WebSocket(callData.listenUrl);
      ws.binaryType = 'arraybuffer';
      wsRef.current = ws;

      ws.onopen = () => {
        if (wsRef.current !== ws) return;
        setIsListening(true);
        setIsLoading(false);
      };

      ws.onmessage = (event) => {
        if (wsRef.current !== ws) return;

        if (typeof event.data === 'string') {
          updateTranscriptFromMessage(event.data);
          return;
        }

        if (event.data instanceof ArrayBuffer) {
          playAudioChunk(event.data);
          return;
        }

        if (event.data instanceof Blob) {
          event.data.arrayBuffer().then((buffer) => {
            if (wsRef.current === ws) playAudioChunk(buffer);
          }).catch(() => {});
        }
      };

      ws.onerror = () => {
        if (wsRef.current !== ws) return;
        streamErrorRef.current = true;
        setError('Live audio connection failed. Make sure the call is still active, then try again.');
        setIsLoading(false);
      };

      ws.onclose = (event) => {
        if (wsRef.current !== ws) return;
        wsRef.current = null;
        closeAudioContext();
        setIsListening(false);
        setIsLoading(false);

        if (!streamErrorRef.current && !event.wasClean && event.code !== 1000 && event.code !== 1005) {
          const reason = event.reason ? `: ${event.reason}` : '';
          setError(`Live audio stream closed (${event.code}${reason}).`);
        }
      };
    } catch (err) {
      console.error('Error launching live audio:', err);
      setError('Failed to start audio stream: ' + err.message);
      stopAudio();
    }
  };

  const getRoleLabel = (role) => {
    if (role === 'assistant') return assistantName;
    return 'Caller';
  };

  return (
    <div className="card listen-card">
      <div className="listen-head">
        <div>
          <span className="eyebrow">Live monitoring</span>
          <h2 className="card-title">Call audio &amp; live transcript</h2>
        </div>

        <div className="listen-actions">
          <span className={`state-pill ${isListening ? 'state-pill--live' : ''}`}>
            <span className="status-dot" />
            {isListening ? 'Streaming' : isLoading ? 'Connecting' : 'Offline'}
          </span>
          {!isListening ? (
            <button
              onClick={startAudio}
              className="btn btn-primary"
              disabled={isLoading || !callData?.listenUrl}
            >
              <Play size={15} />
              {isLoading ? 'Connecting...' : 'Start monitoring'}
            </button>
          ) : (
            <button onClick={stopAudio} className="btn btn-secondary">
              <Square size={14} />
              Stop monitoring
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="banner banner--error" role="alert">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {isListening && (
        <div className="waveform" aria-hidden="true">
          {WAVE_BARS.map((height, i) => (
            <span
              key={i}
              className="waveform-bar"
              style={{ height: `${height}px`, animationDelay: `${i * 0.12}s` }}
            />
          ))}
          {streamInfo && (
            <span className="waveform-meta">
              {Math.round(streamInfo.sampleRate / 1000)} kHz · {streamInfo.channels === 1 ? 'mono' : 'stereo'}
            </span>
          )}
        </div>
      )}

      <div className="live-transcript">
        <div className="live-transcript-head">
          <h3>Live transcript</h3>
          <span className="hint">
            {transcript.length > 0 ? 'Updates in real time' : isListening ? 'Listening for speech…' : 'Start monitoring to hear audio and see the live transcript'}
          </span>
        </div>

        {transcript.length > 0 ? (
          <div className="transcript-list" ref={transcriptEndRef}>
            {transcript.map((item, index) => (
              <div
                key={`${item.role}-${index}`}
                className={`transcript-line transcript-line--${item.role} ${item.partial ? 'is-partial' : ''}`}
              >
                <span className="transcript-role">{getRoleLabel(item.role)}</span>
                <span className="transcript-text">{item.text}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="transcript-empty">No transcript yet.</div>
        )}
      </div>

      <p className="listen-note">
        <Headphones size={14} />
        Live audio and transcript stream from your provider over WebSocket. Use headphones for the best experience.
      </p>
    </div>
  );
};

export default LiveListening;
