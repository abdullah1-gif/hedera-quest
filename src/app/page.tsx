import { supabase } from "@/lib/supabase";
import Link from "next/link";
import ConnectWallet from "@/components/ConnectWallet";

type Quest = {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  xp_reward: number;
};

export default async function Home() {
  const { data: quests, error } = await supabase
    .from("quests")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error(error);
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <nav className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          
          {/* Logo */}
          <Link
            href="/"
            className="text-xl font-bold"
          >
            Hedera Quest
          </Link>

          {/* Navigation */}
          <div className="flex items-center gap-3">
            <Link
              href="/leaderboard"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              🏆 Leaderboard
            </Link>

            <Link
              href="/dashboard"
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Dashboard
            </Link>

            <ConnectWallet />
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
            Learn • Explore • Complete • Earn
          </div>

          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            Your journey through Hedera starts here.
          </h1>

          <p className="mt-6 text-lg leading-8 text-slate-400">
            Complete quests, earn XP, unlock achievements, and build
            your Hedera reputation.
          </p>
        </div>

        <div className="mt-16">
          <h2 className="text-3xl font-bold">
            Available Quests
          </h2>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {quests?.map((quest: Quest) => (
              <div
                key={quest.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">
                    {quest.category}
                  </span>

                  <span className="text-sm text-slate-400">
                    {quest.difficulty}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  {quest.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {quest.description}
                </p>

                <div className="mt-6 flex items-center justify-between">
                  <span className="font-semibold">
                    +{quest.xp_reward} XP
                  </span>

                  <Link
                    href={`/quests/${quest.id}`}
                    className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
                  >
                    Start Quest
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}