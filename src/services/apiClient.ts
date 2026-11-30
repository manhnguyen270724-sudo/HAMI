/**
 * HAMI API Client - Chuẩn kết nối RESTful API /api/v1
 * Tương thích 100% với đặc tả tại docs/04-api-specification.md
 */

export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  meta?: {
    timestamp: string;
    requestId?: string;
  };
}

export interface ApiError {
  success: false;
  statusCode: number;
  errorCode: string;
  message: string;
  details?: any[];
  timestamp: string;
  path?: string;
}

class ApiClient {
  private baseURL: string = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
  private authToken: string | null = null;
  private householdId: string | null = null;

  public setBaseURL(url: string) {
    this.baseURL = url;
  }

  public setAuthToken(token: string | null) {
    this.authToken = token;
  }

  public setCurrentHouseholdId(householdId: string | null) {
    this.householdId = householdId;
  }

  public getHouseholdId(): string | null {
    return this.householdId;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    if (this.householdId) {
      headers['X-Household-Id'] = this.householdId;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        const error: ApiError = {
          success: false,
          statusCode: response.status,
          errorCode: responseData?.errorCode || 'HTTP_ERROR',
          message: responseData?.message || `Yêu cầu thất bại với mã lỗi HTTP ${response.status}`,
          details: responseData?.details || [],
          timestamp: responseData?.timestamp || new Date().toISOString(),
          path: endpoint,
        };
        throw error;
      }

      return responseData as ApiResponse<T>;
    } catch (err: any) {
      if (err.errorCode) {
        throw err;
      }
      // Network or connection error
      const networkError: ApiError = {
        success: false,
        statusCode: 0,
        errorCode: 'NETWORK_ERROR',
        message: err.message || 'Không thể kết nối tới máy chủ HAMI. Vui lòng kiểm tra kết nối mạng.',
        timestamp: new Date().toISOString(),
        path: endpoint,
      };
      throw networkError;
    }
  }

  public get<T>(endpoint: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET', headers });
  }

  public post<T>(endpoint: string, body?: any, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    });
  }

  public patch<T>(endpoint: string, body?: any, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
      headers,
    });
  }

  public delete<T>(endpoint: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE', headers });
  }

  public async upload<T>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const headers: Record<string, string> = {};

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }
    if (this.householdId) {
      headers['X-Household-Id'] = this.householdId;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw {
        success: false,
        statusCode: response.status,
        errorCode: data?.errorCode || 'UPLOAD_FAILED',
        message: data?.message || 'Tải tệp tin lên thất bại',
        timestamp: new Date().toISOString(),
      };
    }
    return data;
  }
}

export const apiClient = new ApiClient();
