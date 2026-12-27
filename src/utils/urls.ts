const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix local URLs once; leave external URLs and same-page anchors unchanged. */
export function withBase(url: string): string {
  if (!url.startsWith('/') || url.startsWith('//') || !base) return url;
  if (url === base || url.startsWith(`${base}/`)) return url;
  return `${base}${url}`;
}

export function withoutBase(pathname: string): string {
  if (base && (pathname === base || pathname.startsWith(`${base}/`))) {
    return pathname.slice(base.length) || '/';
  }
  return pathname;
}
