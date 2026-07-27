import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// jsdom에는 IntersectionObserver가 없으므로 스텁 처리 (무한 스크롤 observer용)
class IntersectionObserverStub implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "";
  readonly thresholds = [];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);
