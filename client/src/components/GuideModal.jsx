import React, { useState } from 'react';

const SECTIONS = [
  { id: 'overview',  label: 'Overview',       icon: '📜' },
  { id: 'skills',    label: 'Skills & XP',    icon: '⭐' },
  { id: 'mining',    label: 'Mining',         icon: '⛏️' },
  { id: 'offline',   label: 'Offline & Idle', icon: '💤' },
  { id: 'crystals',  label: 'Veil Crystals',  icon: '🔮' },
];

const CONTENT = {
  overview: (
    <div className="guide-content">
      <h2>Welcome to Veilmoor</h2>
      <p>
        Veilmoor is a <strong>semi-idle RPG</strong> set in a fog-shrouded medieval kingdom.
        You train skills, gather resources, fight monsters, and grow your adventurer over time —
        whether you're actively playing or away from the screen.
      </p>
      <h3>Core loop</h3>
      <ul>
        <li>Choose a <strong>skill</strong> and a <strong>target</strong> in the Action panel</li>
        <li>Your character works automatically — no clicking required</li>
        <li>Each completed action awards <strong>XP</strong> and <strong>resources</strong></li>
        <li>Higher levels unlock better targets with more XP and rarer drops</li>
        <li>Close the browser and come back — progress is saved on the server</li>
      </ul>
      <h3>Semi-idle</h3>
      <p>
        Active players are rewarded. While you watch, bonus events appear that give
        extra XP and resources if you react in time. Ignoring them costs nothing —
        they are purely additive.
      </p>
      <h3>Layout</h3>
      <ul>
        <li><strong>Left panel</strong> — your skill levels and gold</li>
        <li><strong>Center top</strong> — action selection and active progress</li>
        <li><strong>Center bottom</strong> — combat</li>
        <li><strong>Right panel</strong> — inventory</li>
      </ul>
    </div>
  ),

  skills: (
    <div className="guide-content">
      <h2>Skills & XP</h2>
      <p>
        Every action you perform awards XP to the relevant skill. Accumulate enough XP
        and your level rises, unlocking better actions and content.
      </p>
      <h3>Available skills</h3>
      <table className="guide-table">
        <thead><tr><th>Skill</th><th>What it does</th></tr></thead>
        <tbody>
          <tr><td>⛏️ Mining</td><td>Mine ores from rocks. Higher tiers yield better ores and a higher chance of Veil Crystals.</td></tr>
          <tr><td>🪓 Woodcutting</td><td>Chop trees for logs used in crafting and construction.</td></tr>
          <tr><td>🎣 Fishing</td><td>Catch fish that can be cooked into food.</td></tr>
          <tr><td>🍳 Cooking</td><td>Cook raw fish into food. Requires raw ingredients in your inventory.</td></tr>
          <tr><td>🔨 Smithing</td><td>Smelt ores into bars. Requires ores in your inventory.</td></tr>
          <tr><td>⚔️ Attack</td><td>Combat skill — improves hit chance. Gains XP from fighting.</td></tr>
          <tr><td>💪 Strength</td><td>Combat skill — improves max hit. Gains XP from fighting.</td></tr>
          <tr><td>🛡️ Defence</td><td>Combat skill — reduces incoming damage. Gains XP from fighting.</td></tr>
          <tr><td>❤️ Hitpoints</td><td>Your total health. Gains XP from all combat.</td></tr>
        </tbody>
      </table>
      <h3>XP curve</h3>
      <p>
        XP requirements grow steeply with each level. Reaching level 99 requires approximately <strong>13 million XP</strong>.
      </p>
      <p>
        From level 100, a <strong>softcap</strong> kicks in: each level's XP requirement
        grows roughly 10% more than the previous. There is no hard maximum — but the
        journey beyond 100 is long by design.
      </p>
      <table className="guide-table">
        <thead><tr><th>Level</th><th>Total XP needed</th></tr></thead>
        <tbody>
          <tr><td>50</td><td>~101,000</td></tr>
          <tr><td>99</td><td>~13,000,000</td></tr>
          <tr><td>100</td><td>~14,400,000</td></tr>
          <tr><td>110</td><td>~60,000,000</td></tr>
          <tr><td>120</td><td>~381,000,000</td></tr>
        </tbody>
      </table>
    </div>
  ),

  mining: (
    <div className="guide-content">
      <h2>Mining</h2>
      <p>
        Mine rocks to collect ores. Each swing has a small chance of uncovering a
        <strong> Veil Crystal</strong> — the chance increases with better ores.
      </p>
      <h3>Rocks</h3>
      <table className="guide-table">
        <thead>
          <tr>
            <th>Rock</th>
            <th>Req. level</th>
            <th>XP</th>
            <th>Duration</th>
            <th>Drop</th>
            <th>Crystal chance</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Copper Rock</td>    <td>1</td>  <td>17.5</td> <td>3s</td>  <td>Copper Ore</td>      <td>0.1%</td></tr>
          <tr><td>Tin Rock</td>       <td>1</td>  <td>17.5</td> <td>3s</td>  <td>Tin Ore</td>         <td>0.1%</td></tr>
          <tr><td>Iron Rock</td>      <td>15</td> <td>35</td>   <td>5s</td>  <td>Iron Ore</td>        <td>0.2%</td></tr>
          <tr><td>Silver Rock</td>    <td>20</td> <td>40</td>   <td>5s</td>  <td>Silver Ore</td>      <td>0.3%</td></tr>
          <tr><td>Coal Rock</td>      <td>30</td> <td>50</td>   <td>6s</td>  <td>Coal</td>            <td>0.4%</td></tr>
          <tr><td>Gold Rock</td>      <td>40</td> <td>65</td>   <td>7s</td>  <td>Gold Ore</td>        <td>0.5%</td></tr>
          <tr><td>Ashveil Rock</td>  <td>55</td> <td>80</td>  <td>8s</td>  <td>Ashveil Ore</td>  <td>0.75%</td></tr>
          <tr><td>Thornite Rock</td> <td>70</td> <td>95</td>  <td>9s</td>  <td>Thornite Ore</td> <td>1%</td></tr>
          <tr><td>Morvite Rock</td>  <td>85</td> <td>125</td> <td>12s</td> <td>Morvite Ore</td>  <td>1.5%</td></tr>
          <tr><td>Voidstone Rock</td><td>95</td> <td>150</td> <td>15s</td> <td>Voidstone Ore</td><td>2%</td></tr>
        </tbody>
      </table>
    </div>
  ),

  offline: (
    <div className="guide-content">
      <h2>Offline Progress & Idle</h2>
      <p>
        Veilmoor is designed to be played on your schedule. Start an action, close the browser,
        and come back when you like. The server calculates everything you earned while away.
      </p>
      <h3>How it works</h3>
      <ol>
        <li>When you log in or refresh, the server checks your active action and when it started</li>
        <li>It calculates how many complete action cycles occurred since then</li>
        <li>XP, resources, and any random drops are awarded in one batch</li>
        <li>The action timer advances to the start of the current partial cycle — there is no wasted time</li>
      </ol>
      <h3>Offline cap</h3>
      <p>
        Offline gains are capped at <strong>8 hours</strong> per session to keep the economy balanced.
        After 8 hours the action keeps running, but no additional gains accumulate until you return.
      </p>
      <h3>What counts as "active"</h3>
      <p>
        The game polls the server every 2 seconds when the browser tab is open.
        Rich Vein events (and similar semi-idle mechanics) only appear while the tab is active.
        All core progress — XP and drops — accrues offline at the same base rate.
      </p>
    </div>
  ),

  crystals: (
    <div className="guide-content">
      <h2>Veil Crystals</h2>
      <p>
        The <strong>Veil Crystal</strong> is a rare and mysterious gemstone found deep within
        the rocks of Veilmoor. Its origin is unknown; scholars speculate it absorbs the
        ambient magic that permeates the kingdom's fog.
      </p>
      <h3>Obtaining crystals</h3>
      <p>
        Every mining action has a small chance to yield a Veil Crystal alongside the normal ore drop.
        The chance scales with ore tier — better rocks are harder to reach, but more likely to
        contain crystals:
      </p>
      <table className="guide-table">
        <thead><tr><th>Ore tier</th><th>Crystal chance per action</th></tr></thead>
        <tbody>
          <tr><td>Copper / Tin</td><td>0.1%</td></tr>
          <tr><td>Iron</td><td>0.2%</td></tr>
          <tr><td>Silver</td><td>0.3%</td></tr>
          <tr><td>Coal</td><td>0.4%</td></tr>
          <tr><td>Gold</td><td>0.5%</td></tr>
          <tr><td>Mithril</td><td>0.75%</td></tr>
          <tr><td>Adamantite</td><td>1%</td></tr>
          <tr><td>Runite</td><td>1.5%</td></tr>
          <tr><td>Dragonstone</td><td>2%</td></tr>
        </tbody>
      </table>
      <h3>Value</h3>
      <p>
        Veil Crystals are currently stored in your inventory. Their use in crafting,
        trading, and advanced recipes will be revealed as Veilmoor grows.
      </p>
    </div>
  ),
};

export default function GuideModal({ onClose }) {
  const [activeSection, setActiveSection] = useState('overview');

  return (
    <div className="guide-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="guide-modal">
        <div className="guide-sidebar">
          <div className="guide-logo">
            <span className="guide-logo-text">VEILMOOR</span>
            <span className="guide-logo-sub">Guide</span>
          </div>
          <nav className="guide-nav">
            {SECTIONS.map(s => (
              <button
                key={s.id}
                className={`guide-nav-item ${activeSection === s.id ? 'active' : ''}`}
                onClick={() => setActiveSection(s.id)}
              >
                <span className="guide-nav-icon">{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="guide-body">
          <button className="guide-close" onClick={onClose}>✕</button>
          {CONTENT[activeSection]}
        </div>
      </div>
    </div>
  );
}
