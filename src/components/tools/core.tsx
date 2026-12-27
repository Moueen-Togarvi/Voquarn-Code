import { useState, useEffect } from "react";
import { Copy, Download, Check } from "lucide-react";
import type { Tool } from "@/lib/tools-catalog";
export type Props = { tool: Tool };
export type Data = Record<string, string>;
export function Field({
  label,
  value,
  change,
  options,
  type = "text",
  min,
  max,
  step,
}: {
  label: string;
  value: string;
  change: (s: string) => void;
  options?: string[];
  type?: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <label>
      {label}
      {options ? (
        <select value={value} onChange={(e) => change(e.target.value)}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea value={value} onChange={(e) => change(e.target.value)} />
      ) : (
        <input
          type={type}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => change(e.target.value)}
        />
      )}
    </label>
  );
}
export function useFields(initial: Data) {
  const [v, set] = useState(initial);
  function field(
    key: string,
    options?: string[] | string,
    min?: number,
    max?: number,
    step?: number,
  ) {
    return (
      <Field
        key={key}
        label={key}
        value={v[key] ?? ""}
        change={(s) => set((prev) => ({ ...prev, [key]: s }))}
        options={Array.isArray(options) ? options : undefined}
        type={typeof options === "string" ? options : undefined}
        min={min}
        max={max}
        step={step}
      />
    );
  }
  return { v, set, field };
}
export function bytes(n: number) {
  return n < 1024
    ? n + " B"
    : n < 1048576
      ? (n / 1024).toFixed(1) + " KB"
      : (n / 1048576).toFixed(2) + " MB";
}
export function download(data: string | Blob, name: string) {
  const url = URL.createObjectURL(
      typeof data === "string"
        ? new Blob([data], { type: "text/plain;charset=utf-8" })
        : data,
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = name.replace(/[^\p{L}\p{N}_. -]/gu, "_");
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function Actions({ text, name }: { text: string; name: string }) {
  const [msg, status] = useState("");
  return (
    <div className="vt-actions">
      <button
        disabled={!text}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            status("Copied");
          } catch {
            status("Select the text and copy manually.");
          }
          setTimeout(() => status(""), 2400);
        }}
      >
        {msg === "Copied" ? <Check size={15} /> : <Copy size={15} />}Copy
      </button>
      <button disabled={!text} onClick={() => download(text, name)}>
        <Download size={15} />
        Download .{name.split(".").pop()}
      </button>
      <small role="status">{msg}</small>
    </div>
  );
}
export function Result({ text, name }: { text: string; name: string }) {
  return (
    <div>
      <pre>{text}</pre>
      <Actions text={text} name={name} />
    </div>
  );
}
export function Frame({ html }: { html: string }) {
  return (
    <iframe
      title="Live preview"
      sandbox=""
      referrerPolicy="no-referrer"
      className="vt-preview"
      srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none'"><style>body{font:16px/1.5 system-ui;overflow-wrap:anywhere;padding:12px}pre{white-space:pre-wrap}a{pointer-events:none}svg{max-width:100%}</style>${html}`}
    />
  );
}
export function useURL(blob?: Blob) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    const timer = window.setTimeout(() => setUrl(u), 0);
    return () => { window.clearTimeout(timer); URL.revokeObjectURL(u); };
  }, [blob]);
  return blob ? url : "";
}
export function escapeHTML(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
