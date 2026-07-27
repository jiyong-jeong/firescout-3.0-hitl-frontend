import { Popover } from "usebeauty";
import { Profile } from "@/Icons";
import Pop_Mypage from "./popover/Pop_Mypage";
import "./Header.scss";

const Header = () => {
  return (
    <>
      <header className="topbar__header">
        <div>
          <h2 className="building__label"></h2>
        </div>
        <div className="topbar__header__user">
          <Popover content={({ closeHandler }) => <Pop_Mypage closeHandler={closeHandler} />} clickOutside>
            <Profile />
          </Popover>
        </div>
      </header>
    </>
  );
};

export default Header;