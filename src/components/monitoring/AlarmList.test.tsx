import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { HitlStatus } from "@/types/hitl";
import type { HitlData, HitlListRequest, HitlListResponse } from "@/types/hitl";
import { HitlService } from "@/services/hitlService";
import AlarmList from "./AlarmList";

vi.mock("@/services/hitlService", () => ({
  HitlService: { getHitlList: vi.fn() },
}));

const mockedGetHitlList = vi.mocked(HitlService.getHitlList);

function makeCard(id: string, detectedAt: string): HitlData {
  return {
    id,
    status: HitlStatus.PENDING,
    cameraId: "cam-1",
    cameraName: "Camera 1",
    deviceName: "Device 1",
    clientName: "Client 1",
    detectedAt,
    createdAt: detectedAt,
    inferenceLogId: "log-1",
  };
}

function makeResponse(cards: HitlData[]): HitlListResponse {
  return {
    success: true,
    message: "",
    hitlList: cards,
    page: 0,
    size: 10,
    totalElements: cards.length,
    totalPages: 1,
  };
}

// 폴링이 신규 감지용으로 조회하는 "가장 최신 pending 카드"의 detectedAt
let newestDetectedAt = "2026-06-11T10:00:00";

// Web Audio 모킹 — 비프음 재생 시 oscillator.start 호출을 추적
const oscStart = vi.fn();
class MockOscillator {
  type = "";
  frequency = { value: 0 };
  connect() {
    return this;
  }
  start = oscStart;
  stop = vi.fn();
}
class MockGain {
  gain = { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() };
  connect() {
    return this;
  }
}
class MockAudioContext {
  state = "suspended";
  currentTime = 0;
  destination = {};
  resume = vi.fn(() => {
    this.state = "running";
    return Promise.resolve();
  });
  createOscillator() {
    return new MockOscillator();
  }
  createGain() {
    return new MockGain();
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  oscStart.mockClear();
  newestDetectedAt = "2026-06-11T10:00:00";
  mockedGetHitlList.mockImplementation(async (params?: HitlListRequest) => {
    // 신규 감지용 최신 카드 조회 (DESC, size 1)
    if (params?.sortDirection === "DESC" && params?.size === 1) {
      return makeResponse([makeCard("newest", newestDetectedAt)]);
    }
    // 일반 목록 / 탭 카운트
    return makeResponse([makeCard("hitl-1", "2026-06-11T09:00:00")]);
  });
  vi.stubGlobal("AudioContext", MockAudioContext);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// 한 번의 폴링 틱(1초)을 흘려보낸다
async function tick(times = 1) {
  for (let i = 0; i < times; i++) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
  }
}

// 초기 로드 후 오디오 unlock까지 마친 상태로 만든다
async function mountUnlocked() {
  render(<AlarmList onAlarmSelect={() => {}} />);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1);
  });
  fireEvent.mouseDown(document); // 브라우저 autoplay 정책 대응 unlock
}

describe("AlarmList 신규 pending 알람음", () => {
  it("pending 탭에서 새 카드가 생기면 알람음이 재생된다", async () => {
    await mountUnlocked();

    await tick(); // 첫 폴링: 기준값 설정
    newestDetectedAt = "2026-06-11T11:00:00"; // 더 최신 카드 생성
    await tick(); // 감지 → 재생

    expect(oscStart).toHaveBeenCalled();
  });

  it("다른 탭(False Alarms)에 있어도 새 pending 카드가 생기면 재생된다", async () => {
    render(<AlarmList onAlarmSelect={() => {}} />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    // False Alarms 탭으로 전환 (탭 클릭 시 오디오도 unlock됨)
    fireEvent.click(screen.getByText(/False Alarms/));

    await tick(); // 기준값 설정
    newestDetectedAt = "2026-06-11T11:00:00"; // 새 pending 카드 생성
    await tick(); // 탭 무관 감지 → 재생

    expect(oscStart).toHaveBeenCalled();
  });

  it("새 카드가 없으면(최신 detectedAt 동일) 재생되지 않는다", async () => {
    await mountUnlocked();

    await tick(); // 기준값 설정
    await tick(); // 변화 없음

    expect(oscStart).not.toHaveBeenCalled();
  });

  it("사용자 상호작용(오디오 unlock) 전에는 재생되지 않는다", async () => {
    render(<AlarmList onAlarmSelect={() => {}} />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    await tick(); // 기준값 설정 (unlock 안 됨)
    newestDetectedAt = "2026-06-11T11:00:00";
    await tick(); // 감지되지만 ctx 없어 무음

    expect(oscStart).not.toHaveBeenCalled();
  });
});
