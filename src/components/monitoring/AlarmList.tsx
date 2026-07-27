import { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle, memo } from "react";
import classNames from "classnames";
import { Time } from "@/Icons";
import { HitlService } from "@/services/hitlService";
import { shouldPlayAlarm } from "./alarmDetection";
import { HitlStatus } from "@/types/hitl";
import type { HitlData, Alarm } from "@/types/hitl";
import "./AlarmList.scss";

interface AlarmListProps {
  selectedAlarmId?: string;
  onAlarmSelect: (alarm: Alarm | null) => void;
  isDemo?: boolean;
}

export interface AlarmListRef {
  refreshCurrentTab: () => Promise<Alarm | null>;
  refreshTabCounts: () => void;
  switchToTab: (tab: "pending" | "false_alarm" | "confirmed") => void;
}

type TabType = "pending" | "false_alarm" | "confirmed";

// AlarmItem 컴포넌트를 메모이제이션
const AlarmItem = memo(({
  alarm,
  isSelected,
  onSelect,
  formatDateTime
}: {
  alarm: Alarm;
  isSelected: boolean;
  onSelect: (alarm: Alarm) => void;
  formatDateTime: (timestamp: string) => string;
}) => {
  return (
    <div
      className={classNames("alarm-item", {
        selected: isSelected,
        "high-priority": alarm.severity === "high"
      })}
      onClick={() => onSelect(alarm)}
    >
      <div className="alarm-item-content">
        <div className="alarm-main-info">
          <div className="alarm-title-section">
            <div className="alarm-info-left">
              <div className="alarm-title">{alarm.description}</div>
              <div className="alarm-building">{alarm.buildingInfo} {alarm.location}</div>
            </div>
          </div>
        </div>

        <div className="alarm-footer">
          <div className="alarm-time-section">
            <Time className="time-icon" />
            <span className="alarm-time">{formatDateTime(alarm.timestamp)}</span>
          </div>
        </div>
      </div>
    </div>
  );
});

AlarmItem.displayName = 'AlarmItem';

const AlarmList = forwardRef<AlarmListRef, AlarmListProps>(({ selectedAlarmId, onAlarmSelect, isDemo = false }, ref) => {
  const [activeTab, setActiveTab] = useState<TabType>("pending");
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [tabCounts, setTabCounts] = useState({ pending: "0", false_alarm: "0", confirmed: "0" });

  const listRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<HTMLDivElement>(null);
  const refreshIntervalRef = useRef<number | null>(null);
  const lastUserInteractionRef = useRef<number>(Date.now());
  const lastDataRef = useRef<Alarm[]>([]);
  const isScrollingRef = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<number | null>(null);

  // 신규 pending 알람음 관련
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastPendingDetectedAtRef = useRef<string | null>(null);

  // 짧은 비프음 2회 재생 (Web Audio)
  const playAlarmBeep = useCallback(() => {
    try {
      const ctx = audioCtxRef.current;
      if (!ctx) return; // 사용자 상호작용 전에는 unlock되지 않아 무음
      if (ctx.state === "suspended") ctx.resume();

      const beep = (start: number, freq: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.3, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.25);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.26);
      };

      const now = ctx.currentTime;
      beep(now, 880);
      beep(now + 0.3, 880);
    } catch (error) {
      console.error("알람음 재생 실패:", error);
    }
  }, []);

  // HitlData를 Alarm 형식으로 변환하는 함수
  const convertHitlToAlarm = useCallback((hitl: HitlData): Alarm => {
    const severityMap: { [key: string]: "high" | "medium" | "low" } = {
      "PENDING": "high",
      "FALSE_ALARMS": "medium",
      "CONFIRMED": "low"
    };

    return {
      id: hitl.id,
      timestamp: hitl.detectedAt,
      severity: severityMap[hitl.status] || "medium",
      location: hitl.deviceName || "",
      description: hitl.cameraName || hitl.cameraId,
      cameraId: hitl.cameraId,
      thumbnailUrl: hitl.detectImageBase64 || hitl.detectImagePath,
      status: hitl.status === HitlStatus.PENDING ? "pending"
        : hitl.status === HitlStatus.FALSE_ALARMS ? "false_alarm"
          : "confirmed",
      buildingInfo: hitl.client?.description || hitl.clientName || "",
      handler: hitl.handlerName
    };
  }, []);

  const getStatusForAPI = (tabType: TabType): HitlStatus => {
    switch (tabType) {
      case "pending": return HitlStatus.PENDING;
      case "false_alarm": return HitlStatus.FALSE_ALARMS;
      case "confirmed": return HitlStatus.CONFIRMED;
      default: return HitlStatus.PENDING;
    }
  };

  // 데이터 비교 함수 - 간소화
  const hasDataChanged = useCallback((newAlarms: Alarm[]) => {
    const oldAlarms = lastDataRef.current;
    
    // 길이가 다르면 변경됨
    if (oldAlarms.length !== newAlarms.length) return true;
    
    // 첫 번째 항목의 ID가 다르면 변경됨 (새 항목 추가됨)
    if (oldAlarms[0]?.id !== newAlarms[0]?.id) return true;
    
    return false;
  }, []);

  // 강제 새로고침 플래그
  const forceRefreshRef = useRef<boolean>(false);

  // API 데이터 로드 함수
  const loadAlarms = useCallback(async (page: number = 0, reset: boolean = false, isAutoRefresh: boolean = false) => {
    // 수동 새로고침(reset=true)일 때는 loading 체크를 무시
    if (loadingRef.current && !reset) {
      return null;
    }

    // 자동 새로고침은 첫 페이지만 업데이트
    // 여러 페이지가 로드된 상태에서는 자동 새로고침을 다르게 처리
    if (isAutoRefresh && page === 0 && currentPage > 0) {
      // 자동 새로고침이지만 계속 진행 (아래 로직에서 처리)
    }

    // 스크롤 중이면 자동 새로고침 스킵
    if (isAutoRefresh && isScrollingRef.current) {
      return null;
    }


    loadingRef.current = true;
    setLoading(true);
    try {
      // 탭별 날짜 필터 적용
      const requestParams: any = {
        page,
        size: 10,
        sortBy: activeTab === "pending" ? "detectedAt" : "processedAt",
        sortDirection: activeTab === "pending" ? "ASC" : "DESC",
        status: getStatusForAPI(activeTab),
        type: isDemo ? "DEMO_MODE" : "NORMAL"
      };

      const now = new Date();

      if (activeTab === "false_alarm") {
        // false alarms: 7일 전까지만 조회
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(now.getDate() - 7);

        requestParams.fromDate = sevenDaysAgo.toISOString();
        requestParams.toDate = now.toISOString();
      } else if (activeTab === "confirmed") {
        // confirmed: 30일 전까지만 조회
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 30);

        requestParams.fromDate = thirtyDaysAgo.toISOString();
        requestParams.toDate = now.toISOString();
      }

      const response = await HitlService.getHitlList(requestParams);

      if (response.success) {
        const newAlarms = response.hitlList.map(convertHitlToAlarm);

        // 자동 새로고침 시 데이터 변경 여부 확인
        if (isAutoRefresh && reset && !forceRefreshRef.current) {
          // 스크롤 중이면 업데이트 건너뛰기
          if (isScrollingRef.current) {
            return alarms[0] || null;
          }
          
          // 데이터가 변경되지 않았으면 업데이트 건너뛰기 (pending 탭은 제외)
          if (activeTab !== "pending" && !hasDataChanged(newAlarms)) {
            return alarms[0] || null;
          }
        }

        // 알람 데이터 업데이트
        setAlarms(prevAlarms => {
          if (reset) {
            // 탭 변경 또는 강제 새로고침: 전체 교체
            if (!isAutoRefresh || forceRefreshRef.current) {
              return newAlarms;
            }
            
            // 자동 새로고침: 데이터 비교 후 업데이트
            // 첫 번째 항목이 다르면 새 데이터로 교체
            if (prevAlarms.length === 0 || prevAlarms[0]?.id !== newAlarms[0]?.id) {
              return newAlarms;
            }
            
            // 데이터가 동일하면 기존 유지
            return prevAlarms;
          }
          
          // 무한 스크롤: 다음 페이지 추가
          if (page > 0) {
            const existingIds = new Set(prevAlarms.map(a => a.id));
            const uniqueNewAlarms = newAlarms.filter(alarm => !existingIds.has(alarm.id));
            return [...prevAlarms, ...uniqueNewAlarms];
          }
          
          return newAlarms;
        });

        // 페이지 정보 업데이트
        if (!isAutoRefresh) {
          // 수동 로드나 무한 스크롤 시
          setHasMore(page < response.totalPages - 1);
          setCurrentPage(page);
        } else if (isAutoRefresh && reset) {
          // 자동 새로고침 시 - hasMore를 항상 재계산
          const totalPages = response.totalPages;
          setHasMore(totalPages > 1); // 페이지가 1개 이상이면 더 있음
          // currentPage는 유지
        }

        // 데이터 캐시 업데이트
        if (reset) {
          lastDataRef.current = newAlarms;
        }

        // 첫 번째 알람 자동 선택
        if (reset) {
          if (newAlarms.length > 0) {
            // 이전에 비어있던 리스트가 채워진 경우 무조건 첫 번째 선택
            if (alarms.length === 0) {
              onAlarmSelect(newAlarms[0]);
              return newAlarms[0];
            }
            
            // 자동 새로고침이고 현재 선택된 알람이 있는 경우
            if (isAutoRefresh && selectedAlarmId) {
              // 현재 선택된 알람이 새 목록에도 있는지 확인
              const stillExists = newAlarms.find(alarm => alarm.id === selectedAlarmId);
              if (stillExists) {
                // 선택 유지 (onAlarmSelect 호출하지 않음)
                return stillExists;
              }
            }
            
            // 선택된 알람이 없거나 탭 변경인 경우 첫 번째 선택
            if (!selectedAlarmId || !isAutoRefresh) {
              onAlarmSelect(newAlarms[0]);
              return newAlarms[0];
            }
          } else {
            // 빈 리스트일 때 null을 전달하여 선택을 해제
            onAlarmSelect(null);
            return null;
          }
        }

        return newAlarms[0] || null;
      }
      return null;
    } catch (error) {
      console.error("Failed to load alarms:", error);
      return null;
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [activeTab, convertHitlToAlarm, onAlarmSelect, hasDataChanged, alarms, selectedAlarmId, isDemo]);

  // 탭별 개수 로드
  const loadTabCounts = useCallback(async () => {
    try {
      // 탭별 날짜 필터 적용
      const now = new Date();
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(now.getDate() - 7);
      const thirtyDaysAgo = new Date(now);
      thirtyDaysAgo.setDate(now.getDate() - 30);

      const [pendingRes, falseAlarmRes, confirmedRes] = await Promise.all([
        HitlService.getHitlList({ page: 0, size: 1, status: HitlStatus.PENDING, type: isDemo ? "DEMO_MODE" : "NORMAL" }),
        HitlService.getHitlList({
          page: 0,
          size: 1,
          status: HitlStatus.FALSE_ALARMS,
          fromDate: sevenDaysAgo.toISOString(),
          toDate: now.toISOString(),
          type: isDemo ? "DEMO_MODE" : "NORMAL"
        }),
        HitlService.getHitlList({
          page: 0,
          size: 1,
          status: HitlStatus.CONFIRMED,
          fromDate: thirtyDaysAgo.toISOString(),
          toDate: now.toISOString(),
          type: isDemo ? "DEMO_MODE" : "NORMAL"
        })
      ]);

      const newTabCounts = {
        pending: pendingRes.totalElements > 9999 ? "9,999+" : pendingRes.totalElements.toString(),
        false_alarm: falseAlarmRes.totalElements.toString(),
        confirmed: confirmedRes.totalElements.toString()
      };

      // 탭 카운트는 항상 업데이트 (카운트가 변경되었을 때만)
      setTabCounts(prevCounts => {
        if (prevCounts.pending === newTabCounts.pending &&
          prevCounts.false_alarm === newTabCounts.false_alarm &&
          prevCounts.confirmed === newTabCounts.confirmed) {
          return prevCounts;
        }
        return newTabCounts;
      });

      // 캐시는 알람 데이터만 저장
    } catch (error) {
      console.error("Failed to load tab counts:", error);
    }
  }, [isDemo]);

  // 무한 스크롤 observer
  useEffect(() => {
    if (!observerRef.current || !listRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const target = entries[0];
        if (target.isIntersecting && hasMore && !loading && !loadingRef.current) {
          loadAlarms(currentPage + 1, false);
        }
      },
      {
        root: listRef.current,
        threshold: 0.8,  // threshold를 더 높여서 확실히 보일 때만 트리거
        rootMargin: '0px'  // rootMargin 제거
      }
    );

    observer.observe(observerRef.current);

    return () => observer.disconnect();
  }, [hasMore, loading, currentPage, loadAlarms]); // alarms.length 제거 - 불필요한 재렌더링 방지

  // 초기 로드 및 탭 변경 시 로드
  useEffect(() => {
    // 탭 변경 시 항목과 카운트를 동시에 로드
    Promise.all([
      loadAlarms(0, true),
      loadTabCounts()
    ]);
  }, [activeTab]);

  // 컴포넌트 마운트 시 탭 개수 로드
  useEffect(() => {
    loadTabCounts();
  }, [loadTabCounts]);

  // 데이터셋(데모/일반) 전환 시 신규 감지 기준값 초기화
  useEffect(() => {
    lastPendingDetectedAtRef.current = null;
  }, [isDemo]);

  // 사용자 상호작용 감지 함수
  const updateUserInteraction = useCallback(() => {
    lastUserInteractionRef.current = Date.now();

    // 브라우저 autoplay 정책: 사용자 제스처가 있어야 오디오 재생 가능
    if (!audioCtxRef.current) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      } catch {
        // 미지원 브라우저는 무음 처리
      }
    }
    if (audioCtxRef.current?.state === "suspended") {
      audioCtxRef.current.resume();
    }
  }, []);

  // 자동 새로고침 스케줄러 - 모든 탭에서 작동
  useEffect(() => {
    const startAutoRefresh = () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }

      refreshIntervalRef.current = setInterval(async () => {
        // 신규 pending 카드 알림음: 탭/조작과 무관하게 매 폴링마다 감지 (페이지네이션 무관)
        try {
          const newestRes = await HitlService.getHitlList({
            page: 0,
            size: 1,
            sortBy: "detectedAt",
            sortDirection: "DESC",
            status: HitlStatus.PENDING,
            type: isDemo ? "DEMO_MODE" : "NORMAL"
          });
          if (newestRes.success && newestRes.hitlList.length > 0) {
            const newestDetectedAt = newestRes.hitlList[0].detectedAt;
            if (shouldPlayAlarm(lastPendingDetectedAtRef.current, newestDetectedAt)) {
              playAlarmBeep();
            }
            lastPendingDetectedAtRef.current = newestDetectedAt;
          }
        } catch (error) {
          console.error("신규 pending 감지 실패:", error);
        }

        const now = Date.now();
        const timeSinceLastInteraction = now - lastUserInteractionRef.current;

        // 5초 동안 사용자 상호작용이 없고, 로딩 중이 아닐 때만 새로고침
        if (timeSinceLastInteraction >= 5000 && !loadingRef.current && !isScrollingRef.current) {
          // 현재 로드된 페이지 수 계산
          const currentLoadedPages = Math.ceil(alarms.length / 10) || 1;
          
          // pending 탭: 이미 로드된 모든 페이지를 다시 로드
          if (activeTab === "pending") {
            const allNewAlarms: Alarm[] = [];
            let hasMoreData = false;

            // 현재 로드된 페이지 수만큼 다시 로드
            for (let i = 0; i < currentLoadedPages; i++) {
              const response = await HitlService.getHitlList({
                page: i,
                size: 10,
                sortBy: "detectedAt",
                sortDirection: "ASC",
                status: HitlStatus.PENDING,
                type: isDemo ? "DEMO_MODE" : "NORMAL"
              });
              
              if (response.success) {
                allNewAlarms.push(...response.hitlList.map(convertHitlToAlarm));
                // 마지막 페이지에서 더 있는지 확인
                if (i === currentLoadedPages - 1) {
                  hasMoreData = response.totalPages > currentLoadedPages;
                }
              }
            }
            
            // 기존 상태 유지하면서 업데이트
            setAlarms(allNewAlarms);
            setHasMore(hasMoreData);
            setCurrentPage(currentLoadedPages - 1);
            
            // 이전에 비어있다가 새로 데이터가 들어온 경우 첫 번째 항목 자동 선택
            if (alarms.length === 0 && allNewAlarms.length > 0) {
              onAlarmSelect(allNewAlarms[0]);
            }
            // 선택된 항목이 없는데 데이터가 있는 경우
            else if (!selectedAlarmId && allNewAlarms.length > 0) {
              onAlarmSelect(allNewAlarms[0]);
            }
            // 기존 선택된 항목이 새 목록에 없는 경우
            else if (selectedAlarmId && allNewAlarms.length > 0) {
              const stillExists = allNewAlarms.find(alarm => alarm.id === selectedAlarmId);
              if (!stillExists) {
                onAlarmSelect(allNewAlarms[0]);
              }
            }
            
            await loadTabCounts();
          } else {
            // 다른 탭은 기존대로 첫 페이지만
            await Promise.all([
              loadAlarms(0, true, true),
              loadTabCounts()
            ]);
          }
        }
      }, 1000) as unknown as number;
    };

    startAutoRefresh();

    // 컴포넌트 언마운트 시 정리
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [loadAlarms, loadTabCounts, activeTab, alarms, convertHitlToAlarm, isDemo, onAlarmSelect, selectedAlarmId, playAlarmBeep]);

  // 스크롤 상태 관리
  useEffect(() => {
    const handleScroll = () => {
      // 스크롤 시작
      isScrollingRef.current = true;
      updateUserInteraction();

      // 기존 타이머 취소
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      // 스크롤이 끝난 후 1초 후에 스크롤 상태 해제
      scrollTimeoutRef.current = setTimeout(() => {
        isScrollingRef.current = false;
      }, 1000) as unknown as number;
    };

    const listElement = listRef.current;
    if (listElement) {
      listElement.addEventListener('scroll', handleScroll, { passive: true });
    }

    const events = ['mousedown', 'keydown', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, updateUserInteraction);
    });

    return () => {
      if (listElement) {
        listElement.removeEventListener('scroll', handleScroll);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      events.forEach(event => {
        document.removeEventListener(event, updateUserInteraction);
      });
    };
  }, [updateUserInteraction]);

  // ref로 외부에서 호출할 수 있는 함수들 노출
  useImperativeHandle(ref, () => ({
    refreshCurrentTab: async () => {
      // 강제 새로고침 설정
      forceRefreshRef.current = true;
      lastUserInteractionRef.current = Date.now();
      
      // 현재 탭과 카운트를 동시에 새로고침
      const [firstAlarm] = await Promise.all([
        loadAlarms(0, true, false),
        loadTabCounts()
      ]);
      
      // 플래그 해제
      forceRefreshRef.current = false;
      
      return firstAlarm;
    },
    refreshTabCounts: () => {
      loadTabCounts();
    },
    switchToTab: (tab: TabType) => {
      setActiveTab(tab);
      setCurrentPage(0);
      setHasMore(true);
      setAlarms([]); // 탭 전환 시 기존 데이터 클리어
    }
  }), [loadAlarms, loadTabCounts]);

  const formatDateTime = (timestamp: string) => {
    try {
      const match = timestamp.match(/(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})/);
      if (!match) return timestamp;
      const hour = parseInt(match[4]);
      const period = hour < 12 ? 'AM' : 'PM';
      const displayHour = (hour % 12 || 12).toString().padStart(2, '0');
      return `${match[2]}/${match[3]}/${match[1]} ${displayHour}:${match[5]}:${match[6]} ${period}`;
    } catch {
      return timestamp;
    }
  };

  const handleTabChange = (tabType: TabType) => {
    // 이미 활성화된 탭을 다시 클릭하면 강제 새로고침
    if (activeTab === tabType) {
      // 같은 탭을 다시 클릭 시 강제 새로고침
      forceRefreshRef.current = true;
      setAlarms([]);
      loadAlarms(0, true, false).then(() => {
        forceRefreshRef.current = false;
      });
      loadTabCounts();
      return;
    }

    updateUserInteraction();
    setActiveTab(tabType);
    setCurrentPage(0);
    setHasMore(true);
    setAlarms([]); // 탭 변경 시 알람 목록 초기화
  };

  return (
    <div className="alarm-list">
      <div className="alarm-list-header">
        <div className="header-content">
          <h2 style={isDemo ? { color: 'red' } : undefined}>{isDemo ? 'Demo List' : 'Alert List'}</h2>
          <p className="header-subtitle">Only alerts from the past 7 days are displayed.</p>
        </div>
      </div>

      <div className="alarm-tabs">
        <button
          className={classNames("tab-button", { active: activeTab === "pending" })}
          onClick={() => handleTabChange("pending")}
        >
          Pending({tabCounts.pending})
        </button>
        <button
          className={classNames("tab-button", { active: activeTab === "false_alarm" })}
          onClick={() => handleTabChange("false_alarm")}
        >
          False Alarms({tabCounts.false_alarm})
        </button>
        <button
          className={classNames("tab-button", { active: activeTab === "confirmed" })}
          onClick={() => handleTabChange("confirmed")}
        >
          Confirmed({tabCounts.confirmed})
        </button>
      </div>

      <div className="alarm-list-content" ref={listRef}>
        {loading && alarms.length === 0 ? (
          <div className="no-alarms">
            <p>Loading...</p>
          </div>
        ) : alarms.length === 0 ? (
          <div className="no-alarms">
            <p>No alerts available</p>
          </div>
        ) : (
          <div className="alarm-items">
            {alarms.map((alarm) => (
              <AlarmItem
                key={alarm.id}
                alarm={alarm}
                isSelected={selectedAlarmId === alarm.id}
                onSelect={(alarm) => {
                  updateUserInteraction();
                  onAlarmSelect(alarm);
                }}
                formatDateTime={formatDateTime}
              />
            ))}
            {hasMore && (
              <div ref={observerRef} className="loading-trigger">
                {loading && <div className="loading">Loading more...</div>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

AlarmList.displayName = 'AlarmList';

export default AlarmList;