import { defineConfig } from 'vite';
import { reactRouter } from '@react-router/dev/vite'; // For React Router
import tailwindcss from '@tailwindcss/vite'; // For Tailwind CSS
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [
    reactRouter(), // Add the React Router plugin
    tailwindcss(), // Add the Tailwind CSS plugin
    tsconfigPaths(), // Add the TypeScript paths plugin
  ],
  define: {
    // Ensure React runs in development mode for dev builds
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development'),
  },
  build: {
    // Ensure proper React production build
    rollupOptions: {
      external: [],
    },
  },
});