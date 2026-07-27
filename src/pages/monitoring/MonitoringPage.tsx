import { useState, useEffect, useRef } from "react";
import AlarmList, { type AlarmListRef } from "@/components/monitoring/AlarmList";
import CameraInfo from "@/components/monitoring/CameraInfo";
import { HitlService } from "@/services/hitlService";
import { HitlStatus } from "@/types/hitl";
import type { Alarm, HitlData } from "@/types/hitl";
import "./MonitoringPage.scss";

const MonitoringPage = () => {
  const [selectedAlarm, setSelectedAlarm] = useState<Alarm | null>(null);
  const [selectedHitlData, setSelectedHitlData] = useState<HitlData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false); // 추가
  const alarmListRef = useRef<AlarmListRef>(null);

  // 키보드 이벤트 핸들러
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // 모달이 열려있으면 무시 (모달에서 처리하도록)
      if (isModalOpen) {
        return;
      }

      // input, textarea, select 요소에 포커스가 있으면 무시
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        return;
      }

      // Enter 키 처리 - pending 상태일 때 False 버튼 동작
      if (event.key === 'Enter' && selectedAlarm?.status === 'pending') {
        event.preventDefault();
        // False 버튼 동작 실행
        handleReject();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedAlarm, isModalOpen]); // isModalOpen 추가

  const handleAlarmSelect = async (alarm: Alarm | null) => {
    setSelectedAlarm(alarm);
    
    if (!alarm) {
      setSelectedHitlData(null);
      setLoading(false);
      return;
    }
    
    setLoading(true);

    try {
      const hitlData = await HitlService.getHitlById(alarm.id);
      setSelectedHitlData(hitlData);
    } catch (error) {
      console.error("Failed to load HITL detail:", error);
      setSelectedHitlData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (selectedAlarm && selectedAlarm.status === 'pending') {
      try {
        await HitlService.updateHitlStatus(selectedAlarm.id, HitlStatus.CONFIRMED);
        console.log(`Confirmed alarm ${selectedAlarm.id} as fire alarm`);

        // AlarmList 새로고침 및 첫 번째 항목 선택 (현재 탭 유지)
        const firstAlarm = await alarmListRef.current?.refreshCurrentTab();
        if (firstAlarm) {
          setSelectedAlarm(firstAlarm);
          // 첫 번째 알람의 상세 정보 로드
          const hitlData = await HitlService.getHitlById(firstAlarm.id);
          setSelectedHitlData(hitlData);
        } else {
          setSelectedAlarm(null);
          setSelectedHitlData(null);
        }
        // 약간의 지연 후 탭 카운트 새로고침 (백엔드 처리 완료 대기)
        setTimeout(() => {
          alarmListRef.current?.refreshTabCounts();
        }, 500);
      } catch (error) {
        console.error("Failed to confirm alarm:", error);
      }
    }
  };

  const handleReject = async () => {
    if (selectedAlarm && selectedAlarm.status === 'pending') {
      try {
        await HitlService.updateHitlStatus(selectedAlarm.id, HitlStatus.FALSE_ALARMS);
        console.log(`Rejected alarm ${selectedAlarm.id} as false alarm`);

        // AlarmList 새로고침 및 첫 번째 항목 선택 (현재 탭 유지)
        const firstAlarm = await alarmListRef.current?.refreshCurrentTab();
        if (firstAlarm) {
          setSelectedAlarm(firstAlarm);
          // 첫 번째 알람의 상세 정보 로드
          const hitlData = await HitlService.getHitlById(firstAlarm.id);
          setSelectedHitlData(hitlData);
        } else {
          setSelectedAlarm(null);
          setSelectedHitlData(null);
        }
        // 약간의 지연 후 탭 카운트 새로고침 (백엔드 처리 완료 대기)
        setTimeout(() => {
          alarmListRef.current?.refreshTabCounts();
        }, 500);
      } catch (error) {
        console.error("Failed to reject alarm:", error);
      }
    }
  };

  const handleStatusUpdate = async (alarmId: string, newStatus: "pending" | "false_alarm" | "confirmed") => {
    try {
      const hitlStatus = newStatus === "pending" ? HitlStatus.PENDING
        : newStatus === "false_alarm" ? HitlStatus.FALSE_ALARMS
          : HitlStatus.CONFIRMED;

      await HitlService.updateHitlStatus(alarmId, hitlStatus);
      console.log(`Updated alarm ${alarmId} status to ${newStatus}`);

      // AlarmList 새로고침 및 첫 번째 항목 선택 (현재 탭 유지)
      const firstAlarm = await alarmListRef.current?.refreshCurrentTab();
      if (firstAlarm) {
        setSelectedAlarm(firstAlarm);
        // 첫 번째 알람의 상세 정보 로드
        try {
          const hitlData = await HitlService.getHitlById(firstAlarm.id);
          setSelectedHitlData(hitlData);
        } catch (error) {
          console.error("Failed to load detail after status update:", error);
        }
      } else {
        setSelectedAlarm(null);
        setSelectedHitlData(null);
      }
      // 약간의 지연 후 탭 카운트 새로고침 (백엔드 처리 완료 대기)
      setTimeout(() => {
        alarmListRef.current?.refreshTabCounts();
      }, 500);
    } catch (error) {
      console.error("Failed to update alarm status:", error);
    }
  };


  const handleModalClose = () => {
    setIsModalOpen(false); // 모달 닫힘 상태로 설정
  };

  return (
    <div className="monitoring-page">
      <div className="monitoring-content">
        <div className="left-panel">
          <AlarmList
            ref={alarmListRef}
            selectedAlarmId={selectedAlarm?.id}
            onAlarmSelect={handleAlarmSelect}
          />
        </div>

        <div className="right-panel">
          <CameraInfo
            alarm={selectedAlarm}
            hitlData={selectedHitlData}
            loading={loading}
            onConfirm={handleConfirm}
            onReject={handleReject}
            onStatusUpdate={handleStatusUpdate}
            onModalClose={handleModalClose}
          />
        </div>
      </div>
    </div>
  );
};

export default MonitoringPage;