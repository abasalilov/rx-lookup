import { AskForm } from "./AskForm";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
      <h1 className="text-3xl font-semibold tracking-tight">
        Ask about coverage
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Not medical advice
      </p>
      <div className="mt-8">
        <AskForm />
      </div>
    </main>
  );
}
