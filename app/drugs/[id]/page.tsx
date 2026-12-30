import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDrugById, type Tier } from "@/data/drugs";
import { TierBadge } from "../tier-badge";
import { submitPriorAuth } from "./actions";
import { FormularyStatus } from "./FormularyStatus";
import { PriorAuthForm } from "./PriorAuthForm";
import SlowLoading from "./SlowLoading";

type DrugPageProps = {
  params: Promise<{ id: string }>;
};

const tierLabels: Record<Tier, string> = {
  1: "Generic",
  2: "Preferred brand",
  3: "Non-preferred brand",
  4: "Specialty",
};

export async function generateMetadata({
  params,
}: DrugPageProps): Promise<Metadata> {
  const { id } = await params;
  const drug = getDrugById(id);
  return {
    title: drug ? `${drug.name} | Rx Lookup` : "Drug not found | Rx Lookup",
  };
}

export default async function DrugPage({ params }: DrugPageProps) {
  const { id } = await params;
  const drug = getDrugById(id);

  if (!drug) {
    notFound();
  }
  console.log("🍽️ 1 waiter: page");
  return (
    <article>
      <Link
        href="/drugs"
        className="text-sm text-zinc-600 transition-colors hover:text-foreground dark:text-zinc-400"
      >
        ← All drugs
      </Link>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight">
        {drug.name}
      </h1>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">
        {drug.genericName}
      </p>
      <p className="mt-4 text-lg">{drug.description}</p>

      <dl className="mt-8 divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-sm text-zinc-600 dark:text-zinc-400">
            Drug class
          </dt>
          <dd className="text-right font-medium">{drug.drugClass}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-sm text-zinc-600 dark:text-zinc-400">Tier</dt>
          <dd className="flex items-center gap-2">
            <TierBadge tier={drug.tier} />
            <span className="font-medium">{tierLabels[drug.tier]}</span>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-sm text-zinc-600 dark:text-zinc-400">
            Prior authorization
          </dt>
          <dd>
            {drug.requiresPriorAuth ? (
              <span className="rounded-full border border-amber-300 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-700 dark:text-amber-400">
                Required
              </span>
            ) : (
              <span className="font-medium">Not required</span>
            )}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="text-sm text-zinc-600 dark:text-zinc-400">
            Formulary
          </dt>
          <dd className="text-right">
            {/* Streams in separately, so a slow service doesn't hold up the page. */}
            <Suspense fallback={<SlowLoading />}>
              <FormularyStatus drugId={drug.id} />
            </Suspense>
          </dd>
        </div>
      </dl>

      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight">
          Request prior authorization
        </h2>
        {drug.requiresPriorAuth ? (
          <div className="mt-4">
            <PriorAuthForm action={submitPriorAuth.bind(null, drug.id)} />
          </div>
        ) : (
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            {drug.name} doesn&apos;t require prior authorization, so no request
            is needed.
          </p>
        )}
      </section>
    </article>
  );
}
