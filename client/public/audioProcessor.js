class AudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Float32Array(0);
    this.channels = 2;

    this.port.onmessage = (event) => {
      const data = event.data || {};

      if (typeof data.channels === 'number' && data.channels > 0) {
        this.channels = Math.max(1, Math.min(2, data.channels));
      }

      if (data.audioData && data.audioData.length) {
        const incoming = data.audioData instanceof Float32Array
          ? data.audioData
          : new Float32Array(data.audioData);
        const next = new Float32Array(this.buffer.length + incoming.length);
        next.set(this.buffer, 0);
        next.set(incoming, this.buffer.length);
        this.buffer = next;
      }
    };
  }

  process(inputs, outputs) {
    const output = outputs[0];
    if (!output || !output[0]) return true;

    const frames = output[0].length;
    const outChannels = output.length;
    const inChannels = this.channels;
    const needed = frames * inChannels;

    for (let c = 0; c < outChannels; c += 1) {
      const channel = output[c];
      if (!channel) continue;

      if (inChannels === 1) {
        for (let i = 0; i < frames; i += 1) {
          channel[i] = this.buffer[i] || 0;
        }
      } else {
        const sourceChannel = Math.min(c, inChannels - 1);
        for (let i = 0; i < frames; i += 1) {
          const index = i * inChannels + sourceChannel;
          channel[i] = index < this.buffer.length ? this.buffer[index] : 0;
        }
      }
    }

    if (this.buffer.length > 0) {
      this.buffer = this.buffer.slice(Math.min(needed, this.buffer.length));
    }

    return true;
  }
}

registerProcessor('audio-processor', AudioProcessor);
