const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Link to a page directory, e.g. href('akuntansi-manajemen/latihan/'). */
export function href(path = ''): string {
  return base + path.replace(/^\/+/, '');
}
