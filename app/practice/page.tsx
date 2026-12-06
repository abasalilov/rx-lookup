import { Suspense } from "react";
import SearchBox from "./SearchBox";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ id: string }>;
}) {
  const { tier } = await searchParams;

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <PracticeContent tier={tier} />
      </Suspense>
      <Suspense fallback={<div>Loading...</div>}>
        <SearchBox />
      </Suspense>
    </>
  );
}

function PracticeContent({ tier }: { tier: string }) {
  return (
    <div>
      <h1>Practice Content</h1>
      <p>Tier: {tier}</p>
    </div>
  );
}
