import Link from "next/link";
import Footer from "@/components/Footer";

const pengus = [
  {
    id: "001",
    image: "/hedera-quest/pengu-01.png",
    name: "Pengu #001",
  },
  {
    id: "002",
    image: "/hedera-quest/pengu-02.png",
    name: "Pengu #002",
  },
  {
    id: "003",
    image: "/hedera-quest/pengu-03.png",
    name: "Pengu #003",
  },
  {
    id: "004",
    image: "/hedera-quest/pengu-04.png",
    name: "Pengu #004",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030611] text-white">

      {/* ========================================================= */}
      {/* AMBIENT BACKGROUND */}
      {/* ========================================================= */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute left-1/2 top-[-300px] h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-blue-600/[0.10] blur-[180px]" />

        <div className="absolute left-[-300px] top-[35%] h-[600px] w-[600px] rounded-full bg-cyan-500/[0.045] blur-[170px]" />

        <div className="absolute right-[-300px] top-[45%] h-[650px] w-[650px] rounded-full bg-purple-600/[0.055] blur-[180px]" />

        <div className="absolute bottom-[-300px] left-1/2 h-[650px] w-[650px] -translate-x-1/2 rounded-full bg-blue-500/[0.04] blur-[180px]" />

      </div>


      {/* ========================================================= */}
      {/* HERO */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-24 pt-16 sm:px-6 sm:pb-32 sm:pt-24">

        <div className="grid items-center gap-14 lg:grid-cols-[1fr_0.9fr]">

          {/* Hero Text */}

          <div>

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.05] px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-cyan-300">

              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]" />

              Welcome to the Rebellion

            </div>


            <h1 className="max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.055em] sm:text-6xl md:text-7xl lg:text-[82px]">

              Meet the{" "}

              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Pengu Rebels.
              </span>

              <br />

              <span className="text-slate-200">
                Be different.
              </span>

            </h1>


            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              A community-driven NFT collection built on
              Hedera. Unique Pengus, different personalities,
              and one growing rebellion.
            </p>


            {/* CTA */}

            <div className="mt-9 flex flex-wrap gap-3">

              <Link
                href="#collection"
                className="rounded-xl bg-blue-500 px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-blue-500/20 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-400"
              >
                Explore Collection
                <span className="ml-2">→</span>
              </Link>

              <Link
                href="/quests"
                className="rounded-xl border border-white/10 bg-white/[0.035] px-6 py-3.5 text-sm font-bold text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
              >
                Enter Hedera Quest
              </Link>

            </div>


            {/* Hero Info */}

            <div className="mt-10 flex flex-wrap gap-8 border-t border-white/[0.07] pt-7">

              <div>
                <p className="text-lg font-black text-white">
                  Pengu Rebels
                </p>

                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-600">
                  NFT Collection
                </p>
              </div>

              <div>
                <p className="text-lg font-black text-white">
                  Hedera
                </p>

                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-600">
                  Blockchain
                </p>
              </div>

              <div>
                <p className="text-lg font-black text-white">
                  Community
                </p>

                <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-600">
                  Driven
                </p>
              </div>

            </div>

          </div>


          {/* Hero NFT Grid */}

          <div className="relative mx-auto w-full max-w-[520px]">

            <div className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/[0.09] blur-[110px]" />

            <div className="relative grid grid-cols-2 gap-3 sm:gap-4">

              {pengus.map((pengu, index) => (
                <div
                  key={pengu.id}
                  className={`group relative aspect-square overflow-hidden rounded-[28px] border border-white/[0.10] bg-white/[0.035] shadow-2xl backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:border-cyan-400/25 ${
                    index === 0
                      ? "rotate-[-2deg]"
                      : index === 1
                      ? "translate-y-5 rotate-[2deg]"
                      : index === 2
                      ? "translate-y-[-4px] rotate-[1deg]"
                      : "translate-y-6 rotate-[-2deg]"
                  }`}
                >

                  <img
                    src={pengu.image}
                    alt={pengu.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-4 pt-14">

                    <p className="text-xs font-black text-white">
                      {pengu.name}
                    </p>

                    <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">
                      Pengu Rebel
                    </p>

                  </div>

                </div>
              ))}

            </div>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* ABOUT */}
      {/* ========================================================= */}

      <section
        id="about"
        className="relative z-10 border-y border-white/[0.06] bg-white/[0.015]"
      >

        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-6 sm:py-28">

          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">

            <div>

              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-cyan-400">
                What is Pengu Rebels?
              </p>

              <h2 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
                Not every Pengu
                <br />
                <span className="text-slate-500">
                  follows the crowd.
                </span>
              </h2>

            </div>


            <div>

              <p className="text-base leading-8 text-slate-400">
                Pengu Rebels is a collection created around
                individuality, community, and the freedom to
                build something different in Web3.
              </p>

              <p className="mt-5 text-base leading-8 text-slate-500">
                Each Pengu has its own identity through
                different traits, styles, and personalities.
                Together, they form a community of Rebels
                exploring the next chapter of digital
                ownership.
              </p>


              <div className="mt-8 flex flex-wrap gap-3">

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs font-bold text-slate-400">
                  Unique Traits
                </div>

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs font-bold text-slate-400">
                  Community
                </div>

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs font-bold text-slate-400">
                  Web3
                </div>

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs font-bold text-slate-400">
                  Hedera
                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* COLLECTION */}
      {/* ========================================================= */}

      <section
        id="collection"
        className="relative z-10 mx-auto max-w-7xl px-5 py-24 sm:px-6 sm:py-32"
      >

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">

          <div>

            <div className="flex items-center gap-2">

              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_9px_rgba(34,211,238,0.8)]" />

              <p className="text-[10px] font-black uppercase tracking-[0.24em] text-cyan-400">
                The Collection
              </p>

            </div>

            <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              Meet the Rebels
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Different looks. Different traits.
              One rebellious community.
            </p>

          </div>

        </div>


        {/* NFT Cards */}

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5">

          {pengus.map((pengu) => (
            <div
              key={pengu.id}
              className="group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.025] shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25 hover:bg-white/[0.04]"
            >

              <div className="aspect-square overflow-hidden bg-slate-900">

                <img
                  src={pengu.image}
                  alt={pengu.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />

              </div>

              <div className="flex items-center justify-between gap-3 p-4">

                <div className="min-w-0">

                  <p className="truncate text-sm font-black text-white">
                    {pengu.name}
                  </p>

                  <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600">
                    Pengu Rebel
                  </p>

                </div>

                <div className="shrink-0 rounded-full border border-cyan-400/15 bg-cyan-400/[0.05] px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-cyan-300">
                  NFT
                </div>

              </div>

            </div>
          ))}

        </div>


        <div className="mt-8 text-center">

          <p className="text-xs text-slate-600">
            This is only the beginning.
          </p>

        </div>

      </section>


      {/* ========================================================= */}
      {/* TRAITS */}
      {/* ========================================================= */}

      <section className="relative z-10 border-y border-white/[0.06] bg-white/[0.015]">

        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-6 sm:py-28">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-purple-400">
              Every Rebel Is Different
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
              Find your style.
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              From different outfits and accessories to
              unique expressions, every combination gives
              a Pengu its own personality.
            </p>

          </div>


          <div className="mx-auto mt-12 grid max-w-5xl gap-4 sm:grid-cols-3">

            <div className="group rounded-3xl border border-white/[0.08] bg-white/[0.025] p-7 transition hover:-translate-y-1 hover:border-blue-400/20">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/15 bg-blue-400/[0.06] text-xl">
                👕
              </div>

              <h3 className="mt-6 text-lg font-black">
                Outfits
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Different looks for Rebels with different
                personalities.
              </p>

            </div>


            <div className="group rounded-3xl border border-white/[0.08] bg-white/[0.025] p-7 transition hover:-translate-y-1 hover:border-cyan-400/20">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.06] text-xl">
                🕶️
              </div>

              <h3 className="mt-6 text-lg font-black">
                Accessories
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Glasses, hats, jackets, and other traits
                define every Rebel.
              </p>

            </div>


            <div className="group rounded-3xl border border-white/[0.08] bg-white/[0.025] p-7 transition hover:-translate-y-1 hover:border-purple-400/20">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/15 bg-purple-400/[0.06] text-xl">
                😈
              </div>

              <h3 className="mt-6 text-lg font-black">
                Personality
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Because every Rebel should have its own
                attitude.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* HEDERA */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-5 py-24 sm:px-6 sm:py-32">

        <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.8fr]">

          <div>

            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-blue-400">
              Built on Hedera
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
              A home for the
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Rebels.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Pengu Rebels is built on Hedera, connecting
              the collection with a growing ecosystem of
              creators, collectors, builders, and Web3
              communities.
            </p>

            <div className="mt-8">

              <Link
                href="/quests"
                className="inline-flex rounded-xl border border-blue-400/15 bg-blue-500/[0.06] px-6 py-3.5 text-sm font-bold text-blue-300 transition hover:border-blue-400/30 hover:bg-blue-500/[0.10] hover:text-blue-200"
              >
                Explore Hedera Quest
                <span className="ml-2">→</span>
              </Link>

            </div>

          </div>


          <div className="grid grid-cols-2 gap-3">

            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6">
              <p className="text-3xl font-black text-cyan-300">
                ⚡
              </p>

              <p className="mt-5 text-sm font-black">
                Fast
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-600">
                A fast network for the next generation
                of Web3 applications.
              </p>
            </div>


            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6">
              <p className="text-3xl font-black text-blue-300">
                ◈
              </p>

              <p className="mt-5 text-sm font-black">
                Efficient
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-600">
                A practical blockchain foundation for
                creators and communities.
              </p>
            </div>


            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6">
              <p className="text-3xl font-black text-purple-300">
                ∞
              </p>

              <p className="mt-5 text-sm font-black">
                Ecosystem
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-600">
                Connected to a growing world of Web3
                builders and projects.
              </p>
            </div>


            <div className="rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6">
              <p className="text-3xl font-black text-yellow-300">
                ✦
              </p>

              <p className="mt-5 text-sm font-black">
                Community
              </p>

              <p className="mt-2 text-xs leading-5 text-slate-600">
                Built around people who want to create
                something different.
              </p>
            </div>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* FINAL CTA */}
      {/* ========================================================= */}

      <section className="relative z-10 border-t border-white/[0.06]">

        <div className="mx-auto max-w-5xl px-5 py-24 text-center sm:px-6 sm:py-32">

          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-purple-400/15 bg-purple-400/[0.05] px-4 py-2 text-[10px] font-black uppercase tracking-[0.22em] text-purple-300">
            The Rebellion Starts Here
          </div>

          <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-6xl">
            Ready to become
            <br />
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              a Rebel?
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
            Explore the collection, connect with the
            community, and discover what comes next for
            Pengu Rebels.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">

            <Link
              href="#collection"
              className="rounded-xl bg-blue-500 px-7 py-3.5 text-sm font-black text-white shadow-xl shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-blue-400"
            >
              Explore Pengu Rebels →
            </Link>

            <Link
              href="/quests"
              className="rounded-xl border border-white/10 bg-white/[0.035] px-7 py-3.5 text-sm font-bold text-slate-300 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
            >
              Enter Hedera Quest
            </Link>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* GLOBAL FOOTER */}
      {/* ========================================================= */}

      <Footer />

    </main>
  );
}