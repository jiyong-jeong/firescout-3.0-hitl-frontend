import { Outlet } from "react-router";
import Header from "@/common/header/Header";
import SideNavbar from "@/common/sideNavbar/SideNavbar";
import "./MainLayout.scss";

const MainLayout = () => {
  return (
    <div className="layout__wrapper">
      <SideNavbar />
      <div className="layout__main__wrapper">
        <Header />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;