"use client";
import { useEffect, useRef, useState } from "react";
import { Actions, Field, Frame, type Props } from "./core";
import { EditorView, lineNumbers, keymap } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
  defaultHighlightStyle,
  syntaxHighlighting,
} from "@codemirror/language";
import { javascript } from "@codemirror/lang-javascript";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import DOMPurify from "dompurify";
import { samples, options } from "./samples";
function Editor({
  id,
  value,
  change,
}: {
  id: number;
  value: string;
  change: (v: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null),
    view = useRef<EditorView | null>(null);
  useEffect(() => {
    const language =
      id < 46
        ? json()
        : id === 51 || id === 54
          ? html()
          : id === 52 || id === 55
            ? css()
            : id >= 64
              ? markdown()
              : javascript();
    const editor = new EditorView({
      parent: root.current!,
      doc: "",
      extensions: [
        language,
        history(),
        syntaxHighlighting(defaultHighlightStyle),
        lineNumbers(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.contentAttributes.of({
          "aria-label": "Source text",
          spellcheck: "false",
        }),
        EditorView.theme({
          "&": {
            height: "280px",
            background: "var(--card-bg)",
            border: "1px solid var(--dash)",
            borderRadius: "8px",
            overflow: "hidden",
          },
          ".cm-scroller": { overflow: "auto", fontSize: "14px" },
          ".cm-gutters": { background: "transparent", color: "var(--ink-2)", borderRight: "1px solid var(--line)" },
          "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { background: "rgba(59, 130, 246, 0.3) !important" },
        }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) change(u.state.doc.toString());
        }),
      ],
    });
    view.current = editor;
    return () => editor.destroy();
  }, [id, change]);
  useEffect(() => {
    const editor = view.current;
    if (editor && editor.state.doc.toString() !== value)
      editor.dispatch({
        changes: { from: 0, to: editor.state.doc.length, insert: value },
      });
  }, [value]);
  return <div ref={root} />;
}
export default function Developer({ tool: { id, slug, tip } }: Props) {
  const opts = options(id),
    [input, set] = useState(""),
    [extra, setExtra] = useState(id === 50 ? "[a-z]+" : ""),
    [option, choose] = useState(opts[0] || ""),
    [error, fail] = useState(""),
    [pending, busy] = useState(false),
    [result, done] = useState(""),
    [cron, schedule] = useState(["0", "9", "*", "*", "1"]);
  const worker = useRef<Worker | null>(null);
  useEffect(() => () => worker.current?.terminate(), []);
  const source = id === 60 ? cron.join(" ") : input;
  const task = JSON.stringify([source, extra, option]);
  const [last, save] = useState("");
  const out = last === task ? result : "";
  function cancel() {
    worker.current?.terminate();
    worker.current = null;
    busy(false);
  }
  function run() {
    cancel();
    done("");
    fail("");
    save(task);
    if (source.length + extra.length > 2000000) {
      fail("Use up to 2 million characters.");
      return;
    }
    const w = new Worker(new URL("./code.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.current = w;
    busy(true);
    function finish(msg: string, text = "") {
      if (worker.current !== w) return;
      cancel();
      fail(msg);
      done(text);
    }
    setTimeout(
      () => finish("Time limit reached. Try a smaller input."),
      id === 50 ? 3500 : 18000,
    );
    w.onerror = () => finish("Processing stopped. Check the input and retry.");
    w.onmessage = (e) => finish(e.data.error || "", e.data.text);
    w.postMessage({ id, input: source, extra, option });
  }
  const ext =
    (
      {
        41: "json",
        43: "csv",
        44: "json",
        45: "ts",
        46: "json",
        47: "json",
        49: "json",
        51: "html",
        52: "css",
        53: "js",
        54: "html",
        55: "css",
        56: "js",
        57: "sql",
        65: "html",
      } as Record<number, string>
    )[id] || "txt";
  const clean =
    id >= 64 && out
      ? DOMPurify.sanitize(out, {
          USE_PROFILES: { html: true },
          FORBID_TAGS: ["style", "form", "img", "video", "audio", "source"],
          FORBID_ATTR: ["style"],
        })
      : "";
  return (
    <div className="vt-half">
      <div className="vt-stack">
        {![58, 60].includes(id) && (
          <>
            <div className="vt-row">
              <strong>Input</strong>
              <button onClick={() => set(samples(id))}>Sample</button>
              <button
                onClick={() => {
                  set("");
                  done("");
                  fail("");
                  cancel();
                }}
              >
                Clear
              </button>
              <label className="vt-btn cursor-pointer focus-within:outline">
                Open file
                <input
                  type="file"
                  className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f && f.size <= 2000000) set(await f.text());
                    else if (f) fail("File exceeds 2 MB.");
                  }}
                />
              </label>
            </div>
            <Editor id={id} value={input} change={set} />
          </>
        )}
        {id === 60 && (
          <div className="vt-fields">
            {["Minute", "Hour", "Day", "Month", "Weekday (0 = Sun)"].map(
              (n, i) => (
                <Field
                  key={n}
                  label={n}
                  value={cron[i]}
                  change={(v) =>
                    schedule(cron.map((a, j) => (i === j ? v : a)))
                  }
                />
              ),
            )}
          </div>
        )}
        {(id === 50 || id === 63) && (
          <Field
            label={id === 50 ? "Pattern (up to 500 matches)" : "After"}
            type={id === 50 ? "text" : "area"}
            value={extra}
            change={setExtra}
          />
        )}
        {opts.length > 0 && (
          <Field
            label={
              id === 58
                ? "Count"
                : id === 59
                  ? "Algorithm"
                  : id === 50
                    ? "Flags"
                    : "Options"
            }
            options={opts}
            value={option}
            change={choose}
          />
        )}
        <button className="primary" onClick={pending ? cancel : run}>
          {pending
            ? "Cancel"
            : id === 58
              ? "Generate UUID"
              : id === 42
                ? "Validate JSON"
                : id === 63
                  ? "Compare versions"
                  : id === 64
                    ? "Preview Markdown"
                    : id === 50
                      ? "Test pattern"
                      : id === 49
                        ? "Decode JWT"
                        : id === 48 || id === 62
                          ? option
                          : "Run tool"}
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="vt-stack">
        <strong>Result</strong>
        {id === 49 && <p>Decoded only. The signature is unverified.</p>}
        {clean && <Frame html={clean} />}
        <pre className="min-h-36" aria-live="polite">
          {pending ? "Processing…" : clean || out || tip}
        </pre>
        <Actions text={clean || out} name={slug + "." + ext} />
        {id === 64 && <Actions text={source} name="draft.md" />}
      </div>
    </div>
  );
}
