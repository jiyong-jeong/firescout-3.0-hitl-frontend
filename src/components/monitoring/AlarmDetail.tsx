import { useState } from "react";
import classNames from "classnames";
import { PinDrop } from "@/Icons";
import "./AlarmDetail.scss";

interface Alarm {
  id: string;
  timestamp: string;
  severity: "high" | "medium" | "low";
  location: string;
  description: string;
  cameraId: string;
  thumbnailUrl?: string;
  status: "pending" | "false_alarm" | "confirmed";
  buildingInfo: string;
}

interface AlarmDetailProps {
  alarm: Alarm;
  onStatusUpdate: (alarmId: string, status: Alarm["status"]) => void;
}

const AlarmDetail = ({ alarm, onStatusUpdate }: AlarmDetailProps) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const getSeverityLabel = (severity: Alarm["severity"]) => {
    switch (severity) {
      case "high": return "긴급";
      case "medium": return "중간";
      case "low": return "낮음";
      default: return severity;
    }
  };

  const getStatusLabel = (status: Alarm["status"]) => {
    switch (status) {
      case "pending": return "Pending";
      case "false_alarm": return "False Alarm";
      case "confirmed": return "Confirmed";
      default: return status;
    }
  };

  const formatDateTime = (timestamp: string) => {
    try {
      const match = timestamp.match(/(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})/);
      if (!match) return { date: timestamp, time: "" };
      const hour = parseInt(match[4]);
      const period = hour < 12 ? '오전' : '오후';
      const displayHour = (hour % 12 || 12).toString().padStart(2, '0');
      return {
        date: `${match[1]}. ${parseInt(match[2])}. ${parseInt(match[3])}.`,
        time: `${period} ${displayHour}:${match[5]}:${match[6]}`
      };
    } catch {
      return { date: timestamp, time: "" };
    }
  };

  const handleStatusChange = async (newStatus: Alarm["status"]) => {
    setIsUpdating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // 시뮬레이션
      onStatusUpdate(alarm.id, newStatus);
    } finally {
      setIsUpdating(false);
    }
  };

  const { date, time } = formatDateTime(alarm.timestamp);

  return (
    <div className="alarm-detail">
      <div className="alarm-detail-header">
        <h3>알람 상세 정보</h3>
        <div className={`severity-badge ${alarm.severity}`}>
          <span className={`severity-dot ${alarm.severity}`}></span>
          <span>{getSeverityLabel(alarm.severity)}</span>
        </div>
      </div>

      <div className="alarm-detail-content">
        <div className="detail-section">
          <div className="detail-row">
            <label>발생 시간</label>
            <div className="datetime-info">
              <div className="date">{date}</div>
              <div className="time">{time}</div>
            </div>
          </div>

          <div className="detail-row">
            <label>발생 위치</label>
            <div className="location">
              <PinDrop style={{ fontSize: "16px", color: "#9E9E9E" }} />
              <span>{alarm.location}</span>
            </div>
          </div>

          <div className="detail-row">
            <label>카메라 ID</label>
            <div className="camera-id">{alarm.cameraId}</div>
          </div>

          <div className="detail-row">
            <label>알람 내용</label>
            <div className="description">{alarm.description}</div>
          </div>

          <div className="detail-row">
            <label>현재 상태</label>
            <div className={`current-status ${alarm.status}`}>
              {getStatusLabel(alarm.status)}
            </div>
          </div>
        </div>

        <div className="action-section">
          <h4>상태 변경</h4>
          <div className="status-buttons">
            <button
              className={classNames("status-btn", "false_alarm", {
                active: alarm.status === "false_alarm",
                disabled: isUpdating
              })}
              onClick={() => handleStatusChange("false_alarm")}
              disabled={isUpdating || alarm.status === "false_alarm"}
            >
              오알람
            </button>
            <button
              className={classNames("status-btn", "confirmed", {
                active: alarm.status === "confirmed",
                disabled: isUpdating
              })}
              onClick={() => handleStatusChange("confirmed")}
              disabled={isUpdating || alarm.status === "confirmed"}
            >
              화재확인
            </button>
            <button
              className={classNames("status-btn", "pending", {
                active: alarm.status === "pending",
                disabled: isUpdating
              })}
              onClick={() => handleStatusChange("pending")}
              disabled={isUpdating || alarm.status === "pending"}
            >
              대기로 변경
            </button>
          </div>
        </div>

        {alarm.thumbnailUrl && (
          <div className="thumbnail-section">
            <h4>스냅샷</h4>
            <div className="thumbnail-container">
              <img
                src={alarm.thumbnailUrl}
                alt="알람 스냅샷"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlarmDetail;