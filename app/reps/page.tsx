import Link from "next/link";

const drugs = [
  {
    name: "Lisinopril",
    tier: 1,
  },
  {
    name: "Atorvastatin",
    tier: 2,
  },
  {
    name: "Metformin",
    tier: 2,
  },
  {
    name: "Amlodipine",
    tier: 3,
  },
  {
    name: "Levothyroxine",
    tier: 4,
  },
  {
    name: "Sertraline",
    tier: 4,
  },
  {
    name: "Eliquis",
    tier: 1,
  },
];

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const params = await searchParams;
  const { tier } = params;
  let showAllTiers = false;
  const links = ["1", "2", "3", "4", "all"];
  const isEmpty = typeof tier === "undefined" || tier.length === 0;
  const showAllUrl = tier === "all";
  if (links.filter((l) => l === tier).length === 0) {
    showAllTiers = true;
  }
  if (showAllUrl) {
    showAllTiers = true;
  }

  const drugsToDisplay =
    showAllTiers || showAllUrl
      ? drugs
      : drugs.filter((d) => Number(d.tier) === Number(tier));
  console.log("drugs", showAllUrl, tier);

  const showUnknow = isEmpty ? false : showAllTiers && !showAllUrl;
  return (
    <div>
      {showUnknow && <span>{"Unknown Tier"}</span>}
      <br />
      <div>
        <span>Tier Filters</span>
        <span></span>
        {links.map((d) => {
          return (
            <div key={d}>
              <span>
                {d === "all" ? (
                  <Link href={`?tier=all`}>{`All Tiers`}</Link>
                ) : (
                  <Link href={`?tier=${d}`}>{`Tier ${d}`}</Link>
                )}
              </span>
              <br />
            </div>
          );
        })}
      </div>
      <br />
      <br />
      <span>Results</span>
      {drugsToDisplay.map((d) => {
        return (
          <div key={d.name}>
            <span>{`name: ${d.name} tier: ${d.tier}`}</span>
            <br />
          </div>
        );
      })}
    </div>
  );
}
