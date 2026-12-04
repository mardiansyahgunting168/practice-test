const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Link to a page directory, e.g. href('akuntansi-manajemen/latihan/'). */
export function href(path = ''): string {
  const dir = path.replace(/^\/+/, '');
  // The Capacitor WebView only serves explicit files (see astro.config.mjs).
  return base + dir + (__ANDROID__ ? 'index.html' : '');
}
