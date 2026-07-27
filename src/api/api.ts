import * as Models from "./model";
import { request } from "./index";

type ApiResponse<T> = Promise<{
  data: T;
  status: number;
  statusText: string;
  headers: any;
  config: any;
}>;

type Res<T> = ApiResponse<T>;

export const api = {
  get: {
    "/health": (): Res<Models.Response.GET["/health"]> => {
      return request.get("/health");
    },
  },
  post: {
    "/login": (args: Models.Request.POST["/login"]): Res<Models.Response.POST["/login"]> => {
      return request.post("/login", { data: args });
    },
  },
  put: {
  },
  delete: {
  },
};