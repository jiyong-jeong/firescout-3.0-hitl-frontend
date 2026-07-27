import { useState, useEffect, useRef } from "react";
import AlarmList, { type AlarmListRef } from "@/components/monitoring/AlarmList";
import CameraInfo from "@/components/monitoring/CameraInfo";
import { HitlService } from "@/services/hitlService";
import { HitlStatus } from "@/types/hitl";
import type { Alarm, HitlData } from "@/types/hitl";
import "./DemoMonitoringPage.scss";

const DemoMonitoringPage = () => {
  const [selectedAlarm, setSelectedAlarm] = useState<Alarm | null>(null);
  const [selectedHitlData, setSelectedHitlData] = useState<HitlData | null>(null);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const alarmListRef = useRef<AlarmListRef>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isModalOpen) {
        return;
      }

      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        return;
      }

      if (event.key === 'Enter' && selectedAlarm?.status === 'pending') {
        event.preventDefault();
        handleReject();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedAlarm, isModalOpen]);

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

        const firstAlarm = await alarmListRef.current?.refreshCurrentTab();
        if (firstAlarm) {
          setSelectedAlarm(firstAlarm);
          const hitlData = await HitlService.getHitlById(firstAlarm.id);
          setSelectedHitlData(hitlData);
        } else {
          setSelectedAlarm(null);
          setSelectedHitlData(null);
        }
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

        const firstAlarm = await alarmListRef.current?.refreshCurrentTab();
        if (firstAlarm) {
          setSelectedAlarm(firstAlarm);
          const hitlData = await HitlService.getHitlById(firstAlarm.id);
          setSelectedHitlData(hitlData);
        } else {
          setSelectedAlarm(null);
          setSelectedHitlData(null);
        }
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

      const firstAlarm = await alarmListRef.current?.refreshCurrentTab();
      if (firstAlarm) {
        setSelectedAlarm(firstAlarm);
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
      setTimeout(() => {
        alarmListRef.current?.refreshTabCounts();
      }, 500);
    } catch (error) {
      console.error("Failed to update alarm status:", error);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="demo-monitoring-page">
      <div className="monitoring-content">
        <div className="left-panel">
          <AlarmList
            ref={alarmListRef}
            selectedAlarmId={selectedAlarm?.id}
            onAlarmSelect={handleAlarmSelect}
            isDemo={true}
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

export default DemoMonitoringPage;