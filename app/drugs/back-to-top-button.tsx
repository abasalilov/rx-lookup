"use client";

export function BackToTopButton() {
  function handleClick(): void {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="mt-6 inline-block text-sm text-zinc-600 underline hover:text-foreground dark:text-zinc-400"
    >
      Back to top
    </button>
  );
}
