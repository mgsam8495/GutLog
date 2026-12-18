import { z } from "zod";
const name = z.string().trim().min(1).max(120),
  date = z.iso.date(),
  stamp = z.iso.datetime();
const base = z.object({ id: name, created: stamp, updated: stamp });
const category = base.extend({ name });
const food = category.extend({ tags: z.array(name).min(1) });
const daily = base.extend({ date, note: z.string() });
const event = daily.extend({
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
});
const meal = event.extend({
  kind: z.literal("meal"),
  foods: z.array(food).min(1),
  photo: z
    .string()
    .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)
    .max(200000)
    .optional(),
});
const score = z.number().int().min(0).max(3).nullable();
const symptom = event.extend({
  kind: z.literal("sym"),
  bowel: z.boolean(),
  bristol: z.number().int().min(1).max(7).nullable(),
  blood: score,
  mucus: score,
  pain: z.number().int().min(0).max(10).nullable(),
  gas: score,
  urgent: score,
  tenesmus: z.boolean().nullable(),
});
const life = daily.extend({
  sleep: z.number().min(0).max(24).nullable(),
  stress: score,
  condition: z.string(),
});
const schedule = base.extend({
  slot: name,
  days: z.array(z.number().int().min(0).max(6)).min(1),
  start: date,
  end: date.nullable(),
  label: name,
});
const med = category.extend({
  note: z.string(),
  externalId: z.string().optional(),
  schedules: z.array(schedule),
});
const check = base.extend({ date, schedule: name });
const schema = z.object({
  version: z.literal(1),
  categories: z.array(category),
  events: z.array(z.discriminatedUnion("kind", [meal, symptom])),
  lives: z.array(life),
  meds: z.array(med),
  checks: z.array(check),
});
export type DB = z.infer<typeof schema>;
export type Meal = z.infer<typeof meal>;
export type Food = z.infer<typeof food>;
export type Sym = z.infer<typeof symptom>;
export type Life = z.infer<typeof life>;
export type Med = z.infer<typeof med>;
export type Schedule = z.infer<typeof schedule>;
export type Check = z.infer<typeof check>;
export type Category = z.infer<typeof category>;
export type Entry = Meal | Sym;
export const keys = ["blood", "mucus", "pain", "gas", "urgent"] as const;
export const labels = {
  blood: "혈변",
  mucus: "점액변",
  pain: "복통",
  gas: "가스·팽만",
  urgent: "배변 긴급성",
  bowel: "배변",
  stress: "스트레스",
  sleep: "수면",
};
export const week = [..."일월화수목금토"];
export function meta() {
  const now = new Date().toISOString();
  return { id: crypto.randomUUID(), created: now, updated: now };
}
export const fresh = (): DB => ({
  version: 1,
  categories:
    "유제품,밀가루,기름진 음식,매운 음식,카페인,고섬유질 음식,생채소,가공식품,당류,알코올,기타"
      .split(",")
      .map((name) => ({ ...meta(), name })),
  events: [],
  lives: [],
  meds: [],
  checks: [],
});
export function local(d = new Date()) {
  return new Date(d.getTime() - 60000 * d.getTimezoneOffset())
    .toISOString()
    .slice(0, 16);
}
export const day = (d = new Date()) => local(d).slice(0, 10);
export const at = (d: string) => new Date(d + "T12:00");
export function shift(d: string, n: number) {
  const a = at(d);
  a.setDate(a.getDate() + n);
  return day(a);
}
export function range(a: string, b: string) {
  const dates: string[] = [];
  for (let d = a; d && d <= b; d = shift(d, 1)) dates.push(d);
  return dates;
}
export function doses(db: DB, d: string) {
  return db.meds.flatMap((m) =>
    m.schedules
      .filter(
        (s) =>
          s.start <= d &&
          (!s.end || s.end >= d) &&
          s.days.includes(at(d).getDay()),
      )
      .map((s) => ({
        ...s,
        check: db.checks.find((c) => c.schedule === s.id && c.date === d),
      })),
  );
}
export function toggle(db: DB, d: string, s: Schedule): DB {
  const rest = db.checks.filter((c) => c.date !== d || c.schedule !== s.id);
  return {
    ...db,
    checks:
      rest.length === db.checks.length
        ? [...rest, { ...meta(), date: d, schedule: s.id }]
        : rest,
  };
}
export function validate(data: unknown) {
  const db = schema.parse(data);
  const unique = (a: string[]) => new Set(a).size === a.length;
  const slots = db.meds.flatMap((m) => m.schedules);
  if (
    !unique(
      [
        ...db.categories,
        ...db.events,
        ...db.lives,
        ...db.meds,
        ...db.checks,
        ...slots,
        ...db.events.flatMap((e) => (e.kind === "meal" ? e.foods : [])),
      ].map((v) => v.id),
    ) ||
    !unique(db.lives.map((l) => l.date)) ||
    !unique(db.checks.map((c) => c.date + c.schedule)) ||
    db.checks.some((c) => !slots.some((s) => s.id === c.schedule)) ||
    db.events.some(
      (e) =>
        e.kind === "meal" &&
        e.foods.some((f) =>
          f.tags.some((t) => !db.categories.some((c) => c.name === t)),
        ),
    )
  )
    throw Error("Invalid records");
  return db;
}
