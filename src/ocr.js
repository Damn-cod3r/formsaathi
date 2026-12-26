import { createWorker } from 'tesseract.js';
/** Reads text from a photo inside the browser. The photo is not uploaded. */
const BASE = new URL('./ocr/', document.baseURI).href;
export async function readPhoto(file, progress) {
  const worker = await createWorker('eng', 1, { workerPath: `${BASE}worker.min.js`, corePath: BASE, langPath: BASE, workerBlobURL: false, logger: (m) => { if (m.status === 'recognizing text') progress(Math.round(m.progress * 100)); } });
  try { return (await worker.recognize(await shrink(file))).data.text; } finally { await worker.terminate(); }
}
/** Phone photos are huge. 2000 pixels is enough and much faster. */
async function shrink(file) {
  const image = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 2000 / Math.max(image.width, image.height)), c = document.createElement('canvas');
  c.width = Math.round(image.width * k); c.height = Math.round(image.height * k); c.getContext('2d').drawImage(image, 0, 0, c.width, c.height); image.close();
  return c;
}
