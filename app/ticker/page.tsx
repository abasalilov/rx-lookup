"use client";

import { useEffect, useState } from "react";

export default function Page() {
  const [continueCount, setContinueCount] = useState(false);
  const [count, setCount] = useState(0);

  const handleToggleCount = () => {
    setContinueCount(!continueCount);
  };

  useEffect(() => {
    if (!continueCount) return;
    const countertime = setInterval(() => {
      setCount((c) => c + 1);
    }, 1000);
    return () => clearInterval(countertime);
  }, [continueCount]);

  return (
    <div>
      <p>{count}</p>
      <button
        onClick={handleToggleCount}
      >{`${continueCount ? "Pause" : "Resume"}`}</button>
    </div>
  );
}
