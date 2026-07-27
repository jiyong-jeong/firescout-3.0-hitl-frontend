import { Link } from "react-router";

const NotFoundPage = () => {
  return (
    <div className="not-found-page">
      <h1>404</h1>
      <p>Page not found</p>
      <Link to="/">Go to Dashboard</Link>
    </div>
  );
};

export default NotFoundPage;