"use client"

import React, { useState, useCallback } from 'react';
import { UploadZone } from '@/components/UploadZone';
import { AudioVisualizer } from '@/components/AudioVisualizer';
import { MidiController } from '@/components/MidiController';
import { DrumDemuxer, DrumEvent } from '@/core/AudioProcessor';
import { AudioLines, Waves, Disc, Info } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Toaster } from '@/components/ui/toaster';
import { useToast } from '@/hooks/use-toast';

export default function Rhythmify() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [events, setEvents] = useState<DrumEvent[]>([]);
  const [midiBuffer, setMidiBuffer] = useState<Uint8Array | null>(null);
  const { toast } = useToast();

  const handleFileSelect = useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setIsProcessing(true);
    setEvents([]);
    setMidiBuffer(null);

    const demuxer = new DrumDemuxer();
    try {
      const { midiBuffer: buffer, events: detectedEvents } = await demuxer.processAudio(selectedFile);
      setMidiBuffer(buffer);
      setEvents(detectedEvents);
      
      toast({
        title: "Demux Successful",
        description: `Extracted ${detectedEvents.length} rhythmic events from your audio loop.`,
      });
    } catch (error) {
      console.error("Signal processing error:", error);
      toast({
        variant: "destructive",
        title: "Signal Processing Error",
        description: "We couldn't decode this audio file. Please try a different format like WAV or MP3.",
      });
    } finally {
      setIsProcessing(false);
    }
  }, [toast]);

  const handleMidiUpdate = (newBuffer: Uint8Array) => {
    setMidiBuffer(newBuffer);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-white/5">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest border border-primary/20">
            <AudioLines className="w-3.5 h-3.5" />
            Edge Signal Processing
          </div>
          <h1 className="text-5xl font-extrabold tracking-tighter text-white">
            Rhythm<span className="text-primary italic">ify</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl">
            Transform any drum recording into precise MIDI data. Use AI-driven enhancement to polish the groove for your next production.
          </p>
        </div>

        <div className="hidden lg:flex gap-12 text-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold text-accent">
              <Waves className="w-4 h-4" /> Frequency Isolation
            </div>
            <p className="text-muted-foreground">Multiband FFT Analysis</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold text-accent">
              <Disc className="w-4 h-4" /> MIDI Generation
            </div>
            <p className="text-muted-foreground">Type 0 Standard Export</p>
          </div>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <section className="lg:col-span-7 space-y-8">
          <UploadZone 
            onFileSelect={handleFileSelect} 
            isProcessing={isProcessing} 
          />
          
          {file && (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Source Reference</h3>
                <Badge variant="outline" className="text-[10px] border-white/10 uppercase font-mono">Input: {file.name}</Badge>
              </div>
              <AudioVisualizer file={file} />
            </div>
          )}
        </section>

        <aside className="lg:col-span-5 space-y-8">
          {midiBuffer ? (
            <MidiController 
              events={events} 
              midiBuffer={midiBuffer} 
              onUpdateMidi={handleMidiUpdate}
            />
          ) : (
            <Card className="bg-secondary/20 border-white/5 border-dashed rounded-2xl h-full min-h-[400px] flex items-center justify-center">
              <CardContent className="text-center p-12 space-y-6">
                <div className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center mx-auto opacity-50">
                  <Info className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-muted-foreground">Awaiting Input</h3>
                  <p className="text-sm text-muted-foreground max-w-[240px] mx-auto">
                    Once you upload a drum loop, we'll analyze the frequencies and generate MIDI events here.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </aside>
      </main>

      <footer className="pt-24 pb-8 text-center text-xs text-muted-foreground border-t border-white/5">
        <div className="flex items-center justify-center gap-6 mb-6">
          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" /> Signal Processing Active</div>
          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-primary rounded-full" /> MIDI Engine Ready</div>
          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 bg-muted rounded-full" /> R2 Storage Connected</div>
        </div>
        <p>&copy; {new Date().getFullYear()} Rhythmify. All Rights Reserved. Professional Grade Drum Demuxing.</p>
      </footer>
      <Toaster />
    </div>
  );
}
