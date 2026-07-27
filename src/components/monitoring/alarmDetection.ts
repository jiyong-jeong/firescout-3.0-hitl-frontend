/**
 * 폴링 중 기존에 없던 새 pending 카드가 생겼는지 판단.
 * 가장 최신 카드의 detectedAt이 직전 기준값보다 더 최신이면 신규 카드로 본다.
 * prev가 null(최초 폴링)이면 기준값만 잡고 소리를 내지 않는다.
 */
export function shouldPlayAlarm(prev: string | null, next: string): boolean {
  return prev !== null && next > prev;
}
