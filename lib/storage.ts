import { DB, fresh, validate, keys, labels } from "./model";
import { Stats } from "./stats";
const key = "gutlog:v1";
export const read = () => {
  const raw = localStorage.getItem(key);
  return raw ? validate(JSON.parse(raw)) : fresh();
};
export function write(db: DB) {
  const clean = validate(db);
  localStorage.setItem(key, JSON.stringify(clean));
  return clean;
}
export function download(name: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([text], {
      type: name.endsWith("csv")
        ? "text/csv;charset=utf-8"
        : "application/json",
    }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
export function csv(r: Stats) {
  const rows: unknown[][] = [
    [
      "날짜",
      "시간",
      "종류",
      "음식 또는 약",
      "태그 또는 시간대",
      "배변",
      "Bristol",
      ...keys.map((k) => labels[k]),
      "잔변감",
      "수면",
      "스트레스",
      "컨디션",
      "메모",
      "ID",
    ],
  ];
  for (const e of r.events)
    if (e.kind === "meal")
      for (const f of e.foods)
        rows.push([
          e.date,
          e.time,
          "식사",
          f.name,
          f.tags.join(" / "),
          ...Array(11),
          e.note,
          e.id,
        ]);
    else
      rows.push([
        e.date,
        e.time,
        "증상",
        "",
        "",
        e.bowel,
        e.bristol,
        ...keys.map((k) => e[k]),
        e.tenesmus,
        "",
        "",
        "",
        e.note,
        e.id,
      ]);
  for (const d of r.days) {
    const l = d.life;
    if (l)
      rows.push([
        d.date,
        "",
        "생활",
        ...Array(10),
        l.sleep,
        l.stress,
        l.condition,
        l.note,
        l.id,
      ]);
    for (const s of d.slots)
      rows.push([
        d.date,
        s.check?.created,
        s.check ? "복약 확인" : "미확인",
        s.label,
        s.slot,
        ...Array(12),
        s.check?.id ?? s.id,
      ]);
  }
  return (
    "\ufeff" +
    rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(v ?? "")
                .replace(/^(?=\s*[=+@-])/, "'")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
export async function compress(file: File) {
  if (file.size > 10 * 1024 * 1024) throw Error();
  const img = await createImageBitmap(file),
    canvas = document.createElement("canvas"),
    scale = Math.min(1, 720 / Math.max(img.width, img.height));
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  for (const quality of [0.78, 0.58, 0.38, 0.2]) {
    const data = canvas.toDataURL("image/jpeg", quality);
    if (data.length <= 200000) return data;
  }
  throw Error();
}
