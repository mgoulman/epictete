import { Fragment, type ReactNode } from "react";

// Renders a string with **bold** segments as <strong>. Used for the verbatim
// legal notice so the exact copy lives as plain i18n strings (no HTML in data).
export function boldify(text: string): ReactNode {
  const parts = text.split("**");
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}
