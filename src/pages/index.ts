import DashboardPage from "./DashboardPage";
import NotFoundPage from "./NotFoundPage";
import LoginPage from "./login/LoginPage";
import HITLPage from "./hitl/HITLPage";
import HITLDetailPage from "./hitl/HITLDetailPage";
import MonitoringPage from "./monitoring/MonitoringPage";
import DemoMonitoringPage from "./demo-monitoring/DemoMonitoringPage";
import IconsPage from "./icons/IconsPage";

const pages = {
  DashboardPage,
  NotFoundPage,
  login: {
    LoginPage,
  },
  hitl: {
    HITLPage,
    HITLDetailPage,
  },
  monitoring: {
    MonitoringPage,
  },
  demoMonitoring: {
    DemoMonitoringPage,
  },
  icons: {
    IconsPage,
  },
};

export default pages;