const MAX_BYTES = 180; // file systems allow 255 bytes; leaves room for the extension and a browser's " (1)"

/** Turns a title into a file name that reads the same, in any script: only characters that file systems refuse are changed. */
export function fileNameFrom(title: string, fallback = 'worksheet'): string {
  const clean = title.normalize('NFC')
    .replace(/[\u0000-\u001f\u007f\s]+/g, ' ')
    .replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '') // invisible direction marks
    .replace(/[\\/:]+/g, '-')
    .replace(/[*?"<>|]+/g, '');
  const enc = new TextEncoder();
  let out = '', bytes = 0;
  for (const ch of clean.replace(/^[\s.]+/, '')) {
    bytes += enc.encode(ch).length;
    if (bytes > MAX_BYTES) break;
    out += ch;
  }
  return out.replace(/[\s.]+$/, '') || fallback;
}
