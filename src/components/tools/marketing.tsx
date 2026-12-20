import { useState, useEffect } from "react";
import {
  Actions,
  Frame,
  Result,
  escapeHTML as esc,
  useFields,
  type Props,
} from "./core";
import { words } from "./analyze";
import Images from "./images";
import QRCode from "qrcode";
const initial = {
  Content: "https://voquarn.com",
  Type: "URL",
  Color: "#121212",
  Background: "#ffffff",
  Correction: "M",
  Pixels: "512",
  Name: "Alex Morgan",
  Role: "Product Designer",
  Email: "alex@example.com",
  Phone: "923001234567",
  Website: "https://example.com",
  Heading: "An update from our team",
  Message: "Hello! Can we discuss a project?",
  Button: "Learn more",
  Text: "",
  Speed: "220",
  Subject: "Project inquiry",
};
export function emailValid(s: string) {
  const [local, host, ...extra] = s.split("@");
  return (
    !extra.length &&
    s.length <= 254 &&
    local.length <= 64 &&
    !!host &&
    !local.includes("..") &&
    !local.startsWith(".") &&
    !local.endsWith(".") &&
    /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) &&
    host.includes(".") &&
    host
      .split(".")
      .every((p) => /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i.test(p)) &&
    /[a-z]{2,}$/i.test(host.split(".").pop()!)
  );
}
function QR() {
  const { v, field } = useFields(initial);
  const [output, set] = useState<{ svg: string; png: string } | null>(null),
    [err, fail] = useState("");
  useEffect(() => {
    let current = true;
    async function generate() {
      set(null);
      fail("");
      try {
        if (v.Type === "URL" && !/^https?:\/\/[^\s]+$/i.test(v.Content))
          throw Error("Enter a web address with https://");
        if (v.Type === "Email" && !emailValid(v.Email))
          throw Error("Enter an email address.");
        const text =
          v.Type === "Email"
            ? "mailto:" + v.Email + "?subject=" + encodeURIComponent(v.Subject)
            : v.Type === "Phone"
              ? "tel:" + v.Phone
              : v.Content;
        if (!text.trim() || v.Color === v.Background)
          throw Error("Enter content and choose contrasting colors.");
        const opts = {
          width: +v.Pixels,
          margin: 4,
          color: { dark: v.Color, light: v.Background },
          errorCorrectionLevel: v.Correction as "M",
        };
        const svg = await QRCode.toString(text, { ...opts, type: "svg" }),
          png = await QRCode.toDataURL(text, opts);
        if (current) set({ svg, png });
      } catch (e) {
        if (current) fail(String(e));
      }
    }
    void generate();
    return () => {
      current = false;
    };
  }, [v]);
  return (
    <div className="vt-half">
      <div className="vt-stack">
        {field("Type", ["URL", "Text", "Email", "Phone"])}
        {v.Type === "Email" ? (
          <>
            {field("Email")}
            {field("Subject")}
          </>
        ) : v.Type === "Phone" ? (
          field("Phone")
        ) : (
          field("Content", "area")
        )}
        <div className="vt-fields">
          {field("Color", "color")}
          {field("Background", "color")}
          {field("Correction", ["L", "M", "Q", "H"])}
          {field("Pixels", ["256", "512", "1024", "2048"])}
        </div>
      </div>
      <div>
        {err && <p role="alert">{err}</p>}
        {output && (
          <>
            <div className="vt-preview">
              <img
                alt="Generated QR code"
                src={output.png}
                width={250}
                height={250}
              />
            </div>
            <div className="vt-actions">
              <a
                className="vt-btn primary"
                href={output.png}
                download="code.png"
              >
                Download PNG
              </a>
            </div>
            <Actions text={output.svg} name="qr.svg" />
          </>
        )}
      </div>
    </div>
  );
}
function Other({ tool: { id, slug } }: Props) {
  const { v, field } = useFields(initial);
  const keys: Record<number, string[]> = {
    94: ["Name", "Role", "Email", "Website", "Color"],
    95: ["Email"],
    96: ["Heading", "Message", "Button", "Website", "Color"],
    97: ["Text"],
    98: ["Text", "Speed"],
    100: ["Phone", "Message"],
  };
  const count = words(v.Text).length,
    phone = v.Phone.replace(/[\s()+-]/g, "");
  let text = "",
    err = "";
  const html = id === 94 || id === 96;
  if (html) {
    if (!/^https?:\/\/[^\s]+$/i.test(v.Website))
      err = "Enter a full website URL.";
    if (id === 94 && !emailValid(v.Email)) err = "Check your email address.";
    const link =
      '<a style="color:' +
      v.Color +
      '" href="' +
      esc(v.Website) +
      '">' +
      esc(id === 94 ? v.Website : v.Button) +
      "</a>";
    text =
      '<table role="presentation" cellpadding="12" cellspacing="0" style="font:16px Arial;color:#121212;border-left:4px solid ' +
      v.Color +
      '"><tr><td>' +
      (id === 94
        ? "<strong>" +
          esc(v.Name) +
          "</strong><br>" +
          esc(v.Role) +
          '<br><a href="mailto:' +
          esc(v.Email) +
          '">' +
          esc(v.Email) +
          "</a><br>"
        : "<h1>" +
          esc(v.Heading) +
          "</h1><p>" +
          esc(v.Message).replaceAll("\n", "<br>") +
          "</p>") +
      link +
      "</td></tr></table>";
  } else if (id === 95)
    text = emailValid(v.Email.trim())
      ? "Valid common email syntax. Mailbox and delivery are unverified."
      : "Invalid or unsupported email syntax. Use name@example.com.";
  else if (id === 100) {
    if (!/^[1-9]\d{6,14}$/.test(phone))
      err = "Include the country code and 7 to 15 digits.";
    text = "https://wa.me/" + phone + "?text=" + encodeURIComponent(v.Message);
  } else if (id === 97)
    text =
      count +
      " words\n" +
      Array.from(v.Text).length +
      " characters\n" +
      v.Text.split(/\n\s*\n/).filter((s) => s.trim()).length +
      " paragraphs";
  else {
    if (!(+v.Speed > 0)) err = "Set a positive speed in words per minute.";
    text =
      Math.ceil((count * 60) / +v.Speed) +
      " seconds · " +
      count +
      " words at " +
      v.Speed +
      " wpm";
  }
  return (
    <div className="vt-half">
      <div className="vt-stack">
        {keys[id].map((k) =>
          field(
            k,
            k === "Color"
              ? "color"
              : k === "Speed"
                ? "number"
                : ["Text", "Message"].includes(k)
                  ? "area"
                  : "text",
          ),
        )}
      </div>
      <div className="vt-stack">
        {err ? (
          <p role="alert">{err}</p>
        ) : (
          <>
            {html && <Frame html={text} />}
            <Result text={text} name={slug + (html ? ".html" : ".txt")} />
          </>
        )}
      </div>
    </div>
  );
}
export default function Marketing(p: Props) {
  return p.tool.id === 93 ? (
    <QR />
  ) : p.tool.id === 99 ? (
    <Images {...p} />
  ) : (
    <Other {...p} />
  );
}
