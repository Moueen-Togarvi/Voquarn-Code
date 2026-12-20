import { useEffect, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import {
  type Props,
  Field,
  bytes,
  download,
  useFields,
  useURL,
  Actions,
} from "./core";
import { transform, type Product } from "./image-process";
const initial = {
  Width: "",
  Height: "",
  Top: "0",
  Left: "0",
  Quality: "80",
  Format: "WebP",
  Size: "32",
  Resize: "0",
  Colors: "8",
  Lighter: "No",
};
function Photo({ file, label }: { file: Blob; label: string }) {
  const url = useURL(file);
  return (
    <div className="vt-box text-center">
      <small>{label}</small>
      {url && (
        <img
          src={url}
          alt={label}
          className="mx-auto h-44 w-full object-contain"
        />
      )}
    </div>
  );
}
const presets: Record<string, string> = {
  Square: "1080x1080",
  Portrait: "1080x1350",
  Story: "1080x1920",
  Thumbnail: "1280x720",
  Landscape: "1200x630",
};
export default function Images({ tool: { id } }: Props) {
  const many = [81, 84, 85, 87, 99].includes(id),
    ai = id >= 90 && id <= 92;
  const types =
    id === 84
      ? ["image/jpeg"]
      : id === 85
        ? ["image/png"]
        : ["image/jpeg", "image/png", "image/webp"];
  const [files, setFiles] = useState<File[]>([]),
    [index, focus] = useState(0),
    [dim, dimensions] = useState([0, 0]),
    [locked, lock] = useState(true);
  const [products, save] = useState<Product[]>([]),
    [err, fail] = useState(""),
    [stage, progress] = useState("");
  const ref = useRef<AbortController | null>(null);
  useEffect(() => () => ref.current?.abort(), []);
  const { v, set, field } = useFields(initial);
  const file = files[index],
    out = products[index],
    busy = !!stage;
  function update(values: Partial<typeof initial>) {
    save([]);
    fail("");
    set({ ...v, ...values });
  }
  function clear() {
    ref.current?.abort();
    ref.current = null;
    progress("");
    fail("");
    save([]);
    setFiles([]);
    focus(0);
  }
  async function choose(list: File[]) {
    if (!list.length || busy) return;
    clear();
    const a = new AbortController();
    ref.current = a;
    try {
      progress("Reading images…");
      if (
        list.length > (many ? 12 : 1) ||
        list.some(
          (f) => !types.includes(f.type) || !f.size || f.size > 50000000,
        ) ||
        list.reduce((s, f) => s + f.size, 0) > 100000000
      )
        throw Error(
          "Check file type, count and size. Maximum 50 MB each, 100 MB total.",
        );
      const first = await createImageBitmap(list[0]);
      const w = first.width,
        h = first.height;
      first.close();
      a.signal.throwIfAborted();
      dimensions([w, h]);
      setFiles(list);
      set({
        ...initial,
        Width: String(id === 99 ? 1080 : w),
        Height: String(id === 99 ? 1080 : h),
        Format: [81, 84, 85].includes(id) ? "WebP" : "PNG",
      });
    } catch (e) {
      if (!a.signal.aborted)
        fail(e instanceof Error ? e.message : "Invalid image.");
    } finally {
      if (ref.current === a) progress("");
    }
  }
  async function run() {
    const a = new AbortController();
    ref.current = a;
    fail("");
    save([]);
    try {
      const results: Product[] = [];
      for (const [i, item] of files.entries()) {
        progress("Processing " + (i + 1) + " / " + files.length);
        const r = await transform(item, id, v, a.signal, (s) => {
          if (!a.signal.aborted) progress(s);
        });
        a.signal.throwIfAborted();
        results.push(r);
      }
      save(results);
    } catch (e) {
      if (!a.signal.aborted)
        fail(e instanceof Error ? e.message : "Could not process image.");
    } finally {
      if (ref.current === a) progress("");
    }
  }
  async function zip() {
    try {
      const { zipSync } = await import("fflate");
      const entries = await Promise.all(
        products.map(async (r, i) => [
          i + 1 + "-" + r.name,
          new Uint8Array(await r.blob.arrayBuffer()),
        ]),
      );
      download(
        new Blob([
          new Uint8Array(zipSync(Object.fromEntries(entries), { level: 0 })),
        ]),
        "voquarn-images.zip",
      );
    } catch {
      fail("Could not prepare ZIP. Download individually.");
    }
  }
  const [w, h] = dim;
  const needsSmall = (id === 91 && w * h > 1500000) || (ai && w * h > 20000000);
  const format = [81, 82, 83, 99].includes(id);
  return (
    <div className="vt-stack">
      {!file ? (
        <label
          className="vt-drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void choose(Array.from(e.dataTransfer.files));
          }}
        >
          <input
            type="file"
            disabled={busy}
            multiple={many}
            className="sr-only"
            accept={types.join(",")}
            onChange={(e) => {
              void choose(Array.from(e.target.files || []));
              e.target.value = "";
            }}
          />
          <Upload />
          Choose or drop {many ? "images" : "an image"}
          <small>
            {types.map((t) => t.slice(6)).join(", ")} · 50 MB each{" "}
            {many ? "· up to 12 files" : ""}
          </small>
        </label>
      ) : (
        <>
          <div className="vt-line">
            <strong className="truncate max-w-[75%]">{file.name}</strong>
            <button aria-label="Remove images" onClick={clear}>
              <X size={16} />
            </button>
          </div>
          {files.length > 1 && (
            <div className="vt-row">
              {files.map((f, i) => (
                <button
                  key={i}
                  aria-pressed={index === i}
                  onClick={() => focus(i)}
                >
                  Image {i + 1}
                </button>
              ))}
            </div>
          )}
          <div className={out && !out.text ? "vt-half" : ""}>
            <Photo
              file={file}
              label={
                "Original · " +
                bytes(file.size) +
                (index === 0 ? " · " + w + " × " + h : "")
              }
            />
            {out && !out.text && (
              <Photo
                file={out.blob}
                label={
                  "Result · " +
                  bytes(out.blob.size) +
                  " · " +
                  out.width +
                  " × " +
                  out.height
                }
              />
            )}
          </div>
        </>
      )}
      <fieldset
        disabled={busy}
        onChange={() => {
          save([]);
          fail("");
        }}
        className="vt-stack"
      >
        {id === 81 && (
          <div className="vt-row">
            <strong>Longest side</strong>
            {[
              "Original",
              "HD · 1280",
              "FHD · 1920",
              "QHD · 2560",
              "4K · 3840",
            ].map((s, i) => {
              const Resize = ["0", "1280", "1920", "2560", "3840"][i];
              return (
                <button
                  key={s}
                  aria-pressed={v.Resize === Resize}
                  onClick={() => update({ Resize })}
                >
                  {s}
                </button>
              );
            })}
          </div>
        )}
        {id === 99 && (
          <div className="vt-row">
            {Object.entries(presets).map(([k, s]) => (
              <button
                key={k}
                onClick={() => {
                  const [Width, Height] = s.split("x");
                  update({ Width, Height });
                }}
              >
                {k} · {s}
              </button>
            ))}
          </div>
        )}
        {[82, 83, 99].includes(id) && (
          <>
            <div className="vt-fields">
              {["Width", "Height"].map((k, i) => (
                <Field
                  key={k}
                  label={k + " (px)"}
                  type="number"
                  min={1}
                  value={v[k]}
                  change={(s) => {
                    const next: Record<string, string> = { [k]: s };
                    if (id === 82 && locked && w && s)
                      next[i ? "Width" : "Height"] = String(
                        Math.max(1, Math.round(+s * (i ? w / h : h / w))),
                      );
                    update(next);
                  }}
                />
              ))}
              {id === 83 && (
                <>
                  {field("Left", "number", 0)}
                  {field("Top", "number", 0)}
                </>
              )}
            </div>
            {id === 82 && (
              <label>
                <input
                  type="checkbox"
                  checked={locked}
                  onChange={(e) => {
                    lock(e.target.checked);
                    if (e.target.checked && w)
                      update({
                        Height: String(Math.round((+v.Width * h) / w)),
                      });
                  }}
                />
                Lock aspect ratio
              </label>
            )}
          </>
        )}
        {id === 87 &&
          field("Size", ["16", "32", "48", "64", "180", "192", "512"])}
        {[86, 89].includes(id) && field("Colors", ["4", "8", "12", "16"])}
        {format && (
          <div className="vt-row">
            <strong>Output</strong>
            {["WebP", "JPG", "PNG"].map((Format) => (
              <button
                key={Format}
                aria-pressed={v.Format === Format}
                onClick={() => update({ Format })}
              >
                {Format}
              </button>
            ))}
          </div>
        )}
        {(format || id === 84 || id === 85) && v.Format !== "PNG" && (
          <label>
            Quality · {v.Quality}%
            <input
              type="range"
              min={10}
              max={100}
              value={v.Quality}
              onChange={(e) => update({ Quality: e.target.value })}
            />
          </label>
        )}
        {ai && (
          <>
            <small>
              First use downloads about{" "}
              {id === 90 ? "19 MB" : id === 91 ? "15 MB" : "7 MB"}. Runs
              locally.{" "}
              {id === 91 ? "Maximum 1.5 MP input." : "Maximum 20 MP input."}
            </small>
            {file && (
              <label>
                <input
                  type="checkbox"
                  checked={v.Lighter === "Yes"}
                  onChange={(e) =>
                    update({ Lighter: e.target.checked ? "Yes" : "No" })
                  }
                />
                {needsSmall ? "Required for this file. " : ""}Use smaller copy
                (long edge up to {id === 91 ? 512 : 1400}px). Fine details may
                be lost.
              </label>
            )}
          </>
        )}
      </fieldset>
      {err && <p role="alert">{err}</p>}
      {busy ? (
        <div className="vt-row">
          <strong role="status">{stage}</strong>
          <button
            onClick={() => {
              ref.current?.abort();
              progress("");
            }}
          >
            Cancel
          </button>
        </div>
      ) : out ? (
        <>
          {out.text && (
            <>
              <pre>{out.text.slice(0, 6000)}</pre>
              {id === 89 && (
                <div className="vt-row">
                  {out.text.split("\n").map((c) => (
                    <span key={c} style={{ borderBottom: "10px solid " + c }}>
                      {c}
                    </span>
                  ))}
                </div>
              )}
              <Actions name={out.name} text={out.text} />
            </>
          )}
          {!out.text && (
            <div className="vt-row">
              <button
                className="primary"
                onClick={() => download(out.blob, out.name)}
              >
                Download {out.name.split(".").pop()?.toUpperCase()}
              </button>
              {products.length > 1 && (
                <button onClick={zip}>Download ZIP</button>
              )}
              <strong>
                {Math.abs((1 - out.blob.size / file.size) * 100).toFixed(1)}%{" "}
                {out.blob.size <= file.size ? "smaller" : "larger"}
              </strong>
            </div>
          )}
        </>
      ) : (
        <button
          className="primary"
          disabled={!file || (needsSmall && v.Lighter !== "Yes")}
          onClick={run}
        >
          {[
            "Compress images",
            "Resize image",
            "Apply crop",
            "Convert to WebP",
            "Convert to WebP",
            "Trace SVG",
            "Create PNG icons",
            "Encode image",
            "Extract palette",
            "Remove background",
            "Upscale 3×",
            "Read English text",
          ][id - 81] || "Resize for social"}
        </button>
      )}
    </div>
  );
}
