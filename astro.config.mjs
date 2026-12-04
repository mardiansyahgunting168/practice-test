// @ts-check
import { defineConfig } from 'astro/config';

// TARGET=android builds the bundle that Capacitor ships inside the APK.
// The WebView serves it from the root and only resolves explicit file paths,
// so links there must end in "index.html" (see src/lib/links.ts).
const android = process.env.TARGET === 'android';

export default defineConfig({
  site: 'https://mardiansyahgunting168.github.io',
  base: android ? '/' : '/practice-test',
  trailingSlash: 'always',
  vite: {
    define: { __ANDROID__: JSON.stringify(android) },
  },
});
