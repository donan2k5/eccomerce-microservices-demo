import axios from 'axios';

export const userApi = axios.create({
  baseURL: import.meta.env.VITE_USER_SERVICE_URL || 'http://localhost:3001'
});

export const productApi = axios.create({
  baseURL: import.meta.env.VITE_PRODUCT_SERVICE_URL || 'http://localhost:3002'
});

export const cartApi = axios.create({
  baseURL: import.meta.env.VITE_CART_SERVICE_URL || 'http://localhost:3003'
});

export const orderApi = axios.create({
  baseURL: import.meta.env.VITE_ORDER_SERVICE_URL || 'http://localhost:3004'
});

export const imageApi = axios.create({
  baseURL: import.meta.env.VITE_IMAGE_SERVICE_URL || 'http://localhost:3007'
});
