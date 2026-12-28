
import { Link } from "react-router-dom";
import { Home, ArrowLeft, SearchX } from "lucide-react";
import "./NotFound.css";

function NotFound() {
  return (
    <main className="not-found-page">
      <div className="container">
        <div className="not-found-content">
          <div className="not-found-icon">
            <SearchX size={42} />
          </div>

          <span className="not-found-label">
            PAGE NOT FOUND
          </span>

          <h1>
            Oops! This Page
            <span> Doesn't Exist.</span>
          </h1>

          <p>
            The page you are looking for may have been moved,
            removed or is temporarily unavailable. Let's help
            you find your way back.
          </p>

          <div className="not-found-actions">
            <Link to="/" className="not-found-home-button">
              <Home size={18} />
              Back to Homepage
            </Link>

            <button
              type="button"
              className="not-found-back-button"
              onClick={() => window.history.back()}
            >
              <ArrowLeft size={18} />
              Go Back
            </button>
          </div>

          <div className="not-found-code">404</div>
        </div>
      </div>
    </main>
  );
}

export default NotFound;
