
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Automatically returns visitors to the top whenever the page changes.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollToTop;
