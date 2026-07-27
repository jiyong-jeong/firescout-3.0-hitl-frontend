import { useState, useEffect, useRef } from "react";
import classNames from "classnames";
import "./CameraView.scss";

interface CameraViewProps {
  cameraId: string;
  location: string;
}

const CameraView = ({ cameraId, location }: CameraViewProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 시뮬레이션용 비디오 URL (실제로는 카메라 스트림 URL)
  const videoUrl = `/api/camera/${cameraId}/stream`;

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    
    // 실제 환경에서는 카메라 스트림을 로드
    const timer = setTimeout(() => {
      setIsLoading(false);
      // 시뮬레이션: 50% 확률로 에러 발생 없음
      if (Math.random() > 0.8) {
        setError("카메라 연결에 실패했습니다");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [cameraId]);

  const handleFullscreen = async () => {
    if (!containerRef.current) return;

    try {
      if (!isFullscreen) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  };

  const handleRecord = () => {
    setIsRecording(!isRecording);
    // 실제로는 녹화 API 호출
    console.log(isRecording ? "녹화 중지" : "녹화 시작");
  };

  const handleSnapshot = () => {
    // 실제로는 스냅샷 API 호출
    console.log("스냅샷 저장");
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  if (error) {
    return (
      <div className="camera-view error">
        <div className="camera-header">
          <div className="camera-info">
            <h3>{location}</h3>
            <span className="camera-id">{cameraId}</span>
          </div>
          <div className="camera-status error">
            <span className="status-dot"></span>
            <span>연결 실패</span>
          </div>
        </div>
        <div className="camera-content">
          <div className="error-message">
            <div className="error-icon">⚠️</div>
            <p>{error}</p>
            <button 
              className="retry-btn"
              onClick={() => {
                setError(null);
                setIsLoading(true);
                setTimeout(() => setIsLoading(false), 2000);
              }}
            >
              다시 시도
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={classNames("camera-view", { fullscreen: isFullscreen })}
    >
      <div className="camera-header">
        <div className="camera-info">
          <h3>{location}</h3>
          <span className="camera-id">{cameraId}</span>
        </div>
        <div className="camera-status">
          <span className={classNames("status-dot", { 
            loading: isLoading, 
            connected: !isLoading && !error 
          })}></span>
          <span>{isLoading ? "연결 중..." : "실시간"}</span>
        </div>
      </div>

      <div className="camera-content">
        {isLoading ? (
          <div className="loading-placeholder">
            <div className="loading-spinner"></div>
            <p>카메라 연결 중...</p>
          </div>
        ) : (
          <>
            <div className="video-container">
              <video
                ref={videoRef}
                className="camera-video"
                autoPlay
                muted
                playsInline
                poster="/images/camera-placeholder.jpg"
              >
                {/* 실제로는 스트림 소스가 들어감 */}
                <source src={videoUrl} type="video/mp4" />
                브라우저가 비디오를 지원하지 않습니다.
              </video>
              
              {isRecording && (
                <div className="recording-indicator">
                  <span className="recording-dot"></span>
                  REC
                </div>
              )}
            </div>

            <div className="camera-controls">
              <button
                className={classNames("control-btn", { active: isRecording })}
                onClick={handleRecord}
                title={isRecording ? "녹화 중지" : "녹화 시작"}
              >
                {isRecording ? "⏹️" : "🔴"}
              </button>
              
              <button
                className="control-btn"
                onClick={handleSnapshot}
                title="스냅샷"
              >
                📷
              </button>
              
              <button
                className="control-btn"
                onClick={handleFullscreen}
                title={isFullscreen ? "전체화면 해제" : "전체화면"}
              >
                {isFullscreen ? "🗗" : "🗖"}
              </button>
            </div>
          </>
        )}
      </div>

      {!isLoading && !error && (
        <div className="camera-footer">
          <div className="timestamp">
            {new Date().toLocaleString("ko-KR")}
          </div>
          <div className="resolution">1920x1080 • 30fps</div>
        </div>
      )}
    </div>
  );
};

export default CameraView;