- 3D scenes live in src/components/Scenes.tsx and load via React.lazy inside <ClientOnly> (three.js is browser-only).
- Radio stream URL is the STREAM_URL constant in src/routes/index.tsx.

- Keep the tropical diorama independent of turntable/audio state; its first rendered frame marks its wrapper with data-scene-ready for browser verification.
