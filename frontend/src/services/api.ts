import axios, { AxiosInstance } from 'axios';
import {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  User,
  MaterialCreate,
  Material,
  TestCreate,
  Test,
  TestAttempt,
} from '../types';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add token to requests
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle 401 errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('access_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(data: RegisterData): Promise<User> {
    const response = await this.api.post<User>('/api/auth/register', data);
    return response.data;
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await this.api.post<AuthResponse>('/api/auth/login', credentials);
    localStorage.setItem('access_token', response.data.access_token);
    return response.data;
  }

  logout(): void {
    localStorage.removeItem('access_token');
    window.location.href = '/login';
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  }

  // Material endpoints
  async generateMaterial(data: MaterialCreate): Promise<Material> {
    const response = await this.api.post<Material>('/api/materials/generate', data);
    return response.data;
  }

  async getMaterials(): Promise<Material[]> {
    const response = await this.api.get<Material[]>('/api/materials/list');
    return response.data;
  }

  async getMaterial(id: string): Promise<Material> {
    const response = await this.api.get<Material>(`/api/materials/${id}`);
    return response.data;
  }

  async updateMaterial(id: string, data: Partial<Material>): Promise<Material> {
    const response = await this.api.put<Material>(`/api/materials/${id}`, data);
    return response.data;
  }

  async deleteMaterial(id: string): Promise<void> {
    await this.api.delete(`/api/materials/${id}`);
  }

  // Test endpoints
  async generateTest(data: TestCreate): Promise<Test> {
    const response = await this.api.post<Test>('/api/tests/generate', data);
    return response.data;
  }

  async getTests(): Promise<Test[]> {
    const response = await this.api.get<Test[]>('/api/tests/list');
    return response.data;
  }

  async getTest(id: string): Promise<Test> {
    const response = await this.api.get<Test>(`/api/tests/${id}`);
    return response.data;
  }

  async deleteTest(id: string): Promise<void> {
    await this.api.delete(`/api/tests/${id}`);
  }

  async submitTest(testId: string, answers: Record<string, any>): Promise<TestAttempt> {
    const response = await this.api.post<TestAttempt>(`/api/tests/${testId}/submit`, { answers });
    return response.data;
  }

  async getTestResults(attemptId: string): Promise<any> {
    const response = await this.api.get(`/api/tests/attempts/${attemptId}/results`);
    return response.data;
  }
}

export const apiService = new ApiService();
