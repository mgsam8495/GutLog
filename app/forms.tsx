import { useState } from "react";
import { Plus, Trash2, Camera } from "lucide-react";
import {
  type DB,
  type Entry,
  type Life,
  type Med,
  type Sym,
  type Food,
  keys,
  labels,
  meta,
  local,
  shift,
  week,
} from "../lib/model";
import { compress } from "../lib/storage";
export type Props = {
  db: DB;
  save: (data: DB) => void;
  date: string;
  today: string;
};
export function Choice({
  title,
  list,
  value,
  set,
}: {
  title: string;
  list: string[];
  value: number | null;
  set: (n: number | null) => void;
}) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="choices">
        {list.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-pressed={value === i}
            onClick={() => set(i === value ? null : i)}
          >
            {s}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
const grades = ["0 없음", "1 경미함", "2 보통", "3 심함"];
const hints = {
  blood: "눈에 보이는 피",
  mucus: "점액의 양",
  gas: "가스가 차는 느낌",
  urgent: "참기 어려운 정도",
  pain: "0 없음 ~ 10 가장 심함",
};
const stool = [
  "딱딱한 알갱이",
  "울퉁불퉁한 덩어리",
  "표면이 갈라진 막대",
  "매끈하고 부드러운 막대",
  "경계가 뚜렷한 무른 조각",
  "가장자리가 흐린 죽 형태",
  "고형물이 없는 물 형태",
];
const changed = () => ({ updated: new Date().toISOString() });
const flip = <T,>(arr: T[], v: T) =>
  arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
function Action({
  remove,
  disabled,
}: {
  remove?: () => void;
  disabled?: boolean;
}) {
  return (
    <footer>
      {remove && (
        <button
          type="button"
          className="danger"
          onClick={() => confirm("이 기록을 삭제할까요?") && remove()}
        >
          삭제
        </button>
      )}
      <button disabled={disabled} className="primary grow">
        저장
      </button>
    </footer>
  );
}
function Note({ value, set }: { value: string; set: (v: string) => void }) {
  return (
    <label>
      메모 (선택)
      <textarea
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder="기억해 둘 내용을 적어 주세요"
      />
    </label>
  );
}
const blankFood = (): Food => ({ ...meta(), name: "", tags: [] });
export function RecordForm({
  db,
  date,
  save,
  today,
  item,
  mode,
}: { item?: Entry; mode: string } & Props) {
  const [entry, set] = useState<Entry>(() => {
    const base = { ...meta(), date, time: local().slice(11), note: "" };
    return (
      item ??
      (mode === "meal"
        ? { ...base, kind: "meal", foods: [blankFood()] }
        : {
            ...base,
            kind: "sym",
            bowel: false,
            bristol: null,
            blood: null,
            mucus: null,
            gas: null,
            pain: null,
            urgent: null,
            tenesmus: null,
          })
    );
  });
  const [categories, tags] = useState(db.categories),
    [busy, loading] = useState(false);
  const previous = db.events
    .filter((e) => e.kind === "meal")
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .flatMap((m) => m.foods);
  function edit(i: number, patch: Partial<Food>) {
    if (entry.kind === "meal")
      set({
        ...entry,
        foods: entry.foods.map((f, j) =>
          i === j ? { ...f, ...patch, ...changed() } : f,
        ),
      });
  }
  const rest = db.events.filter((e) => e.id !== entry.id);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (
          entry.kind === "meal" &&
          entry.foods.some((f) => !f.name.trim() || !f.tags.length)
        )
          return alert("음식마다 이름과 태그를 하나 이상 입력해 주세요.");
        save({
          ...db,
          categories,
          events: [...rest, { ...entry, ...changed() }],
        });
      }}
    >
      <div className="pair">
        <label>
          날짜
          <input
            required
            type="date"
            max={today}
            value={entry.date}
            onChange={(e) => set({ ...entry, date: e.target.value })}
          />
        </label>
        <label>
          시간
          <input
            required
            type="time"
            value={entry.time}
            onChange={(e) => set({ ...entry, time: e.target.value })}
          />
        </label>
      </div>
      {entry.kind === "meal" ? (
        <>
          {entry.foods.map((food, i) => (
            <section className="inset" key={food.id}>
              <div className="row">
                <b>음식 {i + 1}</b>
                {entry.foods.length > 1 && (
                  <button
                    type="button"
                    aria-label="음식 삭제"
                    onClick={() =>
                      set({
                        ...entry,
                        foods: entry.foods.filter((f) => f !== food),
                      })
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
              <input
                required
                maxLength={120}
                list="past"
                placeholder="음식 이름"
                value={food.name}
                onChange={(e) => {
                  const name = e.target.value,
                    prior = previous.find((f) => f.name === name.trim());
                  edit(i, { name, tags: prior?.tags ?? food.tags });
                }}
              />
              <div className="tags">
                {categories.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    aria-pressed={food.tags.includes(c.name)}
                    onClick={() => edit(i, { tags: flip(food.tags, c.name) })}
                  >
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const name = prompt("새 태그 이름 (최대 120자)")?.trim();
                    if (
                      name &&
                      name.length <= 120 &&
                      !categories.some((c) => c.name === name)
                    ) {
                      tags([...categories, { ...meta(), name }]);
                      edit(i, { tags: [...food.tags, name] });
                    }
                  }}
                >
                  ＋ 새 태그
                </button>
              </div>
            </section>
          ))}
          <datalist id="past">
            {Array.from(new Set(previous.map((f) => f.name))).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </datalist>
          <p>태그는 개인 분류용입니다. 유해성을 뜻하지 않습니다.</p>
          <button
            type="button"
            className="outline"
            onClick={() =>
              set({ ...entry, foods: [...entry.foods, blankFood()] })
            }
          >
            <Plus /> 음식 추가
          </button>
          <label>
            <Camera className="inline" /> 사진 (선택 · 10 MB 이하, 자동 압축)
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                loading(true);
                try {
                  const photo = await compress(file);
                  set((v) => ({ ...v, photo }));
                } catch {
                  alert(
                    "사진을 읽을 수 없습니다. 작은 JPG 또는 PNG로 시도해 주세요.",
                  );
                } finally {
                  loading(false);
                }
              }}
            />
          </label>
          {entry.photo && (
            <button
              type="button"
              onClick={() => set({ ...entry, photo: undefined })}
            >
              <img
                alt="식사 사진"
                className="max-h-52 rounded-xl"
                src={entry.photo}
              />
              사진 삭제
            </button>
          )}
        </>
      ) : (
        <>
          <p>
            자가 기록용 척도이며 의학적 질환 활성도 점수가 아닙니다. 빈칸은
            미입력입니다. 선택을 다시 누르면 해제됩니다.
          </p>
          <Choice
            title="배변 여부"
            list={["배변 안 함", "배변함"]}
            value={+entry.bowel}
            set={(i) =>
              set({
                ...entry,
                bowel: i === 1,
                bristol: i === 1 ? entry.bristol : null,
              })
            }
          />
          {entry.bowel && (
            <label>
              브리스톨 대변 형태 (Bristol)
              <select
                value={entry.bristol ?? ""}
                onChange={(e) =>
                  set({ ...entry, bristol: +e.target.value || null })
                }
              >
                <option value="">미입력</option>
                {stool.map((s, i) => (
                  <option key={s} value={i + 1}>
                    {i + 1} · {s}
                  </option>
                ))}
              </select>
            </label>
          )}
          {keys.map((k) => (
            <Choice
              key={k}
              title={labels[k] + " · " + hints[k]}
              list={
                k === "pain"
                  ? Array.from({ length: 11 }, (_, i) => String(i))
                  : grades
              }
              value={entry[k]}
              set={(v) => set({ ...entry, [k]: v } as Sym)}
            />
          ))}
          <Choice
            title="잔변감 · 변이 남은 느낌"
            list={["없음", "있음"]}
            value={entry.tenesmus === null ? null : +entry.tenesmus}
            set={(i) => set({ ...entry, tenesmus: i === null ? null : !!i })}
          />
        </>
      )}
      <Note value={entry.note} set={(note) => set({ ...entry, note })} />
      <Action
        disabled={busy}
        remove={item ? () => save({ ...db, events: rest }) : undefined}
      />
    </form>
  );
}
export function Lifestyle({ db, date, save }: Props) {
  const old = db.lives.find((l) => l.date === date),
    rest = db.lives.filter((l) => l.date !== date);
  const [life, set] = useState<Life>(
    () =>
      old ?? {
        ...meta(),
        date,
        sleep: null,
        stress: null,
        condition: "",
        note: "",
      },
  );
  const conditions = ["나쁨", "보통", "좋음"];
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (
          life.sleep == null &&
          life.stress == null &&
          !life.condition &&
          !life.note.trim()
        )
          return alert("한 가지 이상 입력해 주세요.");
        save({ ...db, lives: [...rest, { ...life, ...changed() }] });
      }}
    >
      <p>{date}</p>
      <label>
        수면 시간
        <input
          type="number"
          min="0"
          max="24"
          step="any"
          value={life.sleep ?? ""}
          onChange={(e) =>
            set({
              ...life,
              sleep: e.target.value === "" ? null : +e.target.value,
            })
          }
        />
      </label>
      <Choice
        title="스트레스"
        list={grades}
        value={life.stress}
        set={(stress) => set({ ...life, stress })}
      />
      <Choice
        title="컨디션"
        list={conditions}
        value={conditions.indexOf(life.condition)}
        set={(i) =>
          set({ ...life, condition: i === null ? "" : conditions[i] })
        }
      />
      <Note value={life.note} set={(note) => set({ ...life, note })} />
      <Action remove={old ? () => save({ ...db, lives: rest }) : undefined} />
    </form>
  );
}
export function Medicine({ db, save, today, item }: { item?: Med } & Props) {
  const active = item?.schedules.filter((s) => !s.end);
  const [name, rename] = useState(item?.name ?? ""),
    [note, memo] = useState(item?.note ?? ""),
    [slots, set] = useState(
      active?.length ? active.map((s) => s.slot) : ["오전"],
    ),
    [days, pick] = useState(active?.[0]?.days ?? [0, 1, 2, 3, 4, 5, 6]);
  const defaults = ["오전", "오후", "저녁", "취침 전"];
  function submit(stop = false) {
    if (!stop && (!name.trim() || !days.length || !slots.length))
      return alert("이름, 시간대와 요일을 선택해 주세요.");
    const schedules =
      item?.schedules.map((s) =>
        s.end
          ? s
          : {
              ...s,
              ...changed(),
              end:
                db.checks.some(
                  (c) => c.schedule === s.id && c.date === today,
                ) &&
                (stop ||
                  !slots.includes(s.slot) ||
                  !days.includes(new Date().getDay()))
                  ? today
                  : shift(today, -1),
            },
      ) ?? [];
    if (!stop)
      for (const slot of slots) {
        const old = active?.find(
          (s) =>
            s.slot === slot &&
            s.days.join() === days.join() &&
            s.label === name.trim(),
        );
        if (old) {
          schedules[schedules.findIndex((s) => s.id === old.id)] = old;
          continue;
        }
        schedules.push({
          ...meta(),
          slot,
          days,
          label: name.trim(),
          start: today,
          end: null,
        });
      }
    const med = {
      ...(item ?? meta()),
      ...changed(),
      name: stop ? item!.name : name.trim(),
      note,
      schedules,
    };
    const checks = db.checks.map((c) => {
      const prior = active?.find((s) => s.id === c.schedule),
        next = schedules.find(
          (s) =>
            !s.end &&
            s.slot === prior?.slot &&
            s.days.includes(new Date().getDay()),
        );
      return next && c.date === today
        ? { ...c, schedule: next.id, ...changed() }
        : c;
    });
    save({
      ...db,
      checks,
      meds: [...db.meds.filter((m) => m.id !== med.id), med],
    });
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label>
        약 이름
        <input
          required
          maxLength={120}
          placeholder="직접 입력"
          value={name}
          onChange={(e) => rename(e.target.value)}
        />
      </label>
      <fieldset>
        <legend>복용 시간대 · 여러 개 선택 가능</legend>
        <div className="tags">
          {Array.from(new Set([...defaults, ...slots])).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={slots.includes(s)}
              onClick={() => set(flip(slots, s))}
            >
              {s}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const s = prompt("원하는 시간대")?.trim();
              if (s && s.length <= 120 && !slots.includes(s))
                set([...slots, s]);
            }}
          >
            ＋ 사용자 지정
          </button>
        </div>
      </fieldset>
      <Choice
        title="복용 일정"
        value={days.length === 7 ? 0 : 1}
        list={["매일", "요일 지정"]}
        set={(i) => pick(i === 0 ? [0, 1, 2, 3, 4, 5, 6] : [])}
      />
      <div className="choices">
        {week.map((w, i) => (
          <button
            type="button"
            key={w}
            aria-pressed={days.includes(i)}
            onClick={() => pick(flip(days, i))}
          >
            {w}
          </button>
        ))}
      </div>
      <Note value={note} set={memo} />
      <p>
        변경은 오늘부터 적용됩니다. 이전 날짜와 오늘 확인한 기록은 보존됩니다.
      </p>
      {active?.length ? (
        <button
          type="button"
          className="danger"
          onClick={() => confirm("이 약을 비활성화할까요?") && submit(true)}
        >
          비활성화
        </button>
      ) : null}
      <Action />
    </form>
  );
}
