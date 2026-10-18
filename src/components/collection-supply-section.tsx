import React from "react";

/**
 * Pengu Rebels collection supply section.
 * Import this component into the home page and render it where the supply panel should appear.
 */
export default function CollectionSupplySection() {
  return (
    <section className="supply-section" id="collection-supply" aria-labelledby="supply-title">
      <div className="supply-grid-bg" aria-hidden="true" />
      <div className="supply-orb supply-orb-one" aria-hidden="true" />
      <div className="supply-orb supply-orb-two" aria-hidden="true" />

      <div className="supply-inner">
        <div className="supply-kicker"><span className="supply-pulse" /> PENGU REBELS <span className="supply-kicker-dot">·</span> COLLECTION SUPPLY</div>
        <h2 id="supply-title">One Drop. One Beginning.<br className="supply-title-break" /> <span>Forever Rebels.</span></h2>
        <p className="supply-subtitle">One collection. One regular drop. The journey continues through <strong>Forever Mint.</strong></p>

        <div className="supply-total-card">
          <span className="supply-corner supply-corner-tl" aria-hidden="true" />
          <span className="supply-corner supply-corner-tr" aria-hidden="true" />
          <span className="supply-corner supply-corner-bl" aria-hidden="true" />
          <span className="supply-corner supply-corner-br" aria-hidden="true" />
          <span className="supply-total-label">TOTAL COLLECTION SUPPLY</span>
          <div className="supply-total-number">4,444 <span>NFTs</span></div>
          <p>One collection. A limited supply.</p>
          <div className="supply-total-scan" aria-hidden="true" />
        </div>

        <div className="supply-phases">
          <article className="supply-phase-card supply-first-drop">
            <div className="supply-phase-top">
              <span className="supply-phase-icon" aria-hidden="true">↯</span>
              <span className="supply-phase-index">PHASE / 01</span>
            </div>
            <span className="supply-phase-eyebrow">THE ONLY REGULAR MINT</span>
            <h3>First Drop</h3>
            <div className="supply-tba">To Be Announced<span className="supply-tba-cursor" /></div>
            <p>The first—and only—regular drop. Exact details will be announced later.</p>
            <div className="supply-card-line" aria-hidden="true" />
          </article>

          <article className="supply-phase-card supply-forever-card">
            <div className="supply-phase-top">
              <span className="supply-phase-icon supply-infinity" aria-hidden="true">∞</span>
              <span className="supply-phase-index">PHASE / 02+</span>
            </div>
            <span className="supply-phase-eyebrow">AFTER THE FIRST DROP</span>
            <h3>Remaining Supply</h3>
            <div className="supply-tba supply-tba-purple">To Be Announced<span className="supply-tba-cursor" /></div>
            <p>Any remaining NFTs will be made available exclusively through Forever Mint.</p>
            <div className="supply-card-line" aria-hidden="true" />
          </article>
        </div>

        <div className="supply-promise">
          <div className="supply-promise-icon" aria-hidden="true">
            <svg viewBox="0 0 48 48" role="img" aria-label="Shield"><path d="M24 4 39 10v12c0 10-6.5 17-15 22C15.5 39 9 32 9 22V10L24 4Z"/><path d="m17 24 5 5 10-11"/></svg>
          </div>
          <div className="supply-promise-rule" aria-hidden="true" />
          <span className="supply-promise-label">THE REBEL MINT RULE</span>
          <h3>One Regular Drop. Ever.</h3>
          <p>The First Drop will be the only regular mint. There will never be another regular drop.</p>
          <p className="supply-promise-secondary">Any remaining NFTs will be available exclusively through <strong>Forever Mint.</strong></p>
        </div>

        <div className="supply-footnote"><span className="supply-pulse" /> DROP DETAILS WILL BE ANNOUNCED THROUGH OFFICIAL CHANNELS</div>
      </div>

      <style>{`
        .supply-section {
          --supply-cyan: #5da2ff;
          --supply-blue: #5da2ff;
          --supply-purple: #7b8da8;
          --supply-white: #f5f8ff;
          --supply-muted: #a4b8d2;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          width: min(1180px, calc(100% - 48px));
          margin: 28px auto 80px;
          padding: clamp(34px, 5vw, 64px) clamp(18px, 4vw, 42px) 30px;
          color: var(--supply-white);
          text-align: center;
          background: radial-gradient(ellipse at 50% 0%, rgba(93, 162, 255, .055), transparent 58%), #0b0d12;
          border: 1px solid #272b34;
          box-shadow: none;
        }
        .supply-section::before { content: ""; position: absolute; inset: 0; z-index: -1; border: 0; pointer-events: none; }
        .supply-grid-bg { position: absolute; inset: 0; z-index: -2; opacity: .035; background-image: linear-gradient(rgba(160, 175, 198, .12) 1px, transparent 1px), linear-gradient(90deg, rgba(160, 175, 198, .12) 1px, transparent 1px); background-size: 28px 28px; mask-image: linear-gradient(to bottom, black, transparent 90%); }
        .supply-orb { position: absolute; z-index: -1; width: 280px; height: 280px; border-radius: 50%; filter: blur(100px); opacity: .13; pointer-events: none; animation: supply-orb-drift 10s ease-in-out infinite alternate; }
        .supply-orb-one { left: -130px; top: 24%; background: #007bff; }
        .supply-orb-two { right: -140px; top: 52%; background: #5da2ff; animation-delay: -4s; opacity: .04; }
        .supply-inner { max-width: 1000px; margin: auto; position: relative; }
        .supply-kicker { display: inline-flex; align-items: center; gap: 10px; padding: 9px 18px; border: 1px solid rgba(93, 162, 255, .45); border-radius: 999px; color: var(--supply-cyan); font-size: 10px; font-weight: 850; letter-spacing: .17em; box-shadow: none; }
        .supply-kicker-dot { color: #718bb0; }
        .supply-pulse { display: inline-block; width: 7px; height: 7px; flex: 0 0 7px; border-radius: 50%; background: var(--supply-cyan); box-shadow: none; animation: supply-pulse 2s ease-in-out infinite; }
        .supply-section h2 { margin: 22px 0 12px; font-size: clamp(28px, 4.4vw, 48px); line-height: 1.12; letter-spacing: -.045em; font-weight: 900; }
        .supply-section h2 span { color: transparent; -webkit-text-stroke: 1px var(--supply-cyan); }
        .supply-subtitle { margin: 0 auto; max-width: 650px; color: var(--supply-muted); font-size: 14px; line-height: 1.8; }
        .supply-subtitle strong, .supply-promise-secondary strong { color: var(--supply-cyan); }
        .supply-total-card { position: relative; overflow: hidden; width: min(510px, 100%); margin: 28px auto 24px; padding: 23px 18px 20px; border: 1px solid #3a4658; background: #101722; box-shadow: none; }
        .supply-corner { position: absolute; width: 23px; height: 23px; border-color: var(--supply-cyan); border-style: solid; opacity: .9; }
        .supply-corner-tl { top: -1px; left: -1px; border-width: 2px 0 0 2px; }
        .supply-corner-tr { top: -1px; right: -1px; border-width: 2px 2px 0 0; }
        .supply-corner-bl { bottom: -1px; left: -1px; border-width: 0 0 2px 2px; }
        .supply-corner-br { bottom: -1px; right: -1px; border-width: 0 2px 2px 0; }
        .supply-total-label { color: #91bfff; font-size: 10px; font-weight: 850; letter-spacing: .2em; }
        .supply-total-number { margin: 5px 0 0; color: var(--supply-cyan); font-size: clamp(44px, 7vw, 68px); line-height: 1; font-weight: 950; letter-spacing: -.06em; text-shadow: none; }
        .supply-total-number span { font-size: .42em; letter-spacing: -.01em; }
        .supply-total-card p { margin: 7px 0 0; color: #aab6c7; font-size: 12px; }
        .supply-total-scan { position: absolute; left: 8%; right: 8%; top: 0; height: 1px; background: var(--supply-cyan); box-shadow: none; opacity: .45; animation: supply-scan 4s ease-in-out infinite alternate; }
        .supply-phases { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; text-align: left; }
        .supply-phase-card { position: relative; overflow: hidden; min-width: 0; padding: 22px 24px 24px; border: 1px solid #292e38; background: #101217; transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
        .supply-phase-card:hover { transform: translateY(-4px); box-shadow: 0 8px 24px rgba(0, 0, 0, .18); }
        .supply-forever-card { border-color: #353a45; background: #101217; }
        .supply-phase-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
        .supply-phase-icon { display: grid; place-items: center; width: 52px; height: 52px; border: 1px solid var(--supply-cyan); border-radius: 50%; color: var(--supply-cyan); font-size: 32px; line-height: 1; box-shadow: none; }
        .supply-infinity { color: var(--supply-cyan); border-color: var(--supply-cyan); font-size: 38px; box-shadow: none; }
        .supply-phase-index { color: #818a99; font-size: 9px; font-weight: 800; letter-spacing: .15em; }
        .supply-phase-eyebrow { color: #929aa8; font-size: 9px; font-weight: 800; letter-spacing: .13em; }
        .supply-phase-card h3 { margin: 7px 0 8px; font-size: 22px; letter-spacing: -.035em; }
        .supply-tba { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; color: var(--supply-cyan); font-size: clamp(19px, 2.7vw, 27px); font-weight: 900; letter-spacing: -.04em; }
        .supply-tba-purple { color: var(--supply-cyan); }
        .supply-tba-cursor { display: inline-block; width: 2px; height: 1em; background: currentColor; animation: supply-cursor 1s steps(2, start) infinite; }
        .supply-phase-card p { max-width: 400px; margin: 10px 0 0; color: #a3aab6; font-size: 12px; line-height: 1.75; }
        .supply-card-line { position: absolute; bottom: 0; left: 0; width: 35%; height: 2px; background: var(--supply-cyan); box-shadow: none; transition: width .35s ease; }
        .supply-forever-card .supply-card-line { background: var(--supply-cyan); box-shadow: none; }
        .supply-phase-card:hover .supply-card-line { width: 100%; }
        .supply-promise { position: relative; margin-top: 28px; padding: 48px 20px 23px; border: 1px solid #292e38; background: #0f1116; }
        .supply-promise-icon { position: absolute; top: -27px; left: 50%; display: grid; place-items: center; width: 55px; height: 55px; transform: translateX(-50%); border: 1px solid var(--supply-cyan); border-radius: 50%; background: #0f1116; box-shadow: none; }
        .supply-promise-icon svg { width: 30px; height: 30px; fill: none; stroke: var(--supply-cyan); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
        .supply-promise-rule { width: min(540px, 80%); height: 1px; margin: 0 auto 18px; background: linear-gradient(90deg, transparent, rgba(93, 162, 255, .4), transparent); }
        .supply-promise-label { color: #7da4ce; font-size: 9px; font-weight: 850; letter-spacing: .18em; }
        .supply-promise h3 { margin: 8px 0 7px; font-size: clamp(21px, 3vw, 27px); letter-spacing: -.035em; }
        .supply-promise p { margin: 5px auto 0; max-width: 720px; color: #b8bec9; font-size: 12px; line-height: 1.8; }
        .supply-promise .supply-promise-secondary { color: #929aa8; }
        .supply-footnote { display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 25px; color: #7f8795; font-size: 9px; font-weight: 800; letter-spacing: .13em; }
        @keyframes supply-pulse { 0%,100% { opacity: 1; } 50% { opacity: .35; } }
        @keyframes supply-cursor { to { visibility: hidden; } }
        @keyframes supply-scan { from { transform: translateX(-20%); opacity: .35; } to { transform: translateX(20%); opacity: 1; } }
        @keyframes supply-orb-drift { from { transform: translate3d(0,0,0) scale(.95); } to { transform: translate3d(25px,-18px,0) scale(1.1); } }
        @media (max-width: 640px) {
          .supply-section { width: calc(100% - 24px); margin: 18px auto 55px; padding: 32px 13px 22px; }
          .supply-kicker { gap: 7px; padding: 8px 11px; font-size: 8px; letter-spacing: .11em; }
          .supply-section h2 { font-size: clamp(27px, 7.8vw, 39px); }
          .supply-title-break { display: none; }
          .supply-subtitle { font-size: 12px; }
          .supply-total-card { margin-top: 23px; padding: 22px 10px 19px; }
          .supply-total-label { font-size: 8px; letter-spacing: .14em; }
          .supply-total-number { font-size: clamp(42px, 12vw, 58px); }
          .supply-phases { grid-template-columns: 1fr; gap: 12px; }
          .supply-phase-card { padding: 19px 18px 22px; }
          .supply-phase-card h3 { font-size: 20px; }
          .supply-tba { font-size: clamp(21px, 6vw, 26px); }
          .supply-promise { margin-top: 30px; padding: 43px 14px 19px; }
          .supply-promise p { font-size: 11px; }
          .supply-footnote { font-size: 8px; line-height: 1.8; }
        }
        @media (prefers-reduced-motion: reduce) {
          .supply-section *, .supply-section *::before, .supply-section *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
        }
      `}</style>
    </section>
  );
}