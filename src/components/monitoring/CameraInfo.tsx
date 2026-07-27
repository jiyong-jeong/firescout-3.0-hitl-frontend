import { useState } from "react";
import "./CameraInfo.scss";
import { Alert } from "./Alert";
import { StatusModal } from "./StatusModal";
import { PinDrop } from "@/Icons";
import type { Alarm, HitlData } from "@/types/hitl";

interface CameraInfoProps {
  alarm: Alarm | null;
  hitlData: HitlData | null;
  loading: boolean;
  onConfirm: () => void;
  onReject: () => void;
  onStatusUpdate?: (alarmId: string, newStatus: "pending" | "false_alarm" | "confirmed") => void;
  onModalClose?: () => void;
}

const CameraInfo = ({
  alarm,
  hitlData,
  loading,
  onConfirm,
  onReject,
  onStatusUpdate,
  onModalClose
}: CameraInfoProps) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  // 외부에서 모달 트리거 - Enter 키 이벤트 제거됨

  if (!alarm) {
    return (
      <div className="camera-info">
      </div>
    );
  }

  const handleConfirm = async () => {
    setShowConfirmModal(true);
  };

  const handleConfirmModalConfirm = async () => {
    setShowConfirmModal(false);
    onModalClose?.();
    setIsConfirming(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      onConfirm();
    } finally {
      setIsConfirming(false);
    }
  };

  const handleConfirmModalClose = () => {
    setShowConfirmModal(false);
    onModalClose?.();
  };

  const handleReject = async () => {
    setIsRejecting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      onReject();
    } finally {
      setIsRejecting(false);
    }
  };

  const formatDetectionTime = (timestamp: string) => {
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

  const formatAnalysisTime = (timestamp: string) => {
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

  const calculateTimeDifference = (detectionTime: string, processedTime: string): string => {
    try {
      const detection = new Date(detectionTime);
      const processed = new Date(processedTime);
      const diffMs = processed.getTime() - detection.getTime();
      
      if (diffMs < 0) return "-";
      
      const seconds = Math.floor(diffMs / 1000);
      const minutes = Math.floor(seconds / 60);
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);
      
      if (days > 0) {
        return `${days}d ${hours % 24}h ${minutes % 60}m`;
      } else if (hours > 0) {
        return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
      } else if (minutes > 0) {
        return `${minutes}m ${seconds % 60}s`;
      } else {
        return `${seconds}s`;
      }
    } catch {
      return "-";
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

  return (
    <div className="camera-info">
      <div className="camera-info-header">
        <div className="header-top">
          <div className="building-info">
            <h2>{hitlData?.client?.description || hitlData?.clientName || alarm?.buildingInfo || "Building Name"}</h2>
            <div className="building-bottom">
              <div className="building-id">
                <span className="id-icon">#</span>
                <span>{hitlData?.client?.name || hitlData?.clientName || alarm?.cameraId || "Client ID"}</span>
              </div>
              <div className="building-location">
                <PinDrop style={{ fontSize: "16px", color: "#9E9E9E" }} />
                <span className="location-text">{hitlData?.client?.address || hitlData?.deviceName || alarm?.location || "Location"}</span>
              </div>
            </div>
          </div>

          {alarm.status === "pending" && (
            <div className="action-buttons">
              <button
                className="confirm-btn"
                onClick={handleConfirm}
                disabled={isConfirming || isRejecting}
              >
                <span className="btn-icon">✓</span>
                {isConfirming ? "Processing..." : "Confirmed"}
              </button>
              <button
                className="reject-btn"
                onClick={handleReject}
                disabled={isConfirming || isRejecting}
              >
                <span className="btn-icon">✕</span>
                {isRejecting ? "Processing..." : "False"}
              </button>
            </div>
          )}
        </div>

        <div className="camera-info-grid">
          <div className="info-card">
            <div className="info-label">Camera Name</div>
            <div className="info-value">{hitlData?.cameraName || alarm.cameraId}</div>
          </div>
          <div className="info-card">
            <div className="info-label">Detection Time</div>
            <div className="info-value">{formatDetectionTime(alarm.timestamp)}</div>
          </div>
          <div className="info-card">
            <div className="info-label">Processing Time</div>
            <div className="info-value">{hitlData?.processedAt ? formatDetectionTime(hitlData.processedAt) : "-"}</div>
          </div>
          <div className="info-card status-card">
            <div className="info-card-header">
              <div className="info-label">Status</div>
              {alarm.status === "false_alarm" && (
                <button
                  className="edit-button"
                  onClick={() => setShowStatusModal(true)}
                >
                  Edit
                </button>
              )}
            </div>
            <div className={`info-value status-${alarm.status.replace('_', '-')}`}>
              {getStatusLabel(alarm.status)}
            </div>
          </div>
        </div>
      </div>

      <div className="camera-content">
        <div className="detection-image-section">
          <h3>Detection Image</h3>
          <div className="image-container">
            {loading ? (
              <div className="loading-image">
                <span>Loading image...</span>
              </div>
            ) : hitlData?.detectImageBase64 ? (
              <img
                src={
                  hitlData.detectImageBase64.startsWith('data:')
                    ? hitlData.detectImageBase64
                    : `data:image/jpeg;base64,${hitlData.detectImageBase64}`
                }
                alt="Detection Image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuydtOuvuOyngCDsl4bsnYw8L3RleHQ+Cjwvc3ZnPg==";
                }}
              />
            ) : alarm.thumbnailUrl ? (
              <img
                src={alarm.thumbnailUrl}
                alt="Detection Image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjVmNWY1Ii8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPuydtOuvuOyngCDsl4bsnYw8L3RleHQ+Cjwvc3ZnPg==";
                }}
              />
            ) : (
              <div className="no-image">
                <span>No Image</span>
              </div>
            )}
          </div>
        </div>

        <div className="analysis-info-section">
          <h3>Analysis Information</h3>
          <div className="analysis-details">
            <div className="analysis-row">
              <span className="analysis-label">Detection Time</span>
              <span className="analysis-value">{formatAnalysisTime(alarm.timestamp)}</span>
            </div>
            <div className="analysis-row">
              <span className="analysis-label">Handling Time</span>
              <span className="analysis-value">
                {alarm.status === "pending" 
                  ? "Pending" 
                  : (hitlData?.processedAt && alarm.timestamp 
                    ? calculateTimeDifference(alarm.timestamp, hitlData.processedAt) 
                    : "-")}
              </span>
            </div>
            {(alarm.status === "false_alarm" || alarm.status === "confirmed") && alarm.handler && (
              <div className="analysis-row">
                <span className="analysis-label">Handler</span>
                <span className="analysis-value">{alarm.handler}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <Alert
        isOpen={showConfirmModal}
        onClose={handleConfirmModalClose}
        onConfirm={handleConfirmModalConfirm}
        title="Confirm Fire Alarm"
        message={["Confirm fire alarm?", "This action can't be undone."]}
        confirmText="Confirm"
        cancelText="Cancel"
      />

      <StatusModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        onSave={(newStatus) => {
          if (onStatusUpdate && alarm) {
            onStatusUpdate(alarm.id, newStatus);
          }
          setShowStatusModal(false);
        }}
        currentStatus={alarm?.status || "confirmed"}
        location={`${hitlData?.client?.description || alarm?.buildingInfo || ""} ${hitlData?.client?.address || alarm?.location || ""}`}
      />
    </div>
  );
};

export default CameraInfo;