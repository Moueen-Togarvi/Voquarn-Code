import { useState } from "react";
import { Actions, Field, useFields, type Props } from "./core";
import { calculations, calculate } from "./calculations";
const currencies = ["USD", "GBP", "EUR", "PKR"];
const features: Record<string, number> = {
  "UI/UX design": 30,
  "Sign-in": 16,
  "Admin dashboard": 32,
  Database: 24,
  Payments: 24,
  "API integrations": 16,
  "AI features": 40,
  "Responsive layout": 16,
  Deployment: 8,
  "Maintenance (first month)": 10,
};
function Estimate({ tool: { id, name } }: Props) {
  const [error, fail] = useState("");
  const { v, set, field } = useFields({
    Project: [
      "Website",
      "Mobile app",
      "SaaS",
      "Online store",
      "MVP",
      "Custom software",
    ][id - 21],
    Complexity: "Standard",
    "Pages / screens": "6",
    "Hours per screen": "6",
    "Base hours": String([12, 48, 60, 40, 24, 32][id - 21]),
    "Hourly rate (USD)": "30",
    "Team hours per week": "35",
    Currency: "USD",
    GBP: "0.78",
    PKR: "280",
    EUR: "0.92",
    ...Object.fromEntries(
      Object.entries(features).map(([k, h]) => [k, String(h)]),
    ),
  });
  const [active, select] = useState([
    "UI/UX design",
    "Responsive layout",
    "Deployment",
    ...(id === 24 ? ["Payments"] : id === 23 ? ["Sign-in", "Database"] : []),
  ]);
  const multiplier =
    v.Complexity === "Standard" ? 1 : v.Complexity === "Complex" ? 1.5 : 0.75;
  const rows: [string, number][] = [
    ["Base setup", +v["Base hours"]],
    ["Screens", +v["Pages / screens"] * +v["Hours per screen"]],
    ...active.map((k): [string, number] => [k, +v[k]]),
  ];
  const invalid =
    [
      "Pages / screens",
      "Hours per screen",
      "Base hours",
      "Hourly rate (USD)",
      "Team hours per week",
      ...active,
      ...(v.Currency === "USD" ? [] : [v.Currency]),
    ].some((k) => !v[k] || !(+v[k] > 0) || +v[k] > 1000000) ||
    !Number.isInteger(+v["Pages / screens"]);
  const hours = rows.reduce((sum, [, h]) => sum + h, 0) * multiplier;
  const rate =
    +v["Hourly rate (USD)"] * (v.Currency === "USD" ? 1 : +v[v.Currency]);
  const money = (h: number) =>
    v.Currency + " " + Math.round(h * rate).toLocaleString("en-US");
  const budget = money(hours * 0.85) + " – " + money(hours * 1.15);
  const timeline =
    [0.85, 1.15]
      .map((x) => Math.ceil((hours * x) / +v["Team hours per week"]))
      .join("–") + " weeks";
  const summary = [
    v.Project + " · " + v.Complexity,
    v["Pages / screens"] + " pages/screens",
    active.join(", "),
    "Planning estimate: " + budget,
    "Timeline: " + timeline,
  ].join("\n");
  return (
    <div className="vt-split">
      <div className="vt-stack">
        <div className="vt-fields">
          {field("Project")}
          {field("Complexity", ["Simple", "Standard", "Complex"])}
          {[
            "Pages / screens",
            "Hours per screen",
            "Base hours",
            "Hourly rate (USD)",
            "Team hours per week",
          ].map((k) => field(k, "number", 1))}
          {field("Currency", currencies)}
          {v.Currency !== "USD" && (
            <Field
              label={v.Currency + " per USD"}
              value={v[v.Currency]}
              type="number"
              change={(x) => set({ ...v, [v.Currency]: x })}
            />
          )}
        </div>
        <details>
          <summary>Features & effort · {active.length} selected</summary>
          {Object.keys(features).map((k) => (
            <div key={k} className="vt-line">
              <label>
                <input
                  type="checkbox"
                  checked={active.includes(k)}
                  onChange={(e) =>
                    select(
                      e.target.checked
                        ? [...active, k]
                        : active.filter((x) => x !== k),
                    )
                  }
                />
                {k}
              </label>
              <div className="w-24">
                <input
                  type="number"
                  aria-label={k + " hours"}
                  disabled={!active.includes(k)}
                  value={v[k]}
                  onChange={(e) => set({ ...v, [k]: e.target.value })}
                />
              </div>
            </div>
          ))}
          <small>Enter hours per feature.</small>
        </details>
      </div>
      {invalid ? (
        <p role="alert">
          Enter positive rates and hours, and a whole number of screens.
        </p>
      ) : (
        <div>
          <div className="vt-box vt-print">
            <strong>{name}</strong>
            <p>
              {v.Project} · {v.Complexity}
            </p>
            <div className="vt-stat">{id === 26 ? timeline : budget}</div>
            <strong>
              {id === 26 ? budget : timeline} · {hours.toFixed(1)} hours
            </strong>
            {rows.map(([k, h]) => (
              <div className="vt-line" key={k}>
                <span>
                  {k} · {(h * multiplier).toFixed(1)}h
                </span>
                <b>{money(h * multiplier)}</b>
              </div>
            ))}
            <p className="mt-3 text-sm">
              Hours × {multiplier} complexity × {money(1)}/h, ±15%. Weeks
              rounded up at {v["Team hours per week"]}h/week. Rates are editable
              examples. This is a planning estimate, not an official quote.
            </p>
          </div>
          <div className="vt-actions">
            <button onClick={() => window.print()}>Print / Save PDF</button>
            <button
              className="primary"
              onClick={() => {
                try {
                  sessionStorage.setItem("voquarn-estimate", summary);
                  location.assign("/contact#inquiry");
                } catch {
                  fail(
                    "Storage is blocked. Copy the summary into your inquiry.",
                  );
                }
              }}
            >
              Include estimate in inquiry →
            </button>
          </div>
          <small>Review and edit the message before sending.</small>
          {error && (
            <>
              <p role="alert">{error}</p>
              <Actions text={summary} name="estimate.txt" />
            </>
          )}
        </div>
      )}
    </div>
  );
}
function DocumentTool({ tool: { id, name, slug } }: Props) {
  const { v, field } = useFields({
    From: "Your business",
    Client: "Client name",
    Reference: "001",
    Date: "",
    Terms: id === 39 ? "Due within 14 days" : "Valid for 30 days",
    Scope: "Design, build and launch the website.",
    Milestones: "Design review → Development → Handover",
    Currency: "USD",
    "Tax (%)": "0",
  });
  const [items, set] = useState([
    ["Design", "1", "500"],
    ["Development", "1", "1500"],
  ]);
  const amount = (row: string[]) => +row[1] * +row[2],
    subtotal = items.reduce((a, r) => a + amount(r), 0);
  const fmt = (n: number) => v.Currency + " " + n.toFixed(2);
  const valid =
    items.every(([k, n, p]) => k.trim() && +n > 0 && p && +p >= 0) &&
    v["Tax (%)"] &&
    +v["Tax (%)"] >= 0 &&
    Number.isFinite(subtotal * (100 + +v["Tax (%)"]));
  return (
    <div className="vt-half">
      <div className="vt-stack">
        <div className="vt-fields">
          {field("From")}
          {field("Client")}
          {field("Reference")}
          {field("Date", "date")}
          {field("Currency", currencies)}
          {field("Tax (%)", "number", 0)}
        </div>
        {items.map((row, i) => (
          <div key={i} className="grid grid-cols-[2fr_1fr_1fr_auto] gap-1">
            {row.map((value, j) => (
              <Field
                key={j}
                value={value}
                label={["Item", "Qty", "Rate"][j]}
                type={j ? "number" : "text"}
                change={(x) =>
                  set(
                    items.map((r, m) =>
                      m === i ? r.map((a, b) => (b === j ? x : a)) : r,
                    ),
                  )
                }
              />
            ))}
            <button
              aria-label="Remove item"
              disabled={items.length === 1}
              onClick={() => set(items.filter((_, m) => i !== m))}
            >
              ×
            </button>
          </div>
        ))}
        <button onClick={() => set([...items, ["", "1", "0"]])}>
          + Add item
        </button>
        {id !== 39 && field("Scope", "area")}
        {id === 40 && field("Milestones", "area")}
        {field("Terms", "area")}
      </div>
      {valid ? (
        <div>
          <div className="vt-box vt-print whitespace-pre-wrap">
            <h3>
              {name.replace(" Generator", "")} #{v.Reference}
            </h3>
            <p>{v.Date}</p>
            <div className="vt-line">
              {v.From} → {v.Client}
            </div>
            {id !== 39 && <p>{v.Scope}</p>}
            {id === 40 && <p>{v.Milestones}</p>}
            {items.map((r, i) => (
              <div key={i} className="vt-line">
                {r[0]} · {r[1]} × {r[2]}
                <strong>{fmt(amount(r))}</strong>
              </div>
            ))}
            <p>
              Tax {v["Tax (%)"]}% · {fmt((subtotal * +v["Tax (%)"]) / 100)}
            </p>
            <div className="vt-stat">
              {fmt(subtotal * (1 + +v["Tax (%)"] / 100))}
            </div>
            <p>{v.Terms}</p>
          </div>
          <div className="vt-actions">
            <button className="primary" onClick={() => window.print()}>
              Print / Save PDF
            </button>
          </div>
          <Actions
            name={slug + ".txt"}
            text={[
              v.From,
              v.Client,
              v.Reference,
              v.Date,
              id !== 39 ? v.Scope : "",
              id === 40 ? v.Milestones : "",
              ...items.map((r) => r.join(" · ")),
              "Tax: " + v["Tax (%)"] + "%",
              "Total: " + fmt(subtotal * (1 + +v["Tax (%)"] / 100)),
              v.Terms,
            ].join("\n")}
          />
        </div>
      ) : (
        <p role="alert">
          Enter item names, positive quantities and nonnegative rates and tax.
        </p>
      )}
    </div>
  );
}
function Metric({ tool: { id, name, slug } }: Props) {
  const [labels, formula, unit, defaults] = calculations[id],
    keys = labels.split(",");
  const { v, field, set } = useFields({
    ...Object.fromEntries(keys.map((k, i) => [k, String(defaults[i])])),
    Currency: "USD",
  });
  const result = calculate(
    id,
    keys.map((k) => v[k]),
    v.Currency,
  );
  return (
    <div className="vt-split">
      <div className="vt-stack">
        {keys.map((k) => field(k, "number", 0))}
        {!unit && field("Currency", currencies)}
        <button
          onClick={() =>
            set({
              ...v,
              ...Object.fromEntries(
                keys.map((k, i) => [k, String(defaults[i])]),
              ),
            })
          }
        >
          Reset example
        </button>
      </div>
      <div>
        <div className="vt-box vt-print">
          <strong>{name.replace(" Calculator", "")}</strong>
          {result ? (
            <div className="vt-stat">{result}</div>
          ) : (
            <p role="alert">
              {id === 35
                ? "Price must exceed unit cost."
                : "Check all values, percentages and nonzero divisors."}
            </p>
          )}
          <p>{formula}</p>
          <small>
            Use the same currency and time period for related amounts.
          </small>
        </div>
        {result && (
          <Actions
            name={slug + ".txt"}
            text={[
              name,
              ...keys.map((k) => k + ": " + v[k]),
              formula,
              result,
            ].join("\n")}
          />
        )}
      </div>
    </div>
  );
}
export default function Business(p: Props) {
  return p.tool.id <= 26 ? (
    <Estimate {...p} />
  ) : p.tool.id >= 38 ? (
    <DocumentTool {...p} />
  ) : (
    <Metric {...p} />
  );
}
