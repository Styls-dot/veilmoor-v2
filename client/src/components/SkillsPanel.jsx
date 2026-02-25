import React from 'react';
import { xpProgressPercent, xpToNextLevel, SKILL_DISPLAY } from '../game/skills';

const SKILL_ORDER = ['mining', 'woodcutting', 'smithing', 'fishing', 'cooking', 'attack', 'strength', 'defence', 'hitpoints'];

const COMBAT_SKILLS = new Set(['attack', 'strength', 'defence', 'hitpoints']);

// Which nav key each skill maps to (combat skills all map to 'combat')
function navKey(skillName) {
  return COMBAT_SKILLS.has(skillName) ? 'combat' : skillName;
}

export default function SkillsPanel({ skills, gold, selectedSkill, onSelectSkill }) {
  if (!skills) return <div className="panel skills-panel"><p className="loading">Loading...</p></div>;

  return (
    <div className="panel skills-panel">
      <h3 className="panel-title">Skills</h3>
      <div className="gold-display">
        <span className="gold-icon">&#x1F4B0;</span>
        <span>{(gold || 0).toLocaleString()} gp</span>
      </div>
      <div className="skills-list">
        {SKILL_ORDER.map(skillName => {
          const data    = skills[skillName];
          if (!data) return null;
          const display = SKILL_DISPLAY[skillName] || { label: skillName, icon: '?' };
          const pct     = xpProgressPercent(data.xp);
          const toNext  = xpToNextLevel(data.xp);
          const key     = navKey(skillName);
          const active  = selectedSkill === key;

          return (
            <div
              key={skillName}
              className={`skill-row ${active ? 'skill-row--active' : ''}`}
              onClick={() => onSelectSkill(key)}
              title={`XP: ${Math.floor(data.xp).toLocaleString()} | To next level: ${Math.floor(toNext).toLocaleString()}`}
            >
              <span className="skill-icon">{display.icon}</span>
              <span className="skill-label">{display.label}</span>
              <span className="skill-level">{data.level}</span>
              <div className="skill-xpbar">
                <div className="skill-xpbar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="skill-xppct">{pct.toFixed(2)}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
