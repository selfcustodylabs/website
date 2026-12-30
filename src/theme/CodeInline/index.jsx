import React from "react";
import clsx from "clsx";

/** Up to this many characters, inline code is kept on one line. */
const SHORT = 22;

/** Inline code. Short code never breaks across lines (.scl-code-short in chrome.css). */
export default function CodeInline(props) {
  const text = props.children;
  const short = typeof text === "string" && text.length <= SHORT;
  return <code {...props} className={clsx(props.className, short && "scl-code-short") || undefined} />;
}
