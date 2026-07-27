import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { AxiosError } from "axios";
import { Button, Label, Loading } from "usebeauty";
import { AuthService } from "@/services/authService";
import { Invisible, Visible } from "@/Icons";
import { Form } from "@/components/form";
import "./Login.scss";

const ID_LENGTH = { MIN: 2, MAX: 20 };
const PWD_LENGTH = { MIN: 8, MAX: 20 };

const Login = () => {
  const navigate = useNavigate();
  const { control, watch, formState, handleSubmit } = useForm<{
    loginId: string;
    password: string;
  }>({
    mode: "onBlur",
    defaultValues: { loginId: "", password: "" },
  });
  const [loading, setLoaindg] = useState(false);
  const [error, setError] = useState<{ code: string; message: string }>({ code: "", message: "" });

  const field = watch();
  const { loginId, password } = field;

  const hasFormErrors = !!Object.keys(formState.errors).length;
  const hasEmptyField = !loginId.length || !password.length;

  const disabled = hasFormErrors || hasEmptyField || !!error.code;

  useEffect(() => {
    if (AuthService.isAuthenticated()) {
      navigate("/monitoring");
    }
  }, [navigate]);

  const submitHandler = async () => {
    setLoaindg(true);
    setError({ code: "", message: "" });
    
    try {
      const response = await AuthService.login({ loginId: field.loginId, password: field.password });
      
      if (response.success && response.token) {
        navigate("/monitoring", { replace: true });
        return;
      } else {
        setError({
          code: "LOGIN_FAILED",
          message: response.message || "로그인에 실패했습니다.",
        });
      }
    } catch (e) {
      console.error("login failed", e);
      
      if (e instanceof AxiosError) {
        const errorMessage = e.response?.data?.message || "로그인에 실패했습니다.";
        setError({
          code: "LOGIN_ERROR",
          message: errorMessage,
        });
      } else {
        setError({
          code: "NETWORK_ERROR",
          message: "네트워크 오류가 발생했습니다.",
        });
      }
    } finally {
      setLoaindg(false);
    }
  };

  return (
    <>
      {loading && <Loading />}
      <>
        <h2 className="login__title">로그인</h2>
        <form className="login__form" onSubmit={handleSubmit(submitHandler)}>
          <div>
            <Label text="아이디" />
            <Form.Input
              control={control}
              name="loginId"
              value={loginId}
              onChange={() => setError({ ...error, code: "", message: "" })}
              rules={{
                required: "아이디를 입력하세요.",
                validate: {
                  len: (value: string) =>
                    (value.length >= ID_LENGTH.MIN && value.length <= ID_LENGTH.MAX) ||
                    `아이디는 ${ID_LENGTH.MIN}~${ID_LENGTH.MAX}자이여야 합니다.`,
                  pattern: (value: string) => /^[a-zA-Z0-9]+$/.test(value) || "영문(대/소), 숫자만 입력 가능합니다.",
                },
              }}
              placeholder="아이디를 입력하세요."
            />
          </div>
          <div>
            <Label text="비밀번호" />
            <Form.Input
              control={control}
              name="password"
              type="password"
              value={password}
              onChange={() => setError({ ...error, code: "", message: "" })}
              rules={{
                required: "비밀번호를 입력하세요.",
                validate: {
                  len: (value: string) =>
                    (value.length >= PWD_LENGTH.MIN && value.length <= PWD_LENGTH.MAX) ||
                    `비밀번호는 ${PWD_LENGTH.MIN}~${PWD_LENGTH.MAX}자여야 합니다.`,
                  pattern: (value: string) => /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\?])/.test(value) || "영문,숫자,특수문자를 포함해야합니다.",
                },
              }}
              placeholder="비밀번호를 입력하세요."
              lockOpenIcon={<Visible />}
              lockCloseIcon={<Invisible />}
            />
          </div>
          {error.message && (
            <div className="login__form__error" dangerouslySetInnerHTML={{ __html: error.message }}></div>
          )}
          <div>
            <Button 
              type="button" 
              disabled={disabled} 
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                await submitHandler();
              }}
            >
              로그인
            </Button>
          </div>
        </form>
      </>
    </>
  );
};

export default Login;