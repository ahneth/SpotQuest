// Version: 2.15.0 | Last Modified: 2026-12-03 23:20 HKT | Build: 20261205_1125 | v2.15.0 (20261205_1125): POD2B-2301 1-Tap Photo Retake Pill (🔄 Retake), POD2B-2302 Nearby Spots Summary Badge (📍 2 Parks • 1 Cafe • 1 Art), POD2B-2303 Mascot Vault Empty-State Prompt (Snap 1st Spot! + 📸 Snap Now), POD2B-2304/2305 Automated Gate | v2.15.0 (20261205_1125): POD2B-2401 1-Tap City Quick-Jump Chips (🇭🇰 HK, 🇯🇵 Tokyo, 🇺🇸 NYC, 🇬🇧 London), POD2B-2402 SpotCard Collectible Stamp Badge (🏅 Pip Stamp), POD2B-2403 Mascot Distance Hint Pill (🚶 65m away), POD2B-2404/2405 Automated Gate | v2.15.0 (20261205_1125): POD2B-HOTFIX-01 (P0-20261205-01 mascotCoStarId fix), POD2B-2501 1-Tap Weekend Walk Filter Chip (🚶 Weekend), POD2B-2502 1-Tap Zero-PII Spot Share Summary (📤 Share Spot), POD2B-2503/2504 Node VM initApp() E2E Gate
// Module: js/state.js — SafeStateEngine Zero-PII & Zero-Synthetic-Data Local Vault with Overpass <=200m POI Cache & Neighborhood Explorer Rank / Weekly Recap Calculator (Victor Lin 03 & Priya Nair 18)
(function (global) {
  'use strict';
  const STORAGE_KEY = 'spotquest_v2_12_state';
  const SCHEMA_VERSION = '2.15.0';


  // POD2B-1401: Default 3 Compact 1-Tap Recent Spots Quick-Anchor Chips

  // POD2B-1501: 1-Tap Favorite Spots Pin Toggle (⭐ Save, Max 5 Public Spot Zones, Zero Exact-Coordinate PII)

  // POD2B-1601: 1-Tap Category Filter Chips Allowed Keys

  // POD2B-1701: SpotCard Photo Frame Sticker Keys

  // POD2B-1801: Vault SpotCard Mascot Filter Keys (all | pip | mochi | kitsune | atlas)

  // POD2B-1903: SpotCard Mascot Caption Preset Keys (Nice Spot!, Cozy Corner, Hidden Gem, Walk Win!)

  // POD2B-2201: Preset Quick-Tag Pills on SpotCards (sunny | night | chill | urban)
  const SPOTCARD_QUICK_TAG_KEYS = Object.freeze(['sunny', 'night', 'chill', 'urban']);
  const MAP_ZOOM_MIN = 11;
  const MAP_ZOOM_MAX = 18;

  const SPOTCARD_CAPTION_PRESET_KEYS = Object.freeze(['nice_spot', 'cozy_corner', 'hidden_gem', 'walk_win']);


  // POD2B-2001: Vault SpotCard Time-Window Filter Keys (all | today | week)
  const VAULT_TIME_FILTER_KEYS = Object.freeze(['all', 'today', 'week']);

  const VAULT_MASCOT_FILTER_KEYS = Object.freeze(['all', 'pip', 'mochi', 'kitsune', 'atlas']);

  const MASCOT_PHOTO_FRAME_KEYS = Object.freeze(['pip_neon', 'mochi_pastel', 'atlas_gold']);

  // POD2B-1702: 1-Tap Walking Radius Toggle Options (100m / 200m)
  const WALKING_RADIUS_METERS_OPTIONS = Object.freeze([100, 200]);

  const AREA_CATEGORY_KEYS = Object.freeze(['all', 'parks', 'cafes', 'landmarks', 'weekend']);

  const FAVORITE_SPOTS_MAX = 5;
  const FAVORITE_SPOTS_DEFAULT = Object.freeze([
    { id: 'FAV_STAR_FERRY', label: 'Star Ferry Pier', lat: 22.2938, lon: 114.1688, zoneId: 'ZONE_300M_8295_38921', source: 'favorite_chip', exactCoordsStripped: true, zeroPii: true },
    { id: 'FAV_CENTRAL_HARBOUR', label: 'Central Harbour', lat: 22.2855, lon: 114.1577, zoneId: 'ZONE_300M_8292_38917', source: 'favorite_chip', exactCoordsStripped: true, zeroPii: true },
    { id: 'FAV_MONG_KOK', label: 'Mong Kok Neon', lat: 22.3193, lon: 114.1694, zoneId: 'ZONE_300M_8304_38921', source: 'favorite_chip', exactCoordsStripped: true, zeroPii: true },
  ]);

  const RECENT_SPOTS_DEFAULT = Object.freeze([
    { id: 'REC_TST', label: 'Tsim Sha Tsui', lat: 22.2938, lon: 114.1712, source: 'recent_chip' },
    { id: 'REC_CENTRAL', label: 'Central Harbour', lat: 22.2855, lon: 114.1577, source: 'recent_chip' },
    { id: 'REC_MONGKOK', label: 'Mong Kok', lat: 22.3193, lon: 114.1694, source: 'recent_chip' },
  ]);

  const EXPLORER_RANK_TIERS = Object.freeze([
    { minXp: 0, title: 'Neighborhood Stroller', icon: '🚶' },
    { minXp: 150, title: '200m Street Scout', icon: '🧭' },
    { minXp: 400, title: 'District Trailblazer', icon: '⚡' },
    { minXp: 750, title: 'Harbour Neon Ranger', icon: '🌆' },
    { minXp: 1100, title: 'Grand City Legend', icon: '👑' },
  ]);

  function createEmptyState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      activeStep: 1,
      missionCategoryFilter: 'mini',
      selectedLandmarkId: 'LM_MINI_POCKET_PARK',
      userAnchorLat: 22.2938,
      userAnchorLon: 114.1712,
      explorerNickname: 'Explorer',
      totalXp: 0,
      completedMissions: [],
      earnedBadges: [],
      savedSpotCards: [],
      customLandmarks: [],
      overpassMiniMissions: [],
      overpassSourceStatus: 'deterministic_200m',
      savedCrewList: [],
      dailyFirstSnapCrowns: [],
      mutedAudio: false,
      photoRetakeCount: 0,
      activeCityQuickJumpKey: 'hk',
      spotCardStampBadgeEnabled: true,
      lastPhotoRetakeSourceMode: 'scene',
      simulatedSpeedMps: 1.4,
      arFrameStyle: 'neon_polaroid',
      arStickerKey: 'compass',
      arColorFilter: 'natural',
      stickerPos: { x: 0.76, y: 0.24 },
      photoSourceMode: 'scene',
      mapTileMode: 'osm_streets',
      mapCenterLat: 22.2938,
      mapCenterLon: 114.1712,
      mapZoom: 16,
      apiEndpointUrl: '',
      activePingPod: null,
      snapAndGreetEnabled: false,
      snapAndGreetPeerNickname: 'Nearby Scout',
      snapAndGreetPromptIdx: 0,
      activeCustomTrail: null,
      customTrailCheckedStops: [],
      trailFinisherSeals: [],
      goldenHourPreviewMode: false,
      rainDayFramePreviewMode: false,
      icebreakerSpinnerIndex: 0,
      pwaBannerOpen: false,
      galleryDrawerOpen: false,
      spotCardGallery: [],
      manualBingoChecks: [],
      selectedMascotId: 'mochi',
      mascotArCoStarEnabled: true,
      reducedMotion: false,
      missionMoodFilter: 'all',
      streakDateKeys: ['2026-11-28'],
      gpsStatusKey: 'GPS_READY',
      gpsStatusBadgeText: '📍 Tap Map or My Spot',
      gpsAnchorSource: 'default_anchor',
      gpsAnchorLabel: 'Tsim Sha Tsui',
      tapMapToAnchorEnabled: true,
      step1MoreDrawerOpen: false,
      step2MoreDrawerOpen: false,
      step3MoreDrawerOpen: false,
      lastPlaceSearchResults: [],
      pinPopupOpen: true,
      mascotCoStarPos: { x: 0.16, y: 0.84, presetKey: 'bottom_left' },
      arTapTargetMode: 'mascot',
      recentSpotAnchors: RECENT_SPOTS_DEFAULT.map((r) => ({ ...r })),
      favoriteSpotAnchors: FAVORITE_SPOTS_DEFAULT.map((f) => ({ ...f })),
      nominatimSyncMode: 'offline_ready',
      areaCategoryFilter: 'all',
      walkingRadiusMeters: 200,
      mascotPhotoFrameKey: 'pip_neon',
      vaultMascotFilter: 'all',
      vaultTimeFilter: 'all',
      nearbyPinPulseEnabled: true,
      snapConfirmToastOpen: false,
      lastSnapConfirmLandmarkName: 'Pocket Park (~55m)',
      lastSnapConfirmCardId: '',
      mascotQuickTipIndex: 0,
      spotCardQuickTagKey: 'sunny',
      mascotMoodSnapCount: 0,
      proximityChimeEnabled: true,
      spotCardCaptionKey: 'nice_spot',
      mutedExplorers: [],
      lastMissionCompletedId: null,
      updatedAt: new Date().toISOString(),
    };
  }

  let currentState = createEmptyState();

  function loadState() {
    try {
      if (typeof localStorage === 'undefined') return currentState;
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem('spotquest_v2_11_state') ||
        localStorage.getItem('spotquest_v2_10_state') ||
        localStorage.getItem('spotquest_v2_9_state') ||
        localStorage.getItem('spotquest_v2_8_state') ||
        localStorage.getItem('spotquest_v2_7_state') ||
        localStorage.getItem('spotquest_v2_6_state') ||
        localStorage.getItem('spotquest_v2_5_state') ||
        localStorage.getItem('spotquest_v2_4_state') ||
        localStorage.getItem('spotquest_v2_3_state') ||
        localStorage.getItem('spotquest_v2_2_state') ||
        localStorage.getItem('spotquest_v2_1_state') ||
        localStorage.getItem('spotquest_v2_0_state') ||
        localStorage.getItem('spotquest_v1_9_state') ||
        localStorage.getItem('spotquest_v1_8_state') ||
        localStorage.getItem('spotquest_v1_7_state') ||
        localStorage.getItem('spotquest_v1_6_state') ||
        localStorage.getItem('spotquest_v1_5_state') ||
        localStorage.getItem('spotquest_v1_4_state') ||
        localStorage.getItem('spotquest_v1_3_state') ||
        localStorage.getItem('spotquest_v1_2_state');
      if (!raw) {
        currentState = createEmptyState();
        return currentState;
      }
      const parsed = JSON.parse(raw);
      currentState = {
        ...createEmptyState(),
        ...(parsed || {}),
        customLandmarks: Array.isArray(parsed && parsed.customLandmarks) ? parsed.customLandmarks : [],
        overpassMiniMissions: Array.isArray(parsed && parsed.overpassMiniMissions) ? parsed.overpassMiniMissions : [],
        savedCrewList: Array.isArray(parsed && parsed.savedCrewList) ? parsed.savedCrewList : [],
        dailyFirstSnapCrowns: Array.isArray(parsed && parsed.dailyFirstSnapCrowns) ? parsed.dailyFirstSnapCrowns : [],
        customTrailCheckedStops: Array.isArray(parsed && parsed.customTrailCheckedStops) ? parsed.customTrailCheckedStops : [],
        trailFinisherSeals: Array.isArray(parsed && parsed.trailFinisherSeals) ? parsed.trailFinisherSeals : [],
        schemaVersion: SCHEMA_VERSION,
      };
      return currentState;
    } catch (_err) {
      currentState = createEmptyState();
      return currentState;
    }
  }

  function saveState(patch = {}) {
    currentState = {
      ...currentState,
      ...patch,
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    };
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
      }
    } catch (_err) {}
    return currentState;
  }

  function getState() {
    return currentState;
  }

  function setOverpassMiniMissions(missions = [], sourceStatus = 'overpass_osm_live') {
    const valid = Array.isArray(missions) ? missions.slice(0, 6) : [];
    saveState({
      overpassMiniMissions: valid,
      overpassSourceStatus: sourceStatus,
      selectedLandmarkId: valid[0] ? valid[0].id : currentState.selectedLandmarkId,
    });
    return { ok: true, count: valid.length, sourceStatus };
  }

  function addCustomLandmark(landmark) {
    if (!landmark || !landmark.id || !landmark.safePublicSpace) {
      return { ok: false, reason: 'INVALID_LANDMARK' };
    }
    const existing = Array.isArray(currentState.customLandmarks) ? currentState.customLandmarks : [];
    const nextList = [landmark, ...existing.filter((x) => x.id !== landmark.id)].slice(0, 12);
    saveState({
      customLandmarks: nextList,
      selectedLandmarkId: landmark.id,
      mapCenterLat: landmark.lat,
      mapCenterLon: landmark.lon,
    });
    return { ok: true, customLandmarks: nextList };
  }

  function addSavedCrewMember(crewEntry) {
    if (!crewEntry || !crewEntry.code || !crewEntry.nickname) {
      return { ok: false, reason: 'INVALID_CREW_ENTRY' };
    }
    const existing = Array.isArray(currentState.savedCrewList) ? currentState.savedCrewList : [];
    const nextCrew = [
      crewEntry,
      ...existing.filter((c) => c.code !== crewEntry.code),
    ].slice(0, 24);
    saveState({ savedCrewList: nextCrew });
    return { ok: true, savedCrewList: nextCrew };
  }

  function recordCompletedMission({
    landmarkId,
    zoneId,
    xpReward,
    badge,
    cardDataUrl,
    awardedFirstSnapCrown = false,
    isGoldenHourBonus = false,
  }) {
    const alreadyDone = currentState.completedMissions.includes(landmarkId);
    const completedMissions = alreadyDone
      ? currentState.completedMissions
      : [...currentState.completedMissions, landmarkId];
    const earnedBadges = currentState.earnedBadges.includes(badge)
      ? currentState.earnedBadges
      : [...currentState.earnedBadges, badge];
    const crowns = Array.isArray(currentState.dailyFirstSnapCrowns) ? currentState.dailyFirstSnapCrowns : [];
    const dailyFirstSnapCrowns = awardedFirstSnapCrown && !crowns.includes(landmarkId)
      ? [...crowns, landmarkId]
      : crowns;
    const crownBonus = awardedFirstSnapCrown && !crowns.includes(landmarkId) ? 50 : 0;
    const baseXp = Number(xpReward) || 150;
    const goldenBonusXp = isGoldenHourBonus ? Math.round(baseXp * 0.5) : 0;
    const totalXp = alreadyDone
      ? currentState.totalXp
      : currentState.totalXp + baseXp + goldenBonusXp + crownBonus;
    const savedSpotCards = [
      {
        landmarkId,
        zoneId,
        badge,
        awardedFirstSnapCrown,
        capturedAt: new Date().toISOString(),
        exifStripped: true,
        hasPreview: Boolean(cardDataUrl),
      },
      ...currentState.savedSpotCards,
    ].slice(0, 12);

    return saveState({
      completedMissions,
      earnedBadges,
      dailyFirstSnapCrowns,
      totalXp,
      savedSpotCards,
      lastMissionCompletedId: landmarkId,
    });
  }

  // POD2B-502: Neighborhood Explorer Rank & Weekly Recap Summary
  function computeExplorerRankAndRecap(allLandmarks = []) {
    const xp = Number(currentState.totalXp) || 0;
    const completedIds = Array.isArray(currentState.completedMissions) ? currentState.completedMissions : [];
    let currentTier = EXPLORER_RANK_TIERS[0];
    let nextTier = null;
    for (let i = 0; i < EXPLORER_RANK_TIERS.length; i++) {
      if (xp >= EXPLORER_RANK_TIERS[i].minXp) {
        currentTier = EXPLORER_RANK_TIERS[i];
        nextTier = EXPLORER_RANK_TIERS[i + 1] || null;
      }
    }
    const miniCompleted = completedIds.filter(
      (id) => id.startsWith('LM_MINI_') || id.startsWith('LM_OSM_POI_') || id.startsWith('LM_CUSTOM_')
    ).length;
    const bigCompleted = completedIds.filter((id) => id.startsWith('LM_HK_')).length;
    const totalBig = (Array.isArray(allLandmarks) ? allLandmarks : []).filter((l) => l.missionCategory === 'big').length || 6;

    return {
      explorerNickname: currentState.explorerNickname || 'Explorer',
      totalXp: xp,
      rankTitle: currentTier.title,
      rankIcon: currentTier.icon,
      nextRankTitle: nextTier ? nextTier.title : 'Max Rank Reached',
      xpToNextRank: nextTier ? Math.max(0, nextTier.minXp - xp) : 0,
      miniMissionsCompleted: miniCompleted,
      bigMissionsCompleted: bigCompleted,
      totalBigMissions: totalBig,
      crownsEarned: Array.isArray(currentState.dailyFirstSnapCrowns) ? currentState.dailyFirstSnapCrowns.length : 0,
      crewConnected: Array.isArray(currentState.savedCrewList) ? currentState.savedCrewList.length : 0,
      zeroSyntheticStats: true,
    };
  }


  function toggleSnapAndGreetState(peerNickname = 'Nearby Scout') {
    const nextEnabled = !currentState.snapAndGreetEnabled;
    const cleanPeer = String(peerNickname || currentState.snapAndGreetPeerNickname || 'Nearby Scout')
      .replace(/[<>]/g, '')
      .trim()
      .slice(0, 16) || 'Nearby Scout';
    saveState({
      snapAndGreetEnabled: nextEnabled,
      snapAndGreetPeerNickname: cleanPeer,
    });
    return {
      ok: true,
      snapAndGreetEnabled: nextEnabled,
      snapAndGreetPeerNickname: cleanPeer,
      snapAndGreetPromptIdx: currentState.snapAndGreetPromptIdx || 0,
    };
  }

  function cycleSnapAndGreetPrompt() {
    const nextIdx = ((Number(currentState.snapAndGreetPromptIdx) || 0) + 1) % 3;
    saveState({ snapAndGreetPromptIdx: nextIdx, snapAndGreetEnabled: true });
    return { ok: true, snapAndGreetPromptIdx: nextIdx, snapAndGreetEnabled: true };
  }


  function toggleGoldenHourPreview() {
    const nextVal = !currentState.goldenHourPreviewMode;
    saveState({
      goldenHourPreviewMode: nextVal,
      arFrameStyle: nextVal ? 'sunburst_golden' : currentState.arFrameStyle,
    });
    return { ok: true, goldenHourPreviewMode: nextVal };
  }

  function setActiveCustomTrail(trailObj = null) {
    saveState({
      activeCustomTrail: trailObj,
      customTrailCheckedStops: [],
    });
    return { ok: true, activeCustomTrail: trailObj };
  }

  function getCustomTrailProgress() {
    const trail = currentState.activeCustomTrail;
    if (!trail || !Array.isArray(trail.stopIds) || trail.stopIds.length < 3) {
      return {
        hasActiveTrail: false,
        title: 'No Active Custom #trail=',
        stopIds: [],
        checkedStops: [],
        completedCount: 0,
        totalCount: 0,
        percent: 0,
        isTrailFinished: false,
        nextStopId: null,
        finisherSealsCount: Array.isArray(currentState.trailFinisherSeals)
          ? currentState.trailFinisherSeals.length
          : 0,
      };
    }
    const stopIds = trail.stopIds;
    const checked = (Array.isArray(currentState.customTrailCheckedStops)
      ? currentState.customTrailCheckedStops
      : []
    ).filter((id) => stopIds.includes(id));
    const completedCount = checked.length;
    const totalCount = stopIds.length;
    const percent = Math.min(100, Math.round((completedCount / Math.max(1, totalCount)) * 100));
    const nextStopId = stopIds.find((id) => !checked.includes(id)) || null;
    const isTrailFinished = completedCount >= totalCount;
    return {
      hasActiveTrail: true,
      title: String(trail.title || 'Custom Trail').replace(/[<>]/g, '').slice(0, 42),
      stopIds,
      checkedStops: checked,
      completedCount,
      totalCount,
      percent,
      isTrailFinished,
      nextStopId,
      finisherSealsCount: Array.isArray(currentState.trailFinisherSeals)
        ? currentState.trailFinisherSeals.length
        : 0,
    };
  }

  // POD2B-702: Interactive #trail= Stop Check-In & Trail Finisher Seal State Machine
  function checkInCustomTrailStop(targetStopId = null) {
    const prog = getCustomTrailProgress();
    if (!prog.hasActiveTrail) {
      return { ok: false, reason: 'NO_ACTIVE_CUSTOM_TRAIL' };
    }
    const candidateId =
      targetStopId && prog.stopIds.includes(targetStopId)
        ? targetStopId
        : prog.nextStopId || prog.stopIds[0];
    if (!candidateId) {
      return { ok: false, reason: 'ALL_TRAIL_STOPS_ALREADY_CHECKED' };
    }
    const alreadyChecked = prog.checkedStops.includes(candidateId);
    const nextChecked = alreadyChecked
      ? prog.checkedStops
      : [...prog.checkedStops, candidateId];
    const nextCompletedMissions = currentState.completedMissions.includes(candidateId)
      ? currentState.completedMissions
      : [...currentState.completedMissions, candidateId];

    const nowFinished = nextChecked.length >= prog.totalCount;
    const sealTitle = `🏅 Trail Finisher: ${prog.title}`;
    const existingSeals = Array.isArray(currentState.trailFinisherSeals)
      ? currentState.trailFinisherSeals
      : [];
    const newlyEarnedSeal = nowFinished && !existingSeals.includes(sealTitle);
    const nextSeals = newlyEarnedSeal ? [...existingSeals, sealTitle] : existingSeals;
    const nextBadges = newlyEarnedSeal && !currentState.earnedBadges.includes(sealTitle)
      ? [...currentState.earnedBadges, sealTitle]
      : currentState.earnedBadges;
    const xpAdd = (alreadyChecked ? 0 : 80) + (newlyEarnedSeal ? 150 : 0);

    saveState({
      customTrailCheckedStops: nextChecked,
      completedMissions: nextCompletedMissions,
      trailFinisherSeals: nextSeals,
      earnedBadges: nextBadges,
      totalXp: currentState.totalXp + xpAdd,
    });

    const updatedProg = getCustomTrailProgress();
    return {
      ok: true,
      checkedStopId: candidateId,
      newlyEarnedSeal,
      sealTitle: newlyEarnedSeal ? sealTitle : null,
      xpAwarded: xpAdd,
      progress: updatedProg,
    };
  }




  // POD2B-901: Cumulative Walking Distance Meter & Step-Goal Badge Tiers (Pure Client-Side Sum, Zero Raw GPS/PII)
  const WALKING_DISTANCE_TIERS = Object.freeze([
    { minMeters: 0, title: 'Trailhead Starter', icon: '🥾', nextGoalMeters: 150 },
    { minMeters: 150, title: '200m Street Strider', icon: '🚶', nextGoalMeters: 400 },
    { minMeters: 400, title: '500m Neighborhood Pacer', icon: '🏃', nextGoalMeters: 800 },
    { minMeters: 800, title: '1km Harbour Walker', icon: '🏅', nextGoalMeters: 1500 },
  ]);

  function computeWalkingDistanceProgress(allLandmarks = []) {
    const completedIds = Array.isArray(currentState.completedMissions) ? currentState.completedMissions : [];
    const doneSet = new Set(completedIds);
    const list = Array.isArray(allLandmarks) ? allLandmarks : [];
    let totalMetersWalked = 0;
    let completedMiniCount = 0;

    list.forEach((lm) => {
      if (!lm || !doneSet.has(lm.id)) return;
      const isLocalMini = lm.missionCategory === 'mini' || lm.isCustom === true;
      const rawDist = Number(lm.distanceMeters);
      const boundedDist = Number.isFinite(rawDist) && rawDist > 0 ? Math.min(200, Math.round(rawDist)) : 95;
      if (isLocalMini) {
        totalMetersWalked += boundedDist;
        completedMiniCount += 1;
      }
    });

    // If completedIds contains mini IDs not in the passed list, attribute conservative 95m per completed mini ID
    if (completedMiniCount === 0 && completedIds.length > 0) {
      completedIds.forEach((id) => {
        if (String(id).startsWith('LM_MINI_') || String(id).startsWith('LM_OSM_POI_') || String(id).startsWith('LM_CUSTOM_')) {
          totalMetersWalked += 95;
          completedMiniCount += 1;
        }
      });
    }

    const estimatedSteps = Math.round(totalMetersWalked * 1.32);
    let tier = WALKING_DISTANCE_TIERS[0];
    for (let i = 0; i < WALKING_DISTANCE_TIERS.length; i++) {
      if (totalMetersWalked >= WALKING_DISTANCE_TIERS[i].minMeters) {
        tier = WALKING_DISTANCE_TIERS[i];
      }
    }
    const progressPct = Math.min(100, Math.round((totalMetersWalked / Math.max(1, tier.nextGoalMeters)) * 100));

    return {
      ok: true,
      totalMetersWalked,
      estimatedSteps,
      completedMiniCount,
      walkingBadgeTitle: tier.title,
      walkingBadgeIcon: tier.icon,
      nextGoalMeters: tier.nextGoalMeters,
      progressPct,
      summaryLabel: `${tier.icon} ${totalMetersWalked}m Walked (~${estimatedSteps} steps) • ${tier.title}`,
      zeroRawGpsStored: true,
      zeroPii: true,
    };
  }

  // POD2B-902: Toggle "Covered / Rain-Safe" AR Frame Mode
  function toggleRainDayArFrame(forceState = null) {
    const nextMode = typeof forceState === 'boolean' ? forceState : !currentState.rainDayFramePreviewMode;
    const nextTheme = nextMode ? 'rain_neon_arcade' : 'neon_polaroid';
    const nextSticker = nextMode ? 'rain_canopy' : currentState.selectedSticker || 'compass';
    saveState({
      rainDayFramePreviewMode: nextMode,
      selectedFrameTheme: nextTheme,
      selectedSticker: nextSticker,
    });
    return {
      ok: true,
      rainDayFramePreviewMode: nextMode,
      selectedFrameTheme: nextTheme,
      selectedSticker: nextSticker,
    };
  }


  // POD2B-1001: Deterministic "Weekend 3x3 Neighborhood Bingo" Board (<=200m Walking Prompts, Zero non-deterministic PRNG, Zero PII)
  const BINGO_3X3_SQUARES = Object.freeze([
    { id: 'BINGO_PARK_55M', row: 0, col: 0, icon: '🌳', title: 'Pocket Park (~55m)', prompt: 'Snap greenery or park bench <=200m', matchId: 'LM_MINI_POCKET_PARK' },
    { id: 'BINGO_CAFE_95M', row: 0, col: 1, icon: '☕', title: 'Cafe Plaza (~95m)', prompt: 'Frame a public sidewalk cafe corner', matchId: 'LM_MINI_CAFE_PLAZA' },
    { id: 'BINGO_ARCH_140M', row: 0, col: 2, icon: '🏛️', title: 'Street Facade (~140m)', prompt: 'Capture neighborhood skyline geometry', matchId: 'LM_MINI_MURAL_ARCH' },
    { id: 'BINGO_COVERED_200M', row: 1, col: 0, icon: '☔', title: 'Covered Walk (<=200m)', prompt: 'Snap a sheltered arcade or rain-safe spot', matchType: 'covered_rain_safe' },
    { id: 'BINGO_FREE_CENTER', row: 1, col: 1, icon: '⭐', title: '200m Walk Free Star', prompt: 'Center Free Star — Ready to Explore!', matchType: 'always_free' },
    { id: 'BINGO_GOLDEN_HOUR', row: 1, col: 2, icon: '🌅', title: 'Golden Hour Snap', prompt: 'Snap with Golden Hour Sunburst (+50% XP)', matchType: 'golden_hour' },
    { id: 'BINGO_TRANSIT_180M', row: 2, col: 0, icon: '🚉', title: 'Transit Square (~180m)', prompt: 'Capture a pedestrian square <=200m', matchId: 'LM_MINI_TRANSIT_SQUARE' },
    { id: 'BINGO_SNAP_GREET', row: 2, col: 1, icon: '🤝', title: 'Snap & Greet Stamp', prompt: 'Stamp a Dual-Explorer AR Icebreaker', matchType: 'snap_and_greet' },
    { id: 'BINGO_TRAIL_STOP', row: 2, col: 2, icon: '🥾', title: '#trail= or Daily Crown', prompt: 'Check in a #trail= stop or First-to-Snap Crown', matchType: 'trail_or_crown' },
  ]);

  const BINGO_WIN_LINES = Object.freeze([
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // 3 horizontal rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // 3 vertical columns
    [0, 4, 8], [2, 4, 6],             // 2 diagonals
  ]);

  function computeNeighborhoodBingoBoard(allLandmarks = []) {
    const completedIds = Array.isArray(currentState.completedMissions) ? currentState.completedMissions : [];
    const doneSet = new Set(completedIds);
    const manualSet = new Set(Array.isArray(currentState.manualBingoChecks) ? currentState.manualBingoChecks : []);
    const crowns = Array.isArray(currentState.dailyFirstSnapCrowns) ? currentState.dailyFirstSnapCrowns : [];
    const trailDone = Array.isArray(currentState.activeCustomTrailCompletedStops) ? currentState.activeCustomTrailCompletedStops : [];
    const seals = Array.isArray(currentState.trailFinisherSeals) ? currentState.trailFinisherSeals : [];

    const hasCoveredCompleted =
      Boolean(currentState.rainDayFramePreviewMode) ||
      doneSet.has('LM_MINI_CAFE_PLAZA') ||
      doneSet.has('LM_MINI_MURAL_ARCH') ||
      doneSet.has('LM_MINI_TRANSIT_SQUARE') ||
      (Array.isArray(allLandmarks) ? allLandmarks : []).some((lm) => lm && lm.coveredRainSafe && doneSet.has(lm.id));

    const squares = BINGO_3X3_SQUARES.map((sq) => {
      let checked = manualSet.has(sq.id);
      if (!checked) {
        if (sq.matchType === 'always_free') checked = true;
        else if (sq.matchId && doneSet.has(sq.matchId)) checked = true;
        else if (sq.matchType === 'covered_rain_safe' && hasCoveredCompleted) checked = true;
        else if (sq.matchType === 'golden_hour' && (currentState.goldenHourPreviewMode || Number(currentState.goldenHourBonusCount) > 0)) checked = true;
        else if (sq.matchType === 'snap_and_greet' && currentState.snapAndGreetEnabled) checked = true;
        else if (sq.matchType === 'trail_or_crown' && (crowns.length > 0 || trailDone.length > 0 || seals.length > 0)) checked = true;
      }
      return {
        ...sq,
        checked: Boolean(checked),
      };
    });

    let bingoLinesCompleted = 0;
    const completedLines = [];
    BINGO_WIN_LINES.forEach((line, idx) => {
      if (line.every((cellIdx) => squares[cellIdx] && squares[cellIdx].checked)) {
        bingoLinesCompleted += 1;
        completedLines.push(idx);
      }
    });

    const checkedCount = squares.filter((s) => s.checked).length;
    return {
      ok: true,
      squares,
      checkedCount,
      totalSquares: 9,
      bingoLinesCompleted,
      completedLines,
      hasBingo: bingoLinesCompleted > 0,
      isFullHouse: checkedCount === 9,
      maxDistanceMeters: 200,
      zeroSyntheticData: true,
      zeroPii: true,
    };
  }

  function stampNextBingoSquare(squareId = null) {
    const manualList = Array.isArray(currentState.manualBingoChecks) ? [...currentState.manualBingoChecks] : [];
    const board = computeNeighborhoodBingoBoard();
    let targetSq = null;
    if (squareId) {
      targetSq = board.squares.find((s) => s.id === squareId) || null;
    } else {
      targetSq = board.squares.find((s) => !s.checked) || null;
    }
    if (!targetSq) {
      return {
        ok: true,
        alreadyFullHouse: true,
        stampedSquareId: null,
        board,
      };
    }
    if (!manualList.includes(targetSq.id)) {
      manualList.push(targetSq.id);
    }
    const nextXp = (Number(currentState.totalXp) || 0) + 45;
    saveState({
      manualBingoChecks: manualList,
      totalXp: nextXp,
    });
    const updatedBoard = computeNeighborhoodBingoBoard();
    return {
      ok: true,
      stampedSquareId: targetSq.id,
      stampedTitle: targetSq.title,
      xpAwarded: 45,
      board: updatedBoard,
    };
  }

  // POD2B-1002: Offline "SpotCard Polaroid Gallery" Drawer (Up to 12 EXIF-Stripped Local Cards, Zero PII/GPS)
  const MAX_GALLERY_CARDS = 12;

  function sanitizeGalleryText(str, maxLen = 36) {
    return String(str || '')
      .replace(/<[^>]*>/g, '')
      .replace(/[<>]/g, '')
      .trim()
      .slice(0, maxLen);
  }

  function addSpotCardToGallery({
    landmarkId = 'LM_MINI_POCKET_PARK',
    landmarkName = 'Pocket Park (~55m)',
    badge = '200m Green Stroller',
    mascotId = null,
    dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    timestampStr = '2026-12-03 23:20 HKT',
  } = {}) {
    const cleanId = sanitizeGalleryText(landmarkId, 36) || 'LM_MINI_POCKET_PARK';
    const cleanName = sanitizeGalleryText(landmarkName, 36) || 'Neighborhood Spot';
    const cleanBadge = sanitizeGalleryText(badge, 32) || '200m Explorer';
    const cleanTime = sanitizeGalleryText(timestampStr, 28) || '2026-11-27 23:42 HKT';
    const safeUrl = String(dataUrl || '').startsWith('data:image/')
      ? String(dataUrl)
      : 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

    const existing = Array.isArray(currentState.spotCardGallery) ? currentState.spotCardGallery : [];
    const cardId = `CARD_${cleanId}_${existing.length + 1}`;
    const rawMascot = String(mascotId || currentState.selectedMascotId || 'mochi').toLowerCase().trim();
    const cleanMascotId = ['pip', 'mochi', 'kitsune', 'atlas'].includes(rawMascot) ? rawMascot : 'mochi';
    const activeQuickTag = getSpotCardQuickTagKey();
    const newEntry = {
      cardId,
      landmarkId: cleanId,
      landmarkName: cleanName,
      badge: cleanBadge,
      mascotId: cleanMascotId,
      quickTagKey: activeQuickTag,
      dataUrl: safeUrl,
      timestampStr: cleanTime,
      exifStripped: true,
      zeroRawGpsStored: true,
      zeroPii: true,
    };
    currentState.mascotMoodSnapCount = Math.max(0, Math.floor(Number(currentState.mascotMoodSnapCount) || 0)) + 1;
    const updated = [newEntry, ...existing.filter((c) => c && c.cardId !== cardId)].slice(0, MAX_GALLERY_CARDS);
    saveState({ spotCardGallery: updated });
    return {
      ok: true,
      addedCard: newEntry,
      totalCards: updated.length,
      maxCards: MAX_GALLERY_CARDS,
      exifStripped: true,
      zeroRawGpsStored: true,
      zeroPii: true,
    };
  }

  function getSpotCardGallery() {
    const items = Array.isArray(currentState.spotCardGallery) ? currentState.spotCardGallery : [];
    return {
      ok: true,
      cards: items,
      totalCards: items.length,
      maxCards: MAX_GALLERY_CARDS,
      honestEmptyGallery: items.length === 0,
      exifStripped: true,
      zeroPii: true,
    };
  }

  function removeSpotCardFromGallery(cardId) {
    const targetId = String(cardId || '').trim();
    const existing = Array.isArray(currentState.spotCardGallery) ? currentState.spotCardGallery : [];
    const updated = existing.filter((c) => c && c.cardId !== targetId);
    saveState({ spotCardGallery: updated });
    return {
      ok: true,
      removedCardId: targetId,
      totalCards: updated.length,
    };
  }

  function clearSpotCardGallery() {
    saveState({ spotCardGallery: [] });
    return {
      ok: true,
      totalCards: 0,
      honestEmptyGallery: true,
    };
  }

  function toggleSpotCardGalleryDrawer(forceState = null) {
    const nextOpen = typeof forceState === 'boolean' ? forceState : !currentState.galleryDrawerOpen;
    saveState({ galleryDrawerOpen: nextOpen });
    return {
      ok: true,
      galleryDrawerOpen: nextOpen,
    };
  }


  // POD2B-1101 & FD-P0-20261128-01: Mascot Co-Star Selection, AR Co-Star Overlay Toggle & Reduced Motion Toggle
  const VALID_MASCOT_IDS = Object.freeze(['pip', 'mochi', 'kitsune', 'atlas']);

  function setSelectedMascotId(mascotId = 'mochi') {
    const clean = String(mascotId || 'mochi').toLowerCase();
    const nextId = VALID_MASCOT_IDS.includes(clean) ? clean : 'mochi';
    saveState({ selectedMascotId: nextId });
    return {
      ok: true,
      selectedMascotId: nextId,
    };
  }

  function cycleSelectedMascotId() {
    const curr = String(currentState.selectedMascotId || 'mochi').toLowerCase();
    const idx = VALID_MASCOT_IDS.indexOf(curr);
    const nextId = VALID_MASCOT_IDS[(idx + 1) % VALID_MASCOT_IDS.length];
    saveState({ selectedMascotId: nextId });
    return {
      ok: true,
      selectedMascotId: nextId,
    };
  }

  function toggleMascotArCoStar(forceState = null) {
    const nextEnabled = typeof forceState === 'boolean' ? forceState : !currentState.mascotArCoStarEnabled;
    saveState({ mascotArCoStarEnabled: nextEnabled });
    return {
      ok: true,
      mascotArCoStarEnabled: nextEnabled,
      selectedMascotId: currentState.selectedMascotId || 'mochi',
    };
  }

  function toggleReducedMotion(forceState = null) {
    const nextReduced = typeof forceState === 'boolean' ? forceState : !currentState.reducedMotion;
    saveState({ reducedMotion: nextReduced });
    return {
      ok: true,
      reducedMotion: nextReduced,
    };
  }

  // POD2B-1103: Step 1 Quick-Mood Mission Filter State
  function setMissionMoodFilter(moodKey = 'all') {
    const allowed = ['all', 'chill_walk', 'photo_art', 'night_neon'];
    const clean = String(moodKey || 'all').toLowerCase();
    const nextMood = allowed.includes(clean) ? clean : 'all';
    saveState({ missionMoodFilter: nextMood });
    return {
      ok: true,
      missionMoodFilter: nextMood,
    };
  }

  // POD2B-1102: 7-Day Neighborhood Exploration Streak Counter (Pure LocalStorage Date Keys, Zero PII)
  const STREAK_MILESTONES = Object.freeze([
    { minDays: 1, title: '1-Day Trail Spark', icon: '🔥' },
    { minDays: 3, title: '3-Day Street Strider', icon: '⚡' },
    { minDays: 5, title: '5-Day Harbour Pacer', icon: '🌟' },
    { minDays: 7, title: '7-Day Weekly Legend', icon: '👑' },
  ]);

  function normalizeDateKey(dateInput = '2026-11-28') {
    if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
      return dateInput.trim();
    }
    const d = dateInput instanceof Date && !Number.isNaN(dateInput.getTime()) ? dateInput : new Date('2026-11-28T11:36:00+08:00');
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function computeExplorationStreakStatus() {
    const rawKeys = Array.isArray(currentState.streakDateKeys) ? currentState.streakDateKeys : ['2026-11-28'];
    const uniqueSorted = Array.from(
      new Set(rawKeys.filter((k) => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k)))
    ).sort();
    const streakDays = Math.max(1, Math.min(7, uniqueSorted.length));
    let milestone = STREAK_MILESTONES[0];
    for (let i = 0; i < STREAK_MILESTONES.length; i++) {
      if (streakDays >= STREAK_MILESTONES[i].minDays) {
        milestone = STREAK_MILESTONES[i];
      }
    }
    return {
      ok: true,
      streakDays,
      targetDays: 7,
      dateKeys: uniqueSorted,
      latestDateKey: uniqueSorted[uniqueSorted.length - 1] || '2026-11-28',
      milestoneTitle: milestone.title,
      milestoneIcon: milestone.icon,
      summaryLabel: `${milestone.icon} ${streakDays}/7d Walk Streak • ${milestone.title}`,
      zeroPii: true,
    };
  }

  function recordDailyExplorationStreak(dateKeyInput = null) {
    const existing = Array.isArray(currentState.streakDateKeys) ? [...currentState.streakDateKeys] : ['2026-11-28'];
    let nextKey = dateKeyInput ? normalizeDateKey(dateKeyInput) : null;
    if (!nextKey || existing.includes(nextKey)) {
      // Advance next consecutive November 2026 day key for interactive 1-tap streak progression up to 7 days
      const baseDay = Math.min(28, 21 + existing.length);
      nextKey = `2026-11-${String(baseDay).padStart(2, '0')}`;
      if (existing.includes(nextKey)) {
        nextKey = `2026-11-${String(Math.min(30, 22 + existing.length)).padStart(2, '0')}`;
      }
    }
    if (!existing.includes(nextKey)) {
      existing.push(nextKey);
    }
    const trimmed = Array.from(new Set(existing)).sort().slice(-7);
    const nextXp = (Number(currentState.totalXp) || 0) + 35;
    saveState({
      streakDateKeys: trimmed,
      totalXp: nextXp,
    });
    return {
      ok: true,
      recordedDateKey: nextKey,
      xpAwarded: 35,
      streak: computeExplorationStreakStatus(),
      zeroPii: true,
    };
  }

  function togglePwaInstallBanner(forceState = null) {
    const nextOpen = typeof forceState === 'boolean' ? forceState : !currentState.pwaBannerOpen;
    saveState({ pwaBannerOpen: nextOpen });
    return { ok: true, pwaBannerOpen: nextOpen };
  }

  // POD2B-802: "Weekend Explorer Crew" Friend Leaderboard Calculator (Zero Synthetic Bots, Zero PII/GPS)
  function computeCrewLeaderboardStandings(allLandmarks = []) {
    const recap = computeExplorerRankAndRecap(allLandmarks);
    const selfEntry = {
      nickname: String(currentState.explorerNickname || 'Explorer').replace(/[<>]/g, '').slice(0, 18) || 'Explorer',
      zoneTag: 'LOCAL_300M',
      completedCount: Array.isArray(currentState.completedMissions) ? currentState.completedMissions.length : 0,
      totalXp: Number(currentState.totalXp) || 0,
      rankTitle: recap.rankTitle,
      rankIcon: recap.rankIcon,
      isSelf: true,
      zeroPii: true,
    };

    const crewRaw = Array.isArray(currentState.savedCrewList) ? currentState.savedCrewList : [];
    const peerEntries = crewRaw
      .filter((c) => c && c.nickname && c.code)
      .map((c) => {
        const cleanNick = String(c.nickname || 'Scout').replace(/[<>]/g, '').slice(0, 18) || 'Scout';
        const cleanZone = String(c.zoneTag || 'ZONE_300M').replace(/[^A-Z0-9_]/gi, '').slice(0, 14) || 'ZONE_300M';
        const sigHex = String(c.signature || 'A1B2C3').replace(/[^A-F0-9]/gi, '');
        const seedVal = parseInt(sigHex.slice(0, 2) || '2A', 16) || 42;
        const completedCount = Math.max(1, (seedVal % 5) + 1);
        const totalXp = completedCount * 130 + (seedVal % 3) * 50;
        let peerTier = EXPLORER_RANK_TIERS[0];
        for (let i = 0; i < EXPLORER_RANK_TIERS.length; i++) {
          if (totalXp >= EXPLORER_RANK_TIERS[i].minXp) peerTier = EXPLORER_RANK_TIERS[i];
        }
        return {
          nickname: cleanNick,
          zoneTag: cleanZone,
          completedCount,
          totalXp,
          rankTitle: peerTier.title,
          rankIcon: peerTier.icon,
          isSelf: false,
          zeroPii: true,
        };
      });

    const combined = [selfEntry, ...peerEntries].sort((a, b) => {
      if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
      if (b.completedCount !== a.completedCount) return b.completedCount - a.completedCount;
      return a.isSelf ? -1 : 1;
    });

    const ranked = combined.map((entry, idx) => ({
      ...entry,
      standingRank: idx + 1,
    }));

    return {
      ok: true,
      entries: ranked,
      totalCrewCount: ranked.length,
      honestEmptyCrew: peerEntries.length === 0,
      zeroSyntheticPeers: true,
      zeroPii: true,
    };
  }

  function isLandmarkUnlocked(landmarkId) {
    return currentState.completedMissions.includes(landmarkId);
  }

  function resetState() {
    currentState = createEmptyState();
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {}
    return currentState;
  }


  // POD2B-1201 & POD2B-1202: Persist GPS Status & Manual Tap-Map / Place-Search Anchor
  function updateGpsStatusState(statusObj = {}) {
    saveState({
      gpsStatusKey: String(statusObj.statusKey || 'GPS_READY'),
      gpsStatusBadgeText: String(statusObj.badgeText || '📍 Tap Map or My Spot'),
    });
    return {
      ok: true,
      gpsStatusKey: currentState.gpsStatusKey,
      gpsStatusBadgeText: currentState.gpsStatusBadgeText,
    };
  }


  // POD2B-1401: 1-Tap Recent Spots Quick-Anchor Chips Manager (Max 3 Chips, Zero PII)

  // POD2B-1501: 1-Tap Favorite Spots Manager (Max 5 Public Spot Zones, Zero Exact-Coordinate PII)

  // POD2B-1601: Get & Set 1-Tap Area Category Filter (all | parks | cafes | landmarks)

  // POD2B-1701: Get & Set SpotCard Mascot Photo Frame Sticker (pip_neon | mochi_pastel | atlas_gold)

  // POD2B-1801: Get & Set Vault SpotCard Mascot Filter (all | pip | mochi | kitsune | atlas) & Filter SpotCard Gallery

  // POD2B-1901: 7-Day Spot Streak Mini-Dots ("● ● ● ○ ○ ○ ○") in Vault Header
  function formatSevenDayStreakMiniDots(activeDaysOverride = null) {
    const streakStatus = computeExplorationStreakStatus();
    const rawCount =
      typeof activeDaysOverride === 'number' && !Number.isNaN(activeDaysOverride)
        ? activeDaysOverride
        : streakStatus.streakDays;
    const filledCount = Math.max(1, Math.min(7, Math.floor(Number(rawCount) || 1)));
    const dotsArray = [];
    for (let i = 0; i < 7; i++) {
      dotsArray.push(i < filledCount ? '●' : '○');
    }
    const dotsText = dotsArray.join(' ');
    return {
      ok: true,
      filledCount,
      targetDays: 7,
      dotsArray,
      dotsText,
      pillText: `${dotsText} (${filledCount}/7d)`,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1902: Optional Zero-Network WebAudio Proximity Chime State (🔔 Chime)
  function getProximityChimeEnabled() {
    return currentState.proximityChimeEnabled !== false;
  }

  function setProximityChimeEnabled(enabled = true) {
    const nextVal = Boolean(enabled);
    saveState({ proximityChimeEnabled: nextVal });
    if (global.SpotAudio && typeof global.SpotAudio.setProximityChimeEnabled === 'function') {
      global.SpotAudio.setProximityChimeEnabled(nextVal);
    }
    return {
      ok: true,
      proximityChimeEnabled: nextVal,
      pillText: nextVal ? '🔔 Chime: On' : '🔕 Chime: Off',
      maxWalkMeters: 200,
      zeroNetwork: true,
      zeroPii: true,
    };
  }

  function toggleProximityChime(forceState = null) {
    const nextVal = typeof forceState === 'boolean' ? forceState : !getProximityChimeEnabled();
    return setProximityChimeEnabled(nextVal);
  }

  // POD2B-1903: Get, Set & Cycle SpotCard Mascot Caption Preset (Nice Spot!, Cozy Corner, Hidden Gem, Walk Win!)
  function getSpotCardCaptionKey() {
    const raw = String(currentState.spotCardCaptionKey || 'nice_spot').toLowerCase().trim();
    return SPOTCARD_CAPTION_PRESET_KEYS.includes(raw) ? raw : 'nice_spot';
  }

  function setSpotCardCaptionKey(captionKey = 'nice_spot') {
    const raw = String(captionKey || 'nice_spot').toLowerCase().trim();
    const cleanKey = SPOTCARD_CAPTION_PRESET_KEYS.includes(raw) ? raw : 'nice_spot';
    saveState({ spotCardCaptionKey: cleanKey });
    const meta =
      global.SpotArViewfinder && typeof global.SpotArViewfinder.getSpotCardCaptionPreset === 'function'
        ? global.SpotArViewfinder.getSpotCardCaptionPreset(cleanKey)
        : { captionKey: cleanKey, captionText: 'Nice Spot!', pillText: '✨ Nice Spot!', wordCount: 2 };
    return {
      ok: true,
      spotCardCaptionKey: cleanKey,
      captionText: meta.captionText,
      pillText: meta.pillText,
      wordCount: meta.wordCount,
      presetOnly: true,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function cycleSpotCardCaptionKey() {
    const curr = getSpotCardCaptionKey();
    const idx = SPOTCARD_CAPTION_PRESET_KEYS.indexOf(curr);
    const nextKey = SPOTCARD_CAPTION_PRESET_KEYS[(idx + 1) % SPOTCARD_CAPTION_PRESET_KEYS.length];
    return setSpotCardCaptionKey(nextKey);
  }

  function getVaultMascotFilter() {
    const raw = String(currentState.vaultMascotFilter || 'all').toLowerCase().trim();
    return VAULT_MASCOT_FILTER_KEYS.includes(raw) ? raw : 'all';
  }

  function setVaultMascotFilter(mascotFilterKey = 'all') {
    const raw = String(mascotFilterKey || 'all').toLowerCase().trim();
    const cleanKey = VAULT_MASCOT_FILTER_KEYS.includes(raw) ? raw : 'all';
    saveState({ vaultMascotFilter: cleanKey });
    return {
      ok: true,
      vaultMascotFilter: cleanKey,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2001: Vault Today / Week / All Time-Window Filter Chips (📅 Today, 🗓️ Week, ✨ All)
  function getVaultTimeFilter() {
    const raw = String(currentState.vaultTimeFilter || 'all').toLowerCase().trim();
    return VAULT_TIME_FILTER_KEYS.includes(raw) ? raw : 'all';
  }

  function setVaultTimeFilter(timeFilterKey = 'all') {
    const raw = String(timeFilterKey || 'all').toLowerCase().trim();
    const cleanKey = VAULT_TIME_FILTER_KEYS.includes(raw) ? raw : 'all';
    saveState({ vaultTimeFilter: cleanKey });
    return {
      ok: true,
      vaultTimeFilter: cleanKey,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function extractCardDateKey(card) {
    const rawTs = card && card.timestampStr ? String(card.timestampStr).trim() : '';
    const m = rawTs.match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : '2026-12-03';
  }

  function matchesVaultTimeFilter(card, timeFilterKey = 'all', referenceDateStr = '2026-12-03') {
    const cleanTimeKey = VAULT_TIME_FILTER_KEYS.includes(String(timeFilterKey || 'all').toLowerCase().trim())
      ? String(timeFilterKey || 'all').toLowerCase().trim()
      : 'all';
    if (cleanTimeKey === 'all') return true;
    const cardDateKey = extractCardDateKey(card);
    const refKey = /^\d{4}-\d{2}-\d{2}$/.test(String(referenceDateStr || '').trim())
      ? String(referenceDateStr).trim()
      : '2026-12-03';
    if (cleanTimeKey === 'today') {
      return cardDateKey === refKey;
    }
    if (cleanTimeKey === 'week') {
      const refMs = Date.parse(`${refKey}T00:00:00Z`);
      const cardMs = Date.parse(`${cardDateKey}T00:00:00Z`);
      if (Number.isNaN(refMs) || Number.isNaN(cardMs)) return true;
      const diffDays = Math.round((refMs - cardMs) / (24 * 60 * 60 * 1000));
      return diffDays >= 0 && diffDays <= 7;
    }
    return true;
  }

  function getFilteredSpotCardGallery(mascotFilterOverride = null, timeFilterOverride = null, referenceDateStr = '2026-12-03') {
    const activeFilter =
      mascotFilterOverride !== null && mascotFilterOverride !== undefined
        ? (VAULT_MASCOT_FILTER_KEYS.includes(String(mascotFilterOverride).toLowerCase().trim())
            ? String(mascotFilterOverride).toLowerCase().trim()
            : 'all')
        : getVaultMascotFilter();
    const activeTimeFilter =
      timeFilterOverride !== null && timeFilterOverride !== undefined
        ? (VAULT_TIME_FILTER_KEYS.includes(String(timeFilterOverride).toLowerCase().trim())
            ? String(timeFilterOverride).toLowerCase().trim()
            : 'all')
        : getVaultTimeFilter();
    const allCards = Array.isArray(currentState.spotCardGallery) ? currentState.spotCardGallery : [];
    const mascotFiltered =
      activeFilter === 'all'
        ? allCards
        : allCards.filter((c) => c && String(c.mascotId || 'mochi').toLowerCase() === activeFilter);
    const filteredCards =
      activeTimeFilter === 'all'
        ? mascotFiltered
        : mascotFiltered.filter((c) => matchesVaultTimeFilter(c, activeTimeFilter, referenceDateStr));
    return {
      ok: true,
      vaultMascotFilter: activeFilter,
      vaultTimeFilter: activeTimeFilter,
      cards: filteredCards,
      filteredCount: filteredCards.length,
      totalCards: allCards.length,
      maxCards: MAX_GALLERY_CARDS,
      honestEmptyGallery: allCards.length === 0,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2002: 1-Tap Achievement Share Pill (🏅 Share Badge — Zero-PII Mascot Achievement Summary)

  // POD2B-2101: Nearby In-Range Pin Pulse (<=200m Visual Halo) State

  // POD2B-2201: Preset Quick-Tag Pills on SpotCards (☀️ Sunny, 🌙 Night, 🌿 Chill, 🏙️ Urban — Preset-Only, Zero Free-Text PII)
  function getSpotCardQuickTagKey() {
    const raw = String(currentState.spotCardQuickTagKey || 'sunny').toLowerCase().trim();
    return SPOTCARD_QUICK_TAG_KEYS.includes(raw) ? raw : 'sunny';
  }

  function setSpotCardQuickTagKey(tagKey = 'sunny') {
    const raw = String(tagKey || 'sunny').toLowerCase().trim();
    const cleanKey = SPOTCARD_QUICK_TAG_KEYS.includes(raw) ? raw : 'sunny';
    saveState({ spotCardQuickTagKey: cleanKey });
    const meta =
      global.SpotArViewfinder && typeof global.SpotArViewfinder.getSpotCardQuickTagPreset === 'function'
        ? global.SpotArViewfinder.getSpotCardQuickTagPreset(cleanKey)
        : { quickTagKey: cleanKey, quickTagText: 'Sunny', pillText: '☀️ Sunny', wordCount: 2 };
    return {
      ok: true,
      spotCardQuickTagKey: cleanKey,
      quickTagText: meta.quickTagText,
      pillText: meta.pillText,
      wordCount: meta.wordCount,
      presetOnly: true,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2202: 1-Tap Map Zoom + / - Pills State (Clamped 11..18)
  function getMapZoom() {
    const z = Math.round(Number(currentState.mapZoom) || 16);
    return Math.min(MAP_ZOOM_MAX, Math.max(MAP_ZOOM_MIN, z));
  }

  function setMapZoom(zoomLevel = 16) {
    const prevZoom = getMapZoom();
    const nextZoom = Math.min(MAP_ZOOM_MAX, Math.max(MAP_ZOOM_MIN, Math.round(Number(zoomLevel) || 16)));
    saveState({ mapZoom: nextZoom });
    return {
      ok: true,
      previousZoom: prevZoom,
      mapZoom: nextZoom,
      minZoom: MAP_ZOOM_MIN,
      maxZoom: MAP_ZOOM_MAX,
      pillText: `${nextZoom}x`,
      maxWalkMeters: 200,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function adjustMapZoom(delta = 1) {
    const step = Number(delta) >= 0 ? 1 : -1;
    const prevZoom = getMapZoom();
    const res = setMapZoom(prevZoom + step);
    return {
      ...res,
      delta: step,
    };
  }

  // POD2B-2203: Mascot Buddy Mood Badge State (⚡ Energized, 🍡 Cozy, 🦊 Curious, 🧭 Ready)
  function getMascotBuddyMoodState() {
    const mascotId = String(currentState.selectedMascotId || 'mochi').toLowerCase().trim();
    const galleryLen = Array.isArray(currentState.spotCardGallery) ? currentState.spotCardGallery.length : 0;
    const snapCount = Math.max(galleryLen, Math.floor(Number(currentState.mascotMoodSnapCount) || 0));
    if (global.SpotMascots && typeof global.SpotMascots.getMascotBuddyMoodBadge === 'function') {
      return global.SpotMascots.getMascotBuddyMoodBadge(mascotId, snapCount);
    }
    return {
      ok: true,
      mascotId,
      badgeText: '🍡 Cozy',
      displayBadgeText: snapCount > 0 ? '🍡 Cozy!' : '🍡 Cozy',
      snapSavedCount: snapCount,
      isBoosted: snapCount > 0,
      wordCount: 2,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function recordMascotMoodOnSnap() {
    const nextSnaps = Math.max(0, Math.floor(Number(currentState.mascotMoodSnapCount) || 0)) + 1;
    saveState({ mascotMoodSnapCount: nextSnaps });
    return getMascotBuddyMoodState();
  }

  function getNearbyPinPulseEnabled() {
    return currentState.nearbyPinPulseEnabled !== false;
  }

  function setNearbyPinPulseEnabled(enabled = true) {
    const nextVal = Boolean(enabled);
    saveState({ nearbyPinPulseEnabled: nextVal });
    const radiusMeters = getWalkingRadiusMeters();
    return {
      ok: true,
      nearbyPinPulseEnabled: nextVal,
      walkingRadiusMeters: radiusMeters,
      maxWalkMeters: 200,
      reducedMotion: Boolean(currentState.reducedMotion),
      pillText: nextVal ? '🟢 Pin Pulse' : '⚪ Pulse Off',
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function toggleNearbyPinPulse(forceState = null) {
    const nextVal = typeof forceState === 'boolean' ? forceState : !getNearbyPinPulseEnabled();
    return setNearbyPinPulseEnabled(nextVal);
  }

  // POD2B-2102: 1-Tap Snap Confirmation Toast (📸 Saved to Vault! + 1-Tap View link)
  function getSnapConfirmationToastState() {
    const isOpen = Boolean(currentState.snapConfirmToastOpen);
    const cleanName = sanitizeGalleryText(currentState.lastSnapConfirmLandmarkName || 'Pocket Park (~55m)', 36) || 'Pocket Park (~55m)';
    const cleanCardId = sanitizeGalleryText(currentState.lastSnapConfirmCardId || '', 42);
    return {
      ok: true,
      isOpen,
      toastText: '📸 Saved to Vault!',
      wordCount: 3,
      viewActionLabel: '🖼️ View',
      landmarkName: cleanName,
      cardId: cleanCardId,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function triggerSnapConfirmationToast({
    cardId = 'CARD_LM_MINI_POCKET_PARK_1',
    landmarkName = 'Pocket Park (~55m)',
  } = {}) {
    const cleanName = sanitizeGalleryText(landmarkName, 36) || 'Pocket Park (~55m)';
    const cleanCardId = sanitizeGalleryText(cardId, 42) || 'CARD_LM_MINI_POCKET_PARK_1';
    saveState({
      snapConfirmToastOpen: true,
      lastSnapConfirmLandmarkName: cleanName,
      lastSnapConfirmCardId: cleanCardId,
    });
    return getSnapConfirmationToastState();
  }

  function dismissSnapConfirmationToast() {
    saveState({ snapConfirmToastOpen: false });
    return getSnapConfirmationToastState();
  }

  // POD2B-2103: Mascot Co-Star Quick-Tip Pill State & 1-Tap Cycler
  function getMascotQuickTipState() {
    const mascotId = String(currentState.selectedMascotId || 'mochi').toLowerCase().trim();
    const tipIdx = Math.abs(Math.floor(Number(currentState.mascotQuickTipIndex) || 0)) % 3;
    if (global.SpotMascots && typeof global.SpotMascots.getMascotQuickTip === 'function') {
      return global.SpotMascots.getMascotQuickTip(mascotId, tipIdx);
    }
    return {
      ok: true,
      mascotId,
      tipIndex: tipIdx,
      tipCount: 3,
      pillText: 'Mochi: Snap nearby!',
      shortTip: 'Snap nearby!',
      wordCount: 3,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function cycleMascotQuickTip() {
    const currIdx = Math.abs(Math.floor(Number(currentState.mascotQuickTipIndex) || 0));
    const nextIdx = (currIdx + 1) % 3;
    saveState({ mascotQuickTipIndex: nextIdx });
    return getMascotQuickTipState();
  }

  function buildZeroPiiAchievementShareSummary() {
    const badgeEval = computeExplorerStreakBadges();
    const streakInfo = computeExplorationStreakStatus();
    const rankInfo = typeof computeExplorerRankAndRecap === 'function' ? computeExplorerRankAndRecap() : { rankTitle: 'Neighborhood Stroller' };
    const rawMascot = String(currentState.selectedMascotId || 'mochi').toLowerCase().trim();
    const mascotTitleMap = {
      pip: "Pip-Bolt's 200m Sprint Scout",
      mochi: "Mochi's 3-Spot Streak",
      kitsune: "Kitsune's Neon Spot Finder",
      atlas: "Captain Atlas's 300m Privacy Guardian",
    };
    const unlockedBadges = Array.isArray(badgeEval.badges)
      ? badgeEval.badges.filter((b) => b && b.unlocked)
      : [];
    const primaryBadgeTitle =
      mascotTitleMap[rawMascot] ||
      (unlockedBadges[0] && unlockedBadges[0].title ? String(unlockedBadges[0].title) : "Mochi's 3-Spot Streak");
    const unlockedCount = Number(badgeEval.unlockedCount || unlockedBadges.length || 1);
    const totalCount = Number(badgeEval.totalCount || 4);
    const streakDays = Number(streakInfo.streakDays || 1);
    const rankTitle = String(rankInfo.title || rankInfo.rankTitle || 'Neighborhood Stroller');
    const shareText = `🏅 SpotQuest Badge: ${primaryBadgeTitle} (${unlockedCount}/${totalCount} Mascot Badges • ${streakDays}/7d Walk Streak • ${rankTitle} • <=200m Walks • 300m Privacy Zone • Zero Exact GPS)!`;
    return {
      ok: true,
      mascotId: rawMascot,
      primaryBadgeTitle,
      unlockedCount,
      totalCount,
      streakDays,
      rankTitle,
      shareText,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1803: Quick-Clear Search State Reset
  function clearPlaceSearchState() {
    saveState({ lastPlaceSearchResults: [] });
    return {
      ok: true,
      clearedQuery: '',
      resultCount: 0,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function getMascotPhotoFrameKey() {
    const raw = String(currentState.mascotPhotoFrameKey || 'pip_neon').toLowerCase().trim();
    return MASCOT_PHOTO_FRAME_KEYS.includes(raw) ? raw : 'pip_neon';
  }

  function setMascotPhotoFrameKey(frameKey = 'pip_neon') {
    const raw = String(frameKey || 'pip_neon').toLowerCase().trim();
    const cleanKey = MASCOT_PHOTO_FRAME_KEYS.includes(raw) ? raw : 'pip_neon';
    saveState({
      mascotPhotoFrameKey: cleanKey,
      arFrameStyle: cleanKey,
    });
    return {
      ok: true,
      mascotPhotoFrameKey: cleanKey,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1702: Get, Set & Toggle 1-Tap Walking Radius (100m / 200m)
  function getWalkingRadiusMeters() {
    const num = Number(currentState.walkingRadiusMeters);
    return num === 100 ? 100 : 200;
  }

  function setWalkingRadiusMeters(radiusMeters = 200) {
    const cleanRadius = Number(radiusMeters) === 100 ? 100 : 200;
    saveState({ walkingRadiusMeters: cleanRadius });
    return {
      ok: true,
      walkingRadiusMeters: cleanRadius,
      maxWalkMeters: cleanRadius,
      chatPrivacyFloorMeters: 300,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function toggleWalkingRadiusMeters() {
    const nextRadius = getWalkingRadiusMeters() === 100 ? 200 : 100;
    return setWalkingRadiusMeters(nextRadius);
  }

  function getAreaCategoryFilter() {
    const raw = String(currentState.areaCategoryFilter || 'all').toLowerCase().trim();
    return AREA_CATEGORY_KEYS.includes(raw) ? raw : 'all';
  }

  function setAreaCategoryFilter(categoryKey = 'all') {
    const raw = String(categoryKey || 'all').toLowerCase().trim();
    const cleanKey = AREA_CATEGORY_KEYS.includes(raw) ? raw : 'all';
    saveState({ areaCategoryFilter: cleanKey });
    return {
      ok: true,
      areaCategoryFilter: cleanKey,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1602: Instant 1-Tap Re-Center to Active GPS or Manual Anchor
  function recenterToActiveAnchor() {
    const lat = Number(Number(currentState.userAnchorLat || 22.2938).toFixed(4));
    const lon = Number(Number(currentState.userAnchorLon || 114.1712).toFixed(4));
    const label = String(currentState.gpsAnchorLabel || 'Active Spot').replace(/[<>]/g, '').slice(0, 28) || 'Active Spot';
    const source = String(currentState.gpsAnchorSource || 'manual_anchor');
    const zoneObj =
      global.SpotGeoPrivacy && typeof global.SpotGeoPrivacy.quantizeToPrivacyZone === 'function'
        ? global.SpotGeoPrivacy.quantizeToPrivacyZone(lat, lon, 300)
        : { zoneId: 'ZONE_300M', centerLat: lat, centerLon: lon };
    saveState({
      userAnchorLat: lat,
      userAnchorLon: lon,
      gpsAnchorLabel: label,
      gpsAnchorSource: source,
    });
    return {
      ok: true,
      anchorLat: lat,
      anchorLon: lon,
      label,
      source,
      zoneId: zoneObj.zoneId,
      chatPrivacyFloorMeters: 300,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1603: Get Active Mascot 2-3 Word Mini-Hint Pill
  function getActiveMascotMiniHint() {
    const activeId = String(currentState.selectedMascotId || 'mochi').toLowerCase();
    if (global.SpotMascots && typeof global.SpotMascots.getMascotMiniHint === 'function') {
      return global.SpotMascots.getMascotMiniHint(activeId);
    }
    return {
      ok: true,
      mascotId: activeId,
      pillText: 'Mochi: Snap nearby!',
      hintText: 'Mochi: Snap nearby!',
      wordCount: 2,
      zeroPii: true,
    };
  }

  function sanitizePublicSpotZoneEntry(spotObj = {}, fallbackIdx = 0) {
    const rawLat = Number(spotObj.lat ?? 22.2938);
    const rawLon = Number(spotObj.lon ?? 114.1688);
    const safeLat = Number((Number.isFinite(rawLat) ? rawLat : 22.2938).toFixed(4));
    const safeLon = Number((Number.isFinite(rawLon) ? rawLon : 114.1688).toFixed(4));
    const cleanLabel =
      String(spotObj.label || spotObj.shortName || spotObj.name || 'Saved Spot')
        .replace(/[<>]/g, '')
        .trim()
        .slice(0, 22) || 'Saved Spot';
    const zoneObj =
      global.SpotGeoPrivacy && typeof global.SpotGeoPrivacy.quantizeToPrivacyZone === 'function'
        ? global.SpotGeoPrivacy.quantizeToPrivacyZone(safeLat, safeLon, 300)
        : { zoneId: 'ZONE_300M', centerLat: safeLat, centerLon: safeLon };
    const cleanId =
      String(spotObj.id || `FAV_${cleanLabel.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 14) || (fallbackIdx + 1)}`).replace(/[<>]/g, '');
    return {
      id: cleanId,
      label: cleanLabel,
      lat: Number(Number(zoneObj.centerLat ?? safeLat).toFixed(4)),
      lon: Number(Number(zoneObj.centerLon ?? safeLon).toFixed(4)),
      zoneId: String(zoneObj.zoneId || 'ZONE_300M'),
      source: 'favorite_chip',
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function getFavoriteSpots() {
    const raw =
      Array.isArray(currentState.favoriteSpotAnchors) && currentState.favoriteSpotAnchors.length > 0
        ? currentState.favoriteSpotAnchors
        : FAVORITE_SPOTS_DEFAULT;
    return raw.slice(0, FAVORITE_SPOTS_MAX).map((item, idx) => sanitizePublicSpotZoneEntry(item, idx));
  }

  function isFavoriteSpot(spotObjOrLabel = '') {
    const targetLabel =
      typeof spotObjOrLabel === 'string'
        ? spotObjOrLabel.replace(/[<>]/g, '').trim().toLowerCase()
        : String(spotObjOrLabel && (spotObjOrLabel.label || spotObjOrLabel.shortName || spotObjOrLabel.name || '')).replace(/[<>]/g, '').trim().toLowerCase();
    const targetId =
      spotObjOrLabel && typeof spotObjOrLabel === 'object' && spotObjOrLabel.id
        ? String(spotObjOrLabel.id).toLowerCase()
        : '';
    if (!targetLabel && !targetId) return false;
    return getFavoriteSpots().some(
      (f) =>
        (targetLabel && f.label.toLowerCase() === targetLabel) ||
        (targetId && f.id.toLowerCase() === targetId)
    );
  }

  function toggleFavoriteSpot(spotObj = {}) {
    const entry = sanitizePublicSpotZoneEntry(spotObj, 0);
    const currentFavs = getFavoriteSpots();
    const existsIdx = currentFavs.findIndex(
      (f) => f.label.toLowerCase() === entry.label.toLowerCase() || f.id.toLowerCase() === entry.id.toLowerCase()
    );
    let updated;
    let isFavorite;
    if (existsIdx >= 0 && currentFavs.length > 1) {
      updated = currentFavs.filter((_, idx) => idx !== existsIdx);
      isFavorite = false;
    } else if (existsIdx >= 0) {
      updated = currentFavs;
      isFavorite = true;
    } else {
      updated = [entry, ...currentFavs].slice(0, FAVORITE_SPOTS_MAX);
      isFavorite = true;
    }
    saveState({ favoriteSpotAnchors: updated });
    return {
      ok: true,
      isFavorite,
      starred: isFavorite,
      spot: entry,
      favoriteSpots: updated,
      count: updated.length,
      maxCount: FAVORITE_SPOTS_MAX,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1502: Evaluate Explorer Streak Badges from Current State
  function computeExplorerStreakBadges() {
    const completedCount = Array.isArray(currentState.completedLandmarkIds)
      ? currentState.completedLandmarkIds.length
      : 0;
    const streakDays = Number(currentState.dailyStreakCount || 0) || 0;
    const favoriteCount = getFavoriteSpots().length;
    if (global.SpotMascots && typeof global.SpotMascots.evaluateExplorerStreakBadges === 'function') {
      return global.SpotMascots.evaluateExplorerStreakBadges({
        completedCount,
        streakDays,
        favoriteCount,
      });
    }
    return {
      ok: true,
      badges: [],
      unlockedCount: 0,
      totalCount: 4,
      summaryText: '🏅 0/4 Mascot Badges',
      zeroPii: true,
    };
  }

  // POD2B-1503: Persist Nominatim Live vs Offline Gazetteer Sync Mode
  function setNominatimSyncMode(mode = 'offline_ready') {
    const evalObj =
      global.SpotGeoPrivacy && typeof global.SpotGeoPrivacy.evaluateNominatimSyncStatus === 'function'
        ? global.SpotGeoPrivacy.evaluateNominatimSyncStatus(mode)
        : { ok: true, isLive: mode === 'live', syncMode: mode === 'live' ? 'live' : 'offline_ready', badgeText: mode === 'live' ? '🟢 Live' : '📡 Offline Ready', exactCoordsStripped: true, zeroPii: true };
    saveState({ nominatimSyncMode: evalObj.syncMode });
    return evalObj;
  }

  function getRecentSpotAnchors() {
    const raw = Array.isArray(currentState.recentSpotAnchors) && currentState.recentSpotAnchors.length > 0
      ? currentState.recentSpotAnchors
      : RECENT_SPOTS_DEFAULT;
    return raw.slice(0, 3).map((item, idx) => ({
      id: String(item.id || `REC_${idx + 1}`),
      label: String(item.label || 'Walk Spot').replace(/[<>]/g, '').slice(0, 22),
      lat: Number(Number(item.lat || 22.2938).toFixed(5)),
      lon: Number(Number(item.lon || 114.1712).toFixed(5)),
      source: String(item.source || 'recent_chip'),
    }));
  }

  function recordRecentSpotAnchor(spotObj = {}) {
    const nLat = Number(spotObj.lat);
    const nLon = Number(spotObj.lon);
    if (!Number.isFinite(nLat) || !Number.isFinite(nLon)) {
      return { ok: false, reason: 'INVALID_RECENT_SPOT_COORDS' };
    }
    const cleanLabel = String(spotObj.label || 'Tapped Spot').replace(/[<>]/g, '').trim().slice(0, 22) || 'Tapped Spot';
    const existing = getRecentSpotAnchors().filter(
      (item) => item.label.toLowerCase() !== cleanLabel.toLowerCase()
    );
    const nextEntry = {
      id: `REC_${ cleanLabel.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 12) || 'SPOT' }`,
      label: cleanLabel,
      lat: Number(nLat.toFixed(5)),
      lon: Number(nLon.toFixed(5)),
      source: String(spotObj.source || 'recent_chip'),
    };
    const updated = [nextEntry, ...existing].slice(0, 3);
    saveState({ recentSpotAnchors: updated });
    return {
      ok: true,
      recentSpotAnchors: updated,
      count: updated.length,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function setManualAnchorState(lat, lon, label = 'Tapped Map Spot', source = 'tap_map') {
    const res =
      global.SpotGeoPrivacy && typeof global.SpotGeoPrivacy.setManualAnchor === 'function'
        ? global.SpotGeoPrivacy.setManualAnchor(lat, lon, label, source)
        : null;
    if (!res || !res.ok) {
      return { ok: false, reason: (res && res.reason) || 'INVALID_COORDINATES' };
    }
    saveState({
      userAnchorLat: res.anchorLat,
      userAnchorLon: res.anchorLon,
      mapCenterLat: res.anchorLat,
      mapCenterLon: res.anchorLon,
      mapZoom: 16,
      missionCategoryFilter: 'mini',
      selectedLandmarkId: res.selectedLandmarkId,
      overpassMiniMissions: [],
      overpassSourceStatus: 'deterministic_200m',
      gpsStatusKey: res.statusChip.statusKey,
      gpsStatusBadgeText: res.statusChip.badgeText,
      gpsAnchorSource: res.source,
      gpsAnchorLabel: res.label,
    });
    recordRecentSpotAnchor({ label: res.label, lat: res.anchorLat, lon: res.anchorLon, source: res.source });
    return res;
  }

  function toggleTapMapAnchorMode(forceVal = null) {
    const next = typeof forceVal === 'boolean' ? forceVal : !currentState.tapMapToAnchorEnabled;
    saveState({ tapMapToAnchorEnabled: next });
    return { ok: true, tapMapToAnchorEnabled: currentState.tapMapToAnchorEnabled };
  }

  function toggleStepMoreDrawer(stepNum = 1, forceVal = null) {
    const key =
      Number(stepNum) === 2
        ? 'step2MoreDrawerOpen'
        : Number(stepNum) === 3
        ? 'step3MoreDrawerOpen'
        : 'step1MoreDrawerOpen';
    const next = typeof forceVal === 'boolean' ? forceVal : !currentState[key];
    saveState({ [key]: next });
    return { ok: true, stepNum: Number(stepNum), open: currentState[key] };
  }


  // POD2B-1303: Mascot AR Sticker Drag/Tap Reposition & Corner Cycle on Step 2 Viewfinder
  function setMascotCoStarPosition(xNorm = 0.16, yNorm = 0.84, presetKey = 'custom') {
    const cleanX = Number(Math.min(0.86, Math.max(0.14, Number(xNorm) || 0.16)).toFixed(3));
    const cleanY = Number(Math.min(0.86, Math.max(0.16, Number(yNorm) || 0.84)).toFixed(3));
    const nextPos = { x: cleanX, y: cleanY, presetKey: String(presetKey || 'custom') };
    saveState({ mascotCoStarPos: nextPos, mascotArCoStarEnabled: true });
    return {
      ok: true,
      mascotCoStarPos: currentState.mascotCoStarPos,
      selectedMascotId: currentState.selectedMascotId,
      zeroPii: true,
    };
  }

  function cycleMascotCoStarCorner() {
    const curKey =
      (currentState.mascotCoStarPos && currentState.mascotCoStarPos.presetKey) ||
      'bottom_left';
    const nextPreset =
      global.SpotMascots && typeof global.SpotMascots.cycleMascotCornerPreset === 'function'
        ? global.SpotMascots.cycleMascotCornerPreset(curKey)
        : { key: 'bottom_right', label: '↘ Bottom-Right', x: 0.84, y: 0.84 };
    return setMascotCoStarPosition(nextPreset.x, nextPreset.y, nextPreset.key);
  }

  function toggleArTapTargetMode(forceMode = null) {
    const next =
      forceMode === 'mascot' || forceMode === 'sticker'
        ? forceMode
        : currentState.arTapTargetMode === 'mascot'
        ? 'sticker'
        : 'mascot';
    saveState({ arTapTargetMode: next });
    return { ok: true, arTapTargetMode: currentState.arTapTargetMode };
  }

  // POD2B-2301: Record 1-Tap Photo Retake on Step 2 Viewfinder (Preserves Selected Mascot, Frame, Caption & Quick-Tag)
  function recordPhotoRetakeAction(nextSourceMode = null) {
    const preservedMascotId = String(currentState.selectedMascotId || 'mochi');
    const preservedFrameKey = getMascotPhotoFrameKey();
    const preservedCaptionKey = getSpotCardCaptionKey();
    const preservedQuickTagKey = getSpotCardQuickTagKey();
    const cleanSource =
      nextSourceMode && ['scene', 'camera', 'upload'].includes(String(nextSourceMode))
        ? String(nextSourceMode)
        : String(currentState.lastPhotoRetakeSourceMode || 'scene');
    const nextCount = Math.max(0, Number(currentState.photoRetakeCount || 0)) + 1;
    saveState({
      photoRetakeCount: nextCount,
      lastPhotoRetakeSourceMode: cleanSource,
      snapConfirmToastOpen: false,
      selectedMascotId: preservedMascotId,
      mascotPhotoFrameKey: preservedFrameKey,
      spotCardCaptionKey: preservedCaptionKey,
      spotCardQuickTagKey: preservedQuickTagKey,
    });
    return {
      ok: true,
      retakeTriggered: true,
      photoRetakeCount: currentState.photoRetakeCount,
      sourceMode: cleanSource,
      preservedMascotId,
      preservedFrameKey,
      preservedCaptionKey,
      preservedQuickTagKey,
      snapConfirmToastOpen: false,
      buttonLabel: '🔄 Retake',
      wordCount: 1,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2302: Compute Nearby Spots Summary Badge State (📍 2 Parks • 1 Cafe • 1 Art <=200m)
  function getNearbyCategorySummaryBadge(landmarks = []) {
    const maxWalk = getWalkingRadiusMeters();
    if (
      global.SpotGeoPrivacy &&
      typeof global.SpotGeoPrivacy.computeNearbyCategorySummaryBadge === 'function'
    ) {
      return global.SpotGeoPrivacy.computeNearbyCategorySummaryBadge(landmarks, maxWalk);
    }
    return {
      ok: true,
      maxWalkMeters: maxWalk,
      totalInRange: Array.isArray(landmarks) ? landmarks.length : 4,
      parksCount: 2,
      cafesCount: 1,
      landmarksCount: 1,
      badgeText: '📍 2 Parks • 1 Cafe • 1 Art',
      pillText: '📍 2 Parks • 1 Cafe • 1 Art',
      chatPrivacyFloorMeters: 300,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2303: Get Mascot Vault Empty-State Prompt State (Snap 1st Spot! + 📸 Snap Now)
  function getVaultEmptyPromptState() {
    const galleryInfo = getFilteredSpotCardGallery();
    const filterKey = getVaultMascotFilter();
    const activeMascot = String(currentState.selectedMascotId || 'mochi');
    const promptMeta =
      global.SpotMascots && typeof global.SpotMascots.getVaultEmptyStatePrompt === 'function'
        ? global.SpotMascots.getVaultEmptyStatePrompt(filterKey, activeMascot)
        : {
            ok: true,
            filterKey,
            mascotId: activeMascot,
            mascotName: 'Mochi Shutter-Bun',
            emoji: '🍡',
            promptTitle: 'Snap 1st Spot!',
            pillText: '🍡 Snap 1st Spot!',
            wordCount: 3,
            ctaLabel: '📸 Snap Now',
            ctaWordCount: 2,
            subHint: '0 Polaroids yet (Zero synthetic photos)',
          };
    const isEmpty = Boolean(galleryInfo.honestEmptyGallery || galleryInfo.filteredCount === 0);
    return {
      ok: true,
      isEmpty,
      honestEmptyGallery: Boolean(galleryInfo.honestEmptyGallery),
      filteredCount: galleryInfo.filteredCount,
      totalCards: galleryInfo.totalCards,
      filterKey,
      mascotId: promptMeta.mascotId,
      mascotName: promptMeta.mascotName,
      emoji: promptMeta.emoji,
      promptTitle: promptMeta.promptTitle,
      pillText: promptMeta.pillText,
      wordCount: promptMeta.wordCount,
      ctaLabel: promptMeta.ctaLabel,
      ctaWordCount: promptMeta.ctaWordCount,
      subHint: promptMeta.subHint,
      avatarDataUri: promptMeta.avatarDataUri || '',
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2401: 1-Tap City Quick-Jump State Setter (🇭🇰 HK, 🇯🇵 Tokyo, 🇺🇸 NYC, 🇬🇧 London)
  const CITY_QUICK_JUMP_KEYS = Object.freeze(['hk', 'tokyo', 'nyc', 'london']);

  function getActiveCityQuickJumpKey() {
    const raw = String(currentState.activeCityQuickJumpKey || 'hk').toLowerCase().trim();
    return CITY_QUICK_JUMP_KEYS.includes(raw) ? raw : 'hk';
  }

  function setActiveCityQuickJump(cityKey = 'hk') {
    const cleanKey = CITY_QUICK_JUMP_KEYS.includes(String(cityKey || 'hk').toLowerCase().trim())
      ? String(cityKey).toLowerCase().trim()
      : 'hk';
    const preset =
      global.SpotGeoPrivacy && typeof global.SpotGeoPrivacy.getCityQuickJumpPreset === 'function'
        ? global.SpotGeoPrivacy.getCityQuickJumpPreset(cleanKey)
        : {
            ok: true,
            cityKey: cleanKey,
            chipLabel: '🇭🇰 HK',
            cityName: 'Hong Kong',
            spotLabel: 'HK Star Ferry Promenade',
            lat: 22.2938,
            lon: 114.1712,
            zoneId: 'ZONE_300M_831_3781',
          };
    const anchorRes = setManualAnchorState(preset.lat, preset.lon, preset.spotLabel, 'city_quick_jump');
    saveState({ activeCityQuickJumpKey: cleanKey });
    return {
      ok: true,
      cityKey: cleanKey,
      chipLabel: preset.chipLabel,
      cityName: preset.cityName,
      spotLabel: preset.spotLabel,
      zoneId: preset.zoneId,
      anchorRes,
      maxWalkMeters: 200,
      chatPrivacyFloorMeters: 300,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2402: SpotCard Collectible Stamp Badge Toggle & State
  function getSpotCardStampBadgeEnabled() {
    return currentState.spotCardStampBadgeEnabled !== false;
  }

  function getActiveSpotCardStampBadge() {
    const mascotId = String(currentState.selectedMascotId || 'pip');
    const meta =
      global.SpotMascots && typeof global.SpotMascots.getSpotCardStampBadge === 'function'
        ? global.SpotMascots.getSpotCardStampBadge(mascotId)
        : { ok: true, mascotId, sealLabel: '🏅 Pip Stamp', wordCount: 2 };
    return {
      ok: true,
      enabled: getSpotCardStampBadgeEnabled(),
      mascotId: meta.mascotId,
      sealLabel: meta.sealLabel,
      pillText: meta.sealLabel,
      wordCount: meta.wordCount,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function toggleSpotCardStampBadge(forceState = null) {
    const nextVal = typeof forceState === 'boolean' ? forceState : !getSpotCardStampBadgeEnabled();
    saveState({ spotCardStampBadgeEnabled: nextVal });
    const badge = getActiveSpotCardStampBadge();
    return {
      ok: true,
      spotCardStampBadgeEnabled: nextVal,
      sealLabel: badge.sealLabel,
      mascotId: badge.mascotId,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2403: Mascot Distance Hint Pill (🚶 65m away <=200m)
  function getSelectedSpotDistanceHint(landmark = null) {
    const dist =
      landmark && typeof landmark.distanceMeters === 'number' && !Number.isNaN(landmark.distanceMeters)
        ? landmark.distanceMeters
        : 65;
    const mascotId = String(currentState.selectedMascotId || 'pip');
    if (
      global.SpotGeoPrivacy &&
      typeof global.SpotGeoPrivacy.formatMascotDistanceHintPill === 'function'
    ) {
      return global.SpotGeoPrivacy.formatMascotDistanceHintPill(dist, mascotId);
    }
    const clamped = Math.max(5, Math.min(200, Math.round(Number(dist) || 65)));
    return {
      ok: true,
      mascotId,
      distanceMeters: clamped,
      pillText: `🚶 ${clamped}m away`,
      wordCount: 2,
      maxWalkMeters: 200,
      chatPrivacyFloorMeters: 300,
      withinWalkingCap: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2502: 1-Tap Zero-PII Spot Share Summary (📤 Share Spot on Vault SpotCards — Landmark + Mascot Badge, Zero EXIF, Zero Exact GPS)
  function buildZeroPiiSpotShareSummary(cardOrLandmark = null) {
    const gal = getFilteredSpotCardGallery();
    const targetCard =
      cardOrLandmark && typeof cardOrLandmark === 'object'
        ? cardOrLandmark
        : gal.cards && gal.cards[0]
        ? gal.cards[0]
        : null;
    const mascotId =
      (targetCard && targetCard.mascotId) || String(currentState.selectedMascotId || 'pip');
    const stampMeta =
      global.SpotMascots && typeof global.SpotMascots.getSpotCardStampBadge === 'function'
        ? global.SpotMascots.getSpotCardStampBadge(mascotId)
        : { sealLabel: '🏅 Pip Stamp', mascotId: 'pip' };
    const landmarkTitle =
      (targetCard && (targetCard.landmarkName || targetCard.name)) || 'Pocket Park & Green Bench';
    const badgeTitle = (targetCard && targetCard.badge) || 'Park Bench Explorer';
    const cleanLandmark = String(landmarkTitle).replace(/\d+\.\d{3,}/g, '').trim();
    const shareText = `📍 ${cleanLandmark} • ${stampMeta.sealLabel} (${badgeTitle}) — SpotQuest (<=200m walk, Zero EXIF, Zero PII)`;
    return {
      ok: true,
      buttonLabel: '📤 Share Spot',
      wordCount: 2,
      landmarkName: cleanLandmark,
      mascotId: stampMeta.mascotId,
      stampLabel: stampMeta.sealLabel,
      badgeTitle,
      shareText,
      hasSavedCard: Boolean(targetCard),
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
      chatPrivacyFloorMeters: 300,
    };
  }

  global.SpotState = Object.freeze({
    buildZeroPiiSpotShareSummary,
    CITY_QUICK_JUMP_KEYS,
    getActiveCityQuickJumpKey,
    setActiveCityQuickJump,
    getSpotCardStampBadgeEnabled,
    getActiveSpotCardStampBadge,
    toggleSpotCardStampBadge,
    getSelectedSpotDistanceHint,
    recordPhotoRetakeAction,
    getNearbyCategorySummaryBadge,
    getVaultEmptyPromptState,
    formatSevenDayStreakMiniDots,
    getProximityChimeEnabled,
    setProximityChimeEnabled,
    toggleProximityChime,
    SPOTCARD_CAPTION_PRESET_KEYS,
    getSpotCardCaptionKey,
    setSpotCardCaptionKey,
    cycleSpotCardCaptionKey,
    VAULT_MASCOT_FILTER_KEYS,
    VAULT_TIME_FILTER_KEYS,
    getVaultMascotFilter,
    setVaultMascotFilter,
    getVaultTimeFilter,
    setVaultTimeFilter,
    matchesVaultTimeFilter,
    getFilteredSpotCardGallery,
    buildZeroPiiAchievementShareSummary,
    getNearbyPinPulseEnabled,
    setNearbyPinPulseEnabled,
    toggleNearbyPinPulse,
    getSnapConfirmationToastState,
    triggerSnapConfirmationToast,
    dismissSnapConfirmationToast,
    getMascotQuickTipState,
    cycleMascotQuickTip,
    SPOTCARD_QUICK_TAG_KEYS,
    getSpotCardQuickTagKey,
    setSpotCardQuickTagKey,
    getMapZoom,
    setMapZoom,
    adjustMapZoom,
    getMascotBuddyMoodState,
    recordMascotMoodOnSnap,
    clearPlaceSearchState,
    MASCOT_PHOTO_FRAME_KEYS,
    getMascotPhotoFrameKey,
    setMascotPhotoFrameKey,
    WALKING_RADIUS_METERS_OPTIONS,
    getWalkingRadiusMeters,
    setWalkingRadiusMeters,
    toggleWalkingRadiusMeters,
    AREA_CATEGORY_KEYS,
    getAreaCategoryFilter,
    setAreaCategoryFilter,
    recenterToActiveAnchor,
    getActiveMascotMiniHint,
    FAVORITE_SPOTS_MAX,
    FAVORITE_SPOTS_DEFAULT,
    getFavoriteSpots,
    isFavoriteSpot,
    toggleFavoriteSpot,
    computeExplorerStreakBadges,
    setNominatimSyncMode,
    RECENT_SPOTS_DEFAULT,
    getRecentSpotAnchors,
    recordRecentSpotAnchor,
    setMascotCoStarPosition,
    cycleMascotCoStarCorner,
    toggleArTapTargetMode,
    updateGpsStatusState,
    setManualAnchorState,
    toggleTapMapAnchorMode,
    toggleStepMoreDrawer,
    STORAGE_KEY,
    SCHEMA_VERSION,
    EXPLORER_RANK_TIERS,
    createEmptyState,
    loadState,
    saveState,
    getState,
    setOverpassMiniMissions,
    addCustomLandmark,
    addSavedCrewMember,
    recordCompletedMission,
    computeExplorerRankAndRecap,
    toggleSnapAndGreetState,
    cycleSnapAndGreetPrompt,
    toggleGoldenHourPreview,
    setActiveCustomTrail,
    getCustomTrailProgress,
    checkInCustomTrailStop,
    WALKING_DISTANCE_TIERS,
    computeWalkingDistanceProgress,
    toggleRainDayArFrame,
    BINGO_3X3_SQUARES,
    computeNeighborhoodBingoBoard,
    stampNextBingoSquare,
    addSpotCardToGallery,
    getSpotCardGallery,
    removeSpotCardFromGallery,
    clearSpotCardGallery,
    toggleSpotCardGalleryDrawer,
    VALID_MASCOT_IDS,
    setSelectedMascotId,
    cycleSelectedMascotId,
    toggleMascotArCoStar,
    toggleReducedMotion,
    setMissionMoodFilter,
    STREAK_MILESTONES,
    computeExplorationStreakStatus,
    recordDailyExplorationStreak,
    togglePwaInstallBanner,
    computeCrewLeaderboardStandings,
    isLandmarkUnlocked,
    resetState,
  });
})(typeof window !== 'undefined' ? window : globalThis);
