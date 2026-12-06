import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'out', 'telly-demo.mp4');

const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts'), publicDir: path.join(root, 'public')});
const composition = await selectComposition({serveUrl, id: 'TellyDemo'});
console.log(`Rendering ${composition.durationInFrames} frames (${(composition.durationInFrames / composition.fps).toFixed(1)} s)…`);

let reported = -1;
await renderMedia({
  serveUrl,
  composition,
  codec: 'h264',
  crf: 18,
  imageFormat: 'jpeg',
  jpegQuality: 92,
  outputLocation: output,
  onProgress: ({progress}) => {
    const tenth = Math.floor(progress * 10);
    if (tenth > reported) {
      reported = tenth;
      console.log(`${tenth * 10}%`);
    }
  },
});
console.log(`Wrote ${output}`);
