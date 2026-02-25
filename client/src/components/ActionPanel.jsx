import React, { useState, useEffect, useRef } from 'react';
import { ACTIONS, getActionData } from '../game/gameData';
import { startAction, stopAction } from '../api/api';

function xpPerHour(xp, duration) {
  const rate = (xp / duration) * 3600;
  const k    = rate / 1000;
  return `${parseFloat(k.toFixed(1))}k xp/hr`;
}

const SVG_ITEMS = new Set([
  'copper_ore', 'tin_ore', 'iron_ore', 'silver_ore', 'coal',
  'gold_ore', 'ashveil_ore', 'thornite_ore', 'morvite_ore',
  'voidstone_ore', 'veil_crystal',
]);

export default function ActionPanel({ selectedSkill, currentAction, skills, onActionChange }) {
  const [progress, setProgress] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const [error, setError]       = useState('');

  const timerRef     = useRef(null);
  const lastCycleRef = useRef(0);

  const actionData = currentAction
    ? getActionData(currentAction.actionType, currentAction.actionTarget)
    : null;

  // ── Progress bar ─────────────────────────────────────────────
  useEffect(() => {
    if (!currentAction || !actionData) {
      setProgress(0); setFlashing(false); lastCycleRef.current = 0;
      clearInterval(timerRef.current);
      return;
    }
    function tick() {
      const raw        = currentAction.startedAt;
      const normalized = raw.includes('Z') || raw.includes('+') ? raw : raw.replace(' ', 'T') + 'Z';
      const startedAt  = new Date(normalized).getTime();
      const duration   = actionData.duration * 1000;
      const total      = Date.now() - startedAt;
      const cycles     = Math.floor(total / duration);
      const pct        = Math.floor(((total % duration) / duration) * 100);
      if (cycles > lastCycleRef.current) {
        lastCycleRef.current = cycles;
        setFlashing(true);
        setTimeout(() => setFlashing(false), 350);
      }
      setProgress(pct);
    }
    tick();
    timerRef.current = setInterval(tick, 100);
    return () => clearInterval(timerRef.current);
  }, [currentAction, actionData]);

  // ── Actions ───────────────────────────────────────────────────
  function getSkillLevel(skillName) { return skills?.[skillName]?.level || 1; }

  async function handleStart(actionType, actionTarget) {
    setError('');
    try { await startAction(actionType, actionTarget); onActionChange(); }
    catch (err) { setError(err.message); }
  }

  async function handleStop() {
    setError('');
    try { await stopAction(); onActionChange(); }
    catch (err) { setError(err.message); }
  }

  const actions = ACTIONS[selectedSkill] || [];

  return (
    <div className="panel action-panel">
      <h3 className="panel-title">{selectedSkill?.charAt(0).toUpperCase() + selectedSkill?.slice(1)}</h3>

      {error && <div className="action-error">{error}</div>}

      {/* Active action bar */}
      {currentAction && actionData && (
        <div className="active-action-bar">
          <div className="active-action-info">
            <span className="active-action-label">{actionData.name}</span>
            <span className="active-action-rates">
              <span className="active-action-xphr">{xpPerHour(actionData.xp, actionData.duration)}</span>
              <span className="active-action-xp">+{actionData.xp} xp</span>
            </span>
          </div>
          <div className={`progress-bar ${flashing ? 'progress-flash' : ''}`}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
            <span className="progress-text">{progress}%</span>
          </div>
          <button className="btn-stop" onClick={handleStop}>Stop</button>
        </div>
      )}

      {/* Action list */}
      <div className="action-list">
        {actions.map(action => {
          const playerLevel  = getSkillLevel(action.skill);
          const locked       = playerLevel < action.reqLevel;
          const active       = currentAction?.actionType === selectedSkill && currentAction?.actionTarget === action.id;
          const levelsNeeded = action.reqLevel - playerLevel;
          const rareOdds     = action.crystalChance
            ? `${parseFloat((action.crystalChance * 100).toFixed(2))}% Veil Crystal`
            : null;

          return (
            <button
              key={action.id}
              className={`action-item ${active ? 'active' : ''} ${locked ? 'locked' : ''}`}
              onClick={() => !locked && handleStart(selectedSkill, action.id)}
              disabled={locked}
            >
              {action.drop && SVG_ITEMS.has(action.drop)
                ? <img src={`/items/${action.drop}.svg`} className="action-item-drop-icon" alt="" />
                : <span className="action-item-indicator">{active ? '●' : locked ? '🔒' : '○'}</span>
              }
              <span className="action-item-body">
                <span className="action-item-name">{action.name}</span>
                {rareOdds && <span className="action-item-rare">✨ {rareOdds}</span>}
              </span>
              <span className="action-item-meta">
                {locked ? (
                  <span className="action-item-locked-msg">{levelsNeeded} lvl{levelsNeeded > 1 ? 's' : ''} away</span>
                ) : (
                  <>
                    <span className="action-item-xphr">{xpPerHour(action.xp, action.duration)}</span>
                    <span className="action-item-xpeach">+{action.xp} xp</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
