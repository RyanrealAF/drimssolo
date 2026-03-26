# **App Name**: Rhythmify

## Core Features:

- Audio Upload Interface: Provide a user-friendly interface, supporting drag-and-drop or file selection, for uploading audio files (e.g., WAV, MP3).
- Secure Audio Storage: Ingest and securely store raw audio files in a Cloudflare R2 bucket (DRUM_AUDIO_VAULT) for backend processing and access.
- Client-Side Drum Analysis: Process the uploaded audio directly in the user's browser to identify and isolate kick, snare, and hi-hat components using signal processing algorithms.
- MIDI Event Extraction: Convert detected drum hits from the audio analysis into standard MIDI note events, including precise timing and velocity data.
- MIDI File Generation & Download: Construct a Type 0 MIDI file from the extracted drum events and provide a mechanism for users to download it for use in other applications.
- AI Rhythm Enhancement Tool: Leverage a generative AI tool to suggest and apply stylistic transformations, such as genre-based rhythmic quantization or feel adjustments, to the generated MIDI data.
- Original Audio Playback: Enable users to play back their original uploaded audio file within the application, offering a reference for the generated MIDI.

## Style Guidelines:

- The visual design employs a dark color scheme, inspired by the technical and creative aspects of sound and digital audio processing. The primary hue of indigo-blue (H=230) provides a sophisticated and energetic foundation. Primary elements and interactive components use a rich electric blue, contrasting against darker backgrounds. (#264DD9).
- The background color is a heavily desaturated dark blue-grey, maintaining visual continuity with the primary hue while ensuring content readability in a professional, focused environment. (#20232B).
- A vibrant cyan serves as an accent color (H=200, analogous to the primary), used sparingly for calls-to-action, highlights, and active states to guide user attention and add a touch of modern flair. (#52CBF5).
- The application uses 'Inter', a grotesque-style sans-serif font. Its modern, machined, and neutral aesthetic perfectly balances the technical nature of audio processing with clear, objective readability for all text elements.
- Clean, line-art style icons with a geometric touch should be used to represent audio, playback, upload/download functions, and MIDI symbols, maintaining clarity and consistency with the overall modern aesthetic.
- A minimalist and functional layout that prioritizes content and workflow. Key elements such as audio upload, processing status, and MIDI download options should be clearly demarcated and easily accessible, ensuring responsiveness across devices.
- Subtle, smooth animations and transitions for loading states, button feedback, and sequential steps in the audio processing pipeline will enhance the user experience without being distracting.