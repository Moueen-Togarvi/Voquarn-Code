import DOMPurify from "dompurify";
import { useState } from "react";
import {
  type Props,
  type Data,
  useFields,
  Actions,
  Frame,
  escapeHTML,
} from "./core";
const svg = (body: string) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" width="600" height="320">' +
  body +
  "</svg>";
export const defaults: Data = {
  Color: "#ff5400",
  Second: "#7b3fe4",
  Background: "#f1f0ec",
  Text: "#121212",
  Hex: "#ff5400",
  Angle: "115",
  X: "8",
  Y: "14",
  Blur: "22",
  Spread: "2",
  Opacity: "45",
  Radius: "16",
  Duration: "2",
  Distance: "32",
  Easing: "ease-in-out",
  Columns: "3",
  Rows: "2",
  Gap: "12",
  Direction: "row",
  Align: "center",
  Justify: "space-between",
  Padding: "18",
  Label: "Get started",
  Shape: "Circle",
  Spacing: "36",
  Size: "9",
  Height: "90",
  Offset: "190",
  Variation: "42",
  Heading: "Georgia",
  Body: "Arial",
  Headline: "Make room for ideas.",
  Copy: "A short paragraph to compare rhythm, contrast and readability.",
  SVG: svg('<circle cx="300" cy="160" r="110" fill="#ff5400"/>'),
};
const settings: Record<number, string> = {
  66: "Color",
  67: "Color Second Angle",
  68: "Text Background",
  69: "Hex",
  70: "Color X Y Blur Spread Opacity",
  71: "Color Duration Distance Easing",
  72: "Color Second Blur Opacity Radius",
  73: "Columns Rows Gap Color",
  74: "Direction Align Justify Gap Color",
  75: "Label Color Text Radius Padding",
  76: "Color Height Offset",
  77: "Color Variation Angle",
  78: "Shape Color Background Spacing Size",
  79: "SVG",
  80: "Heading Body Size Headline Copy Text Background",
};
const ranges: Record<string, number[]> = {
  Angle: [0, 360],
  X: [-60, 60],
  Y: [-60, 60],
  Blur: [0, 60],
  Spread: [-20, 40],
  Opacity: [0, 100],
  Radius: [0, 80],
  Duration: [1, 12],
  Distance: [1, 100],
  Columns: [1, 6],
  Rows: [1, 5],
  Gap: [0, 32],
  Padding: [4, 40],
  Height: [0, 145],
  Offset: [0, 310],
  Variation: [0, 100],
  Spacing: [8, 100],
  Size: [2, 40],
};
const fonts = [
  "Georgia",
  "Arial",
  "Verdana",
  "Trebuchet MS",
  "Times New Roman",
  "Courier New",
  "system-ui",
];
const choices: Record<string, string[]> = {
  Heading: fonts,
  Body: fonts,
  Easing: ["linear", "ease", "ease-in", "ease-out", "ease-in-out"],
  Direction: ["row", "column", "row-reverse", "column-reverse"],
  Align: ["center", "stretch", "flex-start", "flex-end"],
  Justify: [
    "center",
    "space-around",
    "space-between",
    "flex-start",
    "flex-end",
  ],
  Shape: ["Circle", "Square"],
};
const rgb = (s: string) =>
  s
    .slice(1)
    .match(/../g)!
    .map((h) => parseInt(h, 16));
function luminance(s: string) {
  return rgb(s).reduce((sum, n, i) => {
    const x = n / 255;
    return (
      sum +
      [0.2126, 0.7152, 0.0722][i] *
        (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
}
export function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export function artwork(id: number, v: Data) {
  const a = v.Color,
    b = v.Second,
    pct = +v.Opacity / 100;
  let style = "",
    extra = "",
    body = "",
    background = "white",
    code = "",
    ext = "css";
  if (id === 66) {
    const palette = [0.8, 0.55, 0.25, 0, -0.25, -0.5, -0.75].map(
      (f) =>
        "#" +
        rgb(a)
          .map((n) =>
            Math.round(n + (f > 0 ? 255 - n : n) * f)
              .toString(16)
              .padStart(2, "0"),
          )
          .join(""),
    );
    code = palette
      .map((c, i) => "--tone-" + (i + 1) + ": " + c + ";")
      .join("\n");
    code = ":root {\n" + code + "\n}";
    body = palette
      .map(
        (c) =>
          '<div style="padding:10px;background:' +
          c +
          ";color:" +
          (luminance(c) > 0.18 ? "black" : "white") +
          '">' +
          c +
          "</div>",
      )
      .join("");
  } else if (id === 67)
    style =
      "background:linear-gradient(" +
      v.Angle +
      "deg," +
      a +
      "," +
      b +
      ");width:100%;height:280px;";
  else if (id === 68) {
    const ratio = contrast(v.Text, v.Background);
    code =
      ratio.toFixed(2) +
      ":1\n" +
      [
        ["AA normal", 4.5],
        ["AA large", 3],
        ["AAA normal", 7],
        ["AAA large", 4.5],
      ]
        .map(
          ([k, n]) =>
            k + " (" + n + ":1) " + (ratio >= Number(n) ? "Pass" : "Fail"),
        )
        .join("\n");
    ext = "txt";
    body =
      '<div style="padding:30px;color:' +
      v.Text +
      ";background:" +
      v.Background +
      '"><h1>Aa</h1>Normal text · large text is 18pt or 14pt bold.</div>';
  } else if (id === 69) {
    const hex = v.Hex.replace(/^#/, "");
    if (!/^([\da-f]{3}|[\da-f]{6})$/i.test(hex))
      throw Error("Use three or six hex digits.");
    background =
      "rgb(" +
      rgb("#" + (hex.length === 3 ? hex.replace(/./g, "$&$&") : hex)).join(
        ", ",
      ) +
      ")";
    code = "color: " + background + ";";
  } else if (id === 70)
    style =
      "background:white;box-shadow:" +
      [v.X, v.Y, v.Blur, v.Spread].map((x) => x + "px").join(" ") +
      " rgba(" +
      rgb(a).join(",") +
      "," +
      pct +
      ");";
  else if (id === 71) {
    style =
      "background:" +
      a +
      ";animation:slide " +
      v.Duration +
      "s " +
      v.Easing +
      " infinite alternate;";
    extra =
      "@keyframes slide {from{transform:translateX(-" +
      v.Distance +
      "px)}to{transform:translateX(" +
      v.Distance +
      "px)}} @media(prefers-reduced-motion:reduce){.sample{animation:none}}";
  } else if (id === 72) {
    background = "linear-gradient(125deg," + a + "," + b + ")";
    style =
      "backdrop-filter:blur(" +
      v.Blur +
      "px);background:rgba(255,255,255," +
      pct +
      ");border-radius:" +
      v.Radius +
      "px;border:1px solid #ffffff80;";
  } else if (id === 73 || id === 74) {
    style =
      "gap:" +
      v.Gap +
      "px;width:95%;height:240px;" +
      (id === 73
        ? "display:grid;grid-template-columns:repeat(" +
          v.Columns +
          ",1fr);grid-template-rows:repeat(" +
          v.Rows +
          ",1fr);"
        : "display:flex;flex-direction:" +
          v.Direction +
          ";align-items:" +
          v.Align +
          ";justify-content:" +
          v.Justify +
          ";");
    body = Array.from(
      { length: id === 73 ? +v.Rows * +v.Columns : 3 },
      (_, i) => "<div>" + (i + 1) + "</div>",
    ).join("");
    extra =
      ".sample>div{display:grid;place-items:center;background:" +
      a +
      ";min-width:22px;min-height:22px;border-radius:5px;padding:6px}";
  } else if (id === 75) {
    style =
      "background:" +
      a +
      ";color:" +
      v.Text +
      ";padding:" +
      v.Padding +
      "px " +
      +v.Padding * 2 +
      "px;border-radius:" +
      v.Radius +
      "px;border:0;font-weight:bold;";
    body = escapeHTML(v.Label);
  } else if (id >= 76 && id <= 79) {
    ext = "svg";
    if (id === 76)
      code = svg(
        '<path fill="' +
          a +
          '" d="M0 160 Q' +
          v.Offset +
          " " +
          (160 - +v.Height * 2) +
          ' 300 160 T600 160 V320 H0 Z"/>',
      );
    if (id === 77) {
      const points = Array.from({ length: 64 }, (_, i) => {
        const angle = (i * Math.PI) / 32,
          r =
            116 +
            +v.Variation *
              0.34 *
              Math.sin(3 * angle + (+v.Angle * Math.PI) / 180);
        return (
          (300 + r * Math.cos(angle)).toFixed(1) +
          " " +
          (160 + r * Math.sin(angle)).toFixed(1)
        );
      });
      code = svg('<path fill="' + a + '" d="M' + points.join(" L") + ' Z"/>');
    }
    if (id === 78) {
      const c = +v.Spacing / 2,
        r = +v.Size / 2;
      code = svg(
        '<defs><pattern id="tile" width="' +
          v.Spacing +
          '" height="' +
          v.Spacing +
          '" patternUnits="userSpaceOnUse">' +
          (v.Shape === "Circle"
            ? '<circle cx="' + c + '" cy="' + c + '" r="' + r + '"'
            : '<rect x="' +
              (c - r) +
              '" y="' +
              (c - r) +
              '" width="' +
              v.Size +
              '" height="' +
              v.Size +
              '"') +
          ' fill="' +
          a +
          '"/></pattern></defs><rect width="100%" height="100%" fill="' +
          v.Background +
          '"/><rect width="100%" height="100%" fill="url(#tile)"/>',
      );
    }
    if (id === 79) {
      if (typeof window === "undefined") code = defaults.SVG;
      else {
        const cleaned = DOMPurify.sanitize(v.SVG, {
          USE_PROFILES: { svg: true },
          FORBID_TAGS: [
            "style",
            "image",
            "use",
            "a",
            "foreignObject",
            "animate",
            "set",
          ],
          FORBID_ATTR: ["style", "href", "xlink:href"],
        });
        const root = new DOMParser().parseFromString(
          cleaned,
          "image/svg+xml",
        ).documentElement;
        if (root.localName !== "svg" || /url\(\s*[^#]/i.test(cleaned))
          throw Error("Use one valid SVG with local shapes only.");
        root.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        code = new XMLSerializer().serializeToString(root);
      }
    }
    body = code;
  } else {
    style =
      "color:" +
      v.Text +
      ";background:" +
      v.Background +
      ";padding:20px;font:16px/1.5 '" +
      v.Body +
      "';";
    extra = ".sample h1 {font: bold " + v.Size + "px/1.15 '" + v.Heading + "'}";
    body = "<h1>" + escapeHTML(v.Headline) + "</h1>" + escapeHTML(v.Copy);
  }
  if (style) {
    code = ".sample { " + style + " }\n" + extra;
    body = "<style>" + code + "</style><div class='sample'>" + body + "</div>";
  }
  return {
    code,
    ext,
    html:
      "<style>body{display:grid;place-items:center;min-height:270px;background:" +
      background +
      "}.sample:empty{min-width:120px;min-height:106px}body>div{width:90%}.sample{width:auto}</style>" +
      body,
  };
}
export default function Design({ tool: { id, slug } }: Props) {
  const init = { ...defaults, Size: id === 80 ? "36" : "9" };
  const { v, set, field } = useFields(init);
  const [show, toggle] = useState(false);
  let out, err;
  try {
    out = artwork(id, v);
  } catch (e) {
    err = String(e);
  }
  return (
    <div className="vt-split">
      <div className="vt-stack">
        {settings[id].split(" ").map((k) =>
          ranges[k] ? (
            <label key={k}>
              {k} · {v[k]}
              <input
                type="range"
                min={ranges[k][0]}
                max={ranges[k][1]}
                value={v[k]}
                onChange={(e) => set({ ...v, [k]: e.target.value })}
              />
            </label>
          ) : (
            field(
              k,
              choices[k] ||
                (["Color", "Second", "Text", "Background"].includes(k)
                  ? "color"
                  : k === "SVG"
                    ? "area"
                    : "text"),
            )
          ),
        )}
        <button onClick={() => set(init)}>Reset</button>
        {err && <p role="alert">{err}</p>}
      </div>
      {out && (
        <div className="vt-stack">
          <div className="vt-row">
            <strong>Live preview</strong>
            <button aria-pressed={show} onClick={() => toggle(!show)}>
              {show ? "Hide code" : "Show code"}
            </button>
          </div>
          <Frame html={out.html} />
          {(show || [68, 69].includes(id)) && <pre>{out.code}</pre>}
          <Actions text={out.code} name={slug + "." + out.ext} />
        </div>
      )}
    </div>
  );
}
