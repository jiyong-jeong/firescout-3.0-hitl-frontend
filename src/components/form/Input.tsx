import { Controller } from "react-hook-form";
import { Input } from "usebeauty";
import classNames from "classnames";
import { Visible, Invisible } from "@/Icons";
import Error from "./error/Error";

function F_Input(props: any) {
  const {
    className = "",
    rules,
    control,
    name,
    st,
    label,
    onChange,
    onFocus,
    onBlur,
    maxLength,
    spellCheck,
    type,
    lockOpenIcon,
    lockCloseIcon,
    preventSpace = false,
    ...rest
  } = props;

  return (
    <Controller
      rules={rules}
      control={control}
      name={name}
      render={({ field, fieldState: { error } }) => {
        return (
          <div className="form__input__element" style={st}>
            <Input
              {...rest}
              autoComplete={type === "password" ? "new-password" : ""}
              type={type}
              spellCheck={spellCheck}
              name={name}
              className={classNames({ error, [className]: [className] })}
              label={label}
              value={field.value ?? ""}
              lockOpenIcon={type === "password" ? <Visible /> : lockOpenIcon}
              lockCloseIcon={type === "password" ? <Invisible /> : lockCloseIcon}
              onBlur={(e) => {
                field.onBlur();
                if (onBlur) onBlur(e);
              }}
              onChange={(e) => {
                if (type === "password" && preventSpace) {
                  // 비밀번호 input에서 공백입력받지않는 옵션
                  if (/\s/g.test(e.target.value)) return;
                }
                field.onChange(e);
                if (onChange) onChange(e);
              }}
              onFocus={onFocus}
              maxLength={maxLength}
            />
            <Error>{error && (props.error ? props.error : error?.message)}</Error>
          </div>
        );
      }}
    />
  );
}

export default F_Input;