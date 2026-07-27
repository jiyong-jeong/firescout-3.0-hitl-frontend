import api from './api';
import type { HitlListRequest, HitlListResponse, HitlData, HitlStatus } from '@/types/hitl';

export class HitlService {
  private static readonly BASE_PATH = '/api/hitl';

  /**
   * HITL 목록 조회
   */
  static async getHitlList(params: HitlListRequest = {}): Promise<HitlListResponse> {
    try {
      const queryParams = {
        page: params.page || 0,
        size: params.size || 20,
        sortBy: params.sortBy || 'detectedAt',
        sortDirection: params.sortDirection || 'ASC', // 오래된 순서
        ...(params.status && { status: params.status }),
        ...(params.cameraId && { cameraId: params.cameraId }),
        ...(params.searchKeyword && { searchKeyword: params.searchKeyword }),
        ...(params.fromDate && { fromDate: params.fromDate }),
        ...(params.toDate && { toDate: params.toDate }),
        ...(params.type && { type: params.type }),
      };

      const response = await api.get<HitlListResponse>(this.BASE_PATH, {
        params: queryParams,
      });

      return response.data;
    } catch (error) {
      console.error('Failed to fetch HITL list:', error);
      throw error;
    }
  }

  /**
   * HITL 상세 조회
   */
  static async getHitlById(id: string): Promise<HitlData> {
    try {
      const response = await api.get<{ success: boolean; message: string; hitl: HitlData }>(`${this.BASE_PATH}/${id}`);
      return response.data.hitl;
    } catch (error) {
      console.error(`Failed to fetch HITL with ID ${id}:`, error);
      throw error;
    }
  }

  /**
   * HITL 상태 업데이트
   */
  static async updateHitlStatus(id: string, status: HitlStatus, handlerId?: string, memo?: string): Promise<void> {
    try {
      const requestData = {
        status,
        ...(handlerId && { handlerId }),
        ...(memo && { memo })
      };

      await api.put(`${this.BASE_PATH}/${id}/status`, requestData);
    } catch (error) {
      console.error(`Failed to update HITL status for ID ${id}:`, error);
      throw error;
    }
  }
}

export default HitlService;