// Version: 2.15.0 | Last Modified: 2026-12-03 23:20 HKT | Build: 20261205_1125 | v2.15.0 (20261205_1125): POD2B-2301 1-Tap Photo Retake Pill (🔄 Retake), POD2B-2302 Nearby Spots Summary Badge (📍 2 Parks • 1 Cafe • 1 Art), POD2B-2303 Mascot Vault Empty-State Prompt (Snap 1st Spot! + 📸 Snap Now), POD2B-2304/2305 Automated Gate | v2.15.0 (20261205_1125): POD2B-2401 1-Tap City Quick-Jump Chips (🇭🇰 HK, 🇯🇵 Tokyo, 🇺🇸 NYC, 🇬🇧 London), POD2B-2402 SpotCard Collectible Stamp Badge (🏅 Pip Stamp), POD2B-2403 Mascot Distance Hint Pill (🚶 65m away), POD2B-2404/2405 Automated Gate | v2.15.0 (20261205_1125): POD2B-HOTFIX-01 (P0-20261205-01 mascotCoStarId fix), POD2B-2501 1-Tap Weekend Walk Filter Chip (🚶 Weekend), POD2B-2502 1-Tap Zero-PII Spot Share Summary (📤 Share Spot), POD2B-2503/2504 Node VM initApp() E2E Gate
// Module: js/audioSynth.js — Zero-Asset Web Audio API Synth Cues & Zero-Network Proximity Chime (<=200m) with Soft Gain Limiter (Aria Vance-Sato 14 & Kai Lindqvist 17)
(function (global) {
  'use strict';
  let audioCtx = null;
  let muted = false;
  let proximityChimeEnabled = true;

  function ensureCtx() {
    if (muted) return null;
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      try { audioCtx = new Ctx(); } catch (_e) { return null; }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playCue(cueName = 'tap') {
    if (muted) return { ok: true, muted: true, cue: cueName, zeroNetwork: true };
    const ctx = ensureCtx();
    if (!ctx) return { ok: true, muted: false, headless: true, cue: cueName, zeroNetwork: true };
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, now);
      if (cueName === 'unlock') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.30);
      } else if (cueName === 'shutter') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.09);
      } else if (cueName === 'proximity_chime') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880.0, now + 0.07);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.22);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.06);
      }
      return { ok: true, muted: false, cue: cueName, zeroNetwork: true };
    } catch (_err) {
      return { ok: true, muted: false, cue: cueName, zeroNetwork: true };
    }
  }

  // POD2B-1902: Optional Zero-Network WebAudio Proximity Chime (🔔 Chime within <=200m walking range)
  function setProximityChimeEnabled(flag) {
    proximityChimeEnabled = Boolean(flag);
    return proximityChimeEnabled;
  }

  function isProximityChimeEnabled() {
    return proximityChimeEnabled;
  }

  function playProximityChimeIfInRange(distanceMeters = 55, maxWalkMeters = 200) {
    const clampedMax = Math.min(200, Math.max(50, Number(maxWalkMeters) || 200));
    const dist = Math.max(0, Math.round(Number(distanceMeters) || 55));
    const inRange = dist <= clampedMax;
    if (!inRange || !proximityChimeEnabled || muted) {
      return {
        ok: true,
        chimePlayed: false,
        inRange,
        distanceMeters: dist,
        maxWalkMeters: clampedMax,
        muted,
        proximityChimeEnabled,
        zeroNetwork: true,
        zeroPii: true,
      };
    }
    const cueRes = playCue('proximity_chime');
    return {
      ok: true,
      chimePlayed: Boolean(cueRes && cueRes.ok && !cueRes.muted),
      inRange: true,
      distanceMeters: dist,
      maxWalkMeters: clampedMax,
      muted: false,
      proximityChimeEnabled: true,
      zeroNetwork: true,
      zeroPii: true,
    };
  }

  function setMuted(flag) { muted = Boolean(flag); return muted; }
  function isMuted() { return muted; }

  global.SpotAudio = Object.freeze({
    playCue,
    setMuted,
    isMuted,
    setProximityChimeEnabled,
    isProximityChimeEnabled,
    playProximityChimeIfInRange,
  });
})(typeof window !== 'undefined' ? window : globalThis);
