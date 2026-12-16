import { useEffect, useState } from "react";

// true while the CSS media query matches, e.g. useMediaQuery("(max-width: 720px)")
export default function useMediaQuery(query) {
  const get = () => typeof window !== "undefined" && window.matchMedia?.(query).matches;
  const [matches, setMatches] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}
