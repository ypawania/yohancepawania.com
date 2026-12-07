"use client";

import { useEffect, useState } from "react";

const REAL_EMAIL = "ypawania@uwaterloo.ca";

async function copyEmailToClipboard() {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(REAL_EMAIL);
    return;
  }

  if (typeof document === "undefined") {
    throw new Error("Clipboard is unavailable");
  }

  const textArea = document.createElement("textarea");
  textArea.value = REAL_EMAIL;
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();

  const didCopy = document.execCommand("copy");
  document.body.removeChild(textArea);

  if (!didCopy) {
    throw new Error("Copy failed");
  }
}

export default function CopyEmailLink() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (copyState === "idle") {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setCopyState("idle");
    }, 2400);

    return () => window.clearTimeout(timeoutId);
  }, [copyState]);

  async function handleCopy() {
    try {
      await copyEmailToClipboard();
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  return (
    <button type="button" onClick={handleCopy} aria-label="Copy email address to clipboard" aria-live="polite">
      {copyState === "copied" ? "copied" : copyState === "error" ? "try again" : "email"}
    </button>
  );
}
