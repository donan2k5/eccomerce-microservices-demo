import axios, { AxiosError, type AxiosInstance } from 'axios';

let accessToken = '';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function setAccessToken(token: string): void {
  accessToken = token;
}

function extractMessage(payload: unknown): string {
  if (typeof payload === 'string' && payload.trim()) {
    return payload;
  }

  if (Array.isArray(payload) && payload[0]) {
    return extractMessage(payload[0]);
  }

  if (payload && typeof payload === 'object' && 'message' in payload) {
    return extractMessage((payload as { message?: unknown }).message);
  }

  return 'Request failed. Please try again.';
}

export function createApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if ((error as AxiosError | undefined)?.isAxiosError) {
    const axiosError = error as AxiosError;
    const statusCode = axiosError.response?.status;
    const message = extractMessage(axiosError.response?.data);
    return new ApiError(message, statusCode);
  }

  if (error instanceof Error && error.message.trim()) {
    return new ApiError(error.message);
  }

  return new ApiError('Unexpected error. Please try again.');
}

export function formatTokenPreview(token: string): string {
  if (!token) {
    return 'No active token';
  }

  if (token.length <= 8) {
    return 'Authenticated';
  }

  return `${token.slice(0, 4)}...${token.slice(-4)}`;
}

function createServiceApi(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: 8000
  });

  client.interceptors.request.use((config) => {
    if (accessToken) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(createApiError(error))
  );

  return client;
}

export const userApi = createServiceApi(import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:3001');

export const productApi = createServiceApi(
  import.meta.env.VITE_PRODUCT_SERVICE_URL || 'http://localhost:3002'
);

export const cartApi = createServiceApi(import.meta.env.VITE_CART_SERVICE_URL || 'http://localhost:3003');

export const orderApi = createServiceApi(import.meta.env.VITE_ORDER_SERVICE_URL || 'http://localhost:3004');

export const imageApi = createServiceApi(import.meta.env.VITE_IMAGE_SERVICE_URL || 'http://localhost:3007');
