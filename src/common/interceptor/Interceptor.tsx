import { useEffect } from "react";
import { useToken } from "@/store";
import { axios } from "@/api";

interface InterceptorProps {
  children: React.ReactNode;
}

const Interceptor = ({ children }: InterceptorProps) => {
  const { removeToken } = useToken();

  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          removeToken();
          window.location.href = "/login";
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [removeToken]);

  return <>{children}</>;
};

export default Interceptor;