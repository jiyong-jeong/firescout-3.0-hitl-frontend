import { Link } from "react-router";
import { useState, type JSX } from "react";
import { Chevron } from "@/Icons";

const MenuItem = (props: { url: string; label: string; active: boolean }) => {
  const { url, label } = props;
  return (
    <li className="subMenu">
      <Link to={url} className={`${props.active ? "active" : ""}`}>
        <span>{label}</span>
      </Link>
    </li>
  );
};

interface Props {
  menu: { url: string; label: string }[];
  title: { url: string; label: string };
  pathname: string;
  expand: boolean;
  icon?: JSX.Element;
  children?: (payload: { url: string; label: string; index: number }) => React.ReactNode;
}

const Menu = (props: Props) => {
  const { menu, title, pathname, expand, icon, children } = props;
  const [expanded, setExpanded] = useState(pathname.startsWith(title.url));
  if (!menu.length) return <></>;
  const isSingleMenu = menu.length === 1;
  
  return (
    <li>
      <div className={`${pathname.startsWith(title.url) ? "active" : ""}`} onClick={() => setExpanded(!expanded)}>
        {icon}
        {expand &&
          (isSingleMenu ? (
            <Link to={title.url} className={`${pathname.startsWith(title.url) ? "active" : ""}`}>
              <span className="side__navbar__menu__label">{title.label}</span>
            </Link>
          ) : (
            <>
              <span className="side__navbar__menu__label">{title.label}</span>
              <Chevron style={{ rotate: expanded ? "270deg" : "90deg" }} />
            </>
          ))}
      </div>
      {expand && expanded && !isSingleMenu && (
        <ul className="subMenu">
          {menu.map(({ url, label }, index) => {
            return children ? (
              children({ url, label, index })
            ) : (
              <MenuItem url={url} label={label} active={pathname === url} key={index} />
            );
          })}
        </ul>
      )}
    </li>
  );
};

export default Menu;

Menu.Item = MenuItem;