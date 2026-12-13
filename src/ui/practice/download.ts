export function downloadDataUrl(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url; a.download = filename.replace(/[\\/:*?"<>|]+/g, '-');
  document.body.appendChild(a); a.click(); a.remove();
}
