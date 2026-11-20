import { useEffect, useState } from "react";

/**
 * Returns the given polling interval, or false while the document is hidden.
 * Stops background polling in WebViews and resumes on visibilitychange.
 */
export default function useVisibleInterval(ms) {
  const [visible, setVisible] = useState(
    () => typeof document === "undefined" || !document.hidden
  );

  useEffect(() => {
    const onChange = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  return visible ? ms : false;
}