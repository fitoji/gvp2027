- 3D scenes live in src/components/Scenes.tsx and load via React.lazy inside <ClientOnly> (three.js is browser-only).
- Radio audio plays through the HLS proxy in src/lib/radio.ts, controlled by PlayerBar in src/components/PlayerBar.tsx; VITE_RADIO_STREAM_URL overrides the default proxy endpoint.
- The X post stays embedded in src/routes/index.tsx via XPostEmbed; the audio player is separate from it.

- Keep the tropical diorama independent of turntable/audio state; its first rendered frame marks its wrapper with data-scene-ready for browser verification.
