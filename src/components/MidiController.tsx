"use client"

import React, { useState } from 'react';
import { Download, Sparkles, Wand2, Music2, FileJson, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { DrumEvent } from '@/core/AudioProcessor';
import { enhanceRhythm } from '@/ai/flows/rhythm-enhancement-tool';

interface MidiControllerProps {
  events: DrumEvent[];
  midiBuffer: Uint8Array | null;
  onUpdateMidi: (newBuffer: Uint8Array) => void;
}

export const MidiController: React.FC<MidiControllerProps> = ({ events, midiBuffer, onUpdateMidi }) => {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [style, setStyle] = useState('tight hip-hop groove');
  const [success, setSuccess] = useState(false);

  const downloadMidi = () => {
    if (!midiBuffer) return;
    const blob = new Blob([midiBuffer], { type: 'audio/midi' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rhythmify-${Date.now()}.mid`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEnhance = async () => {
    if (!events.length) return;
    setIsEnhancing(true);
    try {
      const response = await enhanceRhythm({
        midiEventsJson: JSON.stringify(events),
        targetStyle: style
      });

      const binaryString = window.atob(response.enhancedMidiData);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      onUpdateMidi(bytes);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("AI Enhancement failed", error);
    } finally {
      setIsEnhancing(false);
    }
  };

  const kickCount = events.filter(e => e.note === 36).length;
  const snareCount = events.filter(e => e.note === 38).length;
  const hatCount = events.filter(e => e.note === 42).length;

  return (
    <div className="glass-panel rounded-2xl p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Music2 className="text-primary w-6 h-6" />
            MIDI Generation Results
          </h2>
          <p className="text-muted-foreground">Demuxing complete. {events.length} events identified.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="px-3 py-1 gap-1.5 font-medium">
            <div className="w-2 h-2 rounded-full bg-blue-500" /> Kick: {kickCount}
          </Badge>
          <Badge variant="secondary" className="px-3 py-1 gap-1.5 font-medium">
            <div className="w-2 h-2 rounded-full bg-red-500" /> Snare: {snareCount}
          </Badge>
          <Badge variant="secondary" className="px-3 py-1 gap-1.5 font-medium">
            <div className="w-2 h-2 rounded-full bg-yellow-500" /> Hats: {hatCount}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-white/5">
        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-widest text-accent">AI Rhythmic Polish</label>
            <p className="text-sm text-muted-foreground">Apply stylistic transformations using Generative AI to correct timing or shift the feel.</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={style} onValueChange={setStyle}>
              <SelectTrigger className="w-full sm:w-[240px] bg-secondary/50 border-white/10">
                <SelectValue placeholder="Select Style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tight hip-hop groove">Tight Hip-Hop</SelectItem>
                <SelectItem value="swing jazz feel">Swing Jazz</SelectItem>
                <SelectItem value="heavy rock beat">Heavy Rock</SelectItem>
                <SelectItem value="robotic and quantized">Perfect Quantize</SelectItem>
                <SelectItem value="loose lofi vibe">Loose Lo-Fi</SelectItem>
              </SelectContent>
            </Select>

            <Button
              className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90 glow-accent font-semibold"
              onClick={handleEnhance}
              disabled={isEnhancing}
            >
              {isEnhancing ? (
                <>
                  <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
                  Analyzing Pattern...
                </>
              ) : success ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Style Applied!
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Enhance Rhythm
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-center p-8 bg-black/20 rounded-xl border border-white/5 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
          
          <div className="text-center space-y-6 relative z-10">
            <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary/30 group-hover:scale-110 transition-transform">
              <Download className="text-primary w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold">Ready for Export</h3>
              <p className="text-xs text-muted-foreground uppercase font-mono">Format: Standard MIDI Type 0</p>
            </div>
            <Button
              variant="default"
              size="lg"
              className="w-full bg-primary text-white hover:bg-primary/90 rounded-full font-bold px-8 shadow-xl"
              onClick={downloadMidi}
            >
              Download MIDI File
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
