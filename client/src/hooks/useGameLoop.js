import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchPlayer, fetchInventory } from '../api/api';
import { ITEMS, RARITY_WEIGHT, WEAPON_TYPES } from '../game/gameData';

const POLL_INTERVAL = 2000;
const LOG_MAX = 60;

// Log/notification type for a weapon based on rarity
function weaponLogType(rarity) {
  const w = RARITY_WEIGHT[rarity] || 1;
  if (w >= 4) return 'crystal';    // legendary+ → gold highlight
  if (w >= 3) return 'weapon-epic';
  if (w >= 2) return 'weapon-rare';
  return 'item';
}

function formatWeaponMsg(w) {
  const name     = WEAPON_TYPES[w.weaponType]?.name || w.weaponType;
  const shineTag = w.shine ? `, ${w.shine}` : '';
  return `+1 ${name} (Lv ${w.levelTier}) [${w.rarity}${shineTag}]`;
}

export function useGameLoop(isAuthenticated) {
  const [playerData, setPlayerData]       = useState(null);
  const [inventory, setInventory]         = useState([]);
  const [weapons, setWeapons]             = useState([]);
  const [equipped, setEquipped]           = useState({ weapon: null });
  const [notifications, setNotifications] = useState([]);
  const [activityLog, setActivityLog]     = useState([]);
  const [error, setError]                 = useState(null);

  const prevSkillsRef    = useRef({});
  const prevInventoryRef = useRef({});
  const prevWeaponIdsRef = useRef(new Set());
  const initializedRef   = useRef(false);
  const intervalRef      = useRef(null);

  const addNotification = useCallback((msg, type = 'default') => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { id, msg, type }]);
    const ttl = type === 'crystal' ? 5000 : type === 'levelup' ? 4000 : 3000;
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), ttl);
  }, []);

  const pushLog = useCallback((msg, type = 'item') => {
    const entry = { id: Date.now() + Math.random(), msg, type, ts: Date.now() };
    setActivityLog(prev => [entry, ...prev].slice(0, LOG_MAX));
  }, []);

  const poll = useCallback(async () => {
    try {
      const [player, inv] = await Promise.all([fetchPlayer(), fetchInventory()]);

      // ── Level-up detection ─────────────────────────────────────
      const prevSkills = prevSkillsRef.current;
      if (player.skills) {
        for (const [skill, data] of Object.entries(player.skills)) {
          const prevLevel = prevSkills[skill];
          if (prevLevel && data.level > prevLevel) {
            const msg = `Level up! ${skill.charAt(0).toUpperCase() + skill.slice(1)} → ${data.level}`;
            addNotification(msg, 'levelup');
            pushLog(msg, 'levelup');
          }
        }
        prevSkillsRef.current = Object.fromEntries(
          Object.entries(player.skills).map(([k, v]) => [k, v.level])
        );
      }

      // ── Stackable inventory diff ───────────────────────────────
      const newInvMap = {};
      for (const item of (inv.inventory || [])) newInvMap[item.itemId] = item;

      if (initializedRef.current) {
        for (const [itemId, item] of Object.entries(newInvMap)) {
          const prevQty = prevInventoryRef.current[itemId]?.quantity || 0;
          const gained  = item.quantity - prevQty;
          if (gained > 0) {
            const isCrystal = ITEMS[itemId]?.crystal === true;
            if (isCrystal) {
              const msg = `✨ ${item.name} found!`;
              addNotification(msg, 'crystal');
              pushLog(msg, 'crystal');
            } else {
              pushLog(`+${gained} ${item.name}`, 'item');
            }
          }
        }
      }

      // ── Weapon instance diff ───────────────────────────────────
      const newWeapons   = inv.weapons || [];
      const newWeaponIds = new Set(newWeapons.map(w => w.id));

      if (initializedRef.current) {
        for (const w of newWeapons) {
          if (!prevWeaponIdsRef.current.has(w.id)) {
            const msg  = formatWeaponMsg(w);
            const type = weaponLogType(w.rarity);
            pushLog(msg, type);
            if (RARITY_WEIGHT[w.rarity] >= 3) addNotification(msg, type);
          }
        }
      }

      prevInventoryRef.current = newInvMap;
      prevWeaponIdsRef.current = newWeaponIds;
      initializedRef.current   = true;

      setPlayerData(player);
      setInventory(inv.inventory || []);
      setWeapons(newWeapons);
      setEquipped(inv.equipped || { weapon: null });
      setError(null);
    } catch (err) {
      if (err.message === 'Invalid or expired token') {
        setError('Session expired. Please log in again.');
      }
    }
  }, [addNotification, pushLog]);

  useEffect(() => {
    if (!isAuthenticated) {
      setPlayerData(null);
      setInventory([]);
      setWeapons([]);
      setEquipped({ weapon: null });
      setActivityLog([]);
      initializedRef.current   = false;
      prevInventoryRef.current = {};
      prevWeaponIdsRef.current = new Set();
      prevSkillsRef.current    = {};
      clearInterval(intervalRef.current);
      return;
    }
    poll();
    intervalRef.current = setInterval(poll, POLL_INTERVAL);
    return () => clearInterval(intervalRef.current);
  }, [isAuthenticated, poll]);

  return { playerData, inventory, weapons, equipped, notifications, activityLog, error, refresh: poll };
}
