"use client";
import { useRouter } from "next/navigation";

export default function RetryButton() {
  const router = useRouter();
  return (
    <div>
      <button onClick={() => router.refresh()}>Retry</button>
    </div>
  );
}
