import api from './api';

export interface LoginRequest {
  loginId: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  errorCode?: string;
  token: string;
}

export class AuthService {
  private static readonly BASE_PATH = '/api/auth';

  /**
   * 로그인
   */
  static async login(request: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await api.post<LoginResponse>(`${this.BASE_PATH}/login`, request);
      
      if (response.data.success && response.data.token) {
        // 토큰을 localStorage에 저장
        localStorage.setItem('authToken', response.data.token);
        
        // storage 이벤트를 수동으로 발생시켜 다른 컴포넌트들이 감지할 수 있도록 함
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'authToken',
          newValue: response.data.token,
          storageArea: localStorage
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * 로그아웃
   */
  static logout(): void {
    localStorage.removeItem('authToken');
  }

  /**
   * 토큰에서 사용자 정보 추출
   */
  static getUserInfo(): { loginId?: string; role?: string } | null {
    const token = this.getToken();
    
    if (!token) {
      return null;
    }

    try {
      const parts = token.split('.');
      
      if (parts.length !== 3) {
        return null;
      }
      
      const payload = JSON.parse(atob(parts[1]));
      
      return {
        loginId: payload.sub || payload.username || payload.email || 'Unknown',
        role: payload.role || 'User'
      };
    } catch (error) {
      console.error('Failed to parse token:', error);
      return null;
    }
  }

  /**
   * 토큰 가져오기
   */
  static getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  /**
   * 로그인 상태 확인
   */
  static isAuthenticated(): boolean {
    const token = this.getToken();
    
    if (!token) {
      return false;
    }

    try {
      const parts = token.split('.');
      
      if (parts.length !== 3) {
        return false;
      }
      
      const payload = JSON.parse(atob(parts[1]));
      
      // exp 필드가 없는 경우 토큰이 존재하면 유효한 것으로 간주
      if (!payload.exp) {
        return true;
      }
      
      const currentTime = Date.now() / 1000;
      return payload.exp > currentTime;
    } catch (error) {
      return false;
    }
  }
}

export default AuthService;