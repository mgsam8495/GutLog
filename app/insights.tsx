import { useState } from "react";
import {
  LineChart,
  Line,
  CartesianGrid,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Download, Printer } from "lucide-react";
import { DB, keys, labels, shift } from "../lib/model";
import {
  avg,
  fmt,
  stats,
  valid,
  after,
  compare,
  matches,
  scores,
} from "../lib/stats";
import { download, csv } from "../lib/storage";
import { Dates } from "./dates";
export default function Insights({
  db,
  today,
  report,
}: {
  db: DB;
  today: string;
  report: boolean;
}) {
  const [a, start] = useState(shift(today, report ? -29 : -6)),
    [b, end] = useState(today),
    [chosen, pick] = useState(""),
    [hours, set] = useState(12),
    [metric, choose] = useState<(typeof keys)[number]>("pain");
  const ok = valid(a, b) && b <= today,
    r = stats(db, ok ? a : "", b),
    { days, meals, syms } = r;
  const choices = [
    ...db.categories.map((c) => "t" + c.name),
    ...new Set(meals.flatMap((m) => m.foods.map((f) => "f" + f.name))),
  ];
  const choice = choices.includes(chosen) ? chosen : choices[0],
    groups = compare(r, choice),
    windowed = after(r, choice, hours);
  const blood = syms.filter((s) => s.blood),
    pain = syms.flatMap((s) => (s.pain === null ? [] : [s.pain])),
    means = scores(syms),
    bristol = syms.filter((s) => s.bristol !== null),
    lives = days.flatMap((d) => (d.life ? [d.life] : []));
  const notes = [...r.events, ...lives]
    .filter((e) => e.note)
    .sort((a, b) => a.date.localeCompare(b.date));
  const metrics = ["bowel", ...keys] as const;
  function chart(
    k: (typeof metrics)[number] | "sleep" | "stress",
    paired = false,
  ) {
    const n = days.filter(
      (d) => d[k] != null && (!paired || d[metric] != null),
    ).length;
    return (
      <article key={k}>
        <h3>
          {labels[k]}
          {paired
            ? " · " + labels[metric]
            : k === "bowel"
              ? " 횟수"
              : " 평균"}{" "}
          <small>
            {n}일 {n < 3 ? "· 자료 부족" : ""}
          </small>
        </h3>
        {n ? (
          <ResponsiveContainer width="100%" height={175}>
            <LineChart
              data={days}
              margin={{ top: 12, right: 18, left: -25, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke="#e4eeeb" />
              <XAxis dataKey="short" fontSize={11} minTickGap={15} />
              <YAxis
                fontSize={11}
                domain={[
                  0,
                  k === "bowel" || k === "sleep"
                    ? "auto"
                    : k === "pain"
                      ? 10
                      : 3,
                ]}
              />
              <Tooltip
                labelFormatter={(_, p) => p[0]?.payload.date}
                formatter={(v) => fmt(Number(v))}
              />
              <Line
                name={labels[k]}
                dataKey={k}
                stroke="#098679"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
              {paired && (
                <>
                  <YAxis
                    orientation="right"
                    yAxisId="right"
                    width={23}
                    domain={[0, metric === "pain" ? 10 : 3]}
                  />
                  <Line
                    yAxisId="right"
                    dataKey={metric}
                    name={labels[metric]}
                    stroke="#b55c31"
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                  <Legend />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p>
            {paired
              ? "두 항목을 함께 기록한 날이 없습니다."
              : "해당 기록이 없습니다."}
          </p>
        )}
      </article>
    );
  }
  return (
    <section>
      <article className="controls">
        <div className="row">
          <div className="tags">
            {[7, 14, 30].map((n) => (
              <button
                key={n}
                aria-pressed={b === today && a === shift(today, 1 - n)}
                onClick={() => {
                  start(shift(today, 1 - n));
                  end(today);
                }}
              >
                최근 {n}일
              </button>
            ))}
          </div>
          {report && ok && (
            <div className="flex gap-2">
              <button
                className="outline"
                onClick={() =>
                  download("GutLog-" + a + "_" + b + ".csv", csv(r))
                }
              >
                <Download /> CSV
              </button>
              <button className="primary" onClick={() => window.print()}>
                <Printer /> 인쇄 / PDF
              </button>
            </div>
          )}
        </div>
        <Dates {...{ a, b, start, end, today }} />
      </article>
      {ok && (
        <>
          <article>
            <h2>
              {a} ~ {b}
            </h2>
            <p>
              식사 {meals.length}건 · 증상 {syms.length}건 · 증상 기록{" "}
              {r.observed}일 · 생활 {lives.length}일
            </p>
            <p>
              복약 {r.checked}/{r.slots.length} 확인 · 미확인은 미복용을 뜻하지
              않습니다.
            </p>
            {r.slots.length > 0 &&
              Array.from(new Set(r.slots.map((s) => s.label))).map((l) => {
                const slots = r.slots.filter((s) => s.label === l);
                return (
                  <p key={l}>
                    {l}　{slots.filter((s) => s.check).length}/{slots.length}{" "}
                    확인
                  </p>
                );
              })}
            {!syms.length ? (
              <p>
                분석할 증상 기록이 없습니다. 기록을 추가하거나 기간을 변경해
                주세요.
              </p>
            ) : (
              <p>
                일평균 배변 {fmt(r.bowel)}회 · 증상 기록일만 포함합니다.
                미입력은 — 또는 그래프의 빈 구간으로 표시합니다.
              </p>
            )}
            <p>
              자가 기록의 관찰 결과입니다. 원인이나 치료 효과를 판단할 수
              없습니다. 3건 또는 3일 미만의 표본은 특히 적습니다.
            </p>
          </article>
          {report && (
            <>
              <article>
                <h2>증상 요약</h2>
                <p>
                  혈변{" "}
                  {syms.some((s) => s.blood !== null)
                    ? blood.length + "건"
                    : "—"}
                  　
                  {Array.from(new Set(blood.map((s) => s.date)))
                    .map(
                      (d) =>
                        d +
                        " (" +
                        blood.filter((s) => s.date === d).length +
                        "건)",
                    )
                    .join(", ")}
                </p>
                <p>
                  복통 최고 {pain.length ? Math.max(...pain) : "—"} / 10 ·
                  잔변감{" "}
                  {syms.some((s) => s.tenesmus !== null)
                    ? syms.filter((s) => s.tenesmus).length + "건"
                    : "—"}{" "}
                  / 응답 {syms.filter((s) => s.tenesmus !== null).length}건
                </p>
                {keys.map((k) => (
                  <div key={k} className="row">
                    {labels[k]} 평균{" "}
                    <b>
                      {fmt(means[k])} (
                      {syms.filter((s) => s[k] !== null).length}건)
                    </b>
                  </div>
                ))}
              </article>
              <article>
                <h2>생활 습관과 음식 태그</h2>
                <p>
                  평균 수면 {fmt(avg(days.map((d) => d.sleep)))}시간 (
                  {lives.filter((l) => l.sleep !== null).length}일) · 스트레스
                  평균 {fmt(avg(days.map((d) => d.stress)))} / 3 (
                  {lives.filter((l) => l.stress !== null).length}일)
                </p>
                <p>
                  컨디션{" "}
                  {lives.some((l) => l.condition)
                    ? ["좋음", "보통", "나쁨"]
                        .map(
                          (c) =>
                            c +
                            " " +
                            lives.filter((l) => l.condition === c).length +
                            "일",
                        )
                        .join(" · ")
                    : "—"}
                </p>
                {db.categories.map((c) => {
                  const n = meals.filter((m) =>
                    matches(m, "t" + c.name),
                  ).length;
                  return n ? (
                    <span className="chip" key={c.id}>
                      {c.name} {n}끼
                    </span>
                  ) : null;
                })}
              </article>
              <article>
                <h2>특이사항 및 메모</h2>
                {notes.length ? (
                  notes.map((e) => (
                    <p key={e.id}>
                      {e.date}　{"time" in e ? e.time : "생활"} · {e.note}
                    </p>
                  ))
                ) : (
                  <p>메모가 없습니다.</p>
                )}
              </article>
            </>
          )}
          <div className="charts">{metrics.map((k) => chart(k))}</div>
          {!report && (
            <>
              <article>
                <h2>브리스톨 대변 형태 분포 · {bristol.length}건</h2>
                {bristol.length ? (
                  <ResponsiveContainer width="100%" height={170}>
                    <BarChart
                      data={Array.from({ length: 7 }, (_, i) => ({
                        type: i + 1,
                        count: bristol.filter((s) => s.bristol === i + 1)
                          .length,
                      }))}
                    >
                      <XAxis dataKey="type" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar
                        dataKey="count"
                        name="기록 수"
                        fill="#48a999"
                        radius={5}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p>대변 형태 기록이 없습니다.</p>
                )}
              </article>
              <article>
                <h2>음식과 증상 비교</h2>
                <select
                  aria-label="음식 또는 태그"
                  value={choice}
                  onChange={(e) => pick(e.target.value)}
                >
                  {choices.map((v) => (
                    <option key={v} value={v}>
                      {v[0] === "t" ? "태그" : "음식"} · {v.slice(1)}
                    </option>
                  ))}
                </select>
                <p>
                  식사를 기록한 날만 비교합니다. 미기록은 해당 음식이 목록에
                  없다는 뜻입니다. 항목별 일평균을 다시 평균하며 괄호는 유효
                  일수입니다.
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>항목</th>
                      <th>섭취 기록 {groups[0].n}일</th>
                      <th>미기록 {groups[1].n}일</th>
                    </tr>
                  </thead>
                  <tbody>
                    {keys.map((k, i) => (
                      <tr key={k}>
                        <td>{labels[k]}</td>
                        {groups.map((g, j) => (
                          <td key={j}>
                            {fmt(g.values[i].mean)} ({g.values[i].n}일)
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {groups.some((g) => g.values.some((v) => v.n < 3)) && (
                  <p>자료 부족 · 3일 미만인 항목은 비교에 주의하세요.</p>
                )}
              </article>
              <article>
                <h2>{choice?.slice(1)} 섭취 후 증상 기록</h2>
                <div className="tags">
                  {[6, 12, 24, 48].map((h) => (
                    <button
                      key={h}
                      aria-pressed={h === hours}
                      onClick={() => set(h)}
                    >
                      {h}시간
                    </button>
                  ))}
                </div>
                <p>
                  기간 내 식사 직후부터 선택 시간까지의 기록입니다. 기간
                  끝에서는 관찰 시간이 짧아집니다. 여러 식사와 겹친 증상은 각
                  쌍에 표시하고 고유 건수에서는 한 번 셉니다.
                </p>
                <b>
                  해당 식사 {meals.filter((m) => matches(m, choice)).length}건 ·
                  연결 {windowed.pairs.length}쌍 · 고유 증상 {windowed.unique}건
                </b>
                {windowed.unique < 3 && <p>자료 부족</p>}
                {windowed.pairs.map(({ m, s, minutes }) => (
                  <p key={m.id + s.id}>
                    {m.date.slice(5)} {m.time} → {s.date.slice(5)} {s.time} (
                    {Math.floor(minutes / 60)}시간 {minutes % 60}분) ·{" "}
                    {s.bowel ? "배변" : "배변 안 함"}{" "}
                    {keys
                      .map((k) => (s[k] === null ? "" : labels[k] + " " + s[k]))
                      .join(" ")}{" "}
                    {s.note}
                  </p>
                ))}
              </article>
              <article>
                <h2>생활 습관과 증상</h2>
                <select
                  aria-label="비교할 증상"
                  value={metric}
                  onChange={(e) => choose(e.target.value as typeof metric)}
                >
                  {keys.map((k) => (
                    <option key={k} value={k}>
                      {labels[k]}
                    </option>
                  ))}
                </select>
                <p>
                  왼쪽 축은 수면 시간 또는 스트레스, 오른쪽 축은 증상입니다.
                  일수는 두 값이 모두 있는 날입니다.
                </p>
              </article>
              <div className="charts">
                {chart("sleep", true)}
                {chart("stress", true)}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
