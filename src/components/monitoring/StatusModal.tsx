import React, { useState, useEffect } from "react";
import "./StatusModal.scss";

interface StatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (status: "pending" | "false_alarm" | "confirmed") => void;
  currentStatus: "pending" | "false_alarm" | "confirmed";
  location: string;
}

export const StatusModal = ({ isOpen, onClose, onSave, currentStatus, location }: StatusModalProps) => {
  // False Alarms 탭에서는 기본값을 confirmed로 설정
  const initialStatus = currentStatus === "false_alarm" ? "confirmed" : currentStatus;
  const [selectedStatus, setSelectedStatus] = useState<"pending" | "false_alarm" | "confirmed">(initialStatus);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // 모달이 열릴 때마다 초기값 재설정
  useEffect(() => {
    if (isOpen) {
      const newInitialStatus = currentStatus === "false_alarm" ? "confirmed" : currentStatus;
      setSelectedStatus(newInitialStatus);
    }
  }, [isOpen, currentStatus]);

  if (!isOpen) return null;

  // False Alarms 상태에서는 Pending 옵션 제외
  const allStatusOptions = [
    { value: "pending", label: "Pending" },
    { value: "false_alarm", label: "False" },
    { value: "confirmed", label: "Confirmed" }
  ] as const;

  const statusOptions = currentStatus === "false_alarm" 
    ? allStatusOptions.filter(opt => opt.value !== "pending")
    : allStatusOptions;

  const getStatusLabel = (status: "pending" | "false_alarm" | "confirmed") => {
    const option = statusOptions.find(opt => opt.value === status);
    return option?.label || status;
  };

  const handleStatusSelect = (status: "pending" | "false_alarm" | "confirmed") => {
    setSelectedStatus(status);
    setIsDropdownOpen(false);
  };

  const handleSave = () => {
    onSave(selectedStatus);
    onClose();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isStatusChanged = selectedStatus !== currentStatus;

  return (
    <div className="status-modal-overlay" onClick={handleOverlayClick}>
      <div className="status-modal-dialog">
        <div className="status-modal-header">
          <h2>Update Status</h2>
        </div>

        <div className="status-modal-content">
          <div className="input-field">
            <label>Location</label>
            <div className="input-readonly">
              <span>{location}</span>
            </div>
          </div>

          <div className="input-field">
            <label>Status</label>
            <div className="status-dropdown">
              <button 
                className="status-dropdown-button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <span>{getStatusLabel(selectedStatus)}</span>
                <span className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`}>▼</span>
              </button>
              
              {isDropdownOpen && (
                <div className="status-dropdown-menu">
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      className={`status-dropdown-item ${selectedStatus === option.value ? 'selected' : ''}`}
                      onClick={() => handleStatusSelect(option.value)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="status-modal-buttons">
          <button className="status-cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button 
            className={`status-save-btn ${isStatusChanged ? 'active' : 'disabled'}`}
            onClick={handleSave}
            disabled={!isStatusChanged}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};