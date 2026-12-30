"use client";

import { useState } from "react";
import { EMAIL } from "./content";

export default function CopyEmail() {
  const [label, setLabel] = useState("Copy Address");
  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setLabel("Copied");
    } catch {
      setLabel("Couldn’t Copy");
    }
    setTimeout(() => setLabel("Copy Address"), 2000);
  }
  return (
    <button onClick={copy} aria-live="polite">
      {label}
    </button>
  );
}
