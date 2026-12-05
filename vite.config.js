import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The Tauri CLI sets TAURI_ENV_PLATFORM while it builds the desktop app.
// The desktop app works offline and must not call home, so drop the tracker.
const desktop = !!process.env.TAURI_ENV_PLATFORM
const noTracker = {
  name: 'no-tracker-in-desktop',
  transformIndexHtml: (html) => html.replace(/\s*<script[^>]*analytics\.subnodes\.net[^>]*><\/script>/, ''),
}

export default defineConfig({
  plugins: [react(), tailwindcss(), desktop && noTracker],
})
