import Link from "next/link";
import Footer from "@/components/Footer";

const pengus = [
  {
    id: "001",
    image: "/hedera-quest/pengu-rebel-01.png",
    name: "Pengu",
  },
  {
    id: "002",
    image: "/hedera-quest/pengu-rebel-02.png",
    name: "Pengu",
  },
  {
    id: "003",
    image: "/hedera-quest/pengu-rebel-03.png",
    name: "Pengu",
  },
  {
    id: "004",
    image: "/hedera-quest/pengu-rebel-04.png",
    name: "Pengu",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#030611] text-white">

      {/* ========================================================= */}
      {/* AMBIENT BACKGROUND */}
      {/* ========================================================= */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute left-1/2 top-[-220px] h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-blue-600/[0.10] blur-[150px] sm:top-[-300px] sm:h-[700px] sm:w-[700px] sm:blur-[180px]" />

        <div className="absolute left-[-220px] top-[35%] h-[450px] w-[450px] rounded-full bg-cyan-500/[0.045] blur-[140px] sm:left-[-300px] sm:h-[600px] sm:w-[600px] sm:blur-[170px]" />

        <div className="absolute right-[-220px] top-[45%] h-[500px] w-[500px] rounded-full bg-purple-600/[0.055] blur-[150px] sm:right-[-300px] sm:h-[650px] sm:w-[650px] sm:blur-[180px]" />

        <div className="absolute bottom-[-220px] left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-blue-500/[0.04] blur-[150px] sm:bottom-[-300px] sm:h-[650px] sm:w-[650px] sm:blur-[180px]" />

      </div>


      {/* ========================================================= */}
      {/* HERO */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pb-32 sm:pt-24 lg:px-8">

        <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">

          {/* Hero Text */}

          <div>

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.05] px-3 py-2 text-[9px] font-black uppercase tracking-[0.18em] text-cyan-300 sm:mb-7 sm:px-4 sm:text-[10px] sm:tracking-[0.22em]">

              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]" />

              Welcome to the Rebellion

            </div>


            <h1 className="max-w-4xl text-[42px] font-black leading-[0.96] tracking-[-0.055em] sm:text-6xl md:text-7xl lg:text-[82px]">

              Meet the{" "}

              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Pengu Rebels.
              </span>

              <br />

              <span className="text-slate-200">
                Be different.
              </span>

            </h1>


            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400 sm:mt-7 sm:text-lg sm:leading-8">
              A community-driven NFT collection built on
              Hedera. Unique Pengus, different personalities,
              and one growing rebellion.
            </p>


            {/* CTA */}

            <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">

              <Link
                href="#collection"
                className="inline-flex w-full items-center justify-center rounded-xl bg-blue-500 px-6 py-3.5 text-sm font-black text-white shadow-xl shadow-blue-500/20 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-400 sm:w-auto"
              >
                Explore Collection
                <span className="ml-2">→</span>
              </Link>

              <Link
                href="/quests"
                className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-6 py-3.5 text-sm font-bold text-slate-300 transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06] hover:text-white sm:w-auto"
              >
                Enter Hedera Quest
              </Link>

            </div>


            {/* Hero Info */}

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/[0.07] pt-6 sm:mt-10 sm:flex sm:flex-wrap sm:gap-8 sm:pt-7">

              <div>
                <p className="text-sm font-black text-white sm:text-lg">
                  Pengu Rebels
                </p>

                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.15em] text-slate-600 sm:text-[9px] sm:tracking-[0.2em]">
                  NFT Collection
                </p>
              </div>

              <div>
                <p className="text-sm font-black text-white sm:text-lg">
                  Hedera
                </p>

                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.15em] text-slate-600 sm:text-[9px] sm:tracking-[0.2em]">
                  Blockchain
                </p>
              </div>

              <div>
                <p className="text-sm font-black text-white sm:text-lg">
                  Community
                </p>

                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.15em] text-slate-600 sm:text-[9px] sm:tracking-[0.2em]">
                  Driven
                </p>
              </div>

            </div>

          </div>


          {/* Hero NFT Grid */}

          <div className="relative mx-auto mt-2 w-full max-w-[520px] lg:mt-0">

            <div className="absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/[0.09] blur-[90px] sm:h-[350px] sm:w-[350px] sm:blur-[110px]" />

            <div className="relative grid grid-cols-2 gap-2.5 sm:gap-4">

              {pengus.map((pengu, index) => (
                <div
                  key={pengu.id}
                  className={`group relative aspect-square overflow-hidden rounded-[22px] border border-white/[0.10] bg-white/[0.035] shadow-2xl backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:border-cyan-400/25 sm:rounded-[28px] ${
                    index === 0
                      ? "rotate-[-2deg]"
                      : index === 1
                      ? "translate-y-3 rotate-[2deg] sm:translate-y-5"
                      : index === 2
                      ? "translate-y-[-3px] rotate-[1deg]"
                      : "translate-y-4 rotate-[-2deg] sm:translate-y-6"
                  }`}
                >

                  <img
                    src={pengu.image}
                    alt={pengu.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-3 pt-10 sm:p-4 sm:pt-14">

                    <p className="text-[11px] font-black text-white sm:text-xs">
                      {pengu.name}
                    </p>

                    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-slate-400 sm:text-[9px] sm:tracking-[0.15em]">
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

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-28 lg:px-8">

          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12">

            <div>

              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-400 sm:text-[10px] sm:tracking-[0.24em]">
                What is Pengu Rebels?
              </p>

              <h2 className="mt-3 text-3xl font-black leading-tight tracking-tight sm:mt-4 sm:text-5xl">
                Not every Pengu
                <br />
                <span className="text-slate-500">
                  follows the crowd.
                </span>
              </h2>

            </div>


            <div>

              <p className="text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
                Pengu Rebels is a collection created around
                individuality, community, and the freedom to
                build something different in Web3.
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-500 sm:mt-5 sm:text-base sm:leading-8">
                Each Pengu has its own identity through
                different traits, styles, and personalities.
                Together, they form a community of Rebels
                exploring the next chapter of digital
                ownership.
              </p>


              <div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-bold text-slate-400 sm:px-4 sm:text-xs">
                  Unique Traits
                </div>

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-bold text-slate-400 sm:px-4 sm:text-xs">
                  Community
                </div>

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-bold text-slate-400 sm:px-4 sm:text-xs">
                  Web3
                </div>

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-[11px] font-bold text-slate-400 sm:px-4 sm:text-xs">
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
        className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-32 lg:px-8"
      >

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end sm:gap-6">

          <div>

            <div className="flex items-center gap-2">

              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />

              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-cyan-400 sm:text-[10px] sm:tracking-[0.24em]">
                The Collection
              </p>

            </div>

            <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
              Meet the Rebels
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:mt-3 sm:text-base sm:leading-7">
              Different looks. Different traits.
              One rebellious community.
            </p>

          </div>

        </div>


        {/* NFT Cards */}

        <div className="mt-7 grid grid-cols-2 gap-2.5 sm:mt-10 sm:grid-cols-4 sm:gap-5">

          {pengus.map((pengu) => (
            <div
              key={pengu.id}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25 hover:bg-white/[0.04] sm:rounded-3xl"
            >

              <div className="aspect-square overflow-hidden bg-slate-900">

                <img
                  src={pengu.image}
                  alt={pengu.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />

              </div>

              <div className="flex items-center justify-between gap-2 p-3 sm:gap-3 sm:p-4">

                <div className="min-w-0">

                  <p className="truncate text-xs font-black text-white sm:text-sm">
                    {pengu.name}
                  </p>

                  <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-slate-600 sm:text-[9px] sm:tracking-[0.16em]">
                    Pengu Rebel
                  </p>

                </div>

                <div className="shrink-0 rounded-full border border-cyan-400/15 bg-cyan-400/[0.05] px-2 py-1 text-[7px] font-black uppercase tracking-wider text-cyan-300 sm:px-2.5 sm:text-[8px]">
                  NFT
                </div>

              </div>

            </div>
          ))}

        </div>


        <div className="mt-6 text-center sm:mt-8">

          <p className="text-[11px] text-slate-600 sm:text-xs">
            This is only the beginning.
          </p>

        </div>

      </section>


      {/* ========================================================= */}
      {/* TRAITS */}
      {/* ========================================================= */}

      <section className="relative z-10 border-y border-white/[0.06] bg-white/[0.015]">

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-28 lg:px-8">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-purple-400 sm:text-[10px] sm:tracking-[0.24em]">
              Every Rebel Is Different
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight sm:mt-4 sm:text-5xl">
              Find your style.
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500 sm:mt-4 sm:text-base sm:leading-7">
              From different outfits and accessories to
              unique expressions, every combination gives
              a Pengu its own personality.
            </p>

          </div>


          <div className="mx-auto mt-8 grid max-w-5xl gap-3 sm:mt-12 sm:grid-cols-3 sm:gap-4">

            <div className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:-translate-y-1 hover:border-blue-400/20 sm:rounded-3xl sm:p-7">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-400/[0.06] text-lg sm:h-12 sm:w-12 sm:rounded-2xl sm:text-xl">
                👕
              </div>

              <h3 className="mt-5 text-base font-black sm:mt-6 sm:text-lg">
                Outfits
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Different looks for Rebels with different
                personalities.
              </p>

            </div>


            <div className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:-translate-y-1 hover:border-cyan-400/20 sm:rounded-3xl sm:p-7">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.06] text-lg sm:h-12 sm:w-12 sm:rounded-2xl sm:text-xl">
                🕶️
              </div>

              <h3 className="mt-5 text-base font-black sm:mt-6 sm:text-lg">
                Accessories
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Glasses, hats, jackets, and other traits
                define every Rebel.
              </p>

            </div>


            <div className="group rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:-translate-y-1 hover:border-purple-400/20 sm:rounded-3xl sm:p-7">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-400/15 bg-purple-400/[0.06] text-lg sm:h-12 sm:w-12 sm:rounded-2xl sm:text-xl">
                😈
              </div>

              <h3 className="mt-5 text-base font-black sm:mt-6 sm:text-lg">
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

      <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-32 lg:px-8">

        <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.8fr] lg:gap-12">

          <div>

            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-blue-400 sm:text-[10px] sm:tracking-[0.24em]">
              Built on Hedera
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight sm:mt-4 sm:text-5xl">
              A home for the
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                Rebels.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:mt-5 sm:text-base sm:leading-7">
              Pengu Rebels is built on Hedera, connecting
              the collection with a growing ecosystem of
              creators, collectors, builders, and Web3
              communities.
            </p>

            <div className="mt-6 sm:mt-8">

              <Link
                href="/quests"
                className="inline-flex w-full items-center justify-center rounded-xl border border-blue-400/15 bg-blue-500/[0.06] px-6 py-3.5 text-sm font-bold text-blue-300 transition hover:border-blue-400/30 hover:bg-blue-500/[0.10] hover:text-blue-200 sm:w-auto"
              >
                Explore Hedera Quest
                <span className="ml-2">→</span>
              </Link>

            </div>

          </div>


          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:rounded-3xl sm:p-6">
              <p className="text-2xl font-black text-cyan-300 sm:text-3xl">
                ⚡
              </p>

              <p className="mt-4 text-sm font-black sm:mt-5">
                Fast
              </p>

              <p className="mt-1.5 text-[11px] leading-5 text-slate-600 sm:mt-2 sm:text-xs">
                A fast network for the next generation
                of Web3 applications.
              </p>
            </div>


            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:rounded-3xl sm:p-6">
              <p className="text-2xl font-black text-blue-300 sm:text-3xl">
                ◈
              </p>

              <p className="mt-4 text-sm font-black sm:mt-5">
                Efficient
              </p>

              <p className="mt-1.5 text-[11px] leading-5 text-slate-600 sm:mt-2 sm:text-xs">
                A practical blockchain foundation for
                creators and communities.
              </p>
            </div>


            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:rounded-3xl sm:p-6">
              <p className="text-2xl font-black text-purple-300 sm:text-3xl">
                ∞
              </p>

              <p className="mt-4 text-sm font-black sm:mt-5">
                Ecosystem
              </p>

              <p className="mt-1.5 text-[11px] leading-5 text-slate-600 sm:mt-2 sm:text-xs">
                Connected to a growing world of Web3
                builders and projects.
              </p>
            </div>


            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:rounded-3xl sm:p-6">
              <p className="text-2xl font-black text-yellow-300 sm:text-3xl">
                ✦
              </p>

              <p className="mt-4 text-sm font-black sm:mt-5">
                Community
              </p>

              <p className="mt-1.5 text-[11px] leading-5 text-slate-600 sm:mt-2 sm:text-xs">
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

        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-32">

          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-purple-400/15 bg-purple-400/[0.05] px-3.5 py-2 text-[9px] font-black uppercase tracking-[0.18em] text-purple-300 sm:px-4 sm:text-[10px] sm:tracking-[0.22em]">
            The Rebellion Starts Here
          </div>

          <h2 className="mt-5 text-3xl font-black tracking-tight sm:mt-6 sm:text-6xl">
            Ready to become
            <br />
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              a Rebel?
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:mt-5 sm:text-base">
            Explore the collection, connect with the
            community, and discover what comes next for
            Pengu Rebels.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:mt-9 sm:flex-row sm:flex-wrap">

            <Link
              href="#collection"
              className="inline-flex w-full items-center justify-center rounded-xl bg-blue-500 px-7 py-3.5 text-sm font-black text-white shadow-xl shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-blue-400 sm:w-auto"
            >
              Explore Pengu Rebels →
            </Link>

            <Link
              href="/quests"
              className="inline-flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.035] px-7 py-3.5 text-sm font-bold text-slate-300 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06] hover:text-white sm:w-auto"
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