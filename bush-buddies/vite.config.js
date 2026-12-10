import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const projectId = env.VITE_FIREBASE_PROJECT_ID || 'demo-bush-buddies';

  return {
    plugins: [react(), tailwindcss()],
    server: {
      // Mirrors the Firebase Hosting rewrite for /api/** during local dev.
      proxy: {
        '/api/auth/discord': {
          target: `http://127.0.0.1:5001/${projectId}/us-central1/discordAuth`,
          rewrite: () => '',
        },
      },
    },
  };
});
