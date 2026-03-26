"use client"

import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from './ui/button';

interface AudioVisualizerProps {
  file: File | null;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ file }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setAudioUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [file]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const resetAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const onLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  return (
    <div className="w-full bg-secondary/20 border border-white/5 rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            size="icon"
            variant="primary"
            className="rounded-full w-12 h-12 shadow-lg glow-primary"
            onClick={togglePlay}
            disabled={!audioUrl}
          >
            {isPlaying ? <Pause className="fill-current" /> : <Play className="fill-current" />}
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="rounded-full"
            onClick={resetAudio}
            disabled={!audioUrl}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="text-right">
          <p className="text-xs text-muted-foreground uppercase font-semibold tracking-widest mb-1">Duration</p>
          <p className="text-lg font-mono tracking-tighter">
            {currentTime.toFixed(2)}s / {duration.toFixed(2)}s
          </p>
        </div>
      </div>

      <div className="h-12 w-full bg-black/20 rounded-lg overflow-hidden relative">
        <div 
          className="absolute inset-y-0 left-0 bg-primary/20 border-r-2 border-accent transition-all duration-100 ease-linear"
          style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-around px-4 opacity-30">
          {Array.from({ length: 40 }).map((_, i) => (
            <div 
              key={i} 
              className="w-1 bg-foreground/20 rounded-full" 
              style={{ height: `${Math.random() * 60 + 20}%` }}
            />
          ))}
        </div>
      </div>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={onTimeUpdate}
          onLoadedMetadata={onLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
          className="hidden"
        />
      )}
    </div>
  );
};
