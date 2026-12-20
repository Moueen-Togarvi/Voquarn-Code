import { mkdir, copyFile, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const root = "public/tool-runtime/";
await mkdir(root, { recursive: true });
for (const path of [
  "onnxruntime-web/dist/ort.wasm.min.js",
  "onnxruntime-web/dist/ort-wasm-simd-threaded.mjs",
  "onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
]) {
  await copyFile("node_modules/" + path, root + path.split("/").pop());
}
const models = [
  [
    "sr.onnx",
    "https://media.githubusercontent.com/media/onnx/models/main/validated/vision/super_resolution/sub_pixel_cnn_2016/model/super-resolution-10.onnx",
    "85f36ff88cc504a24af5e0602148bc56a8aa09a58eca8c0da2756f3e8186035e",
  ],
  [
    "u2netp.onnx",
    "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx",
    "309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8",
  ],
];
for (const [file, url, hash] of models) {
  const valid = (b) => createHash("sha256").update(b).digest("hex") === hash;
  if (await readFile(root + file).then(valid, () => false)) continue;
  const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!response.ok || !valid(bytes))
    throw Error("Model unavailable or failed integrity check: " + file);
  await writeFile(root + file, bytes);
}
