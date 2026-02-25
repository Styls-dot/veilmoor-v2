import React, { useState, useEffect, useRef } from 'react';
import { ITEMS, WEAPON_TYPES, RARITY_WEIGHT, SHINE_WEIGHT, computeDamageRange, computeWeaponDPS, computeKillTime } from '../game/gameData';
import { equipItem, unequipItem } from '../api/api';

// ── Static data ────────────────────────────────────────────────────────────

const SVG_ITEMS = new Set([
  'copper_ore', 'tin_ore', 'iron_ore', 'silver_ore', 'coal',
  'gold_ore', 'ashveil_ore', 'thornite_ore', 'morvite_ore',
  'voidstone_ore', 'veil_crystal',
]);

const STACKABLE_ICONS = {
  oak_logs:    '🪵',
  willow_logs: '🌿',
  raw_shrimps: '🦐',
  raw_trout:   '🐟',
  shrimps:     '🍤',
  trout:       '🍣',
  bronze_bar:  '🟫',
  iron_bar:    '⬛',
};

const WEAPON_ICONS = {
  dagger: '/items/dagger.svg',
  sword:  '/items/sword.svg',
  spear:  '/items/spear.svg',
};

const STACKABLE_SORT = [
  'veil_crystal',
  'voidstone_ore', 'morvite_ore', 'thornite_ore', 'ashveil_ore',
  'gold_ore', 'silver_ore', 'coal', 'iron_ore', 'tin_ore', 'copper_ore',
  'willow_logs', 'oak_logs',
  'trout', 'raw_trout', 'shrimps', 'raw_shrimps',
  'iron_bar', 'bronze_bar',
];

// Equipment slots — weapon is active; armor slots locked for V1
const EQUIP_SLOTS = [
  { slot: 'weapon', label: 'Weapon' },
  { slot: 'head',   label: 'Head',   locked: true },
  { slot: 'chest',  label: 'Chest',  locked: true },
  { slot: 'legs',   label: 'Legs',   locked: true },
  { slot: 'boots',  label: 'Boots',  locked: true },
  { slot: 'hands',  label: 'Hands',  locked: true },
];

// ── Sort helpers ───────────────────────────────────────────────────────────

function sortStackable(inventory) {
  return [...inventory].sort((a, b) => {
    const ai = STACKABLE_SORT.indexOf(a.itemId);
    const bi = STACKABLE_SORT.indexOf(b.itemId);
    if (ai === -1 && bi === -1) return a.itemId.localeCompare(b.itemId);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

function sortWeapons(weapons) {
  return [...weapons].sort((a, b) => {
    const rd = (RARITY_WEIGHT[b.rarity] || 0) - (RARITY_WEIGHT[a.rarity] || 0);
    if (rd !== 0) return rd;
    const sd = (SHINE_WEIGHT[b.shine] || 0) - (SHINE_WEIGHT[a.shine] || 0);
    if (sd !== 0) return sd;
    const ld = b.levelTier - a.levelTier;
    if (ld !== 0) return ld;
    return a.weaponType.localeCompare(b.weaponType);
  });
}

// ── Shared sub-components ─────────────────────────────────────────────────

function ItemIcon({ itemId }) {
  if (SVG_ITEMS.has(itemId)) {
    return <img src={`/items/${itemId}.svg`} className="item-icon-img" alt="" />;
  }
  return <span className="item-icon">{STACKABLE_ICONS[itemId] || '📦'}</span>;
}

function WeaponIcon({ weaponType, className = 'item-icon-img' }) {
  const src = WEAPON_ICONS[weaponType];
  if (src) return <img src={src} className={className} alt="" />;
  return <span className="item-icon">⚔️</span>;
}

function RarityBadge({ rarity }) {
  return <span className={`rarity-badge rarity-badge--${rarity}`}>{rarity}</span>;
}

function ShineBadge({ shine }) {
  if (!shine) return null;
  return <span className={`shine-badge shine-badge--${shine}`}>{shine}</span>;
}

// ── Weapon tooltip ─────────────────────────────────────────────────────────

function WeaponTooltip({ weapon, pos }) {
  if (!weapon) return null;
  const typeDef = WEAPON_TYPES[weapon.weaponType];
  const dmg     = computeDamageRange(weapon);
  const dps     = computeWeaponDPS(weapon).toFixed(1);
  return (
    <div className="weapon-tooltip" style={{ left: pos.x + 16, top: pos.y - 10 }}>
      <div className="wt-header">
        <span className="wt-name">{typeDef?.name || weapon.weaponType}</span>
        <span className="wt-level">Lv {weapon.levelTier}–{weapon.maxLevel}</span>
      </div>
      <div className="wt-badges">
        <RarityBadge rarity={weapon.rarity} />
        {weapon.shine && <ShineBadge shine={weapon.shine} />}
      </div>
      <div className="wt-divider" />
      <div className="wt-stat"><span>Damage</span><span>{dmg.min}–{dmg.max} per swing</span></div>
      <div className="wt-stat"><span>Speed</span><span>{weapon.attackSpeed}s / swing</span></div>
      <div className="wt-stat"><span>DPS</span><span>{dps}</span></div>
    </div>
  );
}

// ── Activity log helpers ───────────────────────────────────────────────────

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 5)  return 'now';
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
}

// ── Tab: Gear ─────────────────────────────────────────────────────────────

function GearTab({ equippedWeapon, onUnequip, busy, onTipEnter, onTipMove, onTipLeave }) {
  return (
    <div className="gear-tab">
      <div className="gear-slots-grid">
        {EQUIP_SLOTS.map(slotDef => {
          if (slotDef.locked) {
            return (
              <div key={slotDef.slot} className="equip-slot equip-slot--locked" title="Coming soon">
                <span className="equip-slot-label">{slotDef.label}</span>
                <span className="equip-slot-lock">🔒</span>
              </div>
            );
          }

          if (slotDef.slot === 'weapon' && equippedWeapon) {
            const typeDef    = WEAPON_TYPES[equippedWeapon.weaponType];
            const shineClass = equippedWeapon.shine ? ` shine-item--${equippedWeapon.shine}` : '';
            return (
              <div
                key={slotDef.slot}
                className={`equip-slot equip-slot--occupied equip-slot--weapon-${equippedWeapon.rarity}${shineClass}`}
                onClick={!busy ? onUnequip : undefined}
                onMouseEnter={e => onTipEnter(equippedWeapon, e)}
                onMouseMove={onTipMove}
                onMouseLeave={onTipLeave}
                title="Click to unequip"
              >
                <span className="equip-slot-label">{slotDef.label}</span>
                <WeaponIcon weaponType={equippedWeapon.weaponType} className="equip-slot-icon" />
                <span className="equip-slot-name">{typeDef?.name || equippedWeapon.weaponType}</span>
                <span className="equip-slot-tier">Lv {equippedWeapon.levelTier}</span>
                <span className="equip-slot-badges">
                  <RarityBadge rarity={equippedWeapon.rarity} />
                  <ShineBadge  shine={equippedWeapon.shine} />
                </span>
              </div>
            );
          }

          return (
            <div key={slotDef.slot} className="equip-slot equip-slot--empty">
              <span className="equip-slot-label">{slotDef.label}</span>
              <span className="equip-slot-placeholder">—</span>
            </div>
          );
        })}
      </div>

      {!equippedWeapon && (
        <p className="gear-hint">No weapon equipped. Go to the Weapons tab to equip one.</p>
      )}

      {equippedWeapon && (() => {
        const dmg = computeDamageRange(equippedWeapon);
        return (
          <div className="gear-equipped-detail">
            <div className="ged-row">
              <span className="ged-label">Damage</span>
              <span className="ged-value ged-damage">{dmg.min}–{dmg.max} per swing</span>
            </div>
            <div className="ged-row">
              <span className="ged-label">Speed</span>
              <span className="ged-value">{equippedWeapon.attackSpeed}s / swing</span>
            </div>
            <div className="ged-row">
              <span className="ged-label">Level</span>
              <span className="ged-value">{equippedWeapon.minLevel}–{equippedWeapon.maxLevel}</span>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ── Tab: Weapons ──────────────────────────────────────────────────────────

function WeaponsTab({ weapons, equippedWeapon, onEquip, busy, onTipEnter, onTipMove, onTipLeave }) {
  const sorted = sortWeapons(weapons || []);

  if (sorted.length === 0) {
    return <p className="inv-empty">No weapons yet. Kill monsters to find some.</p>;
  }

  return (
    <div className="weapons-tab">
      {sorted.map(w => {
        const typeDef    = WEAPON_TYPES[w.weaponType];
        const isEquipped = equippedWeapon?.id === w.id;
        const dmg        = computeDamageRange(w);
        const shineClass = w.shine ? `shine-item--${w.shine}` : '';
        return (
          <div
            key={w.id}
            className={[
              'inventory-item',
              'inventory-item--weapon',
              `inventory-item--weapon-${w.rarity}`,
              shineClass,
              isEquipped ? 'inventory-item--equipped' : '',
            ].filter(Boolean).join(' ')}
            onClick={() => !isEquipped && !busy && onEquip(w.id)}
            onMouseEnter={e => onTipEnter(w, e)}
            onMouseMove={onTipMove}
            onMouseLeave={onTipLeave}
            title={isEquipped ? 'Currently equipped' : 'Click to equip'}
          >
            <WeaponIcon weaponType={w.weaponType} />
            <span className="weapon-item-body">
              <span className="item-name">
                {typeDef?.name || w.weaponType}{' '}
                <span className="weapon-level">(Lv {w.levelTier})</span>
              </span>
              <span className="weapon-badges">
                <RarityBadge rarity={w.rarity} />
                <ShineBadge  shine={w.shine} />
              </span>
            </span>
            <span className="weapon-dmg-col">
              <span className="weapon-dmg">{dmg.min}–{dmg.max}</span>
              <span className="weapon-speed">{w.attackSpeed}s</span>
            </span>
            {isEquipped && <span className="weapon-equipped-tag">EQ</span>}
          </div>
        );
      })}
    </div>
  );
}

// ── Tab: Items ────────────────────────────────────────────────────────────

function ItemsTab({ inventory }) {
  const sorted = sortStackable(inventory || []);

  if (sorted.length === 0) {
    return <p className="inv-empty">Your bag is empty.</p>;
  }

  return (
    <div className="inventory-list">
      {sorted.map(item => {
        const isCrystal = ITEMS[item.itemId]?.crystal === true;
        return (
          <div
            key={item.itemId}
            className={`inventory-item ${isCrystal ? 'inventory-item--crystal' : ''}`}
          >
            <ItemIcon itemId={item.itemId} />
            <span className="item-name">{item.name}</span>
            <span className="item-qty">x{item.quantity.toLocaleString()}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── Tab: Log ──────────────────────────────────────────────────────────────

function LogTab({ entries }) {
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [entries?.length]);

  if (!entries || entries.length === 0) {
    return <p className="inv-empty">No activity yet.</p>;
  }

  return (
    <div className="log-tab-list" ref={listRef}>
      {entries.map(e => (
        <div key={e.id} className={`activity-entry activity-entry--${e.type}`}>
          <span className="activity-msg">{e.msg}</span>
          <span className="activity-time">{timeAgo(e.ts)}</span>
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────

const TABS = [
  { id: 'gear',    label: 'Gear' },
  { id: 'weapons', label: 'Weapons' },
  { id: 'items',   label: 'Items' },
  { id: 'log',     label: 'Log' },
];

export default function InventoryPanel({ inventory, weapons, equipped, activityLog, onRefresh }) {
  const [activeTab, setActiveTab] = useState('gear');
  const [busy, setBusy]           = useState(false);
  const [tipWeapon, setTipWeapon] = useState(null);
  const [tipPos, setTipPos]       = useState({ x: 0, y: 0 });

  const equippedWeapon = equipped?.weapon || null;
  const weaponCount    = weapons?.length  || 0;
  const itemCount      = inventory?.length || 0;

  function handleTipEnter(weapon, e) {
    setTipWeapon(weapon);
    setTipPos({ x: e.clientX, y: e.clientY });
  }
  function handleTipMove(e) {
    setTipPos({ x: e.clientX, y: e.clientY });
  }
  function handleTipLeave() {
    setTipWeapon(null);
  }

  async function handleEquip(weaponId) {
    if (busy) return;
    setBusy(true);
    try {
      await equipItem('weapon', weaponId);
      await onRefresh();
    } catch (e) {
      console.error('[InventoryPanel] equip failed:', e);
    } finally {
      setBusy(false);
    }
  }

  async function handleUnequip() {
    if (busy) return;
    setBusy(true);
    try {
      await unequipItem('weapon');
      await onRefresh();
    } catch (e) {
      console.error('[InventoryPanel] unequip failed:', e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel inventory-panel">

      {/* ── Tab bar ── */}
      <div className="inv-tabs">
        {TABS.map(tab => {
          const count = tab.id === 'weapons' ? weaponCount
                      : tab.id === 'items'   ? itemCount
                      : 0;
          return (
            <button
              key={tab.id}
              className={`inv-tab ${activeTab === tab.id ? 'inv-tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {count > 0 && <span className="inv-tab-badge">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* ── Tab content ── */}
      <div className="inv-tab-content">
        {activeTab === 'gear'    && (
          <GearTab
            equippedWeapon={equippedWeapon}
            onUnequip={handleUnequip}
            busy={busy}
            onTipEnter={handleTipEnter}
            onTipMove={handleTipMove}
            onTipLeave={handleTipLeave}
          />
        )}
        {activeTab === 'weapons' && (
          <WeaponsTab
            weapons={weapons}
            equippedWeapon={equippedWeapon}
            onEquip={handleEquip}
            busy={busy}
            onTipEnter={handleTipEnter}
            onTipMove={handleTipMove}
            onTipLeave={handleTipLeave}
          />
        )}
        {activeTab === 'items'   && <ItemsTab inventory={inventory} />}
        {activeTab === 'log'     && <LogTab entries={activityLog} />}
      </div>

      {/* ── Weapon tooltip (fixed, above everything) ── */}
      <WeaponTooltip weapon={tipWeapon} pos={tipPos} />
    </div>
  );
}
