import { describe, it, expect } from "vitest";
import { shouldPlayAlarm } from "./alarmDetection";

describe("shouldPlayAlarm", () => {
  it("최초 폴링(prev=null)은 기준값만 잡고 울리지 않는다", () => {
    expect(shouldPlayAlarm(null, "2026-06-11T10:00:00")).toBe(false);
  });

  it("더 최신 카드가 생기면 울린다", () => {
    expect(shouldPlayAlarm("2026-06-11T10:00:00", "2026-06-11T11:00:00")).toBe(true);
  });

  it("최신 카드가 그대로면 울리지 않는다", () => {
    expect(shouldPlayAlarm("2026-06-11T10:00:00", "2026-06-11T10:00:00")).toBe(false);
  });

  it("최신 카드가 더 과거면(신규 아님) 울리지 않는다", () => {
    expect(shouldPlayAlarm("2026-06-11T10:00:00", "2026-06-11T09:00:00")).toBe(false);
  });
});
