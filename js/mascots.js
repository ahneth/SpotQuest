// Version: 2.15.0 | Last Modified: 2026-12-03 23:20 HKT | Build: 20261205_1125 | v2.15.0 (20261205_1125): POD2B-2301 1-Tap Photo Retake Pill (🔄 Retake), POD2B-2302 Nearby Spots Summary Badge (📍 2 Parks • 1 Cafe • 1 Art), POD2B-2303 Mascot Vault Empty-State Prompt (Snap 1st Spot! + 📸 Snap Now), POD2B-2304/2305 Automated Gate | v2.15.0 (20261205_1125): POD2B-2401 1-Tap City Quick-Jump Chips (🇭🇰 HK, 🇯🇵 Tokyo, 🇺🇸 NYC, 🇬🇧 London), POD2B-2402 SpotCard Collectible Stamp Badge (🏅 Pip Stamp), POD2B-2403 Mascot Distance Hint Pill (🚶 65m away), POD2B-2404/2405 Automated Gate | v2.15.0 (20261205_1125): POD2B-HOTFIX-01 (P0-20261205-01 mascotCoStarId fix), POD2B-2501 1-Tap Weekend Walk Filter Chip (🚶 Weekend), POD2B-2502 1-Tap Zero-PII Spot Share Summary (📤 Share Spot), POD2B-2503/2504 Node VM initApp() E2E Gate
// Module: js/mascots.js — Shared NetHustle Chibi-Vector Neon Pop Cartoon Mascots (Pip-Bolt, Snap-Mochi, Neon-Kitsune, Captain Atlas) per FD-P0-20261127-01, FD-P0-20261128-01 & POD2B-1101 (Aria Vance-Sato 14, Elena Park 16 & Kai Lindqvist 17)
(function (global) {
  'use strict';

  const CAST = Object.freeze({
    pip: Object.freeze({
      id: 'pip',
      name: 'Pip-Bolt',
      shortName: 'Pip',
      emoji: '⚡',
      archetype: 'The Hype Referee & Trail Spark',
      primaryColor: '#38bdf8',
      accentColor: '#facc15',
      cheekColor: '#fb7185',
      outlineColor: '#0f172a',
      defaultExpression: 'hyped',
      catchphrase: "Golden hour's glowing—let's walk <=200m and stamp your SpotCard!",
      stepRole: 'Step 2 Golden-Hour & 3x3 Bingo Hype Spark',
    }),
    mochi: Object.freeze({
      id: 'mochi',
      name: 'Snap-Mochi',
      shortName: 'Mochi',
      emoji: '📸',
      archetype: 'The Cozy Explorer & Crowd Analyst',
      primaryColor: '#f8fafc',
      accentColor: '#34d399',
      cheekColor: '#f472b6',
      outlineColor: '#0f172a',
      defaultExpression: 'happy',
      catchphrase: '200m away—easy stroll, cute snap! Pick a walk mood below!',
      stepRole: 'Step 1 <=200m Mini-Mission Guide & AR Co-Star',
    }),
    kitsune: Object.freeze({
      id: 'kitsune',
      name: 'Neon-Kitsune',
      shortName: 'Kitsune',
      emoji: '🦊',
      archetype: 'The Upset & Secret-Spot Trickster',
      primaryColor: '#a855f7',
      accentColor: '#ec4899',
      cheekColor: '#22d3ee',
      outlineColor: '#0f172a',
      defaultExpression: 'smirk',
      catchphrase: 'Night neon & covered arcades unlocked—show me your best angle!',
      stepRole: 'Night Neon Mood & Friend Code Crew Trickster',
    }),
    atlas: Object.freeze({
      id: 'atlas',
      name: 'Captain Atlas',
      shortName: 'Atlas',
      emoji: '🐢',
      archetype: 'The Chill Pacekeeper & Trophy Keeper',
      primaryColor: '#14b8a6',
      accentColor: '#f59e0b',
      cheekColor: '#38bdf8',
      outlineColor: '#0f172a',
      defaultExpression: 'proud',
      catchphrase: 'Public spots only, stay safe & say hi in the 300m Lounge!',
      stepRole: 'Step 3 Lounge Guardian & Step 4 Passport / 7-Day Streak Keeper',
    }),
  });

  const DIALOGUE_LINES = Object.freeze({
    minimal_step1: 'Tap map or pin to snap!',
    minimal_step2: 'Pick a sticker & hit Snap!',
    minimal_step3: '300m fuzzy zone—say hi!',
    minimal_step4: '7-day walk streak glowing!',
    pip: Object.freeze({
      default: "⚡ Pip-Bolt: Golden hour's glowing—let's walk <=200m and light up your 3x3 Bingo!",
      step1: '⚡ Pip-Bolt: Tap any <=200m pin or filter by Night Neon to spark an instant XP run!',
      step2: '⚡ Pip-Bolt: I am right on your AR Viewfinder! Snap now for +XP and Zero-EXIF safety!',
      step3: '⚡ Pip-Bolt: Spin an icebreaker or send a Nearby Wave to your 300m neighborhood crew!',
      step4: '⚡ Pip-Bolt: Stamp your 3x3 Neighborhood Bingo squares and export your PNG!',
    }),
    mochi: Object.freeze({
      default: '📸 Snap-Mochi: 200m away—easy stroll, cute snap! Zero tutorials needed!',
      step1: '📸 Snap-Mochi: Everything on this map is a gentle <=200m walk right outside your door!',
      step2: '📸 Snap-Mochi: Say cheese! My Mochi AR Co-Star sticker is posed on your Polaroid!',
      step3: '📸 Snap-Mochi: Cozy 300m Lounge unlocked—exchange FNV-1a Friend Codes with zero PII!',
      step4: '📸 Snap-Mochi: All your Zero-EXIF Polaroids live safely in your 12-slot offline gallery!',
    }),
    kitsune: Object.freeze({
      default: '🦊 Neon-Kitsune: Night neon unlocked—show me your secret architectural angle!',
      step1: '🦊 Neon-Kitsune: Try the Night Neon or Covered Rain-Safe filter for hidden <=200m gems!',
      step2: '🦊 Neon-Kitsune: Star shades on! Slap on the Cyber Glow or Rain-Day Arcade AR frame!',
      step3: '🦊 Neon-Kitsune: Scan or copy your zone Friend Code to rank up on the Crew Leaderboard!',
      step4: '🦊 Neon-Kitsune: Check out your Crew Leaderboard and 3x3 Bingo lines—pure neon flex!',
    }),
    atlas: Object.freeze({
      default: '🐢 Captain Atlas: Public spots only, stay safe, keep your 7-day walk streak alive!',
      step1: '🐢 Captain Atlas: Green 200m walking ring active—safe public parks and plazas only!',
      step2: '🐢 Captain Atlas: Every photo is redrawn on Canvas to strip 100% of raw EXIF & GPS data!',
      step3: '🐢 Captain Atlas: Your chat room is quantized to a 300m zone—phone numbers auto-blocked!',
      step4: '🐢 Captain Atlas: 7-Day Exploration Streak and Walking Distance Meter tracked 100% on-device!',
    }),
  });

  function getMascot(characterId = 'mochi') {
    const key = String(characterId || 'mochi').toLowerCase();
    return CAST[key] || CAST.mochi;
  }

  function listCast() {
    return [CAST.pip, CAST.mochi, CAST.kitsune, CAST.atlas];
  }

  function renderMascotSvg(characterId = 'mochi', expression = 'happy', sizePx = 76) {
    const m = getMascot(characterId);
    const sz = Math.max(32, Math.min(160, Number(sizePx) || 76));
    const expr = String(expression || m.defaultExpression).replace(/[^a-z_]/gi, '');

    let characterArt = '';
    if (m.id === 'pip') {
      characterArt =
        '<polygon points="88,78 112,62 98,88 115,84 86,102" fill="#facc15" stroke="#0f172a" stroke-width="3"/>' +
        '<polygon points="24,42 16,14 44,30" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>' +
        '<polygon points="96,42 104,14 76,30" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>' +
        '<line x1="60" y1="22" x2="60" y2="8" stroke="#0f172a" stroke-width="3"/>' +
        '<circle cx="60" cy="8" r="5" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>' +
        '<rect x="24" y="26" width="72" height="68" rx="34" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/>' +
        '<path d="M20,56 A40,36 0 0,1 100,56" fill="none" stroke="#facc15" stroke-width="5"/>' +
        '<rect x="14" y="48" width="12" height="22" rx="6" fill="#facc15" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="94" y="48" width="12" height="22" rx="6" fill="#facc15" stroke="#0f172a" stroke-width="3"/>';
    } else if (m.id === 'mochi') {
      characterArt =
        '<circle cx="34" cy="34" r="14" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>' +
        '<circle cx="86" cy="34" r="14" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="24" y="30" width="72" height="66" rx="33" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>' +
        '<path d="M18,38 Q60,12 102,38 L94,44 Q60,26 26,44 Z" fill="#34d399" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="46" y="84" width="28" height="18" rx="5" fill="#f472b6" stroke="#0f172a" stroke-width="2.5"/>' +
        '<circle cx="60" cy="93" r="5" fill="#38bdf8" stroke="#0f172a" stroke-width="2"/>';
    } else if (m.id === 'kitsune') {
      characterArt =
        '<path d="M86,84 Q116,58 108,92 Q118,82 94,104 Z" fill="#ec4899" stroke="#0f172a" stroke-width="3"/>' +
        '<polygon points="24,46 12,10 46,28" fill="#a855f7" stroke="#0f172a" stroke-width="3"/>' +
        '<polygon points="96,46 108,10 74,28" fill="#a855f7" stroke="#0f172a" stroke-width="3"/>' +
        '<polygon points="28,42 18,18 42,30" fill="#ec4899"/>' +
        '<polygon points="92,42 102,18 78,30" fill="#ec4899"/>' +
        '<rect x="25" y="28" width="70" height="66" rx="32" fill="#a855f7" stroke="#0f172a" stroke-width="3"/>' +
        '<polygon points="32,46 42,38 52,46 48,58 36,58" fill="#22d3ee" stroke="#0f172a" stroke-width="2.5"/>' +
        '<polygon points="68,46 78,38 88,46 84,58 72,58" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>' +
        '<line x1="52" y1="48" x2="68" y2="48" stroke="#0f172a" stroke-width="3"/>';
    } else {
      characterArt =
        '<ellipse cx="60" cy="64" rx="42" ry="34" fill="#f59e0b" stroke="#0f172a" stroke-width="3"/>' +
        '<rect x="26" y="28" width="68" height="64" rx="32" fill="#14b8a6" stroke="#0f172a" stroke-width="3"/>' +
        '<path d="M28,78 Q60,92 92,78 L88,88 Q60,100 32,88 Z" fill="#38bdf8" stroke="#0f172a" stroke-width="2.5"/>' +
        '<circle cx="60" cy="92" r="8" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/>';
    }

    const cheeks =
      '<ellipse cx="33" cy="65" rx="5.5" ry="3.2" fill="' + m.cheekColor + '"/>' +
      '<ellipse cx="87" cy="65" rx="5.5" ry="3.2" fill="' + m.cheekColor + '"/>';

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="' +
      sz +
      '" height="' +
      sz +
      '" aria-hidden="true" data-mascot="' +
      m.id +
      '" data-expression="' +
      expr +
      '">' +
      '<circle cx="60" cy="60" r="56" fill="#0f172a" stroke="' +
      m.accentColor +
      '" stroke-width="4"/>' +
      characterArt +
      '<circle cx="44" cy="56" r="6.5" fill="#0f172a"/>' +
      '<circle cx="76" cy="56" r="6.5" fill="#0f172a"/>' +
      '<circle cx="42" cy="54" r="2.3" fill="#ffffff"/>' +
      '<circle cx="74" cy="54" r="2.3" fill="#ffffff"/>' +
      cheeks +
      '<path d="M51,67 Q60,75 69,67" fill="none" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function getMascotDataUri(characterId = 'mochi', expression = 'happy', sizePx = 76) {
    const svg = renderMascotSvg(characterId, expression, sizePx);
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function getMascotLine(characterId = 'mochi', appContext = 'spotquest', eventKey = 'default') {
    const m = getMascot(characterId);
    const lines = DIALOGUE_LINES[m.id] || DIALOGUE_LINES.mochi;
    const key = String(eventKey || 'default').toLowerCase();
    return lines[key] || lines.default || m.catchphrase;
  }

  // POD2B-1101 & FD-P0-20261128-01: Prominent Chibi Mascot AR Co-Star Sticker Overlay on 2D Canvas (Zero-EXIF)
  function drawMascotCanvasOverlay(ctx, characterId = 'mochi', x = 70, y = 340, sizePx = 88) {
    if (!ctx) return { ok: false, reason: 'NO_CTX' };
    const m = getMascot(characterId);
    const r = Math.round((Number(sizePx) || 88) / 2);

    ctx.save();
    ctx.translate(x, y);

    // Outer glowing badge disc
    ctx.beginPath();
    ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = m.accentColor;
    ctx.stroke();

    // Character ears / hat / shell silhouette
    if (m.id === 'pip' || m.id === 'kitsune') {
      ctx.fillStyle = m.primaryColor;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, -r * 0.35);
      ctx.lineTo(-r * 0.85, -r * 0.98);
      ctx.lineTo(-r * 0.2, -r * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(r * 0.65, -r * 0.35);
      ctx.lineTo(r * 0.85, -r * 0.98);
      ctx.lineTo(r * 0.2, -r * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Chibi rounded head
    ctx.beginPath();
    ctx.arc(0, 2, r * 0.68, 0, Math.PI * 2);
    ctx.fillStyle = m.primaryColor;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0f172a';
    ctx.stroke();

    if (m.id === 'mochi') {
      // Mint bucket hat
      ctx.beginPath();
      ctx.arc(0, -r * 0.22, r * 0.66, Math.PI, 0);
      ctx.fillStyle = '#34d399';
      ctx.fill();
      ctx.stroke();
    }

    // Oversized expressive eyes + specular highlights
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-r * 0.26, -2, 4.5, 0, Math.PI * 2);
    ctx.arc(r * 0.26, -2, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.29, -4, 1.8, 0, Math.PI * 2);
    ctx.arc(r * 0.23, -4, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = m.cheekColor;
    ctx.beginPath();
    ctx.arc(-r * 0.42, 6, 4, 0, Math.PI * 2);
    ctx.arc(r * 0.42, 6, 4, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.beginPath();
    ctx.arc(0, 5, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Co-Star Name Pill below mascot
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-r - 6, r - 10, (r + 6) * 2, 20);
    ctx.strokeStyle = m.accentColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(-r - 6, r - 10, (r + 6) * 2, 20);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${m.emoji} ${m.name.toUpperCase()}`, 0, r + 4);
    ctx.restore();

    return {
      ok: true,
      characterId: m.id,
      name: m.name,
      exifStripped: true,
      zeroPii: true,
    };
  }


  // POD2B-1303: Mascot AR Co-Star Viewfinder Corner Presets & Drag/Tap Repositioning
  const MASCOT_CORNER_PRESETS = Object.freeze([
    { key: 'bottom_left', label: '↙ Bottom-Left', x: 0.16, y: 0.84 },
    { key: 'bottom_right', label: '↘ Bottom-Right', x: 0.84, y: 0.84 },
    { key: 'top_left', label: '↖ Top-Left', x: 0.16, y: 0.22 },
    { key: 'top_right', label: '↗ Top-Right', x: 0.84, y: 0.22 },
  ]);

  function getMascotCornerPreset(presetKey = 'bottom_left') {
    return (
      MASCOT_CORNER_PRESETS.find((p) => p.key === presetKey) ||
      MASCOT_CORNER_PRESETS[0]
    );
  }

  function cycleMascotCornerPreset(currentKey = 'bottom_left') {
    const idx = MASCOT_CORNER_PRESETS.findIndex((p) => p.key === currentKey);
    const nextIdx = idx < 0 ? 1 : (idx + 1) % MASCOT_CORNER_PRESETS.length;
    return MASCOT_CORNER_PRESETS[nextIdx];
  }


  // POD2B-1502: Collectible Explorer Streak Badges with Shared Mascots
  const EXPLORER_STREAK_BADGES = Object.freeze([
    {
      id: 'pip_first_snap',
      title: "Pip's First Snap",
      mascotId: 'pip',
      mascotName: 'Pip-Bolt',
      emoji: '⚡',
      targetSnaps: 1,
      targetStreak: 1,
      shortRule: '1+ Snap',
    },
    {
      id: 'mochi_3spot_streak',
      title: "Mochi's 3-Spot Streak",
      mascotId: 'mochi',
      mascotName: 'Snap-Mochi',
      emoji: '📸',
      targetSnaps: 3,
      targetStreak: 1,
      shortRule: '3+ Spots',
    },
    {
      id: 'kitsune_explorer',
      title: 'Kitsune Explorer',
      mascotId: 'kitsune',
      mascotName: 'Neon-Kitsune',
      emoji: '🦊',
      targetSnaps: 4,
      targetStreak: 2,
      shortRule: '4+ Spots or 2d Streak',
    },
    {
      id: 'atlas_pathfinder',
      title: 'Atlas Pathfinder',
      mascotId: 'atlas',
      mascotName: 'Captain Atlas',
      emoji: '🐢',
      targetSnaps: 6,
      targetStreak: 3,
      shortRule: '6+ Spots or 3d Streak',
    },
  ]);

  function evaluateExplorerStreakBadges(stats = {}) {
    const snaps = Math.max(0, Number(stats.completedCount ?? stats.snapsCount ?? 0) || 0);
    const streak = Math.max(0, Number(stats.streakDays ?? stats.dailyStreakCount ?? 0) || 0);
    const favs = Math.max(0, Number(stats.favoriteCount ?? 0) || 0);
    const badges = EXPLORER_STREAK_BADGES.map((b) => {
      let unlocked = false;
      if (b.id === 'pip_first_snap') {
        unlocked = snaps >= 1 || favs >= 1;
      } else if (b.id === 'mochi_3spot_streak') {
        unlocked = snaps >= 3 || streak >= 3;
      } else if (b.id === 'kitsune_explorer') {
        unlocked = snaps >= 4 || streak >= 2;
      } else if (b.id === 'atlas_pathfinder') {
        unlocked = snaps >= 6 || streak >= 3;
      }
      return {
        id: b.id,
        title: b.title,
        mascotId: b.mascotId,
        mascotName: b.mascotName,
        emoji: b.emoji,
        shortRule: b.shortRule,
        unlocked,
        badgePillText: `${b.emoji} ${b.title}`,
        statusLabel: unlocked ? 'Unlocked' : b.shortRule,
        zeroPii: true,
      };
    });
    const unlockedCount = badges.filter((b) => b.unlocked).length;
    return {
      ok: true,
      badges,
      unlockedCount,
      totalCount: badges.length,
      summaryText: `🏅 ${unlockedCount}/${badges.length} Mascot Badges`,
      zeroPii: true,
    };
  }


  // POD2B-1603: Concise 2-3 Word Mascot Mini-Hint Pill on 76px Hero Mascot Stage
  const MASCOT_MINI_HINTS = Object.freeze({
    pip: Object.freeze({
      mascotId: 'pip',
      mascotName: 'Pip-Bolt',
      emoji: '⚡',
      shortNudge: 'Tap a pin!',
      pillText: 'Pip: Tap a pin!',
      wordCount: 3,
    }),
    mochi: Object.freeze({
      mascotId: 'mochi',
      mascotName: 'Snap-Mochi',
      emoji: '📸',
      shortNudge: 'Snap nearby!',
      pillText: 'Mochi: Snap nearby!',
      wordCount: 2,
    }),
    kitsune: Object.freeze({
      mascotId: 'kitsune',
      mascotName: 'Neon-Kitsune',
      emoji: '🦊',
      shortNudge: 'Find art!',
      pillText: 'Kitsune: Find art!',
      wordCount: 2,
    }),
    atlas: Object.freeze({
      mascotId: 'atlas',
      mascotName: 'Captain Atlas',
      emoji: '🐢',
      shortNudge: 'Easy stroll!',
      pillText: 'Atlas: Easy stroll!',
      wordCount: 2,
    }),
  });

  // POD2B-2103: Mascot Co-Star Quick-Tip Pill (Cycle 2-3 Word Tips on Tap)
  const MASCOT_QUICK_TIPS = Object.freeze({
    pip: Object.freeze([
      Object.freeze({ pillText: 'Pip: Tap pin!', shortTip: 'Tap pin!', wordCount: 3 }),
      Object.freeze({ pillText: 'Pip: Walk <=200m!', shortTip: 'Walk <=200m!', wordCount: 3 }),
      Object.freeze({ pillText: 'Pip: Quick snap!', shortTip: 'Quick snap!', wordCount: 3 }),
    ]),
    mochi: Object.freeze([
      Object.freeze({ pillText: 'Mochi: Snap nearby!', shortTip: 'Snap nearby!', wordCount: 3 }),
      Object.freeze({ pillText: 'Mochi: Cozy frame!', shortTip: 'Cozy frame!', wordCount: 3 }),
      Object.freeze({ pillText: 'Mochi: Check Vault!', shortTip: 'Check Vault!', wordCount: 3 }),
    ]),
    kitsune: Object.freeze([
      Object.freeze({ pillText: 'Kitsune: Find art!', shortTip: 'Find art!', wordCount: 3 }),
      Object.freeze({ pillText: 'Kitsune: Neon glow!', shortTip: 'Neon glow!', wordCount: 3 }),
      Object.freeze({ pillText: 'Kitsune: Share badge!', shortTip: 'Share badge!', wordCount: 3 }),
    ]),
    atlas: Object.freeze([
      Object.freeze({ pillText: 'Atlas: Easy stroll!', shortTip: 'Easy stroll!', wordCount: 3 }),
      Object.freeze({ pillText: 'Atlas: 300m safe!', shortTip: '300m safe!', wordCount: 3 }),
      Object.freeze({ pillText: 'Atlas: Zero GPS!', shortTip: 'Zero GPS!', wordCount: 3 }),
    ]),
  });

  // POD2B-2203: Mascot Buddy Mood Badge (⚡ Energized, 🍡 Cozy, 🦊 Curious, 🧭 Ready)
  const MASCOT_BUDDY_MOOD_BADGES = Object.freeze({
    pip: Object.freeze({
      mascotId: 'pip',
      mascotName: 'Pip-Bolt',
      emoji: '⚡',
      moodWord: 'Energized',
      badgeText: '⚡ Energized',
      boostedBadgeText: '⚡ Energized!',
      wordCount: 2,
    }),
    mochi: Object.freeze({
      mascotId: 'mochi',
      mascotName: 'Snap-Mochi',
      emoji: '🍡',
      moodWord: 'Cozy',
      badgeText: '🍡 Cozy',
      boostedBadgeText: '🍡 Cozy!',
      wordCount: 2,
    }),
    kitsune: Object.freeze({
      mascotId: 'kitsune',
      mascotName: 'Neon-Kitsune',
      emoji: '🦊',
      moodWord: 'Curious',
      badgeText: '🦊 Curious',
      boostedBadgeText: '🦊 Curious!',
      wordCount: 2,
    }),
    atlas: Object.freeze({
      mascotId: 'atlas',
      mascotName: 'Captain Atlas',
      emoji: '🧭',
      moodWord: 'Ready',
      badgeText: '🧭 Ready',
      boostedBadgeText: '🧭 Ready!',
      wordCount: 2,
    }),
  });

  function getMascotBuddyMoodBadge(mascotId = 'mochi', snapSavedCount = 0) {
    const cleanId = String(mascotId || 'mochi').toLowerCase().trim();
    const entry = MASCOT_BUDDY_MOOD_BADGES[cleanId] || MASCOT_BUDDY_MOOD_BADGES.mochi;
    const snaps = Math.max(0, Math.floor(Number(snapSavedCount) || 0));
    const isBoosted = snaps > 0;
    return {
      ok: true,
      mascotId: entry.mascotId,
      mascotName: entry.mascotName,
      emoji: entry.emoji,
      moodWord: entry.moodWord,
      badgeText: entry.badgeText,
      displayBadgeText: isBoosted ? entry.boostedBadgeText : entry.badgeText,
      snapSavedCount: snaps,
      isBoosted,
      wordCount: entry.wordCount,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function getMascotQuickTip(mascotId = 'mochi', tipIndex = 0) {
    const cleanId = String(mascotId || 'mochi').toLowerCase().trim();
    const list = MASCOT_QUICK_TIPS[cleanId] || MASCOT_QUICK_TIPS.mochi;
    const cleanIdx = Math.abs(Math.floor(Number(tipIndex) || 0)) % list.length;
    const item = list[cleanIdx];
    return {
      ok: true,
      mascotId: MASCOT_QUICK_TIPS[cleanId] ? cleanId : 'mochi',
      tipIndex: cleanIdx,
      tipCount: list.length,
      pillText: item.pillText,
      shortTip: item.shortTip,
      wordCount: item.wordCount,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function getMascotMiniHint(mascotId = 'mochi') {
    const cleanId = String(mascotId || 'mochi').toLowerCase();
    const entry = MASCOT_MINI_HINTS[cleanId] || MASCOT_MINI_HINTS.mochi;
    return {
      ok: true,
      mascotId: entry.mascotId,
      mascotName: entry.mascotName,
      emoji: entry.emoji,
      shortNudge: entry.shortNudge,
      pillText: entry.pillText,
      hintText: entry.pillText,
      wordCount: entry.wordCount,
      zeroPii: true,
    };
  }

  // POD2B-2303: Mascot Vault Empty-State Prompt (Friendly 3-Word Callout "Snap 1st Spot!" + "📸 Snap Now" CTA)
  const VAULT_EMPTY_STATE_PROMPTS = Object.freeze({
    all: Object.freeze({
      mascotId: 'mochi',
      mascotName: 'Mochi Shutter-Bun',
      emoji: '🍡',
      promptTitle: 'Snap 1st Spot!',
      wordCount: 3,
      ctaLabel: '📸 Snap Now',
      ctaWordCount: 2,
      subHint: '0 Polaroids yet (Zero synthetic photos)',
    }),
    pip: Object.freeze({
      mascotId: 'pip',
      mascotName: 'Pip Compass-Pup',
      emoji: '⚡',
      promptTitle: 'Snap 1st Spot!',
      wordCount: 3,
      ctaLabel: '📸 Snap Now',
      ctaWordCount: 2,
      subHint: '0 Pip Polaroids in this view',
    }),
    mochi: Object.freeze({
      mascotId: 'mochi',
      mascotName: 'Mochi Shutter-Bun',
      emoji: '🍡',
      promptTitle: 'Snap 1st Spot!',
      wordCount: 3,
      ctaLabel: '📸 Snap Now',
      ctaWordCount: 2,
      subHint: '0 Mochi Polaroids in this view',
    }),
    kitsune: Object.freeze({
      mascotId: 'kitsune',
      mascotName: 'Kitsune Neon-Fox',
      emoji: '🦊',
      promptTitle: 'Snap 1st Spot!',
      wordCount: 3,
      ctaLabel: '📸 Snap Now',
      ctaWordCount: 2,
      subHint: '0 Kitsune Polaroids in this view',
    }),
    atlas: Object.freeze({
      mascotId: 'atlas',
      mascotName: 'Atlas Trail-Tortoise',
      emoji: '🧭',
      promptTitle: 'Snap 1st Spot!',
      wordCount: 3,
      ctaLabel: '📸 Snap Now',
      ctaWordCount: 2,
      subHint: '0 Atlas Polaroids in this view',
    }),
  });

  function getVaultEmptyStatePrompt(filterMascotId = 'all', activeMascotId = 'mochi') {
    const cleanFilter = String(filterMascotId || 'all').toLowerCase().trim();
    const cleanActive = String(activeMascotId || 'mochi').toLowerCase().trim();
    const targetKey =
      cleanFilter !== 'all' && VAULT_EMPTY_STATE_PROMPTS[cleanFilter]
        ? cleanFilter
        : VAULT_EMPTY_STATE_PROMPTS[cleanActive]
        ? cleanActive
        : 'mochi';
    const entry = VAULT_EMPTY_STATE_PROMPTS[targetKey] || VAULT_EMPTY_STATE_PROMPTS.mochi;
    return {
      ok: true,
      filterKey: cleanFilter,
      mascotId: entry.mascotId,
      mascotName: entry.mascotName,
      emoji: entry.emoji,
      promptTitle: entry.promptTitle,
      pillText: `${entry.emoji} ${entry.promptTitle}`,
      wordCount: entry.wordCount,
      ctaLabel: entry.ctaLabel,
      ctaWordCount: entry.ctaWordCount,
      subHint: entry.subHint,
      avatarDataUri: getMascotDataUri(entry.mascotId),
      honestEmptyGallery: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2402: SpotCard Collectible Stamp Badge (🏅 Pip Stamp, 🏅 Mochi Stamp, 🏅 Kitsune Stamp, 🏅 Atlas Stamp)
  const SPOTCARD_STAMP_BADGES = Object.freeze({
    pip: Object.freeze({
      mascotId: 'pip',
      stampCode: 'PIP-STAMP',
      sealLabel: '🏅 Pip Stamp',
      wordCount: 2,
      accentColor: '#38bdf8',
      ringColor: '#facc15',
    }),
    mochi: Object.freeze({
      mascotId: 'mochi',
      stampCode: 'MOCHI-STAMP',
      sealLabel: '🏅 Mochi Stamp',
      wordCount: 2,
      accentColor: '#f472b6',
      ringColor: '#facc15',
    }),
    kitsune: Object.freeze({
      mascotId: 'kitsune',
      stampCode: 'KITSUNE-STAMP',
      sealLabel: '🏅 Kitsune Stamp',
      wordCount: 2,
      accentColor: '#c084fc',
      ringColor: '#38bdf8',
    }),
    atlas: Object.freeze({
      mascotId: 'atlas',
      stampCode: 'ATLAS-STAMP',
      sealLabel: '🏅 Atlas Stamp',
      wordCount: 2,
      accentColor: '#4ade80',
      ringColor: '#facc15',
    }),
  });

  function getSpotCardStampBadge(mascotId = 'pip') {
    const cleanId = String(mascotId || 'pip').toLowerCase().trim();
    const entry = SPOTCARD_STAMP_BADGES[cleanId] || SPOTCARD_STAMP_BADGES.pip;
    return {
      ok: true,
      mascotId: entry.mascotId,
      stampCode: entry.stampCode,
      sealLabel: entry.sealLabel,
      pillText: entry.sealLabel,
      wordCount: entry.wordCount,
      accentColor: entry.accentColor,
      ringColor: entry.ringColor,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  global.SpotMascots = Object.freeze({
    SPOTCARD_STAMP_BADGES,
    getSpotCardStampBadge,
    VAULT_EMPTY_STATE_PROMPTS,
    getVaultEmptyStatePrompt,
    MASCOT_BUDDY_MOOD_BADGES,
    getMascotBuddyMoodBadge,
    MASCOT_QUICK_TIPS,
    getMascotQuickTip,
    MASCOT_MINI_HINTS,
    getMascotMiniHint,
    EXPLORER_STREAK_BADGES,
    evaluateExplorerStreakBadges,
    MASCOT_CORNER_PRESETS,
    getMascotCornerPreset,
    cycleMascotCornerPreset,
    CAST,
    DIALOGUE_LINES,
    getMascot,
    listCast,
    renderMascotSvg,
    getMascotDataUri,
    getMascotLine,
    drawMascotCanvasOverlay,
  });
})(typeof window !== 'undefined' ? window : globalThis);
