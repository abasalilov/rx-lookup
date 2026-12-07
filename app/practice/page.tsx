import { Suspense } from "react";
import SearchBox from "./SearchBox";
import { parseFilters } from "@/lib/drugFilters";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  return (
    <>
      <Suspense>
        <SearchBox />
      </Suspense>
      <Suspense>
        <TierRow searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const TierRow = async ({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) => {
  const { tier } = parseFilters(await searchParams);
  const h1 = tier !== undefined ? tier : "All tiers";
  return (
    <div>
      <h1>{`Tier: ${h1}`}</h1>
    </div>
  );
};
