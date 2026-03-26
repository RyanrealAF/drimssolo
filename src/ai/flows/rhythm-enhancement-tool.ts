'use server';
/**
 * @fileOverview A Genkit flow for enhancing drum MIDI rhythms using generative AI.
 *
 * - enhanceRhythm - A function that handles the rhythm enhancement process.
 * - RhythmEnhancementInput - The input type for the enhanceRhythm function.
 * - RhythmEnhancementOutput - The return type for the enhanceRhythm function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Utility functions for MIDI generation (adapted from src/core/AudioProcessor.ts)
// These are placed here for self-containment within the Genkit flow file.

/**
 * Converts a number to a variable-length quantity (VLQ) byte array for MIDI.
 */
function writeVarInt(value: number): number[] {
  let buffer = [value & 0x7F];
  while ((value >>= 7)) {
    buffer.unshift((value & 0x7F) | 0x80);
  }
  return buffer;
}

/**
 * Generates a MIDI Type 0 file buffer from a sorted array of MIDI events.
 *
 * @param events An array of MIDI events, sorted by time. Each event should have `time`, `note`, and `velocity`.
 * @returns A Uint8Array representing the MIDI file.
 */
function generateMidiBufferFromEvents(events: Array<{ time: number, note: number, velocity: number }>): Uint8Array {
  events.sort((a, b) => a.time - b.time); // Ensure events are sorted by time

  // Minimal MIDI File Structure (Format 0)
  // MThd (Header Chunk ID), Chunk Length (6), Format (0), Number of Tracks (1), Division (480 PPQ)
  const header = [0x4D, 0x54, 0x68, 0x64, 0x00, 0x00, 0x00, 0x06, 0x00, 0x00, 0x00, 0x01, 0x01, 0xE0];
  const trackHeader = [0x4D, 0x54, 0x72, 0x6B]; // MTrk (Track Chunk ID)
  const trackData: number[] = [];

  let lastTime = 0;
  const ticksPerBeat = 480; // Standard MIDI time division
  const bpm = 120; // Assume a standard BPM for converting seconds to MIDI ticks
  const ticksPerSecond = (ticksPerBeat * bpm) / 60; // Ticks per second

  for (const event of events) {
    const deltaSeconds = event.time - lastTime;
    const deltaTicks = Math.round(deltaSeconds * ticksPerSecond);

    trackData.push(...writeVarInt(deltaTicks)); // Delta time for this event
    trackData.push(0x99, event.note, event.velocity); // Note On event (Channel 10, typically percussion)

    // Add an immediate Note Off event (delta time 0) to ensure notes are short and distinct
    trackData.push(...writeVarInt(0));
    trackData.push(0x89, event.note, 0x00); // Note Off event (velocity 0)

    lastTime = event.time; // Update last time for the next delta calculation
  }

  // End of Track meta event
  trackData.push(...writeVarInt(0)); // Delta time for EOT (0)
  trackData.push(0xFF, 0x2F, 0x00);

  const trackLength = trackData.length;
  const trackLengthBuffer = [
    (trackLength >> 24) & 0xFF,
    (trackLength >> 16) & 0xFF,
    (trackLength >> 8) & 0xFF,
    trackLength & 0xFF
  ];

  return new Uint8Array([...header, ...trackHeader, ...trackLengthBuffer, ...trackData]);
}


const RhythmEnhancementInputSchema = z.object({
  midiEventsJson: z.string().describe(
    'A JSON string representing an array of MIDI drum events. ' +
    'Each event object must have "time" (number, in seconds), "note" (number, MIDI note number), ' +
    'and "velocity" (number, 0-127). Example: [{ "time": 0, "note": 36, "velocity": 100 }]'
  ),
  targetStyle: z.string().describe(
    'A description of the desired rhythmic style or genre to apply to the MIDI events. ' +
    'Examples: "tight hip-hop groove", "swing jazz feel", "heavy rock beat", "robotic and quantized".'
  ),
});
export type RhythmEnhancementInput = z.infer<typeof RhythmEnhancementInputSchema>;

// The LLM will return a JSON string of events, which then gets converted to base64 MIDI.
const EnhancedMidiEventsSchema = z.string().describe(
  'A JSON string representing the transformed array of MIDI drum events. ' +
  'Each event object must have "time" (number, in seconds), "note" (number, MIDI note number), ' +
  'and "velocity" (number, 0-127). Example: [{ "time": 0, "note": 36, "velocity": 100 }]'
);

const RhythmEnhancementOutputSchema = z.object({
  enhancedMidiData: z.string().describe(
    'The base64 encoded Type 0 MIDI file data, representing the enhanced drum pattern.'
  ),
});
export type RhythmEnhancementOutput = z.infer<typeof RhythmEnhancementOutputSchema>;

export async function enhanceRhythm(input: RhythmEnhancementInput): Promise<RhythmEnhancementOutput> {
  return rhythmEnhancementFlow(input);
}

const rhythmEnhancementPrompt = ai.definePrompt({
  name: 'rhythmEnhancementPrompt',
  input: { schema: RhythmEnhancementInputSchema },
  output: { schema: EnhancedMidiEventsSchema },
  prompt: `You are an expert music producer and rhythm specialist.
Your task is to take a given set of MIDI drum events and apply a specific rhythmic style transformation to them.

The input MIDI drum events are provided as a JSON string. Each event has 'time' (in seconds), 'note' (MIDI note number, 36=kick, 38=snare, 42=closed hat), and 'velocity' (0-127).
You need to adjust the 'time' and 'velocity' of these events to match the described 'targetStyle'.
You may also add or remove a small number of events if necessary to achieve the style, but focus primarily on timing and velocity adjustments.
Ensure the 'note' values remain consistent for the original drum sounds (e.g., kick remains kick, snare remains snare).

Return only the JSON string of the transformed MIDI drum events. Do not include any additional text, explanations, or formatting.

Input MIDI Events:
{{{midiEventsJson}}}

Target Style:
{{{targetStyle}}}

Transformed MIDI Events (JSON only):`,
});

const rhythmEnhancementFlow = ai.defineFlow(
  {
    name: 'rhythmEnhancementFlow',
    inputSchema: RhythmEnhancementInputSchema,
    outputSchema: RhythmEnhancementOutputSchema,
  },
  async (input) => {
    // Call the prompt to get the enhanced MIDI events as a JSON string
    const { output: enhancedMidiEventsJson } = await rhythmEnhancementPrompt(input);

    if (!enhancedMidiEventsJson) {
      throw new Error('Failed to get enhanced MIDI events from AI.');
    }

    let enhancedMidiEvents: Array<{ time: number, note: number, velocity: number }>;
    try {
      enhancedMidiEvents = JSON.parse(enhancedMidiEventsJson);
      // Basic validation to ensure it's an array of objects with expected properties
      if (!Array.isArray(enhancedMidiEvents) || enhancedMidiEvents.some(e => typeof e.time !== 'number' || typeof e.note !== 'number' || typeof e.velocity !== 'number')) {
          throw new Error('AI response was not a valid JSON array of MIDI events with expected properties.');
      }
    } catch (e) {
      console.error('Error parsing enhanced MIDI events JSON:', e);
      throw new Error('AI response was not a valid JSON array of MIDI events.');
    }

    // Convert the enhanced events back into a MIDI file buffer
    const midiBuffer = generateMidiBufferFromEvents(enhancedMidiEvents);

    // Base64 encode the MIDI buffer
    const enhancedMidiData = Buffer.from(midiBuffer).toString('base64');

    return { enhancedMidiData };
  }
);
