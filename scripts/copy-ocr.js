/** Copies the text-reading engine from node_modules, so the page works without other servers. */
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createRequire } from 'node:module';
const need = createRequire(import.meta.url), to = 'public/ocr/';
mkdirSync(to, { recursive: true });
cpSync('node_modules/tesseract.js/dist/worker.min.js', `${to}worker.min.js`);
const nested = 'node_modules/tesseract.js/node_modules/tesseract.js-core';
const core = existsSync(nested) ? nested : dirname(need.resolve('tesseract.js-core/package.json'));
for (const f of readdirSync(core)) if (/^tesseract-core.*lstm\.wasm\.js$/.test(f)) cpSync(`${core}/${f}`, to + f);
cpSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', `${to}eng.traineddata.gz`);
