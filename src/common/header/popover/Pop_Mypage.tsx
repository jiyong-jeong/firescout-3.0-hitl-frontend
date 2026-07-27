import { useQuery } from "@tanstack/react-query";
import { Button } from "usebeauty";
import { useNavigate } from "react-router";
import { AuthService } from "@/services/authService";
import { Out, Profile } from "@/Icons";
import "./Pop_Mypage.scss";

interface Props {
  closeHandler: () => void;
}

const Pop_Mypage = (props: Props) => {
  const navigate = useNavigate();
  const { closeHandler } = props;

  const { data } = useQuery({
    queryKey: ["userInfo"],
    enabled: AuthService.isAuthenticated(),
    queryFn: async () => {
      // JWT 토큰에서 사용자 정보 추출
      const userInfo = AuthService.getUserInfo();
      return {
        loginId: userInfo?.loginId || "Unknown",
        role: userInfo?.role || "User"
      };
    },
  });

  const handleLogout = () => {
    AuthService.logout();
    closeHandler();
    navigate("/login");
  };

  return (
    <div className="popover__mypage">
      <div className="mypage__info">
        <div>
          <Profile />
        </div>
        <div className="mypage__info__loginId">
          <span>{data?.loginId || "user@example.com"}</span>
        </div>
        <div className="mypage__info__role">
          <span>{data?.role || "User"}</span>
        </div>
      </div>
      <div className="divider" />
      <div className="mypage__logout">
        <Button onClick={handleLogout}>
          <Out />
          로그아웃
        </Button>
      </div>
    </div>
  );
};

export default Pop_Mypage;