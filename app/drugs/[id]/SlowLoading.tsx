"use client";

import { useEffect, useState } from "react";

export default function SlowLoading() {
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    const flipTimer = setTimeout(() => {
      setShowLoading(false);
    }, 3500);

    return () => clearTimeout(flipTimer);
  }, []);

  const message = showLoading ? "Loading..." : "Taking longer than usual";
  console.log("message", message);
  return (
    <div>
      <span>{message}</span>
    </div>
  );
}
