import test from "node:test";
import assert from "node:assert/strict";
import { fresh, meta, validate, Sym, Meal, toggle, doses } from "../lib/model";
import { stats, compare, after, avg, level } from "../lib/stats";
import { csv } from "../lib/storage";
const a = "2026-01-01",
  b = "2026-01-02",
  c = "2026-01-03",
  d = "2026-01-04";
const meal = (date: string, time: string, tag = "유제품"): Meal => ({
  ...meta(),
  date,
  time,
  kind: "meal",
  note: "=1",
  foods: ["A", "B"].map((name) => ({ ...meta(), name, tags: [tag] })),
});
const symptom = (date: string, pain: number | null, bowel = false): Sym => ({
  ...meta(),
  date,
  time: "13:00",
  kind: "sym",
  bowel,
  pain,
  blood: null,
  gas: null,
  mucus: null,
  urgent: null,
  bristol: null,
  tenesmus: null,
  note: "",
});
const db = fresh();
db.events = [
  meal(a, "07:00"),
  meal(a, "09:00"),
  symptom(a, 0),
  symptom(a, 4, true),
  meal(b, "08:00", "기타"),
  symptom(b, null),
  symptom(c, 9),
];
const r = stats(db, a, d);
test("missing versus zero and daily bowel denominator", () => {
  assert.equal(avg([]), null);
  assert.equal(avg([null, 0]), 0);
  assert.equal(r.bowel, 1 / 3);
  assert.equal(r.days[3].bowel, null);
  assert.equal(level([symptom(a, 0)]), 0);
  assert.equal(level([symptom(b, null)]), -1);
});
test("multiple foods and meals count once, no meal excluded", () => {
  const [x, y] = compare(r, "t유제품");
  assert.equal(x.n, 1);
  assert.equal(y.n, 1);
  assert.deepEqual(x.values[2], { mean: 2, n: 1 });
  assert.equal(y.values[2].mean, null);
});
test("daily means have equal weights", () => {
  const s = stats({ ...db, events: [...db.events, meal(c, "10:00")] }, a, d);
  assert.equal(compare(s, "t유제품")[0].values[2].mean, 5.5);
});
test("overlap, exact upper bound, same time and selected period", () => {
  assert.equal(after(r, "t유제품", 6).pairs.length, 4);
  assert.equal(after(r, "t유제품", 6).unique, 2);
  assert.equal(after(r, "t유제품", 5).pairs.length, 2);
  assert.equal(after(stats(db, a, a), "fA", 48).unique, 2);
  assert.equal(
    after(
      stats({ ...db, events: [meal(a, "13:00"), symptom(a, 0)] }, a, b),
      "fA",
      6,
    ).unique,
    0,
  );
});
test("backup integrity and spreadsheet-safe CSV", () => {
  assert.deepEqual(validate(JSON.parse(JSON.stringify(db))), db);
  assert.throws(() => validate({}));
  assert.throws(() => validate({ ...db, events: db.events.concat(db.events) }));
  assert.ok(csv(r).includes("'=1"));
  for (const line of csv(r).split("\r\n"))
    assert.equal(line.split('","').length, 18);
});
test("slot and date isolation, weekday and archived schedule", () => {
  const s = {
      ...meta(),
      slot: "오전",
      label: "예시",
      days: [4, 5],
      start: a,
      end: null,
    },
    other = { ...s, ...meta(), slot: "저녁" };
  const base = {
    ...fresh(),
    meds: [{ ...meta(), name: "예시", note: "", schedules: [s, other] }],
  };
  const checked = toggle(base, a, s);
  assert.ok(doses(checked, a)[0].check);
  assert.ok(!doses(checked, a)[1].check);
  assert.ok(!doses(checked, b)[0].check);
  assert.equal(doses(checked, c).length, 0);
  assert.equal(toggle(checked, a, s).checks.length, 0);
  checked.meds[0].schedules[0].end = a;
  assert.ok(doses(checked, a)[0].check);
  assert.equal(doses(checked, b).length, 1);
});
