import Link from "next/link";
import Footer from "@/components/Footer";
import CollectionSupplySection from "@/components/collection-supply-section";

const pengus = [
  { id: "001", image: "/hedera-quest/pengu-rebel-01.png" },
  { id: "002", image: "/hedera-quest/pengu-rebel-02.png" },
  { id: "003", image: "/hedera-quest/pengu-rebel-03.png" },
  { id: "004", image: "/hedera-quest/pengu-rebel-04.png" },
  { id: "005", image: "/hedera-quest/pengu-rebel-05.png" },
  { id: "006", image: "/hedera-quest/pengu-rebel-06.png" },
  { id: "007", image: "/hedera-quest/pengu-rebel-07.png" },
  { id: "008", image: "/hedera-quest/pengu-rebel-08.png" },
  { id: "009", image: "/hedera-quest/pengu-rebel-09.png" },
  { id: "010", image: "/hedera-quest/pengu-rebel-010.png" },
];

const traits = [
  {
    number: "01",
    title: "Your Penguin. Your Rules.",
    description:
      "Every rebel brings a different personality. Find the character that feels like you.",
    symbol: "✳",
  },
  {
    number: "02",
    title: "A Community of Rebels",
    description:
      "Meet collectors, creators and Web3 explorers who believe in doing things differently.",
    symbol: "↗",
  },
  {
    number: "03",
    title: "Built on Hedera",
    description:
      "Discover the Hedera ecosystem and explore the possibilities of digital ownership.",
    symbol: "◇",
  },
];

export default function Home() {
  return (
    <main className="rebels-site">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="grain" />

      {/* HERO */}
      <section className="hero section-wrap">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="live-dot" />
            A DIFFERENT BREED OF PENGUIN
          </div>

          <h1>
            NOT HERE
            <br />
            TO <span className="outline-text">BLEND IN.</span>
          </h1>

          <p className="hero-description">
            Meet <strong>Pengu Rebels</strong> — a crew of characters with
            their own attitude, identity and place in the digital world.
            Different looks. One rebellious spirit.
          </p>

          <div className="hero-actions">
            <a className="button button-primary" href="#collection">
              Meet the Rebels <span>↗</span>
            </a>
            <Link className="button button-ghost" href="/quests">
              Explore Quests <span>→</span>
            </Link>
          </div>

          <div className="hero-footnote">
            <span className="footnote-line" />
            MADE FOR THE ONES WHO STAND OUT
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-ring ring-one" />
          <div className="hero-ring ring-two" />
          <div className="hero-cross cross-one">+</div>
          <div className="hero-cross cross-two">+</div>
          <div className="hero-spark spark-one">✳</div>
          <div className="hero-spark spark-two">✦</div>

          <div className="hero-label label-top">
            <span>SPECIMEN</span>
            <strong>PR-001</strong>
          </div>

          <div className="hero-character character-main">
            <img
              src={pengus[0].image}
              alt="Pengu Rebels original penguin character"
              fetchPriority="high"
            />
          </div>

          <div className="hero-character character-small character-left">
            <img src={pengus[3].image} alt="Pengu Rebels character 004" />
          </div>

          <div className="hero-character character-small character-right">
            <img src={pengus[5].image} alt="Pengu Rebels character 006" />
          </div>

          <div className="hero-label label-bottom">
            <span>NO RULES. JUST REBELS.</span>
            <strong>EST. ON HEDERA</strong>
          </div>
        </div>

        <div className="hero-index">
          <span>01 / 04</span>
          <span className="index-line" />
          <span>THE REBELLION STARTS HERE</span>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-label="Pengu Rebels: Be different">
        <div className="marquee-track">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="marquee-group" key={index}>
              <span>BE DIFFERENT</span>
              <span className="marquee-star">✳</span>
              <span>STAY REBELLIOUS</span>
              <span className="marquee-star">✳</span>
              <span>OWN YOUR IDENTITY</span>
              <span className="marquee-star">✳</span>
            </div>
          ))}
        </div>
      </div>

      {/* INTRO */}
      <section className="intro section-wrap reveal-section" id="about">
        <div className="section-kicker">
          <span>01</span> / THE IDEA
        </div>

        <div className="intro-grid">
          <h2>
            NORMAL IS
            <br />
            <span className="muted-text">OVERRATED.</span>
          </h2>

          <div className="intro-copy">
            <p>
              The internet is full of copies. We wanted something with
              character.
            </p>
            <p>
              Pengu Rebels is a penguin-led NFT project built around
              individuality, community and the freedom to be yourself. Each
              character brings its own look to the crew.
            </p>
            <a className="text-link" href="#collection">
              GET TO KNOW THE CREW <span>↘</span>
            </a>
          </div>
        </div>
      </section>

      {/* COLLECTION */}
      <section className="collection section-wrap reveal-section" id="collection">
        <div className="section-heading">
          <div>
            <div className="section-kicker">
              <span>02</span> / THE LINEUP
            </div>
            <h2>
              MEET THE <span className="outline-text">REBELS.</span>
            </h2>
          </div>
          <p className="heading-note">
            TEN CHARACTERS.
            <br />
            ENDLESS PERSONALITY.
          </p>
        </div>

        <div className="collection-grid">
          {pengus.map((pengu, index) => (
            <article
              className="pengu-card"
              key={pengu.id}
              style={{ ["--card-index" as string]: index }}
            >
              <div className="card-art">
                <span className="card-number">PR-{pengu.id}</span>
                <span className="card-corner">↗</span>
                <img
                  src={pengu.image}
                  alt={`Pengu Rebels character ${pengu.id}`}
                  loading="lazy"
                />
                <div className="card-bottom-line" />
              </div>
              <div className="card-meta">
                <div>
                  <span className="card-overline">PENGU REBELS</span>
                  <h3>Rebel #{pengu.id}</h3>
                </div>
                <span className="card-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>
            </article>
          ))}
        </div>

        <div className="collection-note">
          <span className="live-dot" />
          THE CREW IS GROWING. STAY CLOSE.
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="manifesto reveal-section">
        <div className="manifesto-inner section-wrap">
          <div className="section-kicker">
            <span>03</span> / THE REBEL CODE
          </div>

          <div className="manifesto-content">
            <span className="manifesto-quote">“</span>
            <h2>
              YOU DON’T
              <br />
              HAVE TO FIT IN
              <br />
              <span className="accent-text">TO BELONG.</span>
            </h2>
            <p>
              Bring your own style. Find your people. Make your own path.
            </p>
          </div>

          <div className="manifesto-stamp">
            <span>STAND</span>
            <span>OUT</span>
            <span className="stamp-star">✳</span>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="values section-wrap reveal-section" id="traits">
        <div className="section-heading">
          <div>
            <div className="section-kicker">
              <span>04</span> / WHAT WE STAND FOR
            </div>
            <h2>
              REBEL <span className="outline-text">ENERGY.</span>
            </h2>
          </div>
          <p className="heading-note">
            MORE THAN A LOOK.
            <br />
            IT’S AN ATTITUDE.
          </p>
        </div>

        <div className="values-grid">
          {traits.map((trait) => (
            <article className="value-card" key={trait.number}>
              <div className="value-top">
                <span>{trait.number} / 03</span>
                <span className="value-symbol">{trait.symbol}</span>
              </div>
              <h3>{trait.title}</h3>
              <p>{trait.description}</p>
              <div className="value-bottom">
                <span>THE REBEL CODE</span>
                <span>↗</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* HEDERA */}
      <section className="network-section reveal-section" id="hedera">
        <div className="network-inner section-wrap">
          <div className="network-orbit">
            <div className="network-orbit-ring orbit-a" />
            <div className="network-orbit-ring orbit-b" />
            <img
              src="/hedera-quest/hedera-logo.png"
              alt="Hedera logo"
              className="hedera-center-logo"
/>
            <span className="orbit-point point-a" />
            <span className="orbit-point point-b" />
            <span className="orbit-point point-c" />
          </div>



          <div className="network-copy">
            <div className="section-kicker">
              <span>05</span> / OUR NETWORK
            </div>
            <h2>
              ROOTED IN
              <br />
              <span className="accent-text">HEDERA.</span>
            </h2>
            <p>
              Pengu Rebels is part of the wider Web3 world, with a focus on
              the Hedera ecosystem. Discover digital ownership, explore
              community projects and keep learning as the space evolves.
            </p>
            <a
              className="button button-primary"
              href="https://hedera.com/"
              target="_blank"
              rel="noreferrer"
            >
              Discover Hedera <span>↗</span>
            </a>
          </div>
        </div>
      </section>

      <CollectionSupplySection />

{/* ROADMAP */}
      <section className="roadmap section-wrap" id="roadmap">
        <div className="section-kicker">
          <span>03</span> / THE ROAD AHEAD
        </div>

        <div className="roadmap-heading">
          <div>
            <h2>
              OUR NEXT
              <br />
              <span className="outline-text">MOVES.</span>
            </h2>
          </div>
          <p>
            We’re building this one step at a time.
            <br />
            Here’s where the rebellion goes next.
          </p>
        </div>

        <div className="roadmap-list">
          <article className="roadmap-item completed">
            <div className="roadmap-marker">
              <span>01</span>
            </div>
            <div className="roadmap-content">
              <div className="roadmap-meta">
                <span className="roadmap-status">
                  <span className="status-dot" />
                  Completed
                </span>
                <span className="roadmap-phase">THE FOUNDATION</span>
              </div>
              <h3>THE REBELLION BEGINS.</h3>
              <p>
                Our official X and Discord communities are live, and the
                Pengu Rebels Hedera Quest game is launched. The journey has
                officially begun.
              </p>
              <div className="roadmap-tags">
                <span>X COMMUNITY</span>
                <span>DISCORD</span>
                <span>HEDERA QUEST</span>
              </div>
            </div>
            <div className="roadmap-side-icon">↗</div>
          </article>

          <article className="roadmap-item upcoming">
            <div className="roadmap-marker">
              <span>02</span>
            </div>
            <div className="roadmap-content">
              <div className="roadmap-meta">
                <span className="roadmap-status">
                  <span className="status-dot" />
                  Live
                </span>
                <span className="roadmap-phase">COMMUNITY REWARDS</span>
              </div>
              <h3>REWARDS FOR THE REBELS.</h3>
              <p>
                Whitelist opportunities, OG & free mint giveaways, and
                exclusive community role giveaways are coming next.
                Stay active and keep an eye on our official channels.
              </p>
              <div className="roadmap-tags">
                <span>WHITELIST</span>
                <span>OG & FREE MINTS</span>
                <span>COMMUNITY ROLES</span>
              </div>
            </div>
            <div className="roadmap-side-icon">✳</div>
          </article>

          <article className="roadmap-item upcoming">
            <div className="roadmap-marker">
              <span>03</span>
            </div>
            <div className="roadmap-content">
              <div className="roadmap-meta">
                <span className="roadmap-status">
                  <span className="status-dot" />
                  UP NEXT
                </span>
                <span className="roadmap-phase">GAME EVOLUTION</span>
              </div>
              <h3>HEDERA QUEST V2.</h3>
              <p>
                The next evolution of our game is on the roadmap.
                We’ll bring you the next version and continue developing
                the experience for our community.
              </p>
              <div className="roadmap-tags">
                <span>GAME V2</span>
                <span>NEW EXPERIENCE</span>
              </div>
            </div>
            <div className="roadmap-side-icon">↗</div>
          </article>

          <article className="roadmap-item upcoming">
            <div className="roadmap-marker">
              <span>04</span>
            </div>
            <div className="roadmap-content">
              <div className="roadmap-meta">
                <span className="roadmap-status">
                  <span className="status-dot" />
                  UPCOMING
                </span>
                <span className="roadmap-phase">XP & UTILITY</span>
              </div>
              <h3>YOUR XP. YOUR REWARDS.</h3>
              <p>
                We’ll reveal how your earned XP will be used and introduce
                the utility planned for the Pengu Rebels ecosystem.
                Keep earning while we prepare what comes next.
              </p>
              <div className="roadmap-tags">
                <span>XP REVEAL</span>
                <span>UTILITY</span>
                <span>ECOSYSTEM</span>
              </div>
            </div>
            <div className="roadmap-side-icon">✦</div>
          </article>

          <article className="roadmap-item upcoming">
            <div className="roadmap-marker">
              <span>05</span>
            </div>
            <div className="roadmap-content">
              <div className="roadmap-meta">
                <span className="roadmap-status">
                  <span className="status-dot" />
                  UPCOMING
                </span>
                <span className="roadmap-phase">THE BIG DROP</span>
              </div>
              <h3>THE NFT COLLECTION.</h3>
              <p>
                The official Pengu Rebels NFT collection launches on
                Hedera. This is another major milestone in our journey
                from a community to a growing ecosystem.
              </p>
              <div className="roadmap-tags">
                <span>NFT LAUNCH</span>
                <span>HEDERA</span>
              </div>
            </div>
            <div className="roadmap-side-icon">◇</div>
          </article>

          <article className="roadmap-item roadmap-future">
            <div className="roadmap-marker">
              <span>06</span>
            </div>
            <div className="roadmap-content">
              <div className="roadmap-meta">
                <span className="roadmap-status">
                  <span className="status-dot" />
                  MORE TO COME
                </span>
                <span className="roadmap-phase">THE FUTURE</span>
              </div>
              <h3>TO BE CONTINUED...</h3>
              <p>
                This is only the beginning. More ideas, opportunities,
                and surprises will be revealed as the rebellion grows.
              </p>
            </div>
            <div className="roadmap-side-icon">∞</div>
          </article>
        </div>

        <div className="roadmap-footer">
          <span className="live-dot" />
          <span>NO FIXED DATES. JUST BUILDING THE FUTURE.</span>
        </div>
      </section>

      
      {/* TEAM SECTION */}
      <section className="team-section section-wrap" id="team">
        <div className="team-eyebrow">
          <span className="team-eyebrow-line" />
          THE MINDS BEHIND THE REBELLION
        </div>

        <div className="team-heading">
          <div>
            <h2>
              MEET THE
              <br />
              <span className="outline-text">TEAM.</span>
            </h2>
          </div>
          <p>
            Different talents. One vision.
            <br />
            One rebellion.
          </p>
        </div>

        <div className="team-grid">
          <article className="team-card">
            <div className="team-card-top">
              <span className="team-index">01 / LEADERSHIP</span>
              <span className="team-card-symbol">↗</span>
            </div>

            <div className="team-avatar-wrap founder-avatar">
              <img
                src="/hedera-quest/pengu-rebel-01.png"
                alt="Pengu Rebels founder avatar"
                className="team-avatar"
              />
            </div>

            <div className="team-card-info">
              <span className="team-role-label">THE VISIONARY</span>
              <h3>Haseeb</h3>
              <p className="team-position">Founder</p>
              <p className="team-description">
                Driving the vision behind Pengu Rebels and building a
                community where creativity, gaming, and Web3 come together.
              </p>
            </div>

            <div className="team-card-bottom">
              <span>VISION</span>
              <span>BUILDING</span>
              <span>COMMUNITY</span>
            </div>
          </article>

          <article className="team-card">
            <div className="team-card-top">
              <span className="team-index">02 / CREATIVE</span>
              <span className="team-card-symbol">✳</span>
            </div>

            <div className="team-avatar-wrap artist-avatar">
              <img
                src="/hedera-quest/pengu-rebel-02.png"
                alt="Pengu Rebels artist avatar"
                className="team-avatar"
              />
            </div>

            <div className="team-card-info">
              <span className="team-role-label">THE CREATIVE MIND</span>
              <h3>Arhama</h3>
              <p className="team-position">Artist</p>
              <p className="team-description">
                Bringing the rebellion to life through distinctive artwork,
                creative expression, and the visual identity of Pengu Rebels.
              </p>
            </div>

            <div className="team-card-bottom">
              <span>ART</span>
              <span>DESIGN</span>
              <span>CREATIVITY</span>
            </div>
          </article>

          <article className="team-card">
            <div className="team-card-top">
              <span className="team-index">03 / COMMUNITY</span>
              <span className="team-card-symbol">✦</span>
            </div>

            <div className="team-avatar-wrap community-avatar">
              <img
                src="/hedera-quest/pengu-rebel-03.png"
                alt="Pengu Rebels community manager avatar"
                className="team-avatar"
              />
            </div>

            <div className="team-card-info">
              <span className="team-role-label">THE COMMUNITY VOICE</span>
              <h3>Davelinks</h3>
              <p className="team-position">X &amp; Community Manager</p>
              <p className="team-description">
                Building connections, keeping the community engaged, and
                bringing the Pengu Rebels spirit to life across X and Discord.
              </p>
            </div>

            <div className="team-card-bottom">
              <span>ENGAGEMENT</span>
              <span>X</span>
              <span>DISCORD</span>
            </div>
          </article>
        </div>

        <div className="team-footer">
          <span className="team-footer-dot" />
          BUILT BY THE COMMUNITY. POWERED BY THE REBELLION.
        </div>
      </section>


      {/* FINAL CTA */}
      <section className="final-cta section-wrap reveal-section">
        <div className="cta-decoration">✳</div>
        <div className="section-kicker">
          <span>06</span> / YOUR MOVE
        </div>
        <h2>
          READY TO
          <br />
          <span className="outline-text">REBEL?</span>
        </h2>
        <p>
          The best way to start is to be yourself. Come explore what we’re
          building.
        </p>
        <div className="hero-actions cta-actions">
          <a className="button button-primary" href="#collection">
            Explore the Collection <span>↗</span>
          </a>
          <Link className="button button-ghost" href="/quests">
            Enter Quests <span>→</span>
          </Link>
        </div>
        <span className="cta-bottom-note">PENGU REBELS — BE DIFFERENT.</span>
      </section>

      <Footer />

      <style>{`
        :root {
          --rebel-bg: #090b10;
          --rebel-panel: #10131c;
          --rebel-text: #f4f4f5;
          --rebel-muted: #8e929e;
          --rebel-blue: #63a8ff;
          --rebel-line: rgba(255,255,255,.12);
        }

        .rebels-site {
        position: relative;
        margin-top: -80px;
        padding-top: 80px;
        overflow: hidden;
        isolation: isolate;
        background: var(--rebel-bg);
        color: var(--rebel-text);
        font-family: inherit;
      }

        .section-wrap {
          width: min(1180px, calc(100% - 48px));
          margin-inline: auto;
          position: relative;
          z-index: 1;
        }

        .ambient {
          position: absolute;
          width: 430px;
          height: 430px;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(110px);
          opacity: .13;
          z-index: -1;
          animation: ambient-drift 15s ease-in-out infinite alternate;
        }

        .ambient-one {
          background: #267fff;
          top: 100px;
          left: -250px;
        }

        .ambient-two {
          background: #7251ff;
          top: 850px;
          right: -300px;
          animation-delay: -6s;
        }

        .grain {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          opacity: .13;
          background-image: radial-gradient(rgba(255,255,255,.35) .55px, transparent .55px);
          background-size: 7px 7px;
          mask-image: linear-gradient(to bottom, black, transparent 90%);
        }

        .hero {
          min-height: 690px;
          display: grid;
          grid-template-columns: 1.03fr .97fr;
          align-items: center;
          padding-top: 80px;
          padding-bottom: 100px;
          gap: 10px;
        }

        .hero-copy {
          position: relative;
          z-index: 2;
          animation: copy-enter .8s ease-out both;
        }

        .eyebrow, .section-kicker {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--rebel-muted);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .18em;
        }

        .live-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          flex: 0 0 7px;
          border-radius: 50%;
          background: var(--rebel-blue);
          box-shadow: 0 0 14px rgba(99,168,255,.7);
        }

        .hero h1, .section-heading h2, .intro h2,
        .manifesto h2, .network-copy h2, .final-cta h2 {
          margin: 24px 0;
          font-size: clamp(44px, 6.1vw, 82px);
          line-height: .91;
          letter-spacing: -.065em;
          font-weight: 950;
        }

        .outline-text {
          color: transparent;
          -webkit-text-stroke: 1.5px #e8eaf0;
        }

        .hero-description {
          max-width: 455px;
          color: #a8adba;
          font-size: 15px;
          line-height: 1.9;
        }

        .hero-description strong {
          color: #fff;
          font-weight: 800;
        }

        .hero-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 30px;
        }

        .button {
          min-height: 48px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 25px;
          padding: 0 19px;
          border: 1px solid var(--rebel-line);
          border-radius: 4px;
          text-decoration: none;
          font-size: 12px;
          font-weight: 800;
          transition: transform .25s ease, background .25s ease, border-color .25s ease;
        }

        .button:hover {
          transform: translateY(-3px);
        }

        .button-primary {
          background: var(--rebel-blue);
          border-color: var(--rebel-blue);
          color: #08111e;
        }

        .button-primary:hover {
          background: #8bbfff;
          border-color: #8bbfff;
        }

        .button-ghost {
          color: #f4f4f5;
          background: rgba(255,255,255,.025);
        }

        .button-ghost:hover {
          border-color: rgba(255,255,255,.4);
          background: rgba(255,255,255,.07);
        }

        .hero-footnote {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 62px;
          color: #727887;
          font-size: 9px;
          letter-spacing: .17em;
          font-weight: 800;
        }

        .footnote-line {
          width: 30px;
          height: 1px;
          background: var(--rebel-blue);
        }

        .hero-art {
          min-height: 510px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          isolation: isolate;
        }

        .hero-ring {
          position: absolute;
          border: 1px solid rgba(160,190,255,.15);
          border-radius: 50%;
          aspect-ratio: 1;
          left: 50%;
          top: 50%;
          transform: translate(-50%,-50%);
          pointer-events: none;
        }

        .ring-one {
          width: 370px;
          animation: ring-turn 38s linear infinite;
        }

        .ring-two {
          width: 490px;
          border-style: dashed;
          border-color: rgba(160,190,255,.11);
          animation: ring-turn 65s linear infinite reverse;
        }

        .hero-ring::after {
          content: "";
          position: absolute;
          top: 15%;
          left: 14%;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--rebel-blue);
          box-shadow: 0 0 18px var(--rebel-blue);
        }

        .hero-character {
          position: absolute;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .hero-character img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          filter: drop-shadow(0 20px 26px rgba(0,0,0,.25));
        }

        .character-main {
          width: min(76%, 340px);
          aspect-ratio: 1;
          z-index: 3;
          animation: character-float 5s ease-in-out infinite;
        }

        .character-small {
          width: 155px;
          aspect-ratio: 1;
          z-index: 2;
          opacity: .92;
          animation: character-float 6s ease-in-out infinite;
        }

        .character-left {
          left: -1%;
          bottom: 9%;
          transform: rotate(-9deg);
          animation-delay: -1.7s;
        }

        .character-right {
          right: -1%;
          top: 7%;
          transform: rotate(8deg);
          animation-delay: -3.1s;
        }

        .hero-label {
          position: absolute;
          z-index: 4;
          display: flex;
          flex-direction: column;
          gap: 5px;
          padding: 10px 12px;
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(9,11,16,.72);
          backdrop-filter: blur(12px);
          font-size: 8px;
          letter-spacing: .15em;
        }

        .hero-label span {
          color: #828998;
        }

        .hero-label strong {
          font-size: 10px;
          color: #f5f6f9;
        }

        .label-top {
          top: 12%;
          left: 4%;
        }

        .label-bottom {
          bottom: 9%;
          right: 1%;
        }

        .hero-cross, .hero-spark {
          position: absolute;
          color: var(--rebel-blue);
          z-index: 4;
        }

        .cross-one {
          top: 18%;
          right: 18%;
          font-size: 28px;
        }

        .cross-two {
          bottom: 22%;
          left: 17%;
          font-size: 20px;
        }

        .spark-one {
          top: 30%;
          left: 9%;
          font-size: 20px;
          animation: spark-pulse 3s ease-in-out infinite;
        }

        .spark-two {
          bottom: 18%;
          right: 23%;
          color: #bba7ff;
          animation: spark-pulse 4s ease-in-out infinite reverse;
        }

        .hero-index {
          position: absolute;
          bottom: 30px;
          left: 0;
          right: 0;
          display: flex;
          align-items: center;
          gap: 14px;
          color: #656b79;
          font-size: 9px;
          letter-spacing: .16em;
        }

        .index-line {
          width: 54px;
          height: 1px;
          background: #464b58;
        }

        .marquee {
          overflow: hidden;
          padding: 18px 0;
          border-block: 1px solid var(--rebel-line);
          background: rgba(255,255,255,.018);
          transform: rotate(-1deg) scale(1.02);
        }

        .marquee-track {
          display: flex;
          width: max-content;
          animation: marquee-scroll 38s linear infinite;
        }

        .marquee-group {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          gap: 35px;
          padding-right: 35px;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: .16em;
        }

        .marquee-star {
          color: var(--rebel-blue);
          font-size: 18px;
        }

        .intro {
          padding-top: 150px;
          padding-bottom: 135px;
        }

        .section-kicker span {
          color: var(--rebel-blue);
        }

        .intro-grid {
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          gap: 60px;
          align-items: end;
          margin-top: 20px;
        }

        .intro h2 {
          margin: 20px 0 0;
          font-size: clamp(45px, 6vw, 76px);
        }

        .muted-text {
          color: #626775;
        }

        .intro-copy {
          padding-bottom: 5px;
        }

        .intro-copy p, .network-copy p {
          color: #a8adba;
          font-size: 14px;
          line-height: 1.9;
        }

        .intro-copy p:first-child {
          color: #f1f3f8;
          font-size: 18px;
          font-weight: 750;
          line-height: 1.6;
        }

        .text-link {
          display: inline-flex;
          align-items: center;
          gap: 25px;
          margin-top: 18px;
          color: var(--rebel-blue);
          text-decoration: none;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: .1em;
        }

        .text-link span {
          transition: transform .2s ease;
        }

        .text-link:hover span {
          transform: translate(3px,3px);
        }

        .collection {
          padding-top: 20px;
          padding-bottom: 125px;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 25px;
          margin-bottom: 38px;
        }

        .section-heading h2 {
          margin: 20px 0 0;
          font-size: clamp(40px, 5vw, 65px);
        }

        .heading-note {
          margin: 0 0 7px;
          color: #777d8b;
          font-size: 9px;
          line-height: 1.9;
          letter-spacing: .13em;
          text-align: right;
          font-weight: 800;
        }

        .collection-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0,1fr));
          gap: 22px 15px;
        }

        .pengu-card {
          min-width: 0;
          animation: card-enter .55s ease-out both;
          animation-delay: calc(var(--card-index, 0) * 45ms);
        }

        .card-art {
          position: relative;
          aspect-ratio: 4 / 4.8;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.11);
          background:
            radial-gradient(ellipse at 50% 40%, rgba(77,119,180,.17), transparent 68%),
            linear-gradient(145deg, #151a25, #0d1017);
          transition: border-color .3s ease, background .3s ease;
        }

        .pengu-card:hover .card-art {
          border-color: rgba(99,168,255,.65);
          background:
            radial-gradient(ellipse at 50% 40%, rgba(77,119,180,.27), transparent 68%),
            linear-gradient(145deg, #171e2b, #0d1017);
        }

        .card-art img {
          position: absolute;
          inset: 8%;
          width: 84%;
          height: 84%;
          object-fit: contain;
          transition: transform .4s cubic-bezier(.2,.75,.3,1);
        }

        .pengu-card:hover .card-art img {
          transform: scale(1.07) translateY(-3px);
        }

        .card-number, .card-corner {
          position: absolute;
          z-index: 2;
          top: 11px;
          color: #969dad;
          font-size: 9px;
          letter-spacing: .08em;
        }

        .card-number {
          left: 11px;
        }

        .card-corner {
          right: 11px;
          color: var(--rebel-blue);
          font-size: 13px;
        }

        .card-bottom-line {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: var(--rebel-blue);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform .35s ease;
        }

        .pengu-card:hover .card-bottom-line {
          transform: scaleX(1);
        }

        .card-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          padding: 13px 1px;
        }

        .card-overline {
          color: #737988;
          font-size: 8px;
          letter-spacing: .12em;
        }

        .card-meta h3 {
          margin: 5px 0 0;
          font-size: 13px;
          font-weight: 800;
        }

        .card-arrow {
          display: grid;
          place-items: center;
          width: 28px;
          height: 28px;
          flex-shrink: 0;
          border: 1px solid var(--rebel-line);
          color: #aeb4c0;
          transition: color .2s ease, background .2s ease;
        }

        .pengu-card:hover .card-arrow {
          color: #07101c;
          background: var(--rebel-blue);
        }

        .collection-note {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
          margin-top: 36px;
          color: #858b98;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .16em;
        }

        .manifesto {
          position: relative;
          overflow: hidden;
          padding: 90px 0 100px;
          border-block: 1px solid var(--rebel-line);
          background:
            radial-gradient(ellipse at 50% 100%, rgba(45,100,196,.15), transparent 65%),
            #0d1017;
        }

        .manifesto-inner {
          min-height: 350px;
        }

        .manifesto-content {
          position: relative;
          width: fit-content;
          margin: 55px auto 0;
          text-align: center;
        }

        .manifesto-quote {
          display: block;
          color: var(--rebel-blue);
          font-family: Georgia, serif;
          font-size: 75px;
          line-height: .6;
        }

        .manifesto h2 {
          font-size: clamp(43px, 6.5vw, 78px);
          line-height: .98;
        }

        .accent-text {
          color: var(--rebel-blue);
        }

        .manifesto-content p {
          color: #9ca3b1;
          font-size: 13px;
        }

        .manifesto-stamp {
          position: absolute;
          right: 3%;
          bottom: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 92px;
          height: 92px;
          border: 1px solid rgba(99,168,255,.55);
          border-radius: 50%;
          color: var(--rebel-blue);
          font-size: 12px;
          font-weight: 950;
          line-height: 1.1;
          letter-spacing: .12em;
          transform: rotate(12deg);
        }

        .stamp-star {
          margin-top: 5px;
          font-size: 14px;
        }

        .values {
          padding-top: 125px;
          padding-bottom: 130px;
        }

        .values-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 15px;
        }

        .value-card {
          min-height: 245px;
          display: flex;
          flex-direction: column;
          padding: 22px;
          border: 1px solid var(--rebel-line);
          background: linear-gradient(145deg, rgba(255,255,255,.035), rgba(255,255,255,.008));
          transition: border-color .25s ease, transform .25s ease;
        }

        .value-card:hover {
          border-color: rgba(99,168,255,.5);
          transform: translateY(-5px);
        }

        .value-top, .value-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #777e8d;
          font-size: 9px;
          letter-spacing: .12em;
          font-weight: 800;
        }

        .value-symbol {
          color: var(--rebel-blue);
          font-size: 24px;
        }

        .value-card h3 {
          margin: 35px 0 10px;
          font-size: 18px;
          letter-spacing: -.03em;
        }

        .value-card p {
          margin: 0 0 28px;
          color: #9ca3b1;
          font-size: 12px;
          line-height: 1.8;
        }

        .value-bottom {
          margin-top: auto;
          padding-top: 14px;
          border-top: 1px solid var(--rebel-line);
        }

        .value-bottom span:last-child {
          color: var(--rebel-blue);
          font-size: 14px;
        }

        .network-section {
          padding: 80px 0;
          border-block: 1px solid var(--rebel-line);
          background: rgba(255,255,255,.016);
        }

        .network-inner {
          display: grid;
          grid-template-columns: .9fr 1.1fr;
          align-items: center;
          gap: 90px;
        }

        .network-orbit {
          position: relative;
          display: grid;
          place-items: center;
          width: min(100%, 390px);
          aspect-ratio: 1;
          margin: auto;
          border: 1px solid rgba(99,168,255,.15);
          border-radius: 50%;
          background: radial-gradient(circle, rgba(49,109,204,.12), transparent 66%);
        }

        .network-orbit-ring {
          position: absolute;
          border: 1px dashed rgba(99,168,255,.25);
          border-radius: 50%;
        }

        .orbit-a {
          inset: 12%;
          animation: ring-turn 36s linear infinite;
        }

        .orbit-b {
          inset: 26%;
          border-style: solid;
          border-color: rgba(255,255,255,.1);
          animation: ring-turn 26s linear infinite reverse;
        }

        .network-diamond {
          display: grid;
          place-items: center;
          width: 86px;
          height: 86px;
          color: #f5f7fb;
          font-size: 37px;
          font-weight: 900;
          transform: rotate(45deg);
          border: 1px solid rgba(99,168,255,.55);
          background: #101827;
          box-shadow: 0 0 65px rgba(62,132,238,.15);
        }

        .network-diamond::first-letter {
          transform: rotate(-45deg);
        }

        .orbit-point {
          position: absolute;
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: var(--rebel-blue);
          box-shadow: 0 0 16px rgba(99,168,255,.7);
        }

        .point-a { top: 15%; left: 28%; }
        .point-b { right: 12%; top: 52%; background: #bba7ff; }
        .point-c { left: 25%; bottom: 13%; }

        .network-copy h2 {
          margin: 20px 0;
          font-size: clamp(42px, 5vw, 65px);
        }

        .network-copy p {
          max-width: 500px;
        }

        .final-cta {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding-top: 130px;
          padding-bottom: 120px;
          text-align: center;
        }

        .final-cta .section-kicker {
          justify-content: center;
        }

        .final-cta h2 {
          margin: 30px 0 18px;
          font-size: clamp(55px, 9vw, 108px);
        }

        .final-cta > p {
          max-width: 450px;
          color: #a8adba;
          font-size: 14px;
          line-height: 1.8;
        }

        .cta-actions {
          justify-content: center;
        }

        .cta-decoration {
          position: absolute;
          top: 60px;
          right: 14%;
          color: rgba(99,168,255,.4);
          font-size: 45px;
          animation: spark-pulse 4s ease-in-out infinite;
        }

        .cta-bottom-note {
          margin-top: 75px;
          color: #686e7c;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .18em;
        }

        @keyframes character-float {
          0%, 100% { translate: 0 0; }
          50% { translate: 0 -13px; }
        }

        @keyframes ambient-drift {
          from { transform: translate3d(0,0,0) scale(1); }
          to { transform: translate3d(60px,-30px,0) scale(1.15); }
        }

        @keyframes ring-turn {
          from { rotate: 0deg; }
          to { rotate: 360deg; }
        }

        @keyframes spark-pulse {
          0%, 100% { opacity: .5; scale: 1; }
          50% { opacity: 1; scale: 1.2; }
        }

        @keyframes marquee-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @keyframes copy-enter {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes card-enter {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (min-width: 1500px) {
          .hero { min-height: 760px; }
        }

        @media (max-width: 900px) {
          .hero {
            grid-template-columns: 1fr 1fr;
            min-height: 610px;
            padding-top: 70px;
          }

          .hero h1 { font-size: clamp(43px, 6.5vw, 65px); }
          .hero-art { min-height: 420px; }
          .character-small { width: 115px; }
          .ring-one { width: 290px; }
          .ring-two { width: 390px; }
          .intro-grid { gap: 30px; }
          .collection-grid { grid-template-columns: repeat(3, minmax(0,1fr)); }
          .network-inner { gap: 45px; }
          .network-orbit { max-width: 320px; }
        }

        @media (max-width: 600px) {
          .section-wrap { width: calc(100% - 36px); }

          .hero {
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 0;
            padding-top: 65px;
            padding-bottom: 80px;
          }

          .hero-copy { padding-top: 10px; }
          .eyebrow { font-size: 9px; }
          .hero h1 { font-size: clamp(48px, 12vw, 70px); }
          .hero-description { font-size: 13px; }
          .hero-actions { gap: 9px; }
          .button { min-height: 45px; padding: 0 13px; gap: 13px; font-size: 11px; }
          .hero-footnote { margin-top: 30px; font-size: 8px; }

          .hero-art {
            min-height: 380px;
            margin-top: 12px;
          }

          .character-main { width: 70%; max-width: 285px; }
          .character-small { width: 105px; }
          .character-left { left: 0; bottom: 4%; }
          .character-right { right: 0; top: 4%; }
          .ring-one { width: 265px; }
          .ring-two { width: 340px; }
          .label-top { left: 0; top: 8%; }
          .label-bottom { right: 0; bottom: 5%; }
          .hero-index { bottom: 20px; font-size: 8px; }

          .marquee { padding: 14px 0; }
          .marquee-group { gap: 20px; padding-right: 20px; font-size: 10px; }

          .intro { padding-top: 100px; padding-bottom: 90px; }
          .intro-grid { grid-template-columns: 1fr; gap: 24px; }
          .intro h2 { font-size: clamp(46px, 11vw, 66px); }
          .intro-copy p:first-child { font-size: 16px; }

          .collection { padding-bottom: 90px; }
          .section-heading { align-items: start; flex-direction: column; gap: 15px; margin-bottom: 25px; }
          .section-heading h2 { font-size: clamp(39px, 9.5vw, 55px); }
          .heading-note { text-align: left; }
          .collection-grid { grid-template-columns: repeat(2, minmax(0,1fr)); gap: 16px 10px; }
          .card-art { aspect-ratio: 4 / 4.6; }
          .card-meta h3 { font-size: 12px; }
          .card-overline { font-size: 7px; }
          .card-arrow { width: 25px; height: 25px; }
          .collection-note { font-size: 8px; letter-spacing: .1em; }

          .manifesto { padding: 70px 0 85px; }
          .manifesto-inner { min-height: 0; }
          .manifesto-content { margin-top: 55px; }
          .manifesto h2 { font-size: clamp(42px, 10vw, 60px); }
          .manifesto-content p { max-width: 280px; margin-inline: auto; line-height: 1.7; }
          .manifesto-stamp { width: 65px; height: 65px; right: 0; bottom: -62px; font-size: 9px; }
          .stamp-star { font-size: 10px; margin-top: 2px; }

          .values { padding-top: 90px; padding-bottom: 90px; }
          .values-grid { grid-template-columns: 1fr; gap: 12px; }
          .value-card { min-height: 215px; padding: 20px; }
          .value-card h3 { margin-top: 26px; }

          .network-section { padding: 70px 0; }
          .network-inner { grid-template-columns: 1fr; gap: 45px; }
          .network-orbit { width: 85%; max-width: 290px; }
          .network-copy h2 { font-size: 52px; }

          .final-cta { padding-top: 95px; padding-bottom: 90px; }
          .final-cta h2 { font-size: clamp(56px, 13vw, 78px); }
          .final-cta > p { font-size: 13px; }
          .cta-decoration { top: 40px; right: 7%; font-size: 32px; }
          .cta-actions { width: 100%; flex-direction: column; }
          .cta-actions .button { width: min(100%, 280px); }
          .cta-bottom-note { margin-top: 55px; font-size: 8px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .rebels-site *, .rebels-site *::before, .rebels-site *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </main>
  );
}