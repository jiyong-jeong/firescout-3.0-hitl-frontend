export enum HitlStatus {
  PENDING = 'PENDING',
  FALSE_ALARMS = 'FALSE_ALARMS', 
  CONFIRMED = 'CONFIRMED'
}

export interface HitlData {
  id: string;
  status: HitlStatus;
  cameraId: string;
  cameraName: string;
  deviceName: string;
  clientName: string;
  detectedAt: string;
  processedAt?: string;
  createdAt: string;
  detectImagePath?: string;
  handlerName?: string;
  inferenceLogId: string;
  detectImageBase64?: string;
  client?: {
    id: string;
    name: string;
    description: string;
    address: string;
    zipCode: string;
    isActive: boolean;
    eventImage: boolean;
    isCommissioningMode: boolean;
    isDemoMode: boolean;
    isFireAlertEnabled: boolean;
    createdAt: string;
    updatedAt: string;
  };
  device?: {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    isVlmBypass: boolean;
    isInferenceBypass: boolean;
    fireThreshold: number;
    smokeThreshold: number;
    accessIp: string | null;
    aiBoxVersion: string | null;
    imageCaptureInterval: number;
    createdAt: string;
    updatedAt: string;
  };
}

export interface HitlListResponse {
  success: boolean;
  message: string;
  hitlList: HitlData[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface HitlListRequest {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
  status?: HitlStatus;
  cameraId?: string;
  searchKeyword?: string;
  fromDate?: string;
  toDate?: string;
  type?: 'NORMAL' | 'DEMO_MODE';
}

export interface Alarm {
  id: string;
  timestamp: string;
  severity: "high" | "medium" | "low";
  location: string;
  description: string;
  cameraId: string;
  thumbnailUrl?: string;
  status: "pending" | "false_alarm" | "confirmed";
  buildingInfo: string;
  handler?: string;
}