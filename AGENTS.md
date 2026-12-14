- 3D scenes live in src/components/Scenes.tsx and load via React.lazy inside <ClientOnly> (three.js is browser-only).
- Radio audio lives in the X post embedded by XPostEmbed in src/routes/index.tsx; there is no local audio stream.

- Keep the tropical diorama independent of turntable/audio state; its first rendered frame marks its wrapper with data-scene-ready for browser verification.
