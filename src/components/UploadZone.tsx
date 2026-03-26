"use client"

import React, { useState, useCallback } from 'react';
import { Upload, Music, FileAudio, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('audio/')) {
      setSelectedFile(files[0]);
      onFileSelect(files[0]);
    }
  }, [onFileSelect]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
      onFileSelect(files[0]);
    }
  };

  return (
    <div
      className={cn(
        "relative group cursor-pointer transition-all duration-300 ease-in-out border-2 border-dashed rounded-2xl p-12 text-center",
        isDragging ? "border-accent bg-accent/10" : "border-primary/30 hover:border-primary/60 bg-secondary/30",
        isProcessing && "pointer-events-none opacity-50"
      )}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        type="file"
        accept="audio/*"
        onChange={handleInputChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={isProcessing}
      />
      
      <div className="flex flex-col items-center gap-4">
        <div className={cn(
          "w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-500",
          isDragging ? "scale-110 bg-accent/20 text-accent" : "bg-primary/20 text-primary group-hover:scale-105"
        )}>
          {selectedFile ? (
            <FileAudio className="w-10 h-10" />
          ) : (
            <Upload className="w-10 h-10" />
          )}
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold tracking-tight">
            {selectedFile ? selectedFile.name : "Drop your drum loops here"}
          </h3>
          <p className="text-muted-foreground max-w-xs mx-auto">
            {selectedFile 
              ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Audio detected` 
              : "Support for WAV, MP3, and AIFF. We'll demux it into MIDI for you."}
          </p>
        </div>

        {!selectedFile && (
          <div className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium transition-colors hover:bg-primary/90">
            Browse Files
          </div>
        )}
      </div>

      {isProcessing && (
        <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px] rounded-2xl flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium">Processing Audio Signal...</p>
          </div>
        </div>
      )}
    </div>
  );
};
