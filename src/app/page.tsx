import Link from "next/link";
import Footer from "@/components/Footer";

/* ============================================================= */
/* HERO NFTs */
/* ============================================================= */

const heroPengus = [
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

/* ============================================================= */
/* MEET THE REBELS NFTs */
/* Add / remove NFTs here only. */
/* ============================================================= */

const rebelPengus = [
  {
    id: "005",
    image: "/hedera-quest/pengu-rebel-05.png",
    name: "Pengu",
  },
  {
    id: "006",
    image: "/hedera-quest/pengu-rebel-06.png",
    name: "Pengu",
  },
  {
    id: "007",
    image: "/hedera-quest/pengu-rebel-07.png",
    name: "Pengu",
  },
  {
    id: "008",
    image: "/hedera-quest/pengu-rebel-08.png",
    name: "Pengu",
  },
  {
    id: "009",
    image: "/hedera-quest/pengu-rebel-09.png",
    name: "Pengu",
  },
  {
    id: "0010",
    image: "/hedera-quest/pengu-rebel-010.png",
    name: "Pengu",
  },
];

const loopPengus = [...rebelPengus, ...rebelPengus];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#08090c] text-white">

      {/* ========================================================= */}
      {/* ANIMATED BACKGROUND */}
      {/* ========================================================= */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">

        {/* Base moving gradient */}

        <div className="animated-gradient absolute -inset-[30%] bg-[radial-gradient(circle_at_20%_20%,rgba(37,99,235,0.12),transparent_28%),radial-gradient(circle_at_80%_30%,rgba(124,58,237,0.09),transparent_26%),radial-gradient(circle_at_50%_80%,rgba(6,182,212,0.07),transparent_25%)]" />


        {/* Floating blue light */}

        <div className="float-glow absolute left-[-120px] top-[8%] h-[360px] w-[360px] rounded-full bg-blue-500/[0.08] blur-[120px]" />


        {/* Floating purple light */}

        <div className="float-glow-slow absolute right-[-160px] top-[28%] h-[420px] w-[420px] rounded-full bg-purple-500/[0.07] blur-[140px]" />


        {/* Cyan light */}

        <div className="float-glow-reverse absolute left-[35%] top-[55%] h-[300px] w-[300px] rounded-full bg-cyan-400/[0.045] blur-[120px]" />


        {/* Bottom purple light */}

        <div className="float-glow absolute bottom-[-180px] right-[15%] h-[420px] w-[420px] rounded-full bg-purple-600/[0.05] blur-[150px]" />


        {/* Very subtle grid */}

        <div className="absolute inset-0 opacity-[0.025] [background-image:linear-gradient(rgba(255,255,255,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:80px_80px]" />


        {/* Soft vignette */}

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,9,12,0.35)_65%,rgba(8,9,12,0.75)_100%)]" />

      </div>


      {/* ========================================================= */}
      {/* HERO */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pb-32 sm:pt-16 lg:px-8 lg:pt-24">

        <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-16">

          {/* Hero Copy */}

          <div>

            <div className="mb-6 inline-flex items-center gap-2 border-l-2 border-blue-400 pl-3 text-[9px] font-black uppercase tracking-[0.22em] text-slate-400 sm:mb-8 sm:text-[10px]">

              <span className="text-blue-400">
                ●
              </span>

              Welcome to the Rebellion

            </div>


            <h1 className="max-w-4xl text-[48px] font-black leading-[0.9] tracking-[-0.065em] sm:text-7xl md:text-8xl lg:text-[92px]">

              Meet the
              <br />

              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
                Pengu Rebels.
              </span>

              <br />

              <span className="text-[#e8e9ec]">
                Be different.
              </span>

            </h1>


            <p className="mt-7 max-w-xl text-sm leading-7 text-[#858992] sm:mt-8 sm:text-lg sm:leading-8">

              A community-driven NFT collection built on
              Hedera. Unique Pengus, different personalities,
              and one growing rebellion.

            </p>


            {/* CTA */}

            <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row">

              <Link
                href="#collection"
                className="group inline-flex w-full items-center justify-center bg-[#f1f2f4] px-6 py-4 text-sm font-black text-[#08090c] transition duration-300 hover:bg-white sm:w-auto"
              >
                Explore Collection

                <span className="ml-3 transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>

              </Link>


              <Link
                href="/quests"
                className="inline-flex w-full items-center justify-center border border-white/[0.14] bg-white/[0.025] px-6 py-4 text-sm font-bold text-white transition duration-300 hover:border-white/30 hover:bg-white/[0.06] sm:w-auto"
              >
                Enter Hedera Quest
              </Link>

            </div>


            {/* Hero Stats */}

            <div className="mt-10 grid max-w-xl grid-cols-3 border-t border-white/[0.09] pt-7 sm:mt-12 sm:pt-8">

              <div>
                <p className="text-sm font-black text-white sm:text-base">
                  Pengu Rebels
                </p>

                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.18em] text-[#62666f] sm:text-[9px]">
                  NFT Collection
                </p>
              </div>


              <div className="border-l border-white/[0.08] pl-4 sm:pl-7">
                <p className="text-sm font-black text-white sm:text-base">
                  Hedera
                </p>

                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.18em] text-[#62666f] sm:text-[9px]">
                  Blockchain
                </p>
              </div>


              <div className="border-l border-white/[0.08] pl-4 sm:pl-7">
                <p className="text-sm font-black text-white sm:text-base">
                  Community
                </p>

                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.18em] text-[#62666f] sm:text-[9px]">
                  Driven
                </p>
              </div>

            </div>

          </div>


          {/* ===================================================== */}
          {/* HERO NFT GRID                                         */}
          {/* ===================================================== */}

          <div className="relative mx-auto w-full max-w-[540px]">

            <div className="absolute inset-0 -z-10 rounded-full bg-blue-500/[0.08] blur-[100px]" />


            <div className="grid grid-cols-2 gap-2 sm:gap-4">

              {heroPengus.map((pengu, index) => (
                <div
                  key={pengu.id}
                  className={`group relative aspect-square overflow-hidden border border-white/[0.10] bg-[#111318] transition-all duration-500 hover:z-10 hover:scale-[1.02] hover:border-white/30 ${
                    index === 0
                      ? "rotate-[-2deg]"
                      : index === 1
                      ? "translate-y-4 rotate-[2deg] sm:translate-y-6"
                      : index === 2
                      ? "translate-y-[-2px] rotate-[1deg]"
                      : "translate-y-5 rotate-[-2deg] sm:translate-y-7"
                  }`}
                >

                  <img
                    src={pengu.image}
                    alt={pengu.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />


                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-3 pt-12 sm:p-5 sm:pt-16">

                    <p className="text-xs font-black text-white sm:text-sm">
                      {pengu.name}
                    </p>

                    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.18em] text-white/45">
                      Rebel #{pengu.id}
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
        className="relative z-10 border-y border-white/[0.07] bg-[#08090c]/35"
      >

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-28 lg:px-8">

          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20">

            <div>

              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-blue-400 sm:text-[10px]">
                The idea
              </p>


              <h2 className="mt-4 text-4xl font-black leading-[0.95] tracking-[-0.045em] sm:text-6xl">

                Not every Pengu
                <br />

                <span className="text-[#5e626b]">
                  follows the crowd.
                </span>

              </h2>

            </div>


            <div>

              <p className="max-w-2xl text-sm leading-7 text-[#92959c] sm:text-base sm:leading-8">

                Pengu Rebels is a collection created around
                individuality, community, and the freedom to
                build something different in Web3.

              </p>


              <p className="mt-5 max-w-2xl text-sm leading-7 text-[#686c74] sm:text-base sm:leading-8">

                Each Pengu has its own identity through
                different traits, styles, and personalities.
                Together, they form a community of Rebels
                exploring the next chapter of digital
                ownership.

              </p>


              <div className="mt-7 flex flex-wrap gap-2">

                {[
                  "Unique Traits",
                  "Community",
                  "Web3",
                  "Hedera",
                ].map((item) => (
                  <span
                    key={item}
                    className="border border-white/[0.10] bg-white/[0.015] px-3 py-2 text-[9px] font-black uppercase tracking-[0.12em] text-[#858991]"
                  >
                    {item}
                  </span>
                ))}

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
        className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-32 lg:px-8"
      >

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>

            <div className="flex items-center gap-3">

              <span className="h-px w-8 bg-blue-400 sm:w-10" />

              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-blue-400 sm:text-[10px]">
                The Collection
              </p>

            </div>


            <h2 className="mt-4 text-4xl font-black tracking-[-0.045em] sm:text-6xl">
              Meet the Rebels
            </h2>


            <p className="mt-3 max-w-xl text-sm leading-6 text-[#666a72] sm:text-base">
              Different looks. Different traits.
              One rebellious community.
            </p>

          </div>

        </div>


        {/* ======================================================= */}
        {/* INFINITE NFT LOOP                                       */}
        {/* ======================================================= */}

        <div className="relative mt-9 overflow-hidden sm:mt-12">

          <div className="pointer-events-none absolute left-0 top-0 z-20 h-full w-12 bg-gradient-to-r from-[#08090c] to-transparent sm:w-24" />

          <div className="pointer-events-none absolute right-0 top-0 z-20 h-full w-12 bg-gradient-to-l from-[#08090c] to-transparent sm:w-24" />


          <div className="pengu-loop-track flex w-max gap-3 sm:gap-5">

            {loopPengus.map((pengu, index) => (
              <div
                key={`${pengu.id}-${index}`}
                className="group w-[calc((100vw-2.75rem)/2)] shrink-0 overflow-hidden border border-white/[0.09] bg-[#101217]/90 transition-all duration-300 hover:border-white/25 sm:w-[calc((100vw-3.5rem)/4)] sm:max-w-[280px]"
              >

                <div className="aspect-square overflow-hidden">

                  <img
                    src={pengu.image}
                    alt={pengu.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />

                </div>


                <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-3 sm:px-4 sm:py-4">

                  <div>

                    <p className="text-xs font-black text-white sm:text-sm">
                      {pengu.name}
                    </p>

                    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.15em] text-[#60646d]">
                      Rebel #{pengu.id}
                    </p>

                  </div>


                  <span className="text-[8px] font-black uppercase tracking-[0.15em] text-blue-400">
                    NFT
                  </span>

                </div>

              </div>
            ))}

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* TRAITS */}
      {/* ========================================================= */}

      <section className="relative z-10 border-y border-white/[0.07] bg-[#0a0c11]/45">

        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-32 lg:px-8">

          <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">

            <div>

              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-purple-400 sm:text-[10px]">
                Build your Rebel
              </p>


              <h2 className="mt-4 text-4xl font-black leading-[0.95] tracking-[-0.05em] sm:text-6xl">

                Find your
                <br />

                <span className="text-[#666a72]">
                  style.
                </span>

              </h2>


              <p className="mt-5 max-w-sm text-sm leading-7 text-[#73767e]">

                Every Rebel is different.
                Mix traits, outfits, accessories,
                and attitude to create your own identity.

              </p>


              <div className="mt-8 hidden border-l border-blue-400/40 pl-4 sm:block">

                <p className="text-xs font-bold text-[#a0a3a9]">
                  Your traits.
                </p>

                <p className="mt-1 text-xs font-bold text-[#666a72]">
                  Your look.
                </p>

                <p className="mt-1 text-xs font-bold text-blue-400">
                  Your rebellion.
                </p>

              </div>

            </div>


            <div className="grid gap-px border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">

              {/* Outfits */}

              <div className="group relative bg-[#0b0d11]/90 p-6 transition duration-300 hover:bg-[#11141a] sm:p-8">

                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#454952]">
                  01 / Style
                </span>


                <div className="mt-10">

                  <div className="text-3xl">
                    👕
                  </div>


                  <h3 className="mt-5 text-xl font-black">
                    Outfits
                  </h3>


                  <p className="mt-3 text-sm leading-6 text-[#6f737b]">
                    From casual looks to bold fits,
                    every outfit gives your Rebel
                    a different identity.
                  </p>

                </div>


                <div className="mt-8 h-px w-8 bg-blue-400 transition-all duration-300 group-hover:w-16" />

              </div>


              {/* Accessories */}

              <div className="group relative bg-[#0b0d11]/90 p-6 transition duration-300 hover:bg-[#11141a] sm:p-8">

                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#454952]">
                  02 / Details
                </span>


                <div className="mt-10">

                  <div className="text-3xl">
                    🕶️
                  </div>


                  <h3 className="mt-5 text-xl font-black">
                    Accessories
                  </h3>


                  <p className="mt-3 text-sm leading-6 text-[#6f737b]">
                    Glasses, hats, jackets, and other
                    details that make each Rebel stand out.
                  </p>

                </div>


                <div className="mt-8 h-px w-8 bg-cyan-400 transition-all duration-300 group-hover:w-16" />

              </div>


              {/* Personality */}

              <div className="group relative bg-[#0b0d11]/90 p-6 transition duration-300 hover:bg-[#11141a] sm:p-8">

                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#454952]">
                  03 / Attitude
                </span>


                <div className="mt-10">

                  <div className="text-3xl">
                    😈
                  </div>


                  <h3 className="mt-5 text-xl font-black">
                    Personality
                  </h3>


                  <p className="mt-3 text-sm leading-6 text-[#6f737b]">
                    Expressions and attitude give
                    every Rebel its own character and energy.
                  </p>

                </div>


                <div className="mt-8 h-px w-8 bg-purple-400 transition-all duration-300 group-hover:w-16" />

              </div>


              {/* Fourth Block */}

              <div className="relative flex min-h-[230px] items-end bg-[#0b0d11]/90 p-6 sm:p-8">

                <div>

                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#454952]">
                    No rules
                  </p>

                  <p className="mt-3 text-2xl font-black leading-tight tracking-tight text-[#d8d9dc]">
                    Be weird.
                    <br />
                    Be different.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* HEDERA */}
      {/* ========================================================= */}

      <section className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-32 lg:px-8">

        <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-20">

          <div>

            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-blue-400 sm:text-[10px]">
              Built on Hedera
            </p>


            <h2 className="mt-4 text-4xl font-black leading-[0.95] tracking-[-0.05em] sm:text-6xl">

              A home for the
              <br />

              <span className="text-[#666a72]">
                Rebels.
              </span>

            </h2>


            <p className="mt-6 max-w-xl text-sm leading-7 text-[#777a82] sm:text-base sm:leading-8">

              Pengu Rebels is built on Hedera, connecting
              the collection with a growing ecosystem of
              creators, collectors, builders, and Web3
              communities.

            </p>


            <div className="mt-8">

              <Link
                href="/quests"
                className="group inline-flex w-full items-center justify-center border border-white/[0.12] px-6 py-4 text-sm font-bold text-white transition duration-300 hover:border-blue-400/40 hover:bg-white/[0.04] sm:w-auto"
              >
                Explore Hedera Quest

                <span className="ml-3 transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>

              </Link>

            </div>

          </div>


          <div className="grid grid-cols-2 gap-px border border-white/[0.08] bg-white/[0.08]">

            <div className="bg-[#0b0d11]/90 p-5 sm:p-7">

              <p className="text-2xl sm:text-3xl">
                ⚡
              </p>

              <p className="mt-5 text-sm font-black">
                Fast
              </p>

              <p className="mt-2 text-[11px] leading-5 text-[#5f636b] sm:text-xs">
                A fast network for the next generation
                of Web3 applications.
              </p>

            </div>


            <div className="bg-[#0b0d11]/90 p-5 sm:p-7">

              <p className="text-2xl text-blue-300 sm:text-3xl">
                ◈
              </p>

              <p className="mt-5 text-sm font-black">
                Efficient
              </p>

              <p className="mt-2 text-[11px] leading-5 text-[#5f636b] sm:text-xs">
                A practical blockchain foundation
                for creators and communities.
              </p>

            </div>


            <div className="bg-[#0b0d11]/90 p-5 sm:p-7">

              <p className="text-2xl text-purple-300 sm:text-3xl">
                ∞
              </p>

              <p className="mt-5 text-sm font-black">
                Ecosystem
              </p>

              <p className="mt-2 text-[11px] leading-5 text-[#5f636b] sm:text-xs">
                Connected to a growing world of
                Web3 builders and projects.
              </p>

            </div>


            <div className="bg-[#0b0d11]/90 p-5 sm:p-7">

              <p className="text-2xl text-yellow-300 sm:text-3xl">
                ✦
              </p>

              <p className="mt-5 text-sm font-black">
                Community
              </p>

              <p className="mt-2 text-[11px] leading-5 text-[#5f636b] sm:text-xs">
                Built around people who want to
                create something different.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* FINAL CTA */}
      {/* ========================================================= */}

      <section className="relative z-10 border-t border-white/[0.07]">

        <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-32">

          <p className="text-[9px] font-black uppercase tracking-[0.24em] text-blue-400 sm:text-[10px]">
            The rebellion starts here
          </p>


          <h2 className="mt-5 text-5xl font-black leading-[0.9] tracking-[-0.06em] sm:text-7xl">

            Ready to become
            <br />

            <span className="text-[#666a72]">
              a Rebel?
            </span>

          </h2>


          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#73767e] sm:text-base">

            Explore the collection, connect with the
            community, and discover what comes next
            for Pengu Rebels.

          </p>


          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">

            <Link
              href="#collection"
              className="group inline-flex w-full items-center justify-center bg-[#f1f2f4] px-7 py-4 text-sm font-black text-[#08090c] transition duration-300 hover:bg-white sm:w-auto"
            >
              Explore Pengu Rebels

              <span className="ml-3 transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>

            </Link>


            <Link
              href="/quests"
              className="inline-flex w-full items-center justify-center border border-white/[0.12] px-7 py-4 text-sm font-bold text-white transition duration-300 hover:border-white/30 hover:bg-white/[0.04] sm:w-auto"
            >
              Enter Hedera Quest
            </Link>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* FOOTER */}
      {/* ========================================================= */}

      <Footer />


      {/* ========================================================= */}
      {/* ANIMATIONS */}
      {/* ========================================================= */}

      <style>{`
        /* NFT infinite loop */

        .pengu-loop-track {
          animation: penguRebelsLoop 30s linear infinite;
          will-change: transform;
        }

        .pengu-loop-track:hover {
          animation-play-state: paused;
        }

        @keyframes penguRebelsLoop {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(calc(-50% - 10px));
          }
        }


        /* Slow background movement */

        .animated-gradient {
          animation: backgroundDrift 24s ease-in-out infinite alternate;
          will-change: transform;
        }

        @keyframes backgroundDrift {
          0% {
            transform: translate3d(-3%, -2%, 0) scale(1);
          }

          50% {
            transform: translate3d(2%, 3%, 0) scale(1.04);
          }

          100% {
            transform: translate3d(-1%, 5%, 0) scale(1.02);
          }
        }


        /* Floating lights */

        .float-glow {
          animation: floatingGlow 14s ease-in-out infinite;
          will-change: transform;
        }

        .float-glow-slow {
          animation: floatingGlowSlow 20s ease-in-out infinite alternate;
          will-change: transform;
        }

        .float-glow-reverse {
          animation: floatingGlowReverse 17s ease-in-out infinite;
          will-change: transform;
        }

        @keyframes floatingGlow {
          0%,
          100% {
            transform: translate3d(0, 0, 0);
          }

          50% {
            transform: translate3d(80px, -50px, 0);
          }
        }

        @keyframes floatingGlowSlow {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }

          100% {
            transform: translate3d(-90px, 70px, 0) scale(1.12);
          }
        }

        @keyframes floatingGlowReverse {
          0%,
          100% {
            transform: translate3d(0, 0, 0);
          }

          50% {
            transform: translate3d(-60px, 45px, 0);
          }
        }


        /* Mobile */

        @media (max-width: 639px) {
          .pengu-loop-track {
            animation-duration: 23s;
          }

          .animated-gradient {
            animation-duration: 18s;
          }

          .float-glow {
            animation-duration: 11s;
          }

          .float-glow-slow {
            animation-duration: 15s;
          }
        }


        /* Accessibility */

        @media (prefers-reduced-motion: reduce) {
          .pengu-loop-track,
          .animated-gradient,
          .float-glow,
          .float-glow-slow,
          .float-glow-reverse {
            animation: none;
          }
        }
      `}</style>

    </main>
  );
}