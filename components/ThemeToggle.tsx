"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "cream">("cream");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "cream");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "cream" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("lb_theme", next);
    } catch {}
    setTheme(next);
  }

  const label = theme === "dark" ? "Ganti ke tampilan terang" : "Ganti ke tampilan gelap";
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={label} title={label}>
      <Icon name={theme === "dark" ? "sun" : "moon"} />
    </button>
  );
}
