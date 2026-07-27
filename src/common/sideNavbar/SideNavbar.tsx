import { useState } from "react";
import { useLocation, Link } from "react-router";
import classNames from "classnames";
import { Logo, Menu as MenuIcon, Monitor } from "@/Icons";
import "./SideNavbar.scss";

const version = import.meta.env.VITE_APP_VERSION || "1.0.0";

const SideNavbar = () => {
  const location = useLocation();
  const { pathname } = location;
  const [expanded, setExpanded] = useState(true);

  return (
    <aside className={classNames(`side__navbar__wrapper`, { expanded })}>
      <div className={`side__navbar__logo__container`}>
        <div className="logo-group">
          {expanded ? <Logo /> : null}
          <div className="menu-icon" onClick={() => setExpanded((p) => !p)}>
            <MenuIcon />
          </div>
        </div>
      </div>
      <div className={classNames(`side__navbar__menu__wrapper`, { expanded })}>
        <ul>
          <li>
            <div className={`${pathname === "/monitoring" ? "active" : ""}`}>
              <Monitor style={{ color: "inherit" }} />
              {expanded && (
                <Link to="/monitoring" className={`${pathname === "/monitoring" ? "active" : ""}`}>
                  <span className="side__navbar__menu__label">Alert Monitoring</span>
                </Link>
              )}
            </div>
          </li>
          <li>
            <div className={`${pathname === "/demo-monitoring" ? "active" : ""}`}>
              <Monitor style={{ color: "inherit" }} />
              {expanded && (
                <Link to="/demo-monitoring" className={`${pathname === "/demo-monitoring" ? "active" : ""}`}>
                  <span className="side__navbar__menu__label">Demo Monitoring</span>
                </Link>
              )}
            </div>
          </li>
        </ul>
      </div>
      <div className="side__navbar__footer">
        {expanded && <span className="firescout__version">{version}</span>}
      </div>
    </aside>
  );
};

export default SideNavbar;