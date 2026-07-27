import { Navigate, Outlet, useRoutes } from "react-router";
import MainLayout from "@/layout/main/MainLayout";
import pages from "@/pages";
import Interceptor from "@/common/interceptor/Interceptor";
import Authenticator from "@/common/authenticator/Authenticator";

const isLocalhost = import.meta.env.VITE_MODE_ENV === "local";

const Router = () => {
  const routes = [
    {
      children: [
        {
          element: (
            <Interceptor>
              <Outlet />
            </Interceptor>
          ),
          children: [
            { path: "login", element: <pages.login.LoginPage /> },
            {
              path: "/",
              element: (
                <Authenticator>
                  <MainLayout />
                </Authenticator>
              ),
              children: [
                {
                  path: "monitoring",
                  element: <pages.monitoring.MonitoringPage />,
                },
                {
                  path: "demo-monitoring",
                  element: <pages.demoMonitoring.DemoMonitoringPage />,
                },
                {
                  path: "hitl",
                  children: [
                    { index: true, element: <pages.hitl.HITLPage /> },
                    { path: ":taskId", element: <pages.hitl.HITLDetailPage /> },
                  ],
                },
                { index: true, element: <Navigate to="monitoring" /> },
              ],
            },
            { index: true, element: <Navigate to="login" /> },
          ],
        },
        { path: "*", element: <pages.NotFoundPage /> },
      ],
    },
  ];

  if (isLocalhost) routes[0].children.push({ path: "icons", element: <pages.icons.IconsPage /> });

  return useRoutes(routes);
};

export default Router;