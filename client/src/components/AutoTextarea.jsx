import { useEffect, useRef } from "react";

// A textarea that grows to fit its content — keeps multi-line text readable
// while preserving line breaks.
export default function AutoTextarea({
  value,
  onChange,
  className = "",
  placeholder = "",
}) {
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
      className={`${className} resize-none overflow-hidden whitespace-pre-wrap leading-relaxed`}
      value={value || ""}
      rows={2}
      placeholder={placeholder}
      onChange={(e) => {
        onChange(e.target.value);
        resize();
      }}
    />
  );
}
