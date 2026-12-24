// Turns requests into dashboard numbers for a chosen range.
// Later these come from database queries; the maths stays the same.
const DAY = 864e5;

export const RANGES = [
  { key: "week", label: "This week", days: 7, bucket: "day" },
  { key: "month", label: "This month", days: 30, bucket: "day" },
  { key: "year", label: "This year", days: 365, bucket: "month" },
];

const startOfDay = (t) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

function buckets(range, now) {
  if (range.bucket === "day") {
    const end = startOfDay(now) + DAY;
    return Array.from({ length: range.days }, (_, i) => {
      const from = end - (range.days - i) * DAY;
      return { from, to: from + DAY, label: new Date(from).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) };
    });
  }
  const d = new Date(now);
  return Array.from({ length: 12 }, (_, i) => {
    const m = new Date(d.getFullYear(), d.getMonth() - 11 + i, 1);
    const next = new Date(m.getFullYear(), m.getMonth() + 1, 1);
    return { from: m.getTime(), to: next.getTime(), label: m.toLocaleDateString("en-GB", { month: "short" }) };
  });
}

const pickedAt = (r) => r.times?.picked;
const optionValue = (r) => r.options?.find((o) => o.id === r.chosen)?.price || 0;

export function dashboardStats(all, rangeKey, now = Date.now()) {
  const range = RANGES.find((r) => r.key === rangeKey) || RANGES[0];
  const span = range.days * DAY;
  const inP = (t, from, to) => t != null && t >= from && t < to;
  const cur = [now - span, now];
  const prev = [now - 2 * span, now - span];

  const count = (fn, [a, b]) => all.filter((r) => inP(fn(r), a, b)).length;
  const sum = (fn, [a, b]) => all.filter((r) => inP(pickedAt(r), a, b)).reduce((s, r) => s + fn(r), 0);

  const tiles = [
    { key: "requests", label: "New requests", now: count((r) => r.createdAt, cur), before: count((r) => r.createdAt, prev) },
    { key: "orders", label: "Gifts picked", now: count(pickedAt, cur), before: count(pickedAt, prev) },
    { key: "delivered", label: "Delivered", now: count((r) => r.times?.delivered, cur), before: count((r) => r.times?.delivered, prev) },
    { key: "value", label: "Gift value", money: true, now: sum(optionValue, cur), before: sum(optionValue, prev) },
  ];

  const trend = buckets(range, now).map((b) => ({
    label: b.label,
    requests: all.filter((r) => inP(r.createdAt, b.from, b.to)).length,
    orders: all.filter((r) => inP(pickedAt(r), b.from, b.to)).length,
  }));

  const inRange = all.filter((r) => inP(r.createdAt, cur[0], cur[1]));
  const share = (field) => {
    const m = new Map();
    for (const r of inRange) m.set(r[field], (m.get(r[field]) || 0) + 1);
    const sorted = [...m.entries()].sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, 4).map(([name, value]) => ({ name, value }));
    const rest = sorted.slice(4).reduce((s, [, v]) => s + v, 0);
    if (rest) top.push({ name: "Other", value: rest, other: true });
    return top;
  };

  return { range, tiles, trend, countries: share("country"), occasions: share("occasion"), total: inRange.length };
}

const csvCell = (v) => {
  let s = v == null ? "" : String(v);
  // Stop spreadsheet formula injection: a cell starting with = + - @ is read as text
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function ordersCsv(all) {
  const head = ["Code", "Status", "Customer", "WhatsApp", "For", "Occasion", "City", "Country", "Budget", "Gift picked", "Price (NGN)", "Store", "Requested", "Picked", "Delivered"];
  const iso = (t) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "");
  const rows = all.map((r) => {
    const o = r.options?.find((x) => x.id === r.chosen);
    return [r.code, r.status, r.name, `+${r.phone}`, r.relation, r.occasion, r.city, r.country, r.budget, o?.title, o?.price, o?.store, iso(r.createdAt), iso(r.times?.picked), iso(r.times?.delivered)];
  });
  return [head, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}
