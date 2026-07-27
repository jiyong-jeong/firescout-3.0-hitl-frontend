import { useEffect } from "react";
import { WarningIcon } from "@/Icons";
import "./Alert.scss";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string[];
  confirmText: string;
  cancelText: string;
}

export const Alert = (props: Props) => {
  const {
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText,
    cancelText,
  } = props;

  // 모달이 열려있을 때 Escape 키 처리만
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Escape 키만 처리 (Enter 키 제거)
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="alert-overlay" onClick={handleOverlayClick}>
      <div className="alert-dialog">
        <div className="alert-icon-area">
          <WarningIcon />
        </div>

        <div className="alert-content-area">
          <div className="alert-title-area">
            <h1 className="alert-title">{title}</h1>
          </div>

          <div className="alert-content">
            <div className="alert-message">
              {message.map((line, index) => (
                <p key={index} className={index === 0 ? "mb-0" : ""}>
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="alert-button-area">
          <div className="alert-dual-button">
            <button className="alert-secondary-button" onClick={onClose}>
              {cancelText}
            </button>
            <button className="alert-primary-button" onClick={onConfirm}>
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};