import React from "react";
import { WarningIcon } from "@/Icons";
import "./ConfirmModal.scss";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string[];
  confirmText: string;
  cancelText: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
}) => {
  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="confirm-modal-overlay" onClick={handleOverlayClick}>
      <div className="confirm-modal-dialog">
        <div className="confirm-modal-icon-area">
          <WarningIcon />
        </div>
        
        <div className="confirm-modal-content-area">
          <div className="confirm-modal-title-area">
            <h2 className="confirm-modal-title">{title}</h2>
          </div>
          
          <div className="confirm-modal-content">
            <div className="confirm-modal-message">
              {message.map((line, index) => (
                <p key={index} className={index === 0 ? 'mb-0' : ''}>
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
        
        <div className="confirm-modal-button-area">
          <div className="confirm-modal-dual-button">
            <button className="confirm-modal-cancel-btn" onClick={onClose}>
              {cancelText}
            </button>
            <button className="confirm-modal-confirm-btn" onClick={onConfirm}>
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;