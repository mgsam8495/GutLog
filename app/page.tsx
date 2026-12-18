"use client";
import { Dates } from "./dates";
import { useEffect, useRef, useState } from "react";
import {
  House,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  Settings2,
  Plus,
  Pill,
  Utensils,
  Activity,
  Moon,
  ChevronRight,
  ChevronLeft,
  X,
  Check,
  Clock3,
  Toilet,
  NotebookPen,
  ShieldCheck,
} from "lucide-react";
import {
  DB,
  Entry,
  Med,
  day,
  at,
  shift,
  week,
  doses,
  toggle,
  labels,
  keys,
  validate,
  fresh,
  local,
} from "../lib/model";
import { stats, fmt, level, valid } from "../lib/stats";
import { read, write, download } from "../lib/storage";
import { RecordForm, Lifestyle, Medicine } from "./forms";
import Insights from "./insights";
const links = ["홈", "기록", "분석", "리포트"],
  icons = [House, CalendarDays, ChartNoAxesCombined, ClipboardList];
const titles: Record<string, string> = {
  new: "무엇을 기록할까요?",
  meal: "식사 기록",
  sym: "증상 기록",
  life: "생활 습관",
  med: "약 정보",
  manage: "약 관리",
  settings: "데이터 관리",
};
type Modal = { mode: string; date: string; item?: Entry; med?: Med };
export default function Page() {
  const [db, set] = useState<DB>(),
    [today, now] = useState(""),
    [error, fail] = useState(false);
  useEffect(() => {
    function load() {
      try {
        set(read());
        now(day());
      } catch {
        fail(true);
      }
    }
    load();
    const id = setInterval(() => now(day()), 5000);
    window.addEventListener("storage", load);
    return () => {
      clearInterval(id);
      window.removeEventListener("storage", load);
    };
  }, []);
  if (error)
    return (
      <main>
        저장소에 접근할 수 없거나 기존 기록을 읽을 수 없습니다. 브라우저 설정을
        확인해 주세요. 원본은 변경하지 않았습니다.
      </main>
    );
  return db ? (
    <Diary db={db} today={today} set={set} />
  ) : (
    <main>GutLog · 기록을 불러오는 중입니다.</main>
  );
}
function Diary({
  db,
  today,
  set,
}: {
  db: DB;
  today: string;
  set: (d: DB) => void;
}) {
  const [page, go] = useState(0),
    [modal, show] = useState<Modal>(),
    [a, start] = useState(today),
    [b, end] = useState(today),
    [month, move] = useState(today.slice(0, 7)),
    [filter, select] = useState("전체");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    } else dialog.current?.close();
  }, [modal]);
  const open = (mode: string, date = today, item?: Entry, med?: Med) =>
    show({ mode, date, item, med });
  const save = (data: DB) => {
    try {
      set(write(data));
      if (
        page === 1 &&
        modal &&
        ["meal", "sym"].includes(modal.mode) &&
        data.events.length >= db.events.length
      ) {
        const dt = data.events.at(-1)!.date;
        start(dt);
        end(dt);
        move(dt.slice(0, 7));
        select("전체");
      }
      show(undefined);
    } catch {
      alert(
        "저장하지 못했습니다. 입력값과 브라우저 저장 공간을 확인하세요. 기존 기록은 유지됩니다.",
      );
    }
  };
  const props = { db, save, date: modal?.date ?? today, today };
  const r = stats(db, today, today),
    d = r.days[0],
    first = at(month + "-01"),
    last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  function meds(date: string) {
    const slots = doses(db, date);
    return slots.length ? (
      <div>
        {slots.map((s) => (
          <button
            key={s.id}
            className="dose"
            aria-pressed={!!s.check}
            onClick={() => save(toggle(db, date, s))}
          >
            <span className="box">{s.check && <Check size={17} />}</span>
            <b>{s.label}</b>
            <small>{s.slot}</small>
            <span className="ml-auto text-sm">
              {s.check
                ? local(new Date(s.check.created)).slice(11) + " 확인"
                : "미확인"}
            </span>
          </button>
        ))}
        <p>미확인은 복용 기록이 없는 상태입니다.</p>
      </div>
    ) : (
      <p>
        {db.meds.length
          ? "이 날짜에 예정된 약이 없어요."
          : "정기적으로 복용하는 약을 등록하고 매일 체크해 보세요."}
      </p>
    );
  }
  function life(date: string) {
    const l = db.lives.find((v) => v.date === date);
    return (
      <button className="life" onClick={() => open("life", date)}>
        {l ? (
          <>
            <span>
              수면 {fmt(l.sleep)}시간 · 스트레스 {fmt(l.stress)} · 컨디션{" "}
              {l.condition || "—"}
            </span>
            <p>{l.note}</p>
          </>
        ) : (
          <>수면, 스트레스, 컨디션을 남겨 보세요.</>
        )}
        <strong>{l ? "기록 수정" : "+ 생활 습관 기록"}</strong>
      </button>
    );
  }
  function timeline(events: Entry[]) {
    return events.length ? (
      <div>
        {events.map((e) => (
          <button
            key={e.id}
            className="event"
            onClick={() => open(e.kind, e.date, e)}
          >
            <time>{e.time}</time>
            <i className={e.kind}>
              {e.kind === "meal" ? <Utensils /> : <Activity />}
            </i>
            <span className="grow">
              <b>
                {e.kind === "meal"
                  ? e.foods.map((f) => f.name).join(", ")
                  : [
                      e.bowel ? "배변함" : "배변 안 함",
                      ...keys.flatMap((k) =>
                        e[k] === null ? [] : [labels[k] + " " + e[k]],
                      ),
                    ].join(" · ")}
              </b>
              <small>
                {e.kind === "meal" ? "식사" : "증상"} {e.note && " · " + e.note}
              </small>
            </span>
            {e.kind === "meal" && e.photo && (
              <img
                src={e.photo}
                alt=""
                className="size-12 rounded-xl object-cover"
              />
            )}
            <ChevronRight />
          </button>
        ))}
      </div>
    ) : (
      <div className="empty">
        <i>
          <NotebookPen />
        </i>
        <b>아직 식사와 증상 기록이 없어요</b>
        <p>기록하기를 눌러 첫 기록을 남겨 보세요.</p>
      </div>
    );
  }
  const date = at(today);
  return (
    <>
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => go(0)}>
            <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden>
              <rect width="40" height="40" rx="13" fill="#08796e" />
              <path
                d="M13 9v5q0 3 3 3h9a3.5 3.5 0 0 0 0-7h-5M27 31v-5q0-3-3-3h-9a3.5 3.5 0 0 0 0 7h5"
                fill="none"
                stroke="white"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
            GutLog
          </button>
          <nav>
            {links.map((l, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={l}
                  aria-current={page === i ? "page" : undefined}
                  onClick={() => {
                    go(i);
                    window.scrollTo(0, 0);
                  }}
                >
                  <Icon />
                  {l}
                </button>
              );
            })}
          </nav>
          <button
            className="gear"
            onClick={() => open("settings")}
            aria-label="데이터 관리"
          >
            <Settings2 />
          </button>
          <button className="primary add" onClick={() => open("new")}>
            <Plus />
            기록하기
          </button>
        </div>
      </header>
      <main>
        <div className="heading">
          <div>
            <p>
              {page === 0
                ? today.slice(0, 4) +
                  "년 " +
                  (date.getMonth() + 1) +
                  "월 " +
                  date.getDate() +
                  "일 " +
                  week[date.getDay()] +
                  "요일"
                : [
                    "",
                    "날짜별 기록 조회",
                    "증상과 생활 패턴",
                    "진료용 기록 요약",
                  ][page]}
            </p>
            <h1>{["오늘의 건강 일지", "기록", "분석", "리포트"][page]}</h1>
          </div>
          <button className="privacy" onClick={() => open("settings")}>
            <ShieldCheck />이 브라우저에만 저장
          </button>
        </div>
        {page === 0 ? (
          <>
            <article className="hero">
              <div className="row">
                <h2>
                  <Pill />
                  오늘의 약{" "}
                  <em>
                    {r.checked}/{r.slots.length} 완료
                  </em>
                </h2>
                <button onClick={() => open("manage")}>
                  약 관리 <ChevronRight />
                </button>
              </div>
              <div className="medbody">
                {meds(today)}
                <button className="outline" onClick={() => open("med")}>
                  <Plus /> 약 추가
                </button>
              </div>
              <svg className="art" viewBox="0 0 200 140" aria-hidden>
                <ellipse cx="102" cy="125" rx="80" ry="9" fill="#c2e4db" />
                <g transform="rotate(12 110 80)">
                  <rect
                    x="76"
                    y="31"
                    width="78"
                    height="92"
                    rx="19"
                    fill="#fff"
                  />
                  <rect x="76" y="57" width="78" height="48" fill="#62b9a6" />
                  <rect
                    x="81"
                    y="14"
                    width="68"
                    height="24"
                    rx="7"
                    fill="#24897d"
                  />
                  <path
                    stroke="#fff"
                    strokeWidth="8"
                    d="M115 67v28m-14-14h28"
                  />
                </g>
                <g transform="rotate(-35 63 100)">
                  <rect
                    x="26"
                    y="84"
                    width="74"
                    height="32"
                    rx="16"
                    fill="white"
                  />
                  <path d="M63 84H42a16 16 0 0 0 0 32h21" fill="#f5b570" />
                </g>
              </svg>
            </article>
            <div className="summary">
              {[Utensils, Toilet, Activity].map((Icon, i) => (
                <article key={i}>
                  <i className={["meal", "bowel", "sym"][i]}>
                    <Icon />
                  </i>
                  <div>
                    <p>{["식사 기록", "배변 횟수", "증상 기록"][i]}</p>
                    <b>
                      {
                        [
                          r.meals.length ? r.meals.length + "회" : "기록 없음",
                          d.bowel === null ? "기록 없음" : d.bowel + "회",
                          r.syms.length ? r.syms.length + "회" : "기록 없음",
                        ][i]
                      }
                    </b>
                  </div>
                </article>
              ))}
            </div>
            <div className="columns">
              <article>
                <div className="row">
                  <h2>
                    <Clock3 />
                    오늘의 타임라인
                  </h2>
                  <button
                    onClick={() => {
                      start(today);
                      end(today);
                      move(today.slice(0, 7));
                      select("전체");
                      go(1);
                    }}
                  >
                    전체 기록 <ChevronRight />
                  </button>
                </div>
                {timeline(r.events)}
              </article>
              <aside>
                <article>
                  <h2>
                    <Moon />
                    생활 습관
                  </h2>
                  {life(today)}
                </article>
                <article>
                  <h2>
                    <Activity />
                    증상 평균
                  </h2>
                  {r.syms.length ? (
                    keys.map((k) => (
                      <div key={k} className="row">
                        {labels[k]}
                        <b>
                          {fmt(d[k])} / {k === "pain" ? 10 : 3}
                        </b>
                      </div>
                    ))
                  ) : (
                    <p>증상을 기록하면 항목별 평균이 표시됩니다.</p>
                  )}
                </article>
              </aside>
            </div>
          </>
        ) : page === 1 ? (
          <div className="columns history">
            <article>
              <div className="row">
                <button
                  aria-label="이전 달"
                  onClick={() => move(shift(month + "-01", -1).slice(0, 7))}
                >
                  <ChevronLeft />
                </button>
                <h2>
                  {first.getFullYear()}년 {first.getMonth() + 1}월
                </h2>
                <button
                  aria-label="다음 달"
                  onClick={() => move(shift(month + "-01", last).slice(0, 7))}
                >
                  <ChevronRight />
                </button>
              </div>
              <div className="calendar">
                {week.map((w) => (
                  <small key={w}>{w}</small>
                ))}
                {Array.from({ length: first.getDay() }, (_, i) => (
                  <span key={"s" + i} />
                ))}
                {Array.from({ length: last }, (_, i) => {
                  const dt = shift(month + "-01", i),
                    s = stats(db, dt, dt),
                    lv = level(s.syms),
                    has = s.events.length || s.checked || s.days[0].life;
                  return (
                    <button
                      key={dt}
                      aria-label={dt}
                      disabled={dt > today}
                      aria-pressed={dt >= a && dt <= b}
                      onClick={() => {
                        start(dt);
                        end(dt);
                      }}
                    >
                      {i + 1}
                      {has ? <span className={"lv" + lv} /> : null}
                    </button>
                  );
                })}
              </div>
              <p>
                표시 없음 · 기록 없음　회색 · 점수 미입력
                <br />
                초록 · 0점　노랑 → 주황 → 빨강 · 점수 증가
              </p>
              <p>
                입력 점수의 척도별 최고 비율을 표시합니다. 의학적 질환 활성도를
                뜻하지 않습니다.
              </p>
            </article>
            <section>
              <article>
                <Dates {...{ a, b, start, end, today }} />
                <div className="tags">
                  {["전체", "식사", "증상", "복약", "생활"].map((f) => (
                    <button
                      key={f}
                      aria-pressed={filter === f}
                      onClick={() => select(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </article>
              {valid(a, b) && b <= today
                ? stats(db, a, b)
                    .days.reverse()
                    .map((v) => {
                      const events =
                          v.entries.length || v.meals.length
                            ? stats(db, v.date, v.date).events.filter(
                                (e) =>
                                  filter === "전체" ||
                                  filter ===
                                    (e.kind === "meal" ? "식사" : "증상"),
                              )
                            : [],
                        m = ["전체", "복약"].includes(filter),
                        l = ["전체", "생활"].includes(filter);
                      if (
                        a !== b &&
                        !events.length &&
                        !(m && v.slots.length) &&
                        !(l && v.life)
                      )
                        return null;
                      return (
                        <article key={v.date}>
                          <h2>{v.date}</h2>
                          {events.length ? (
                            timeline(events)
                          ) : (
                            <p>해당 식사·증상 기록이 없습니다.</p>
                          )}
                          {m && meds(v.date)}
                          {l && life(v.date)}
                        </article>
                      );
                    })
                    .concat(
                      <p key="end">
                        선택 기간의 조회가 끝났습니다. 표시된 날짜가 없으면
                        조건에 맞는 기록이 없습니다.
                      </p>,
                    )
                : null}
            </section>
          </div>
        ) : (
          <Insights key={page} db={db} today={today} report={page === 3} />
        )}
      </main>
      <dialog ref={dialog} onCancel={() => show(undefined)}>
        {modal && (
          <div className="sheet" key={modal.mode}>
            <div className="row">
              <h2>{titles[modal.mode]}</h2>
              <button aria-label="닫기" onClick={() => show(undefined)}>
                <X />
              </button>
            </div>
            {modal.mode === "new" ? (
              <div className="pair">
                {["meal", "sym"].map((k) => (
                  <button
                    key={k}
                    className="pick"
                    onClick={() => open(k, modal.date)}
                  >
                    <i className={k}>
                      {k === "meal" ? <Utensils /> : <Activity />}
                    </i>
                    {titles[k]}
                  </button>
                ))}
              </div>
            ) : modal.mode === "life" ? (
              <Lifestyle {...props} />
            ) : modal.mode === "med" ? (
              <Medicine {...props} item={modal.med} />
            ) : modal.mode === "manage" ? (
              <>
                {db.meds.map((m) => (
                  <button
                    key={m.id}
                    className="dose"
                    onClick={() => open("med", today, undefined, m)}
                  >
                    {m.name} ·{" "}
                    {m.schedules
                      .filter((s) => !s.end)
                      .map((s) => s.slot)
                      .join(", ") || "비활성"}
                    <ChevronRight />
                  </button>
                ))}
                <button className="primary" onClick={() => open("med")}>
                  약 추가
                </button>
              </>
            ) : modal.mode === "settings" ? (
              <section className="grid gap-4">
                <p>
                  이 브라우저의 LocalStorage에만 저장합니다. 암호화되지 않아
                  같은 기기 사용자가 읽을 수 있습니다. 기기를 바꾸거나 브라우저
                  데이터를 지우면 기록을 잃을 수 있습니다. 사진이 포함된 백업
                  파일을 안전하게 보관하세요.
                </p>
                <button
                  className="outline"
                  onClick={() =>
                    download("GutLog-" + today + ".json", JSON.stringify(db))
                  }
                >
                  JSON 백업
                </button>
                <label>
                  JSON 복원
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const data = validate(JSON.parse(await file.text()));
                        if (confirm("현재 데이터를 백업 내용으로 교체할까요?"))
                          save(data);
                      } catch {
                        alert("올바른 GutLog 백업이 아닙니다.");
                      }
                    }}
                  />
                </label>
                <button
                  className="danger"
                  onClick={() =>
                    confirm("모든 기록, 약과 사용자 태그를 영구 삭제할까요?") &&
                    save(fresh())
                  }
                >
                  전체 기록 삭제
                </button>
              </section>
            ) : (
              <RecordForm {...props} item={modal.item} mode={modal.mode} />
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
