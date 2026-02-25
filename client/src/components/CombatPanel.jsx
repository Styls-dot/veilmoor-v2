import React, { useState, useEffect, useRef } from 'react';
import { ACTIONS, WEAPON_TYPES, getActionData, computeKillTime, computeDamageRange, computeHitChance } from '../game/gameData';
import { startAction, stopAction } from '../api/api';

const MONSTERS = ACTIONS.combat;

export default function CombatPanel({ currentAction, playerData, equipped, onActionChange }) {
  const [swingProgress, setSwingProgress] = useState(0);
  const [enemyHp, setEnemyHp]             = useState(null);
  const [splat, setSplat]                 = useState(null);
  const [error, setError]                 = useState('');

  const timerRef     = useRef(null);
  const lastSwingRef = useRef(-1);
  const splatTimer   = useRef(null);

  const isCombatActive    = currentAction?.actionType === 'combat';
  const activeMonster     = isCombatActive ? getActionData('combat', currentAction.actionTarget) : null;
  const equippedWeapon    = equipped?.weapon || null;
  const playerAttackLevel = playerData?.skills?.attack?.level || 1;

  // ── Tick-based animation ──────────────────────────────────────────────────
  useEffect(() => {
    if (!isCombatActive || !activeMonster) {
      setSwingProgress(0); setEnemyHp(null); setSplat(null);
      clearInterval(timerRef.current);
      clearTimeout(splatTimer.current);
      lastSwingRef.current = -1;
      return;
    }

    function update() {
      const raw        = currentAction.startedAt;
      const normalized = raw.includes('Z') || raw.includes('+') ? raw : raw.replace(' ', 'T') + 'Z';
      const startedAt  = new Date(normalized).getTime();
      const totalElapsed = Date.now() - startedAt;

      const hitChance   = computeHitChance(playerAttackLevel, activeMonster.defence);
      const killTimeSec = computeKillTime(activeMonster.hp, activeMonster.defence, equippedWeapon, playerAttackLevel);
      const killTimeMs  = killTimeSec * 1000;

      if (!equippedWeapon) {
        // Unarmed: continuous animation
        const cycleElapsed = totalElapsed % killTimeMs;
        const pct = cycleElapsed / killTimeMs;
        setSwingProgress(Math.floor(pct * 100));
        setEnemyHp(Math.max(0, Math.round(activeMonster.hp * (1 - pct))));
        return;
      }

      // Armed: tick-based
      const attackSpeedMs     = equippedWeapon.attackSpeed * 1000;
      const totalSwings       = Math.ceil(killTimeSec / equippedWeapon.attackSpeed);
      const cycleElapsed      = totalElapsed % killTimeMs;
      const swingsDoneInCycle = Math.floor(cycleElapsed / attackSpeedMs);
      const withinSwing       = cycleElapsed % attackSpeedMs;
      const swingPct          = Math.floor((withinSwing / attackSpeedMs) * 100);
      const totalSwingsDone   = Math.floor(totalElapsed / attackSpeedMs);

      // HP drops in discrete steps — one per swing
      const visHp = Math.max(0, Math.round(
        activeMonster.hp * Math.max(0, 1 - swingsDoneInCycle / totalSwings)
      ));

      setSwingProgress(swingPct);
      setEnemyHp(visHp);

      // Show hit/miss splat on each new swing
      if (lastSwingRef.current >= 0 && totalSwingsDone > lastSwingRef.current) {
        const isHit    = Math.random() < hitChance;
        const dmgRange = computeDamageRange(equippedWeapon);
        const splatDmg = isHit
          ? Math.floor(Math.random() * (dmgRange.max - dmgRange.min + 1)) + dmgRange.min
          : 0;
        setSplat({ key: totalSwingsDone, type: isHit ? 'hit' : 'miss', dmg: splatDmg });
        clearTimeout(splatTimer.current);
        splatTimer.current = setTimeout(() => setSplat(null), 900);
      }
      lastSwingRef.current = totalSwingsDone;
    }

    update();
    timerRef.current = setInterval(update, 100);
    return () => { clearInterval(timerRef.current); clearTimeout(splatTimer.current); };
  }, [isCombatActive, activeMonster, currentAction, equippedWeapon, playerAttackLevel]);

  async function handleStart(monsterId) {
    setError('');
    try { await startAction('combat', monsterId); onActionChange(); }
    catch (err) { setError(err.message); }
  }

  async function handleStop() {
    setError('');
    try { await stopAction(); onActionChange(); }
    catch (err) { setError(err.message); }
  }

  const playerHp    = playerData?.hitpoints    || 10;
  const playerMaxHp = playerData?.maxHitpoints || 10;
  const playerHpPct = Math.floor((playerHp / playerMaxHp) * 100);

  const weaponTypeDef = equippedWeapon ? WEAPON_TYPES[equippedWeapon.weaponType] : null;
  const dmgRange      = equippedWeapon ? computeDamageRange(equippedWeapon) : null;
  const killSec       = activeMonster
    ? computeKillTime(activeMonster.hp, activeMonster.defence, equippedWeapon, playerAttackLevel).toFixed(1)
    : null;
  const hitChancePct = activeMonster
    ? Math.round(computeHitChance(playerAttackLevel, activeMonster.defence) * 100)
    : null;

  return (
    <div className="panel combat-panel">
      <h3 className="panel-title">Combat</h3>

      {error && <div className="action-error">{error}</div>}

      {/* ── Weapon readout ── */}
      {equippedWeapon ? (
        <div className="combat-weapon-bar">
          <span className="combat-weapon-name">
            {weaponTypeDef?.name} <span className="combat-weapon-lv">Lv {equippedWeapon.levelTier}</span>
          </span>
          <span className={`rarity-badge rarity-badge--${equippedWeapon.rarity}`}>
            {equippedWeapon.rarity}
          </span>
          {equippedWeapon.shine && (
            <span className={`shine-badge shine-badge--${equippedWeapon.shine}`}>
              {equippedWeapon.shine}
            </span>
          )}
          <span className="combat-weapon-dmg">
            {dmgRange.min}–{dmgRange.max} dmg / {equippedWeapon.attackSpeed}s
          </span>
        </div>
      ) : (
        <div className="combat-weapon-bar combat-weapon-bar--fists">
          ⚠️ No weapon — fighting bare-handed
        </div>
      )}

      {/* ── Player HP ── */}
      <div className="hp-display">
        <span className="hp-label">Your HP</span>
        <div className="hp-bar">
          <div className="hp-fill player-hp" style={{ width: `${playerHpPct}%` }} />
        </div>
        <span className="hp-numbers">{playerHp}/{playerMaxHp}</span>
      </div>

      {/* ── Active fight ── */}
      {isCombatActive && activeMonster && (
        <div className="combat-active">

          {/* Hit / miss splat */}
          {splat && (
            <div key={splat.key} className={`combat-splat combat-splat--${splat.type}`}>
              {splat.type === 'miss' ? 'MISS' : `-${splat.dmg}`}
            </div>
          )}

          <div className="hp-display">
            <span className="hp-label">{activeMonster.name} HP</span>
            <div className="hp-bar">
              <div
                className="hp-fill enemy-hp"
                style={{ width: `${Math.floor(((enemyHp ?? activeMonster.hp) / activeMonster.hp) * 100)}%` }}
              />
            </div>
            <span className="hp-numbers">{enemyHp ?? activeMonster.hp}/{activeMonster.hp}</span>
          </div>

          <div className="progress-bar combat-progress">
            <div className="progress-fill" style={{ width: `${swingProgress}%` }} />
            <span className="progress-text">{swingProgress}%</span>
          </div>

          <div className="combat-stats-row">
            <span>⚔️ ATK {activeMonster.attack}</span>
            <span>💪 STR {activeMonster.strength}</span>
            <span>🛡️ DEF {activeMonster.defence}</span>
            <span className="combat-accuracy">🎯 {hitChancePct}%</span>
            <span className="combat-killtime">~{killSec}s/kill</span>
            <span>+{activeMonster.xp} XP</span>
          </div>

          <button className="btn-stop" onClick={handleStop}>Flee</button>
        </div>
      )}

      {/* ── Monster list ── */}
      <div className="monster-list">
        {MONSTERS.map(monster => {
          const active    = isCombatActive && currentAction?.actionTarget === monster.id;
          const kt        = computeKillTime(monster.hp, monster.defence, equippedWeapon, playerAttackLevel).toFixed(1);
          const xpPerHour = Math.round((monster.xp / parseFloat(kt)) * 3600);
          const kph       = (xpPerHour / 1000).toFixed(1);
          return (
            <button
              key={monster.id}
              className={`monster-item ${active ? 'active' : ''}`}
              onClick={() => handleStart(monster.id)}
            >
              <span className="monster-indicator">{active ? '⚔️' : '☠️'}</span>
              <div className="monster-info">
                <span className="monster-name">{monster.name}</span>
                <span className="monster-stats">
                  HP:{monster.hp} · {monster.goldMin}–{monster.goldMax}gp · +{monster.xp}xp
                </span>
              </div>
              <div className="monster-rates">
                <span className="monster-xphr">{kph}k xp/hr</span>
                <span className="monster-kt">~{kt}s/kill</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
