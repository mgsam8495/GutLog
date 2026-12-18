import { test, expect, type Page } from "@playwright/test";
import { day, shift } from "../lib/model";
const buttons = (p: Page) => (name: string) =>
  p.getByRole("button", { name, exact: true }).last().click();
const data = (p: Page) =>
  p.evaluate(() => JSON.parse(localStorage.getItem("gutlog:v1") || "{}"));
for (const width of [375, 768, 1360])
  test("navigation " + width, async ({ page: p }, info) => {
    await p.setViewportSize({ width, height: 860 });
    await p.goto("/");
    const click = buttons(p);
    await expect(p.getByText("아직 식사와 증상 기록이 없어요")).toBeVisible();
    await p.screenshot({ path: info.outputPath("home.png"), fullPage: true });
    for (const name of ["기록", "분석", "리포트", "홈"]) {
      await click(name);
      await expect(p.locator("h1")).toHaveText(
        name === "홈" ? "오늘의 건강 일지" : name,
      );
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await click("기록하기");
      await click("증상 기록");
      await expect(p.locator("dialog")).toBeVisible();
      expect(
        await p
          .locator("dialog")
          .evaluate((e) => e.scrollWidth <= e.clientWidth),
      ).toBeTruthy();
      await click("닫기");
    }
  });
test("diary round trip", async ({ page: p }, info) => {
  await p.setViewportSize({ width: 390, height: 844 });
  const click = buttons(p);
  p.on("dialog", (d) => d.accept(d.type() === "prompt" ? "간식" : undefined));
  await p.goto("/");
  const photo = await p.screenshot();
  await click("기록하기");
  await click("식사 기록");
  await p.locator("[type=time]").fill("08:00");
  await p.getByPlaceholder("음식 이름").fill("파스타");
  await click("유제품");
  await click("밀가루");
  await click("＋ 새 태그");
  await click("음식 추가");
  await p.getByPlaceholder("음식 이름").last().fill("밥");
  await click("기타");
  await p
    .locator("[type=file]")
    .setInputFiles({
      name: "sample.png",
      mimeType: "image/png",
      buffer: photo,
    });
  await expect(p.getByAltText("식사 사진")).toBeVisible();
  await click("저장");
  await p.reload();
  await expect(p.getByText("파스타, 밥")).toBeVisible();
  let db = await data(p);
  expect(db.events[0].foods[0].tags).toEqual(["유제품", "밀가루", "간식"]);
  expect(db.events[0].photo).toContain("image/jpeg");
  await p.locator(".event").click();
  await p.locator("textarea").fill("수정");
  await click("저장");
  await click("기록하기");
  await click("식사 기록");
  await p.getByPlaceholder("음식 이름").fill("파스타");
  await expect(p.locator(".tags [aria-pressed=true]")).toHaveCount(3);
  await click("닫기");
  await click("기록하기");
  await click("증상 기록");
  await p.locator("[type=time]").fill("09:00");
  await click("0");
  await click("저장");
  expect(await p.locator(".event time").allTextContents()).toEqual([
    "08:00",
    "09:00",
  ]);
  db = await data(p);
  expect(db.events[1].bowel).toBe(false);
  expect(db.events[1].pain).toBe(0);
  expect(db.events[1].blood).toBeNull();
  await p.locator(".event").last().click();
  await click("배변함");
  await p.locator("dialog select").selectOption("4");
  await click("4");
  await click("저장");
  await p.locator(".life").click();
  await p.locator("[type=number]").fill("7");
  await click("1 경미함");
  await click("좋음");
  await click("저장");
  await click("분석");
  await click("최근 14일");
  await click("6시간");
  await expect(p.getByText(/연결 1쌍/)).toBeVisible();
  await expect(p.locator(".recharts-surface").first()).toBeVisible();
  await p.screenshot({ path: info.outputPath("analysis.png"), fullPage: true });
  await click("리포트");
  await click("최근 30일");
  const download = async (name: string) => {
    const task = p.waitForEvent("download");
    await click(name);
    return (await task).path();
  };
  const csv = await download("CSV");
  expect((await import("node:fs")).readFileSync(csv, "utf8")).toContain(
    "파스타",
  );
  await p.pdf({ path: info.outputPath("print.pdf"), format: "A4" });
  await click("데이터 관리");
  const backup = await download("JSON 백업");
  await click("전체 기록 삭제");
  expect((await data(p)).events.length).toBe(0);
  await click("데이터 관리");
  await p.locator("[type=file]").setInputFiles(backup);
  await expect(p.locator("dialog")).not.toBeVisible();
  expect((await data(p)).events.length).toBe(2);
  await click("기록");
  await click("식사");
  await expect(p.locator(".event")).toHaveCount(1);
  await click("전체");
  await p.locator(".event").first().click();
  await p.locator("dialog [type=date]").fill(shift(day(), -1));
  await click("저장");
  await expect(p.locator(".event")).toHaveCount(1);
  if (day().endsWith("01")) await click("다음 달");
  await click(day());
  await p.locator(".event").click();
  await click("삭제");
  if (day().endsWith("01")) await click("이전 달");
  await click(shift(day(), -1));
  await p.locator(".event").click();
  await click("삭제");
  expect((await data(p)).events.length).toBe(0);
});
test("medicine history", async ({ page: p }) => {
  const click = buttons(p);
  p.on("dialog", (d) => d.accept());
  const yesterday = shift(day(), -1);
  await p.clock.setFixedTime(new Date(yesterday + "T10:00"));
  await p.goto("/");
  await click("약 추가");
  await p.getByPlaceholder("직접 입력").fill("메자반");
  await click("저녁");
  await click("저장");
  const dose = p.locator(".dose").first();
  await dose.click();
  expect((await data(p)).checks.length).toBe(1);
  await dose.click();
  expect((await data(p)).checks.length).toBe(0);
  await dose.click();
  await p.clock.setFixedTime(new Date(day() + "T10:00"));
  await p.reload();
  await expect(dose).toHaveAttribute("aria-pressed", "false");
  await click("약 관리");
  await p.locator("dialog .dose").click();
  await click("비활성화");
  await click("기록");
  if (day().endsWith("01")) await click("이전 달");
  await click(yesterday);
  await expect(dose).toHaveAttribute("aria-pressed", "true");
  await dose.click();
  expect((await data(p)).checks.length).toBe(0);
});
test("custom dates, schedule revision and lifestyle correction", async ({
  page: p,
}) => {
  const click = buttons(p);
  p.on("dialog", (d) =>
    d.accept(d.type() === "prompt" ? "점심 직후" : undefined),
  );
  await p.goto("/");
  await click("약 추가");
  await p.getByPlaceholder("직접 입력").fill("예시");
  await click("＋ 사용자 지정");
  await click("요일 지정");
  await p
    .locator("dialog .choices")
    .last()
    .locator("button")
    .nth(new Date().getDay())
    .click();
  await click("저장");
  await expect(p.locator(".dose")).toHaveCount(2);
  await click("약 관리");
  await p.locator("dialog .dose").click();
  await p.getByPlaceholder("직접 입력").fill("수정된 약");
  await click("오전");
  await click("저장");
  await expect(p.locator(".dose")).toHaveCount(1);
  await expect(p.locator(".dose")).toContainText("수정된 약");
  await p.locator(".life").click();
  await click("좋음");
  await click("저장");
  await p.locator(".life").click();
  await click("나쁨");
  await click("저장");
  expect((await data(p)).lives.length).toBe(1);
  await p.locator(".life").click();
  await click("삭제");
  expect((await data(p)).lives.length).toBe(0);
  for (const label of ["기록", "분석", "리포트"]) {
    await click(label);
    await p.locator("main [type=date]").first().fill(shift(day(), -3));
    await expect(p.locator("main [type=date]").first()).toHaveValue(
      shift(day(), -3),
    );
  }
});
