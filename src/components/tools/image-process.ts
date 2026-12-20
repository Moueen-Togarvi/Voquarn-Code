import type { Data } from "./core";
export type Product = {
  blob: Blob;
  name: string;
  text?: string;
  width: number;
  height: number;
};
export function canvas(width: number, height: number) {
  if (
    ![width, height].every(
      (n) => Number.isInteger(n) && n >= 1 && n <= 10000,
    ) ||
    width * height > 20000000
  )
    throw Error("Use whole dimensions up to 10,000 px and 20 megapixels.");
  const el = document.createElement("canvas");
  el.width = width;
  el.height = height;
  const ctx = el.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw Error("Canvas unavailable.");
  ctx.imageSmoothingQuality = "high";
  return ctx;
}
async function inference(
  id: number,
  src: HTMLCanvasElement,
  signal: AbortSignal,
  progress: (s: string) => void,
) {
  const image = await createImageBitmap(src);
  signal.throwIfAborted();
  const worker = new Worker("/image-inference.js");
  try {
    return await new Promise<Blob>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), {
        once: true,
      });
      worker.onerror = () => reject(Error("Model worker unavailable."));
      worker.onmessage = ({ data }) =>
        data.progress
          ? progress(data.progress)
          : data.error
            ? reject(Error(data.error))
            : resolve(data.blob);
      worker.postMessage({ id, image }, [image]);
    });
  } finally {
    worker.terminate();
  }
}
export async function transform(
  file: File,
  id: number,
  v: Data,
  signal: AbortSignal,
  progress: (s: string) => void,
): Promise<Product> {
  const img = await createImageBitmap(file);
  try {
    const w = img.width,
      h = img.height;
    const stem = file.name.replace(/\.[^.]+$/, "").slice(0, 100) + "-voquarn";
    function result(
      blob: Blob,
      ext: string,
      width = w,
      height = h,
      text?: string,
    ) {
      return { blob, name: stem + "." + ext, width, height, text };
    }
    if (id === 88) {
      const text = await new Promise<string>((resolve, reject) => {
        const f = new FileReader();
        f.onload = () => resolve(String(f.result));
        f.onerror = reject;
        f.readAsDataURL(file);
      });
      return result(new Blob([text]), "txt", w, h, text);
    }
    const cap =
      id === 86
        ? 800
        : id === 89
          ? 180
          : id >= 90 && id <= 92 && v.Lighter === "Yes"
            ? id === 91
              ? 512
              : 1400
            : id === 81
              ? Number(v.Resize)
              : 0;
    const scale = cap ? Math.min(1, cap / Math.max(w, h)) : 1;
    let W = Math.max(1, Math.round(w * scale)),
      H = Math.max(1, Math.round(h * scale));
    let x = 0,
      y = 0,
      sw = w,
      sh = h;
    if ([82, 83, 99].includes(id)) {
      W = Number(v.Width);
      H = Number(v.Height);
    }
    if (id === 83) {
      x = +v.Left;
      y = +v.Top;
      sw = W;
      sh = H;
      if (
        !Number.isInteger(x) ||
        !Number.isInteger(y) ||
        x < 0 ||
        y < 0 ||
        x + W > w ||
        y + H > h
      )
        throw Error("Keep the crop inside the image.");
    }
    if (id === 87) {
      W = H = +v.Size;
    }
    if (id === 99) {
      if (w / h > W / H) {
        sw = (h * W) / H;
        x = (w - sw) / 2;
      } else {
        sh = (w * H) / W;
        y = (h - sh) / 2;
      }
    }
    if (id === 91 && W * H > 1500000)
      throw Error("Use a smaller copy for 3× output, up to 1.5 MP input.");
    const ctx = canvas(W, H);
    const fmt = id === 84 || id === 85 ? "WebP" : id === 87 ? "PNG" : v.Format;
    if (fmt === "JPG" && id < 90) {
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, W, H);
    }
    if (id === 87) {
      const ratio = W / Math.max(w, h);
      ctx.drawImage(
        img,
        (W - w * ratio) / 2,
        (H - h * ratio) / 2,
        w * ratio,
        h * ratio,
      );
    } else ctx.drawImage(img, x, y, sw, sh, 0, 0, W, H);
    signal.throwIfAborted();
    if (id === 90 || id === 91) {
      const blob = await inference(id, ctx.canvas, signal, progress);
      const factor = id === 91 ? 3 : 1;
      return result(blob, "png", W * factor, H * factor);
    }
    if (id === 92) {
      const { createWorker } = await import("tesseract.js");
      const base = location.origin + "/tool-runtime/";
      const worker = await createWorker("eng", 1, {
        workerPath: base + "worker.min.js",
        workerBlobURL: false,
        corePath: base + "tesseract-core-lstm.wasm.js",
        langPath: base.slice(0, -1),
        logger: (m) =>
          progress(m.status + " " + Math.round(m.progress * 100) + "%"),
      });
      try {
        signal.throwIfAborted();
        const { data } = await Promise.race([
          worker.recognize(ctx.canvas),
          new Promise<never>((_, reject) =>
            signal.addEventListener("abort", () => reject(signal.reason), {
              once: true,
            }),
          ),
        ]);
        if (!data.text.trim())
          throw Error("No English text recognized. Try a clearer photo.");
        return result(new Blob([data.text]), "txt", W, H, data.text);
      } finally {
        await worker.terminate();
      }
    }
    if (id === 89 || id === 86) {
      const image = ctx.getImageData(0, 0, W, H);
      if (id === 86) {
        const tracer = (await import("imagetracerjs")).default;
        const svg = tracer.imagedataToSVG(image, {
          numberofcolors: +v.Colors,
          pathomit: 4,
        });
        return result(new Blob([svg], { type: "image/svg+xml" }), "svg", W, H);
      }
      const map = new Map<string, number>();
      for (let i = 0; i < image.data.length; i += 4) {
        if (image.data[i + 3] < 100) continue;
        const color =
          "#" +
          Array.from(image.data.slice(i, i + 3), (n) =>
            n.toString(16).padStart(2, "0"),
          ).join("");
        map.set(color, (map.get(color) || 0) + 1);
      }
      const text = [...map]
        .sort((a, b) => b[1] - a[1])
        .slice(0, +v.Colors)
        .map(([k]) => k)
        .join("\n");
      if (!text) throw Error("Image has no opaque colors.");
      return result(new Blob([text]), "txt", W, H, text);
    }
    const mime = "image/" + (fmt === "JPG" ? "jpeg" : fmt.toLowerCase());
    const blob = await new Promise<Blob | null>((resolve) =>
      ctx.canvas.toBlob(resolve, mime, +v.Quality / 100),
    );
    if (!blob || blob.type !== mime)
      throw Error("This browser cannot encode " + fmt + ".");
    return result(blob, fmt.toLowerCase(), W, H);
  } finally {
    img.close();
  }
}
