/* global ort, importScripts */
importScripts("/tool-runtime/ort.wasm.min.js");
ort.env.wasm.wasmPaths = self.location.origin + "/tool-runtime/";
ort.env.wasm.numThreads = 1;
function luma(d, p) {
  return 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
}
async function upscale(image, run) {
  const { width: w, height: h } = image,
    ctx = new OffscreenCanvas(w * 3, h * 3).getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, w * 3, h * 3);
  const src = new OffscreenCanvas(w, h).getContext("2d");
  src.drawImage(image, 0, 0);
  const data = src.getImageData(0, 0, w, h).data;
  const tile = 208;
  let i = 0;
  for (let y = 0; y < h; y += tile)
    for (let x = 0; x < w; x += tile) {
      // Give each tile an eight-pixel margin so internal edges have context.
      const input = new Float32Array(224 * 224);
      for (let j = 0; j < input.length; j++) {
        const px = Math.min(w - 1, Math.max(0, x + (j % 224) - 8)),
          py = Math.min(h - 1, Math.max(0, y + Math.floor(j / 224) - 8));
        input[j] = luma(data, (py * w + px) * 4) / 255;
      }
      const output = await run(input, [1, 1, 224, 224]);
      const patch = ctx.getImageData(
        x * 3,
        y * 3,
        Math.min(w - x, tile) * 3,
        Math.min(h - y, tile) * 3,
      );
      for (let k = 0; k < patch.data.length; k += 4) {
        const offset =
          (Math.floor(k / 4 / patch.width) + 24) * 672 +
          ((k / 4) % patch.width) +
          24;
        const delta = output[offset] * 255 - luma(patch.data, k);
        for (let c = 0; c < 3; c++) patch.data[k + c] += delta;
      }
      ctx.putImageData(patch, x * 3, y * 3);
      self.postMessage({
        progress:
          "Enhancing tile " +
          ++i +
          " of " +
          Math.ceil(w / tile) * Math.ceil(h / tile),
      });
    }
  return ctx.canvas.convertToBlob();
}
async function cutout(image, run) {
  const { width: w, height: h } = image,
    small = new OffscreenCanvas(320, 320).getContext("2d");
  small.drawImage(image, 0, 0, 320, 320);
  const mask = small.getImageData(0, 0, 320, 320),
    n = 320 * 320,
    input = new Float32Array(3 * n);
  let peak = 1;
  for (let i = 0; i < mask.data.length; i++)
    if (i % 4 !== 3) peak = Math.max(peak, mask.data[i]);
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 3; c++)
      input[c * n + i] =
        (mask.data[4 * i + c] / peak - [0.485, 0.456, 0.406][c]) /
        [0.229, 0.224, 0.225][c];
  self.postMessage({ progress: "Separating subject…" });
  const scores = await run(input, [1, 3, 320, 320]);
  for (let i = 0; i < n; i++) mask.data[4 * i + 3] = scores[i] * 255;
  small.putImageData(mask, 0, 0);
  const ctx = new OffscreenCanvas(w, h).getContext("2d");
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(small.canvas, 0, 0, w, h);
  return ctx.canvas.convertToBlob();
}
self.onmessage = async ({ data: { image, id } }) => {
  try {
    const response = await fetch(
      "/tool-runtime/" + (id === 90 ? "u2netp" : "sr") + ".onnx",
    );
    if (!response.ok) throw Error("Model unavailable");
    const bytes = new Uint8Array(await response.arrayBuffer());
    self.postMessage({ progress: "Starting local model…" });
    const session = await ort.InferenceSession.create(bytes, {
      executionProviders: ["wasm"],
    });
    async function run(input, shape) {
      const result = await session.run({
        [session.inputNames[0]]: new ort.Tensor("float32", input, shape),
      });
      return result[session.outputNames[0]].data;
    }
    const blob = await (id === 90 ? cutout : upscale)(image, run);
    await session.release();
    self.postMessage({ blob });
  } catch (e) {
    self.postMessage({
      error:
        "Local inference failed. Try a smaller image or a browser with WebAssembly SIMD. " +
        e.message,
    });
  } finally {
    image.close();
  }
};
