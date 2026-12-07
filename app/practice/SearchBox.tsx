"use client";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

export default function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [text, setText] = useState(searchParams.get("q") ?? "");

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (text === (searchParams.get("q") ?? "")) return;
      const url = new URLSearchParams(searchParams.toString());
      url.set("q", text);
      if (text.trim() === "") url.delete("q");
      const updatedUrl = `${pathname}?${url}`;
      router.replace(updatedUrl);
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [text, pathname, searchParams, router]);

  return <input value={text} onChange={(e) => setText(e.target.value)} />;
}
