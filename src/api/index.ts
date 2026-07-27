import ax from "axios";
import { useToken } from "@/store";

export const BASE_URL = import.meta.env.VITE_PUBLIC_API_URL || `/api`;

export const axios = ax.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export const authorization = () => {
  const token = useToken.getState().token;
  return token ? `Bearer ${token}` : "";
};

export const request = {
  async get<T, U>(url: string, options?: { data?: T; params?: U }) {
    const headers = { Authorization: authorization(), "X-Request-Source": "WEB" };
    const data = options?.data;
    const params = options?.params;
    return axios({ url, method: "GET", headers, params, data });
  },
  async post<T extends { [k: string]: unknown }, U>(url: string, options?: { data?: T; params?: U }) {
    const headers = { Authorization: authorization(), "X-Request-Source": "WEB" };
    const data = options?.data;
    const params = options?.params;
    return axios({ url, method: "POST", headers, data, params });
  },
  async put<T extends { [k: string]: unknown }, U>(url: string, options?: { data?: T; params?: U }) {
    const headers = { Authorization: authorization(), "X-Request-Source": "WEB" };
    const data = options?.data;
    const params = options?.params;
    return axios({ url, method: "PUT", headers, data, params });
  },
  async delete<T, U>(url: string, options?: { data?: T; params?: U }) {
    const headers = { Authorization: authorization(), "X-Request-Source": "WEB" };
    const data = options?.data;
    const params = options?.params;
    return axios({ url, method: "DELETE", headers, data, params });
  },
};