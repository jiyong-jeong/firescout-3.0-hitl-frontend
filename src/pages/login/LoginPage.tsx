import Login from "@/components/login/Login";
import { LogoWhite } from "@/Icons";
import "./LoginPage.scss";

const LoginPage = () => {
  return (
    <>
      <div className="login__page__wrapper">
        <div className="login__page__background" />
        <div className="login__page__container">
          <div>
            <LogoWhite style={{ fontSize: 16 }} />
          </div>
          <div className="login__page__form__wrapper">
            <Login />
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;