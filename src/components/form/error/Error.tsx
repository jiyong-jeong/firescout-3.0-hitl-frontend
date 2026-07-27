import "./Error.scss";

const Error = ({ children }: { children?: string }) => {
  return children ? (
    <p className="ubt__form__error" role="alert">
      {children}
    </p>
  ) : (
    <></>
  );
};

export default Error;