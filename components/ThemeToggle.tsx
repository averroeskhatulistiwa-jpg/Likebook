"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "cream">("dark");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "cream" ? "cream" : "dark");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "cream" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("lb_theme", next);
    } catch {}
    setTheme(next);
  }

  return (
    <button type="button" className="theme-btn" onClick={toggle} aria-label="Ganti tema warna">
      {theme === "dark" ? "☀ Tema cream" : "☾ Tema gelap"}
    </button>
  );
}
