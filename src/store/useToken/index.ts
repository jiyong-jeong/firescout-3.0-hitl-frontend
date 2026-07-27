import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type Res = {
  userId: string;
  exp: number;
  iat: number;
  role: string;
};

type State = {
  token: string;
  tokenId: string;
  exp: number;
  userId: string;
  role: string;
};

const initialState: State = {
  token: "",
  tokenId: "",
  userId: "",
  role: "",
  exp: 0,
};

type Action = {
  setToken: (token: string) => void;
  setTokenId: (tokenId: string) => void;
  removeToken: () => void;
  getAuthorization: () => { Authorization: string };
};

export const useTokenStore = create<State & Action>()(
  persist(
    (set, get) => ({
      ...initialState,
      setToken(token) {
        try {
          const base64Payload = token.split(".")[1];
          const base64 = base64Payload.replace(/-/g, "+").replace(/_/g, "/");
          const decodedJWT = decodeURIComponent(
            atob(base64)
              .split("")
              .map((char) => "%" + ("00" + char.charCodeAt(0).toString(16)).slice(-2))
              .join(""),
          );

          const { userId, exp, role }: Res = JSON.parse(decodedJWT);
          set({ token, exp: exp * 1000, userId, role });
        } catch (error) {
          console.error("Invalid token:", error);
          set({ ...initialState });
        }
      },
      removeToken() {
        set({ ...initialState });
      },
      setTokenId(tokenId) {
        set({ tokenId });
      },
      getAuthorization() {
        const token = get().token;
        return { Authorization: token ? `Bearer ${token}` : "" };
      },
    }),
    {
      name: "firescout_hitl_frontend_token",
      storage: createJSONStorage(() => localStorage),
    }
  )
);