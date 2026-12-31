import { lstatSync } from 'node:fs';
import { join } from 'node:path';

// Resolve once at build time. Optional artwork or captions alone never enable playback.
export function readShowreel(root) {
  function asset(extension) {
    const name = 'gamma-showreel.' + extension;
    const file = lstatSync(join(root, 'media', name), { throwIfNoEntry: false });
    return file?.isFile() && file.size > 0 ? '/media/' + name : undefined;
  }
  const url = asset('mp4');
  if (!url) return null;
  const poster = asset('webp');
  const captions = asset('tr.vtt');
  return { url, ...(poster && { poster }), ...(captions && { captions }) };
}
