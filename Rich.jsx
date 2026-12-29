import React, { useRef, useEffect } from "react";
import renderMath from "katex/contrib/auto-render";
import "katex/dist/katex.min.css";
export default function Rich({ children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.textContent = children || "";
    try {
      renderMath(el, {
        throwOnError: false,
        trust: false,
        maxExpand: 300,
        maxSize: 10,
        strict: "ignore",
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true },
        ],
      });
    } catch {
      el.textContent = children;
    }
  }, [children]);
  return <span className="rich" ref={ref} />;
}
