'use strict';

/**
 * Mulberry32 — fast, seedable 32-bit PRNG.
 * Returns a function that produces floats in [0, 1).
 */
function mulberry32(seed) {
  let s = seed | 0;
  return function rand() {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

/**
 * Create a seeded RNG from an arbitrary string.
 * Hashes the string into a 32-bit integer via djb2.
 */
function seededRng(seedString) {
  let hash = 5381;
  for (let i = 0; i < seedString.length; i++) {
    hash = (Math.imul(hash, 33) ^ seedString.charCodeAt(i)) | 0;
  }
  return mulberry32(hash);
}

/**
 * Production RNG: plain Math.random (non-reproducible).
 */
function productionRng() {
  return Math.random;
}

module.exports = { mulberry32, seededRng, productionRng };
