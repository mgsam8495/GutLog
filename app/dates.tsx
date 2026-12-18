import { valid } from "../lib/stats";
export function Dates({
  a,
  b,
  start,
  end,
  today,
}: {
  a: string;
  b: string;
  today: string;
  start: (s: string) => void;
  end: (s: string) => void;
}) {
  return (
    <>
      <div className="pair">
        <label>
          시작일
          <input
            type="date"
            max={today}
            value={a}
            onChange={(e) => start(e.target.value)}
          />
        </label>
        <label>
          종료일
          <input
            type="date"
            max={today}
            value={b}
            onChange={(e) => end(e.target.value)}
          />
        </label>
      </div>
      {(!valid(a, b) || b > today) && (
        <p>오늘까지의 시작일과 종료일을 순서대로 선택하세요 (최대 366일).</p>
      )}
    </>
  );
}
