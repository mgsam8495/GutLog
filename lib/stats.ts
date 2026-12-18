import { DB, Sym, Meal, keys, doses, range, at } from "./model";
export function avg(values: (number | null)[]) {
  const nums = values.filter((n) => n !== null);
  return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
}
export const fmt = (n: number | null | undefined) =>
  n == null ? "—" : String(Math.round(n * 100) / 100);
export function scores(rows: Sym[]) {
  return {
    blood: avg(rows.map((s) => s.blood)),
    mucus: avg(rows.map((s) => s.mucus)),
    pain: avg(rows.map((s) => s.pain)),
    gas: avg(rows.map((s) => s.gas)),
    urgent: avg(rows.map((s) => s.urgent)),
  };
}
export function level(rows: Sym[]) {
  const values = rows.flatMap((s) =>
    keys.flatMap((k) => (s[k] == null ? [] : [s[k] / (k === "pain" ? 10 : 3)])),
  );
  return values.length ? Math.ceil(Math.max(...values) * 3) : -1;
}
export const matches = (m: Meal, choice: string) =>
  m.foods.some(
    (f) => choice === "f" + f.name || f.tags.some((t) => choice === "t" + t),
  );
export function stats(db: DB, a: string, b: string) {
  const events = db.events
    .filter((e) => e.date >= a && e.date <= b)
    .sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
  const meals = events.filter((e) => e.kind === "meal"),
    syms = events.filter((e) => e.kind === "sym");
  // Missing symptom days stay null. Each symptom response explicitly specifies bowel status.
  const days = range(a, b).map((date) => {
    const entries = syms.filter((s) => s.date === date),
      life = db.lives.find((l) => l.date === date);
    return {
      date,
      short: date.slice(5),
      meals: meals.filter((m) => m.date === date),
      entries,
      life,
      sleep: life?.sleep ?? null,
      stress: life?.stress ?? null,
      slots: doses(db, date),
      bowel: entries.length ? entries.filter((s) => s.bowel).length : null,
      ...scores(entries),
    };
  });
  const slots = days.flatMap((d) => d.slots);
  return {
    events,
    meals,
    syms,
    days,
    slots,
    checked: slots.filter((s) => s.check).length,
    bowel: avg(days.map((d) => d.bowel)),
    observed: days.filter((d) => d.entries.length).length,
  };
}
export type Stats = ReturnType<typeof stats>;
// A day contributes once per score, regardless of foods, repeated tags or symptom frequency.
export function compare(r: Stats, choice: string) {
  return [true, false].map((flag) => {
    const days = r.days.filter(
      (d) => d.meals.length && d.meals.some((m) => matches(m, choice)) === flag,
    );
    return {
      n: days.length,
      values: keys.map((k) => {
        const v = days.map((d) => d[k]).filter((n) => n !== null);
        return { mean: avg(v), n: v.length };
      }),
    };
  });
}
const time = (e: Meal | Sym) => new Date(e.date + "T" + e.time).getTime();
export function after(r: Stats, choice: string, hours: number) {
  const pairs = r.meals
    .filter((m) => matches(m, choice))
    .flatMap((m) =>
      r.syms.flatMap((s) => {
        const minutes = (time(s) - time(m)) / 60000;
        return minutes > 0 && minutes <= hours * 60 ? [{ m, s, minutes }] : [];
      }),
    );
  return { pairs, unique: new Set(pairs.map((p) => p.s.id)).size };
}
export function valid(a: string, b: string) {
  return (
    !!a && !!b && b >= a && at(b).getTime() - at(a).getTime() < 366 * 86400000
  );
}
