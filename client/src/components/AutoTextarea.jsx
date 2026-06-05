import { useEffect, useRef } from "react";

// A textarea that grows to fit its content — keeps multi-line cells readable
// while preserving the line breaks from the original spreadsheet.
export default function AutoTextarea({ value, onChange, className = "" }) {
  const ref = useRef(null);

  function resize() {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }

  useEffect(resize, [value]);

  return (
    <textarea
      ref={ref}
      className={`cell-textarea ${className}`}
      value={value || ""}
      rows={1}
      onChange={(e) => {
        onChange(e.target.value);
        resize();
      }}
    />
  );
}
