export interface DrumEvent {
  time: number;
  note: number;
  velocity: number;
}

export class DrumDemuxer {
  private audioCtx: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioCtx;
  }

  public async processAudio(file: File): Promise<{ midiBuffer: Uint8Array; events: DrumEvent[] }> {
    const context = this.getContext();
    const arrayBuffer = await file.arrayBuffer();
    const audioBuffer = await context.decodeAudioData(arrayBuffer);
    
    const [kicks, snares, hats] = await Promise.all([
      this.isolateBand(audioBuffer, 'lowpass', 150),
      this.isolateBand(audioBuffer, 'bandpass', 1000, 2),
      this.isolateBand(audioBuffer, 'highpass', 5000)
    ]);

    const kickEvents = this.detectOnsets(kicks, 36, 0.4); 
    const snareEvents = this.detectOnsets(snares, 38, 0.4); 
    const hatEvents = this.detectOnsets(hats, 42, 0.2); 

    const allEvents = [...kickEvents, ...snareEvents, ...hatEvents].sort((a, b) => a.time - b.time);
    const midiBuffer = this.generateMidiBuffer(allEvents);

    return { midiBuffer, events: allEvents };
  }

  private async isolateBand(buffer: AudioBuffer, type: BiquadFilterType, freq: number, q: number = 1): Promise<Float32Array> {
    const offlineCtx = new OfflineAudioContext(1, buffer.length, buffer.sampleRate);
    const source = offlineCtx.createBufferSource();
    source.buffer = buffer;

    const filter = offlineCtx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;

    source.connect(filter);
    filter.connect(offlineCtx.destination);
    source.start(0);

    const renderedBuffer = await offlineCtx.startRendering();
    return renderedBuffer.getChannelData(0);
  }

  private detectOnsets(channelData: Float32Array, midiNote: number, threshold: number): DrumEvent[] {
    const events: DrumEvent[] = [];
    const windowSize = 1024;
    let isPeak = false;
    const sampleRate = this.getContext().sampleRate;

    for (let i = 0; i < channelData.length; i += windowSize) {
      let maxAmplitude = 0;
      for (let j = 0; j < windowSize && (i + j) < channelData.length; j++) {
        const amp = Math.abs(channelData[i + j]);
        if (amp > maxAmplitude) maxAmplitude = amp;
      }

      if (maxAmplitude > threshold && !isPeak) {
        events.push({
          time: i / sampleRate,
          note: midiNote,
          velocity: Math.min(127, Math.floor(maxAmplitude * 127))
        });
        isPeak = true;
      } else if (maxAmplitude < threshold * 0.5) {
        isPeak = false;
      }
    }
    return events;
  }

  public generateMidiBuffer(events: DrumEvent[]): Uint8Array {
    const sortedEvents = [...events].sort((a, b) => a.time - b.time);
    
    const header = [0x4D, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06, 0x00, 0x00, 0x00, 0x01, 0x01, 0xE0];
    const trackHeader = [0x4D, 0x54, 0x72, 0x6B];
    const trackData: number[] = [];
    
    let lastTime = 0;
    const ticksPerBeat = 480;
    const bpm = 120;
    const ticksPerSecond = (ticksPerBeat * bpm) / 60;

    for (const event of sortedEvents) {
      const deltaSeconds = event.time - lastTime;
      const deltaTicks = Math.max(0, Math.round(deltaSeconds * ticksPerSecond));
      
      trackData.push(...this.writeVarInt(deltaTicks));
      trackData.push(0x99, event.note, event.velocity); 
      
      trackData.push(0x00); 
      trackData.push(0x89, event.note, 0x00); 
      
      lastTime = event.time;
    }

    trackData.push(0x00, 0xFF, 0x2F, 0x00); 
    
    const trackLength = trackData.length;
    const trackLengthBuffer = [
      (trackLength >> 24) & 0xFF,
      (trackLength >> 16) & 0xFF,
      (trackLength >> 8) & 0xFF,
      trackLength & 0xFF
    ];

    return new Uint8Array([...header, ...trackHeader, ...trackLengthBuffer, ...trackData]);
  }

  private writeVarInt(value: number): number[] {
    let buffer = [value & 0x7F];
    while ((value >>= 7)) {
      buffer.unshift((value & 0x7F) | 0x80);
    }
    return buffer;
  }
}
