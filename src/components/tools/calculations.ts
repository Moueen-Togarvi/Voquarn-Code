type Formula = [
  string,
  string,
  string,
  number[],
  (...values: number[]) => number,
];
export const calculations: Record<number, Formula> = {
  27: [
    "Incremental profit,Website cost",
    "(Profit − cost) ÷ cost × 100",
    "%",
    [15000, 5000],
    (a, b) => ((a - b) / b) * 100,
  ],
  28: [
    "Opening subscribers,New per month,Monthly churn (%),Monthly price,Months",
    "Sum monthly subscribers × price. Each month after the first, apply churn, then add new subscribers.",
    "",
    [100, 10, 2, 20, 12],
    (n, a, c, p, m) => {
      if (!Number.isInteger(m) || m > 1200 || !m || c > 100) return NaN;
      let t = 0;
      for (let i = 0; i < m; i++) {
        t += n * p;
        n = n * (1 - c / 100) + a;
      }
      return t;
    },
  ],
  29: [
    "Monthly customers,Monthly price,Annual customers,Annual price",
    "Monthly subscriptions + annual subscriptions ÷ 12",
    "",
    [100, 20, 10, 200],
    (a, b, c, d) => a * b + (c * d) / 12,
  ],
  30: ["Monthly recurring revenue", "MRR × 12", "", [2000], (m) => m * 12],
  31: [
    "Marketing spend,Sales spend,New customers",
    "(Marketing + sales) ÷ new customers",
    "",
    [500, 300, 20],
    (a, b, c) => (a + b) / c,
  ],
  32: [
    "Monthly revenue per customer,Gross margin (%),Monthly churn (%)",
    "Monthly revenue × gross margin ÷ churn",
    "",
    [25, 80, 4],
    (a, b, c) => (b > 100 || c > 100 ? NaN : (a * b) / c),
  ],
  33: [
    "Opening customers,Customers lost",
    "Lost ÷ opening customers × 100",
    "%",
    [200, 10],
    (a, b) => (b > a ? NaN : (b / a) * 100),
  ],
  34: [
    "Cash available,Monthly spend,Monthly income",
    "Cash ÷ (monthly spend − income)",
    " months",
    [60000, 10000, 5000],
    (a, b, c) => (b <= c ? Infinity : a / (b - c)),
  ],
  35: [
    "Fixed costs,Unit price,Unit cost",
    "Fixed costs ÷ (price − cost), rounded up",
    " units",
    [2000, 50, 20],
    (a, b, c) => (b <= c ? NaN : Math.ceil(a / (b - c))),
  ],
  36: [
    "Revenue,Total costs",
    "(Revenue − costs) ÷ revenue × 100",
    "%",
    [5000, 3000],
    (a, b) => ((a - b) / a) * 100,
  ],
  37: [
    "Target annual income,Annual expenses,Billable hours per week,Working weeks",
    "(Income + expenses) ÷ annual billable hours",
    "",
    [60000, 5000, 30, 46],
    (a, b, c, d) => (d > 53 ? NaN : (a + b) / c / d),
  ],
};
export function calculate(id: number, x: string[], currency: string) {
  const [, , unit, , formula] = calculations[id];
  if (x.some((v) => !v.trim() || !Number.isFinite(+v) || +v < 0)) return null;
  const result = formula(...x.map(Number));
  if (id === 34 && result === Infinity) return "No net cash burn";
  return Number.isFinite(result)
    ? (unit ? "" : currency + " ") +
        result.toLocaleString("en-US", { maximumFractionDigits: 2 }) +
        unit
    : null;
}
