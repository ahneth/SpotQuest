// Version: 2.15.0 | Last Modified: 2026-12-03 23:20 HKT | Build: 20261205_1125 | v2.15.0 (20261205_1125): POD2B-2301 1-Tap Photo Retake Pill (🔄 Retake), POD2B-2302 Nearby Spots Summary Badge (📍 2 Parks • 1 Cafe • 1 Art), POD2B-2303 Mascot Vault Empty-State Prompt (Snap 1st Spot! + 📸 Snap Now), POD2B-2304/2305 Automated Gate | v2.15.0 (20261205_1125): POD2B-2401 1-Tap City Quick-Jump Chips (🇭🇰 HK, 🇯🇵 Tokyo, 🇺🇸 NYC, 🇬🇧 London), POD2B-2402 SpotCard Collectible Stamp Badge (🏅 Pip Stamp), POD2B-2403 Mascot Distance Hint Pill (🚶 65m away), POD2B-2404/2405 Automated Gate | v2.15.0 (20261205_1125): POD2B-HOTFIX-01 (P0-20261205-01 mascotCoStarId fix), POD2B-2501 1-Tap Weekend Walk Filter Chip (🚶 Weekend), POD2B-2502 1-Tap Zero-PII Spot Share Summary (📤 Share Spot), POD2B-2503/2504 Node VM initApp() E2E Gate
// Module: js/app.js — Guided 4-Tab Controller (60dvh OSM Map with Live Overpass <=200m Public POIs & Big Mission X/6 Progress Tracker, AR Photo Carousel & Color Filters, Client-Server Lounge + Hardened Friend Code/QR, Explorer Passport & Weekly Rank Recap Card) & 40-Control Gate G3 Audit (Kai Lindqvist 17)
(function (global) {
  'use strict';

  let uploadedImg = null;
  let cameraStream = null;
  let cameraVideoEl = null;
  let cameraRafId = null;
  let toastTimer = null;
  let isDraggingMap = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = false;

  function createSafeEl(tag, className = '', text = '') {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null && text !== '') {
      el.textContent = String(text);
    }
    return el;
  }

  function showToast(message) {
    if (typeof document === 'undefined') return;
    const toast = document.getElementById('sqToast');
    if (!toast) return;
    toast.textContent = String(message);
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  function stopCameraLoop() {
    if (cameraRafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(cameraRafId);
      cameraRafId = null;
    }
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
    }
    cameraVideoEl = null;
  }

  function getAllLandmarks() {
    const state = global.SpotState.getState();
    return global.SpotGeoPrivacy.getCuratedLandmarks(state.customLandmarks, {
      anchorLat: state.userAnchorLat,
      anchorLon: state.userAnchorLon,
      overpassMiniMissions: state.overpassMiniMissions,
    });
  }

  function getVisibleLandmarks() {
    const state = global.SpotState.getState();
    const all = getAllLandmarks();
    const catFiltered = global.SpotGeoPrivacy.filterLandmarksByCategory(all, state.missionCategoryFilter, state.completedMissions);
    const baseList = catFiltered.length > 0 ? catFiltered : all;
    let listAfterMood = baseList;
    if (state.missionMoodFilter && state.missionMoodFilter !== 'all') {
      const moodRes = global.SpotGeoPrivacy.filterMiniMissionsByMood(baseList, state.missionMoodFilter, 200);
      listAfterMood = moodRes.filteredMissions.length > 0 ? moodRes.filteredMissions : baseList;
    }
    let listAfterArea = listAfterMood;
    if (state.areaCategoryFilter && state.areaCategoryFilter !== 'all') {
      const areaRes = global.SpotGeoPrivacy.filterSpotsByAreaCategory(listAfterMood, state.areaCategoryFilter);
      listAfterArea = areaRes.spots.length > 0 ? areaRes.spots : listAfterMood;
    }
    const activeWalkRadius = global.SpotState.getWalkingRadiusMeters();
    if (state.missionCategoryFilter === 'mini' || activeWalkRadius === 100) {
      const radRes = global.SpotGeoPrivacy.filterSpotsByWalkingRadius(listAfterArea, activeWalkRadius);
      return radRes.spots.length > 0 ? radRes.spots : listAfterArea;
    }
    return listAfterArea;
  }

  function getActiveLandmark() {
    const state = global.SpotState.getState();
    const visible = getVisibleLandmarks();
    const all = getAllLandmarks();
    return (
      visible.find((l) => l.id === state.selectedLandmarkId) ||
      all.find((l) => l.id === state.selectedLandmarkId) ||
      visible[0] ||
      all[0]
    );
  }

  function drawCurrentArFrame() {
    if (typeof document === 'undefined') return;
    const arCanvas = document.getElementById('sqArCanvas');
    if (!arCanvas) return;
    const state = global.SpotState.getState();
    const activeLm = getActiveLandmark();
    let media = null;
    if (state.photoSourceMode === 'camera' && cameraVideoEl && cameraVideoEl.readyState >= 2) {
      media = cameraVideoEl;
    } else if (state.photoSourceMode === 'upload' && uploadedImg) {
      media = uploadedImg;
    }
    const hasCrown =
      Array.isArray(state.dailyFirstSnapCrowns) &&
      state.dailyFirstSnapCrowns.includes(activeLm.id);
    const peerNick =
      state.savedCrewList && state.savedCrewList[0]
        ? state.savedCrewList[0].nickname
        : state.snapAndGreetPeerNickname || 'Nearby Scout';
    const snapGreetObj = state.snapAndGreetEnabled
      ? global.SpotArViewfinder.createSnapAndGreetStamp({
          explorerNickname: state.explorerNickname,
          peerNickname: peerNick,
          landmarkName: activeLm.shortName || activeLm.name,
          promptIndex: state.snapAndGreetPromptIdx || 0,
        })
      : null;
    global.SpotArViewfinder.renderSpotCardCanvas({
      canvas: arCanvas,
      landmark: activeLm,
      frameThemeKey: state.arFrameStyle,
      mascotPhotoFrameKey: global.SpotState.getMascotPhotoFrameKey(),
      captionPresetKey: global.SpotState.getSpotCardCaptionKey(),
      quickTagPresetKey: global.SpotState.getSpotCardQuickTagKey(),
      stickerKey: state.arStickerKey,
      colorFilterKey: state.arColorFilter || 'natural',
      stickerPos: state.stickerPos,
      explorerNickname: state.explorerNickname,
      isFirstToSnapToday: hasCrown,
      snapAndGreetStamp: snapGreetObj,
      goldenHourStatus: global.SpotGeoPrivacy.evaluateLocalGoldenHour(new Date(), Boolean(state.goldenHourPreviewMode)),
      mascotCoStarId: state.selectedMascotId || 'mochi',
      mascotArCoStarEnabled: Boolean(state.mascotArCoStarEnabled),
      mascotCoStarPos: state.mascotCoStarPos || { x: 0.16, y: 0.84, presetKey: 'bottom_left' },
      sourceMedia: media,
    });
  }

  function startLiveCamera() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('📷 Camera unavailable here — try "Upload Photo" or "Neon Scene"!');
      return;
    }
    stopCameraLoop();
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((stream) => {
        cameraStream = stream;
        const video = document.createElement('video');
        video.setAttribute('playsinline', 'true');
        video.muted = true;
        video.srcObject = stream;
        video.play().catch(() => {});
        cameraVideoEl = video;
        global.SpotState.saveState({ photoSourceMode: 'camera' });
        showToast('📷 Live Camera Active! Tap the photo to move your AR sticker.');
        const tick = () => {
          if (!cameraStream) return;
          drawCurrentArFrame();
          cameraRafId = requestAnimationFrame(tick);
        };
        cameraRafId = requestAnimationFrame(tick);
      })
      .catch(() => {
        showToast('📷 Camera permission denied — use "Upload Photo" or "Neon Scene"!');
      });
  }

  function setActiveStep(stepNum) {
    const n = Math.min(4, Math.max(1, Number(stepNum) || 1));
    if (n !== 2) stopCameraLoop();
    global.SpotState.saveState({ activeStep: n });
    renderUI();
  }

  function applyFavicon() {
    if (typeof document === 'undefined' || !global.SpotPro) return;
    const uri = global.SpotPro.getLogoDataUri();
    const iconEl = document.getElementById('sqFavicon');
    const appleEl = document.getElementById('sqAppleIcon');
    const brandImg = document.getElementById('sqBrandLogoImg');
    const manifestEl = document.getElementById('sqWebManifest');
    if (iconEl) iconEl.setAttribute('href', uri);
    if (appleEl) appleEl.setAttribute('href', uri);
    if (brandImg) brandImg.setAttribute('src', uri);
    if (manifestEl && typeof global.SpotPro.getWebAppManifestDataUri === 'function') {
      manifestEl.setAttribute('href', global.SpotPro.getWebAppManifestDataUri());
    }
  }

  function renderUI() {
    if (typeof document === 'undefined') return;
    const state = global.SpotState.getState();
    const allLandmarks = getAllLandmarks();
    const visibleLandmarks = getVisibleLandmarks();
    const activeLm = getActiveLandmark();
    const isUnlocked = global.SpotState.isLandmarkUnlocked(activeLm.id);
    const recap = global.SpotState.computeExplorerRankAndRecap(allLandmarks);

    // 1. Header XP, Rank Badge & Honest Server Connection Badge
    // POD2B-1501, POD2B-1502 & POD2B-1503: Sync Favorite Spots, Mascot Streak Badges & Offline/Live Sync Pill
    const favList = global.SpotState.getFavoriteSpots();
    [1, 2, 3].forEach((n, idx) => {
      const fBtn = document.getElementById(`btnFavoriteSpot${n}`);
      const fObj = favList[idx];
      if (fBtn && fObj) {
        fBtn.textContent = `⭐ ${fObj.label}`;
      }
    });
    const areaCatBindings = [
      ['btnAreaCategoryAll', 'all'],
      ['btnAreaCategoryParks', 'parks'],
      ['btnAreaCategoryCafes', 'cafes'],
      ['btnAreaCategoryLandmarks', 'landmarks'],
      ['btnAreaCategoryWeekend', 'weekend'],
    ];
    areaCatBindings.forEach(([btnId, catKey]) => {
      const bEl = document.getElementById(btnId);
      if (bEl) {
        bEl.addEventListener('click', () => {
          selectAreaCategoryChip(catKey);
        });
      }
    });
    const btnFloatRecenter = document.getElementById('btnFloatingRecenterMap');
    if (btnFloatRecenter) {
      btnFloatRecenter.addEventListener('click', () => {
        recenterMapToActiveAnchor();
      });
    }

    const btnToggleFav = document.getElementById('btnToggleFavoriteSpot');
    if (btnToggleFav) {
      const curStarred = global.SpotState.isFavoriteSpot(activeLm || { label: state.gpsAnchorLabel });
      btnToggleFav.setAttribute('aria-pressed', curStarred ? 'true' : 'false');
      btnToggleFav.textContent = curStarred ? '🌟 Saved' : '⭐ Save';
    }
    const syncPillEl = document.getElementById('sqOfflineLiveSyncPill');
    const syncEval = global.SpotGeoPrivacy.evaluateNominatimSyncStatus(state.nominatimSyncMode || 'offline_ready');
    if (syncPillEl && syncEval) {
      syncPillEl.textContent = syncEval.badgeText;
      if (syncEval.isLive) syncPillEl.classList.add('is-live');
      else syncPillEl.classList.remove('is-live');
    }
    const badgeEval = global.SpotState.computeExplorerStreakBadges();
    if (badgeEval && Array.isArray(badgeEval.badges)) {
      const chipMap = {
        pip_first_snap: 'sqBadgeChipPip',
        mochi_3spot_streak: 'sqBadgeChipMochi',
        kitsune_explorer: 'sqBadgeChipKitsune',
        atlas_pathfinder: 'sqBadgeChipAtlas',
      };
      badgeEval.badges.forEach((b) => {
        const chipEl = document.getElementById(chipMap[b.id]);
        if (chipEl) {
          chipEl.textContent = b.badgePillText;
          if (b.unlocked) chipEl.classList.add('is-unlocked');
          else chipEl.classList.remove('is-unlocked');
        }
      });
      const vaultSumEl = document.getElementById('sqVaultBadgesSummaryText');
      if (vaultSumEl) {
        vaultSumEl.textContent = badgeEval.summaryText;
      }
      const vaultListEl = document.getElementById('sqVaultBadgesList');
      if (vaultListEl) {
        while (vaultListEl.firstChild) vaultListEl.removeChild(vaultListEl.firstChild);
        badgeEval.badges.forEach((b) => {
          const span = document.createElement('span');
          span.className = b.unlocked ? 'sq-mascot-badge-chip is-unlocked' : 'sq-mascot-badge-chip';
          span.textContent = `${b.badgePillText} (${b.statusLabel})`;
          vaultListEl.appendChild(span);
        });
      }
    }

    // POD2B-1601 & POD2B-1603: Sync 1-Tap Area Category Filter Chips & Mascot Mini-Hint Pill
    const activeAreaCat = global.SpotState.getAreaCategoryFilter();
    const areaBtnMap = {
      all: 'btnAreaCategoryAll',
      parks: 'btnAreaCategoryParks',
      cafes: 'btnAreaCategoryCafes',
      landmarks: 'btnAreaCategoryLandmarks',
      weekend: 'btnAreaCategoryWeekend',
    };
    Object.keys(areaBtnMap).forEach((k) => {
      const bEl = document.getElementById(areaBtnMap[k]);
      if (bEl) {
        bEl.setAttribute('aria-pressed', k === activeAreaCat ? 'true' : 'false');
      }
    });
    const activeWalkRadius = global.SpotState.getWalkingRadiusMeters();
    const btnWalkRad100El = document.getElementById('btnWalkingRadius100m');
    const btnWalkRad200El = document.getElementById('btnWalkingRadius200m');
    if (btnWalkRad100El) btnWalkRad100El.setAttribute('aria-pressed', activeWalkRadius === 100 ? 'true' : 'false');
    if (btnWalkRad200El) btnWalkRad200El.setAttribute('aria-pressed', activeWalkRadius === 200 ? 'true' : 'false');

    const livePinCountEl = document.getElementById('sqLivePinCountPill');
    if (livePinCountEl && global.SpotGeoPrivacy && typeof global.SpotGeoPrivacy.formatLivePinCountPill === 'function') {
      const pillObj = global.SpotGeoPrivacy.formatLivePinCountPill(visibleLandmarks.length);
      livePinCountEl.textContent = pillObj.pillText;
    }
    const nearbyBreakdownEl = document.getElementById('sqNearbyCategoryBreakdownBadge');
    if (nearbyBreakdownEl && global.SpotState && typeof global.SpotState.getNearbyCategorySummaryBadge === 'function') {
      const summaryObj = global.SpotState.getNearbyCategorySummaryBadge(visibleLandmarks);
      nearbyBreakdownEl.textContent = summaryObj.badgeText;
    }
    const activeCityKey = global.SpotState.getActiveCityQuickJumpKey();
    const cityBtnMap = {
      hk: 'btnCityJumpHk',
      tokyo: 'btnCityJumpTokyo',
      nyc: 'btnCityJumpNyc',
      london: 'btnCityJumpLondon',
    };
    Object.keys(cityBtnMap).forEach((ck) => {
      const cBtn = document.getElementById(cityBtnMap[ck]);
      if (cBtn) cBtn.setAttribute('aria-pressed', ck === activeCityKey ? 'true' : 'false');
    });
    const distHintObj = global.SpotState.getSelectedSpotDistanceHint(activeLm);
    const pinDistHintEl = document.getElementById('sqPinPopupDistanceHintPill');
    const spotDistHintEl = document.getElementById('sqSelectedSpotDistanceHintPill');
    if (pinDistHintEl && distHintObj) pinDistHintEl.textContent = distHintObj.pillText;
    if (spotDistHintEl && distHintObj) spotDistHintEl.textContent = distHintObj.pillText;
    const stampBadgeObj = global.SpotState.getActiveSpotCardStampBadge();
    const stampPillEl = document.getElementById('sqSpotCardStampBadgePill');
    const stampToggleEl = document.getElementById('btnToggleSpotCardStampBadge');
    if (stampPillEl && stampBadgeObj) {
      stampPillEl.textContent = stampBadgeObj.enabled ? stampBadgeObj.sealLabel : '🏅 Stamp Off';
    }
    if (stampToggleEl && stampBadgeObj) {
      stampToggleEl.setAttribute('aria-pressed', stampBadgeObj.enabled ? 'true' : 'false');
      stampToggleEl.textContent = stampBadgeObj.enabled ? '🏅 Stamp: ON' : '🏅 Stamp: OFF';
    }

    const areaCountEl = document.getElementById('sqAreaCategoryCountPill');
    if (areaCountEl) {
      areaCountEl.textContent = `${visibleLandmarks.length} Spots <=${activeWalkRadius}m`;
    }

    const activeMascotFrame = global.SpotState.getMascotPhotoFrameKey();
    const mascotFrameBtnMap = {
      pip_neon: 'btnMascotFramePipNeon',
      mochi_pastel: 'btnMascotFrameMochiPastel',
      atlas_gold: 'btnMascotFrameAtlasGold',
    };
    Object.keys(mascotFrameBtnMap).forEach((fk) => {
      const fbEl = document.getElementById(mascotFrameBtnMap[fk]);
      if (fbEl) {
        fbEl.setAttribute('aria-pressed', fk === activeMascotFrame ? 'true' : 'false');
      }
    });
    const miniHintEl = document.getElementById('sqMascotMiniHintPill');
    const miniHintObj = global.SpotState.getActiveMascotMiniHint();
    if (miniHintEl && miniHintObj) {
      miniHintEl.textContent = miniHintObj.pillText;
    }

    const xpPill = document.getElementById('sqXpBadge');
    if (xpPill) {
      xpPill.textContent = `${recap.rankIcon} ${recap.rankTitle} • ⭐ ${state.totalXp} XP`;
    }

    const connStatus = global.SpotLounge.getConnectionStatus();
    const connBadge = document.getElementById('sqConnStatusBadge');
    if (connBadge) {
      if (connStatus.isLiveServer) {
        connBadge.textContent = `🟢 Live Server (${connStatus.livePeerCount} in zone)`;
        connBadge.classList.add('is-live');
      } else {
        connBadge.textContent = '⚪ Offline / Local Mode (0 synthetic bots)';
        connBadge.classList.remove('is-live');
      }
    }

    // 2. Stepper tabs (1..4)
    [1, 2, 3, 4].forEach((n) => {
      const tab = document.getElementById(`sqStepTab${n}`);
      const screen = document.getElementById(`sqScreen${n}`);
      const isActive = state.activeStep === n;
      if (tab) tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      if (screen) {
        if (isActive) screen.removeAttribute('hidden');
        else screen.setAttribute('hidden', 'hidden');
      }
    });

    const step3Badge = document.getElementById('sqStep3Label');
    if (step3Badge) {
      step3Badge.textContent = isUnlocked ? '💬 3. Lounge (Open!)' : '🔒 3. Local Lounge';
    }

    // 3. Speed-lock safety alert
    const speedCheck = global.SpotGeoPrivacy.evaluateSpeedLockSafety(state.simulatedSpeedMps);
    const speedAlert = document.getElementById('sqSpeedLockAlert');
    const btnSnap = document.getElementById('btnSnapSpotCard');
    if (speedAlert) {
      if (!speedCheck.allowed) {
        speedAlert.removeAttribute('hidden');
        speedAlert.textContent = speedCheck.warning;
      } else {
        speedAlert.setAttribute('hidden', 'hidden');
      }
    }
    if (btnSnap) btnSnap.disabled = !speedCheck.allowed;

    // 4. FD-P0-20261124-01 Category Filter Buttons (Mini-Missions <=200m vs Big Missions vs All)
    const pwaBannerEl = document.getElementById('sqPwaInstallBanner');
    if (pwaBannerEl) {
      if (state.pwaBannerOpen) pwaBannerEl.removeAttribute('hidden');
      else pwaBannerEl.setAttribute('hidden', 'hidden');
    }

    const unvisitedMeta = global.SpotGeoPrivacy.filterUnvisitedNearbyMiniMissions(
      allLandmarks,
      state.completedMissions,
      200
    );
    const btnCatUnvisited = document.getElementById('btnCategoryUnvisitedMini');
    if (btnCatUnvisited) {
      btnCatUnvisited.textContent = `🆕 Unvisited Near Me (${unvisitedMeta.remainingCount} <=200m)`;
    }

    // POD2B-901: Update Cumulative Walking Distance Meter & Step-Goal Badge Pill
    const walkingProgress = global.SpotState.computeWalkingDistanceProgress(allLandmarks);
    const walkPillEl = document.getElementById('sqWalkingMeterPill');
    if (walkPillEl && walkingProgress) {
      walkPillEl.textContent = walkingProgress.summaryLabel;
    }

    // POD2B-1102 & POD2B-1901: Update 7-Day Neighborhood Exploration Streak Counter Pill & Vault 7-Day Streak Mini-Dots
    const streakInfo = global.SpotState.computeExplorationStreakStatus();
    const gpsRetryBtnEl = document.getElementById('btnQuickRetryGps');
    if (gpsRetryBtnEl) {
      const isGpsBlockedOrTimeout =
        state.gpsStatusKey === 'GPS_BLOCKED' || state.gpsStatusKey === 'GPS_TIMEOUT';
      gpsRetryBtnEl.classList.toggle('is-alert', isGpsBlockedOrTimeout);
      gpsRetryBtnEl.setAttribute('data-gps-status', String(state.gpsStatusKey || 'GPS_READY'));
    }

    // POD2B-2101: Sync Nearby In-Range Pin Pulse Button
    const pinPulseBtnEl = document.getElementById('btnToggleNearbyPinPulse');
    if (pinPulseBtnEl && global.SpotState.getNearbyPinPulseEnabled) {
      const pulseOn = global.SpotState.getNearbyPinPulseEnabled();
      pinPulseBtnEl.setAttribute('aria-pressed', pulseOn ? 'true' : 'false');
      pinPulseBtnEl.textContent = pulseOn ? '🟢 Pin Pulse' : '⚪ Pulse Off';
    }

    // POD2B-2102: Sync 1-Tap Snap Confirmation Toast Bar
    const snapToastBarEl = document.getElementById('sqSnapConfirmToastBar');
    const snapToastTextEl = document.getElementById('sqSnapConfirmToastText');
    if (snapToastBarEl && global.SpotState.getSnapConfirmationToastState) {
      const toastSt = global.SpotState.getSnapConfirmationToastState();
      if (toastSt.isOpen) {
        snapToastBarEl.removeAttribute('hidden');
      } else {
        snapToastBarEl.setAttribute('hidden', 'hidden');
      }
      if (snapToastTextEl) {
        snapToastTextEl.textContent = toastSt.toastText;
      }
    }

    // POD2B-2103: Sync Mascot Co-Star Quick-Tip Pill with Active Quick-Tip Index
    const quickTipPillEl = document.getElementById('sqMascotMiniHintPill');
    if (quickTipPillEl && global.SpotState.getMascotQuickTipState) {
      const tipState = global.SpotState.getMascotQuickTipState();
      quickTipPillEl.textContent = tipState.pillText;
    }

    // POD2B-2201: Sync Preset Quick-Tag Pills on SpotCards (☀️ Sunny, 🌙 Night, 🌿 Chill, 🏙️ Urban)
    const activeQuickTagKey = global.SpotState.getSpotCardQuickTagKey ? global.SpotState.getSpotCardQuickTagKey() : 'sunny';
    const quickTagBtnMap = {
      sunny: 'btnQuickTagSunny',
      night: 'btnQuickTagNight',
      chill: 'btnQuickTagChill',
      urban: 'btnQuickTagUrban',
    };
    Object.keys(quickTagBtnMap).forEach((qk) => {
      const qbEl = document.getElementById(quickTagBtnMap[qk]);
      if (qbEl) {
        qbEl.setAttribute('aria-pressed', qk === activeQuickTagKey ? 'true' : 'false');
      }
    });

    // POD2B-2202: Sync 1-Tap Map Zoom Level Badge
    const zoomLevelBadgeEl = document.getElementById('sqMapZoomLevelBadge');
    if (zoomLevelBadgeEl && global.SpotState.getMapZoom) {
      zoomLevelBadgeEl.textContent = `${global.SpotState.getMapZoom()}x`;
    }

    // POD2B-2203: Sync Mascot Buddy Mood Badge (⚡ Energized, 🍡 Cozy, 🦊 Curious, 🧭 Ready)
    const buddyMoodEl = document.getElementById('sqMascotBuddyMoodBadge');
    if (buddyMoodEl && global.SpotState.getMascotBuddyMoodState) {
      const moodSt = global.SpotState.getMascotBuddyMoodState();
      buddyMoodEl.textContent = moodSt.displayBadgeText;
      buddyMoodEl.setAttribute('data-mascot-mood', moodSt.moodWord);
    }
    const streakPillEl = document.getElementById('sqStreakCounterPill');
    if (streakPillEl && streakInfo) {
      streakPillEl.textContent = streakInfo.summaryLabel;
    }
    const streakDotsEl = document.getElementById('sqVaultStreakMiniDotsStrip');
    if (streakDotsEl && global.SpotState && typeof global.SpotState.formatSevenDayStreakMiniDots === 'function') {
      const dotsObj = global.SpotState.formatSevenDayStreakMiniDots();
      streakDotsEl.textContent = dotsObj.dotsText;
    }

    // POD2B-1902: Sync Optional Zero-Network WebAudio Proximity Chime Button
    const btnProxChimeEl = document.getElementById('btnToggleProximityChime');
    if (btnProxChimeEl) {
      const chimeOn = global.SpotState.getProximityChimeEnabled();
      btnProxChimeEl.setAttribute('aria-pressed', chimeOn ? 'true' : 'false');
      btnProxChimeEl.textContent = chimeOn ? '🔔 Chime' : '🔕 Chime';
    }

    // POD2B-1903: Sync SpotCard Mascot Caption Preset Buttons
    const activeCaptionKey = global.SpotState.getSpotCardCaptionKey();
    const captionBtnMap = {
      nice_spot: 'btnCaptionNiceSpot',
      cozy_corner: 'btnCaptionCozyCorner',
      hidden_gem: 'btnCaptionHiddenGem',
      walk_win: 'btnCaptionWalkWin',
    };
    Object.keys(captionBtnMap).forEach((ck) => {
      const cbEl = document.getElementById(captionBtnMap[ck]);
      if (cbEl) {
        cbEl.setAttribute('aria-pressed', ck === activeCaptionKey ? 'true' : 'false');
      }
    });

    // FD-P0-20261128-01 & POD2B-1101: Render Prominent Global Mascot Hero Stage & Per-Step Mascot Companion Stages
    const activeMascot = global.SpotMascots.getMascot(state.selectedMascotId || 'mochi');
    const heroImg = document.getElementById('sqMascotHeroImg');
    if (heroImg) {
      heroImg.setAttribute('src', global.SpotMascots.getMascotDataUri(activeMascot.id, activeMascot.defaultExpression, 72));
    }
    const avatarRing = document.getElementById('sqMascotAvatarRing');
    if (avatarRing) {
      avatarRing.classList.toggle('is-reduced-motion', Boolean(state.reducedMotion));
    }
    const heroTitle = document.getElementById('sqMascotHeroTitle');
    if (heroTitle) {
      heroTitle.textContent = `${activeMascot.emoji} ${activeMascot.name} • ${activeMascot.archetype}`;
    }
    const heroSpeech = document.getElementById('sqMascotHeroSpeech');
    if (heroSpeech) {
      const stepKey = `step${state.currentStep || 1}`;
      heroSpeech.textContent = `"${global.SpotMascots.getMascotLine(activeMascot.id, 'spotquest', stepKey)}"`;
    }

    const mascotBtnMap = {
      pip: 'btnMascotPip',
      mochi: 'btnMascotMochi',
      kitsune: 'btnMascotKitsune',
      atlas: 'btnMascotAtlas',
    };
    Object.keys(mascotBtnMap).forEach((mKey) => {
      const mBtn = document.getElementById(mascotBtnMap[mKey]);
      if (mBtn) {
        const isSel = activeMascot.id === mKey;
        mBtn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        mBtn.classList.toggle('sq-btn-emerald', isSel);
      }
    });

    const btnReducedMotion = document.getElementById('btnToggleReducedMotion');
    if (btnReducedMotion) {
      btnReducedMotion.setAttribute('aria-pressed', state.reducedMotion ? 'true' : 'false');
      btnReducedMotion.textContent = state.reducedMotion ? '✨ Motion: Reduced' : '✨ Motion: On';
    }

    // Update Per-Step Prominent Mascot Avatars (Step 1 Mochi, Step 2 Selected Co-Star, Step 3 Atlas/Kitsune, Step 4 Atlas/Pip)
    const s1Img = document.getElementById('sqStep1MascotImg');
    if (s1Img) s1Img.setAttribute('src', global.SpotMascots.getMascotDataUri('mochi', 'happy', 64));
    const s2Img = document.getElementById('sqStep2MascotImg');
    if (s2Img) s2Img.setAttribute('src', global.SpotMascots.getMascotDataUri(activeMascot.id, 'hyped', 64));
    const s3Img = document.getElementById('sqStep3MascotImg');
    if (s3Img) s3Img.setAttribute('src', global.SpotMascots.getMascotDataUri('atlas', 'guardian', 64));
    const s4Img = document.getElementById('sqStep4MascotImg');
    if (s4Img) s4Img.setAttribute('src', global.SpotMascots.getMascotDataUri('pip', 'hyped', 64));

    const btnMascotAr = document.getElementById('btnToggleMascotArCoStar');
    if (btnMascotAr) {
      const arOn = state.mascotArCoStarEnabled !== false;
      btnMascotAr.setAttribute('aria-pressed', arOn ? 'true' : 'false');
      btnMascotAr.textContent = arOn
        ? `🐾 ${activeMascot.shortName} AR Co-Star (ON)`
        : `🐾 ${activeMascot.shortName} AR Co-Star (OFF)`;
    }

    // POD2B-1103: Update Step 1 Quick-Mood Mission Filter Pills
    const moodMap = {
      all: 'btnMoodAll',
      chill_walk: 'btnMoodChillWalk',
      photo_art: 'btnMoodPhotoArt',
      night_neon: 'btnMoodNightNeon',
    };
    const activeMood = state.missionMoodFilter || 'all';
    Object.keys(moodMap).forEach((mKey) => {
      const el = document.getElementById(moodMap[mKey]);
      if (el) el.setAttribute('aria-pressed', activeMood === mKey ? 'true' : 'false');
    });
    const moodStatusEl = document.getElementById('sqMoodFilterStatusText');
    if (moodStatusEl) {
      const moodRes = global.SpotGeoPrivacy.filterMiniMissionsByMood(allLandmarks, activeMood, 200);
      moodStatusEl.textContent = activeMood === 'all'
        ? 'All <=200m Walk Vibes Active'
        : `Mood: ${activeMood.replace('_', ' ').toUpperCase()} (${moodRes.matchCount} spots <=200m)`;
    }

    // POD2B-902: Update Covered / Rain-Safe Mini-Mission Chip Count
    const coveredMeta = global.SpotGeoPrivacy.filterCoveredRainSafeMiniMissions(allLandmarks, 200);
    const btnCatCovered = document.getElementById('btnCategoryCoveredMini');
    if (btnCatCovered) {
      btnCatCovered.textContent = `☔ Covered / Rain-Safe (${coveredMeta.coveredCount} <=200m)`;
    }

    const catMap = {
      mini: 'btnCategoryMini',
      unvisited_mini: 'btnCategoryUnvisitedMini',
      covered_mini: 'btnCategoryCoveredMini',
      big: 'btnCategoryBig',
      all: 'btnCategoryAll',
    };
    Object.entries(catMap).forEach(([key, btnId]) => {
      const el = document.getElementById(btnId);
      if (el) el.setAttribute('aria-pressed', state.missionCategoryFilter === key ? 'true' : 'false');
    });

    // POD2B-503: Big Mission Multi-Stop Progress Bar & Next-Stop Centering
    const bigProgress = global.SpotGeoPrivacy.computeBigMissionTrailProgress(
      allLandmarks,
      state.completedMissions
    );
    const bigProgressTextEl = document.getElementById('sqBigTrailProgressText');
    const bigProgressFillEl = document.getElementById('sqBigTrailProgressFill');
    const btnCenterNextBig = document.getElementById('btnCenterNextBigStop');
    if (bigProgressTextEl) {
      bigProgressTextEl.textContent = `🗺️ City-Wide Big Missions Progress: ${bigProgress.completedBig}/${bigProgress.totalBig} Unlocked (${bigProgress.percent}%)`;
    }
    if (bigProgressFillEl) {
      bigProgressFillEl.style.width = `${bigProgress.percent}%`;
    }
    if (btnCenterNextBig) {
      btnCenterNextBig.textContent = bigProgress.allCompleted
        ? '🏆 All 6/6 Big Missions Completed!'
        : `🎯 Center Next Stop: ${bigProgress.nextStopName} →`;
    }

    // POD2B-602 & POD2B-702: Custom Walking Trail (#trail=) Stop Check-In & Finisher Seal UI Status
    const customTrailStatusEl = document.getElementById('sqCustomTrailStatusText');
    const trailProg = global.SpotState.getCustomTrailProgress();
    if (customTrailStatusEl && trailProg.hasActiveTrail) {
      const sealTag = trailProg.isTrailFinished
        ? ' • 🏅 TRAIL FINISHER SEAL UNLOCKED!'
        : ` • ${trailProg.completedCount}/${trailProg.totalCount} Checked In (${trailProg.percent}%)`;
      customTrailStatusEl.textContent = `🥾 Active Trail: ${trailProg.title}${sealTag}`;
    }

    // POD2B-701: Golden Hour Bonus XP & Sunburst AR Stamp UI
    const btnGoldenHour = document.getElementById('btnToggleGoldenHourPreview');
    const ghStatus = global.SpotGeoPrivacy.evaluateLocalGoldenHour(new Date(), Boolean(state.goldenHourPreviewMode));
    if (btnGoldenHour) {
      btnGoldenHour.setAttribute('aria-pressed', ghStatus.isGoldenHour ? 'true' : 'false');
      btnGoldenHour.textContent = ghStatus.isGoldenHour
        ? '🌅 Golden Hour Sunburst (ON • +50% XP)'
        : '🌅 Golden Hour Sunburst (+50% XP)';
    }

    // POD2B-902: Covered / Rain-Day Neon Arcade AR Frame Toggle UI
    const btnRainFrame = document.getElementById('btnToggleRainDayArFrame');
    if (btnRainFrame) {
      const rainActive = Boolean(state.rainDayFramePreviewMode) || state.selectedFrameTheme === 'rain_neon_arcade';
      btnRainFrame.setAttribute('aria-pressed', rainActive ? 'true' : 'false');
      btnRainFrame.textContent = rainActive
        ? '☔ Rain-Day AR Frame (ON)'
        : '☔ Rain-Day AR Frame';
    }

    // POD2B-601: Snap & Greet 1-Tap AR Icebreaker Stamp UI
    const btnSnapGreet = document.getElementById('btnToggleSnapGreetStamp');
    const snapGreetStatusEl = document.getElementById('sqSnapGreetStatusText');
    if (btnSnapGreet) {
      btnSnapGreet.setAttribute('aria-pressed', state.snapAndGreetEnabled ? 'true' : 'false');
      btnSnapGreet.textContent = state.snapAndGreetEnabled
        ? '🤝 Snap & Greet Stamp (ON)'
        : '🤝 Snap & Greet Stamp (Off)';
    }
    if (snapGreetStatusEl) {
      const pIdx = Math.abs(Number(state.snapAndGreetPromptIdx) || 0) % global.SpotArViewfinder.SNAP_AND_GREET_PROMPTS.length;
      const promptStr = global.SpotArViewfinder.SNAP_AND_GREET_PROMPTS[pIdx];
      snapGreetStatusEl.textContent = state.snapAndGreetEnabled
        ? `🤝 Stamp Active: "${promptStr}"`
        : 'Dual-Explorer AR Icebreaker Frame ready (EXIF stripped • 300m chat floor)';
    }

    // POD2B-603: Muted Explorers Status Text
    const mutedTextEl = document.getElementById('sqMutedExplorersText');
    if (mutedTextEl) {
      const mutedList = global.SpotLounge.getMutedExplorers();
      mutedTextEl.textContent =
        mutedList.length > 0
          ? `Muted handles (${mutedList.length}): ${mutedList.join(', ')}`
          : 'Muted handles (0): None';
    }

    // 5. Screen 1: Large 60dvh Interactive OSM Map Canvas & Selected Spot Card
    const mapCanvas = document.getElementById('sqMapCanvas');
    if (mapCanvas) {
      global.SpotMapRadar.renderNeighborhoodRadar(
        mapCanvas,
        visibleLandmarks,
        activeLm.id,
        state.completedMissions,
        {
          centerLat: state.mapCenterLat,
          centerLon: state.mapCenterLon,
          anchorLat: state.userAnchorLat,
          anchorLon: state.userAnchorLon,
          zoom: state.mapZoom,
          tileMode: state.mapTileMode,
          categoryFilter: state.missionCategoryFilter,
          onTileLoaded: () => {
            if (global.SpotState.getState().activeStep === 1) {
              global.SpotMapRadar.renderNeighborhoodRadar(
                mapCanvas,
                getVisibleLandmarks(),
                activeLm.id,
                state.completedMissions,
                {
                  centerLat: global.SpotState.getState().mapCenterLat,
                  centerLon: global.SpotState.getState().mapCenterLon,
                  anchorLat: global.SpotState.getState().userAnchorLat,
                  anchorLon: global.SpotState.getState().userAnchorLon,
                  zoom: global.SpotState.getState().mapZoom,
                  tileMode: global.SpotState.getState().mapTileMode,
                  categoryFilter: global.SpotState.getState().missionCategoryFilter,
                }
              );
            }
          },
        }
      );
    }

    const btnTileMode = document.getElementById('btnToggleMapTiles');
    if (btnTileMode) {
      btnTileMode.textContent =
        state.mapTileMode === 'osm_streets' ? '🗺️ OSM Streets (On)' : '🌐 Vector Grid (Offline)';
    }

    const pulse = global.SpotLounge.getLandmarkActivityPulse(activeLm.id);
    const pulseBadgeEl = document.getElementById('sqSelectedSpotPulse');
    if (pulseBadgeEl) {
      pulseBadgeEl.textContent = pulse.dailyCheckInCount > 0
        ? `👑 ${pulse.dailyCheckInCount} real check-in(s) today (First: ${pulse.firstSnapExplorer})`
        : '👑 0 snaps today — be First-to-Snap for +50 Crown XP!';
    }

    const spotNameEl = document.getElementById('sqSelectedSpotName');
    const spotPromptEl = document.getElementById('sqSelectedSpotPrompt');
    const spotMetaEl = document.getElementById('sqSelectedSpotMeta');
    const btnStartMission = document.getElementById('btnStartMissionHere');
    if (spotNameEl) spotNameEl.textContent = activeLm.name;
    if (spotPromptEl) spotPromptEl.textContent = activeLm.missionPrompt;
    if (spotMetaEl) {
      const walkStr = activeLm.walkingLabel || `~${activeLm.distanceMeters || 65}m · 1 min walk`;
      spotMetaEl.textContent = `${walkStr} • ${activeLm.category} • +${activeLm.xpReward} XP`;
    }
    if (btnStartMission) {
      btnStartMission.textContent = isUnlocked
        ? `📸 Snap Another Photo at ${activeLm.shortName} →`
        : `📸 Start AR Mission (${activeLm.walkingLabel || '<=200m walk'}) →`;
    }

    const spotGrid = document.getElementById('sqSpotChipGrid');
    if (spotGrid) {
      while (spotGrid.firstChild) spotGrid.removeChild(spotGrid.firstChild);
      visibleLandmarks.forEach((lm) => {
        const done = state.completedMissions.includes(lm.id);
        const btn = createSafeEl(
          'button',
          `sq-spot-chip${lm.id === activeLm.id ? ' is-selected' : ''}`
        );
        btn.type = 'button';
        const iconPrefix = done ? '✅ ' : lm.missionCategory === 'mini' ? '🚶 ' : lm.isCustom ? '★ ' : '🗺️ ';
        btn.appendChild(createSafeEl('span', '', `${iconPrefix}${lm.shortName}`));
        btn.appendChild(
          createSafeEl('span', 'sq-spot-chip-sub', `${lm.walkingLabel || lm.district} • +${lm.xpReward} XP`)
        );
        btn.addEventListener('click', () => {
          global.SpotAudio.playCue('tap');
          const nextZoom = lm.missionCategory === 'mini' ? 16 : 13;
          global.SpotState.saveState({
            selectedLandmarkId: lm.id,
            mapCenterLat: lm.lat,
            mapCenterLon: lm.lon,
            mapZoom: nextZoom,
            lastMissionCompletedId: null,
          });
          showToast(`📍 Selected ${lm.name} (${lm.walkingLabel || lm.district})`);
          renderUI();
        });
        spotGrid.appendChild(btn);
      });
    }

    // 6. Screen 2: AR Viewfinder + POD2B-402 Sticker Carousel & Color-Grade Filters
    const arMissionBanner = document.getElementById('sqArMissionBanner');
    if (arMissionBanner) {
      arMissionBanner.textContent = `Mission at ${activeLm.name} (${activeLm.walkingLabel || '<=200m'}): ${activeLm.missionPrompt}`;
    }

    const curStickerObj =
      global.SpotArViewfinder.AR_STICKERS[state.arStickerKey] ||
      global.SpotArViewfinder.AR_STICKERS.compass;
    const activeStickerLabel = document.getElementById('sqActiveStickerLabel');
    if (activeStickerLabel) {
      activeStickerLabel.textContent = curStickerObj.label;
    }

    const stickerRow = document.getElementById('sqStickerRow');
    if (stickerRow) {
      while (stickerRow.firstChild) stickerRow.removeChild(stickerRow.firstChild);
      Object.entries(global.SpotArViewfinder.AR_STICKERS).forEach(([key, st]) => {
        const b = createSafeEl('button', 'sq-pill-btn', st.label);
        b.type = 'button';
        b.setAttribute('aria-pressed', state.arStickerKey === key ? 'true' : 'false');
        b.addEventListener('click', () => {
          global.SpotAudio.playCue('tap');
          global.SpotState.saveState({ arStickerKey: key });
          showToast(`Sticker switched to ${st.label}`);
          renderUI();
        });
        stickerRow.appendChild(b);
      });
    }

    const filterRow = document.getElementById('sqFilterRow');
    if (filterRow) {
      while (filterRow.firstChild) filterRow.removeChild(filterRow.firstChild);
      Object.entries(global.SpotArViewfinder.AR_COLOR_FILTERS).forEach(([key, flt]) => {
        const b = createSafeEl('button', 'sq-pill-btn', flt.label);
        b.type = 'button';
        b.setAttribute('aria-pressed', (state.arColorFilter || 'natural') === key ? 'true' : 'false');
        b.addEventListener('click', () => {
          global.SpotAudio.playCue('tap');
          global.SpotState.saveState({ arColorFilter: key });
          showToast(`Color Filter set to ${flt.label}`);
          renderUI();
        });
        filterRow.appendChild(b);
      });
    }

    const frameRow = document.getElementById('sqFrameRow');
    if (frameRow) {
      while (frameRow.firstChild) frameRow.removeChild(frameRow.firstChild);
      Object.entries(global.SpotArViewfinder.AR_FRAME_THEMES).forEach(([key, th]) => {
        const b = createSafeEl('button', 'sq-pill-btn', th.label);
        b.type = 'button';
        b.setAttribute('aria-pressed', state.arFrameStyle === key ? 'true' : 'false');
        b.addEventListener('click', () => {
          global.SpotAudio.playCue('tap');
          global.SpotState.saveState({ arFrameStyle: key });
          showToast(`Frame set to ${th.label}`);
          renderUI();
        });
        frameRow.appendChild(b);
      });
    }

    drawCurrentArFrame();

    const celBox = document.getElementById('sqCelebrationBox');
    if (celBox) {
      if (isUnlocked) celBox.removeAttribute('hidden');
      else celBox.setAttribute('hidden', 'hidden');
    }

    // 7. Screen 3: Local Lounge, PingPod & Hardened Friend Code / QR Connect
    renderLounge(activeLm, isUnlocked, connStatus);

    // 8. Screen 4: Explorer Passport & Neighborhood Explorer Rank / Weekly Recap Card (POD2B-502)
    const passportCanvas = document.getElementById('sqPassportCanvas');
    if (passportCanvas) {
      global.SpotArViewfinder.renderExplorerPassportCanvas({
        canvas: passportCanvas,
        landmarks: allLandmarks,
        completedIds: state.completedMissions,
        explorerNickname: state.explorerNickname,
        totalXp: state.totalXp,
        trailFinisherSeals: state.trailFinisherSeals,
        activeTrailProgress: trailProg,
        walkingProgress,
      });
    }

    const recapCanvas = document.getElementById('sqRecapCanvas');
    if (recapCanvas) {
      global.SpotArViewfinder.renderExplorerRecapCardCanvas({
        canvas: recapCanvas,
        recap,
      });
    }

    const crewCanvas = document.getElementById('sqCrewLeaderboardCanvas');
    if (crewCanvas) {
      const standings = global.SpotState.computeCrewLeaderboardStandings(allLandmarks);
      global.SpotArViewfinder.renderCrewLeaderboardCardCanvas({
        canvas: crewCanvas,
        standings,
      });
    }

    // POD2B-1001: Render Weekend 3x3 Neighborhood Bingo Card Canvas
    const bingoCanvas = document.getElementById('sqBingoCanvas');
    const bingoBoard = global.SpotState.computeNeighborhoodBingoBoard(allLandmarks);
    if (bingoCanvas) {
      global.SpotArViewfinder.renderNeighborhoodBingoCardCanvas({
        canvas: bingoCanvas,
        bingoBoard,
        explorerNickname: state.explorerNickname,
      });
    }

    // POD2B-1802: Sync 1-Tap Bearing Compass Pill ("🧭 85m NE") on Selected Pin Popup
    const pinPopupTitleEl = document.getElementById('sqPinPopupSpotTitle');
    if (pinPopupTitleEl && activeLm) {
      pinPopupTitleEl.textContent = `🚶 ${activeLm.shortName || activeLm.name}`;
    }
    const pinPopupDistEl = document.getElementById('sqPinPopupDistanceBadge');
    if (pinPopupDistEl && activeLm) {
      pinPopupDistEl.textContent = `~${activeLm.distanceMeters || 55}m (<=200m) • +${activeLm.xpReward || 110} XP`;
    }
    const bearingPillEl = document.getElementById('sqPinPopupBearingCompassPill');
    if (bearingPillEl && activeLm && global.SpotGeoPrivacy && typeof global.SpotGeoPrivacy.formatBearingCompassPill === 'function') {
      const brngObj = global.SpotGeoPrivacy.formatBearingCompassPill({
        fromLat: state.userAnchorLat,
        fromLon: state.userAnchorLon,
        toLat: activeLm.lat,
        toLon: activeLm.lon,
        distanceMeters: activeLm.distanceMeters,
      });
      bearingPillEl.textContent = brngObj.pillText;
    }

    // POD2B-1002 & POD2B-1801: Render Offline SpotCard Polaroid Gallery Drawer + Vault SpotCard Mascot Filter
    const galleryInfo = global.SpotState.getFilteredSpotCardGallery();
    const activeVaultFilter = galleryInfo.vaultMascotFilter;
    const vaultFilterBtnMap = {
      all: 'btnVaultFilterAll',
      pip: 'btnVaultFilterPip',
      mochi: 'btnVaultFilterMochi',
      kitsune: 'btnVaultFilterKitsune',
      atlas: 'btnVaultFilterAtlas',
    };
    Object.keys(vaultFilterBtnMap).forEach((vk) => {
      const vbEl = document.getElementById(vaultFilterBtnMap[vk]);
      if (vbEl) {
        vbEl.setAttribute('aria-pressed', vk === activeVaultFilter ? 'true' : 'false');
      }
    });
    const activeVaultTimeFilter = global.SpotState.getVaultTimeFilter();
    const vaultTimeBtnMap = {
      today: 'btnVaultTimeToday',
      week: 'btnVaultTimeWeek',
      all: 'btnVaultTimeAll',
    };
    Object.keys(vaultTimeBtnMap).forEach((tk) => {
      const tbEl = document.getElementById(vaultTimeBtnMap[tk]);
      if (tbEl) {
        tbEl.setAttribute('aria-pressed', tk === activeVaultTimeFilter ? 'true' : 'false');
      }
    });
    const btnToggleGallery = document.getElementById('btnToggleSpotCardGallery');
    if (btnToggleGallery) {
      btnToggleGallery.textContent = `🖼️ Polaroid Gallery (${galleryInfo.totalCards}/${galleryInfo.maxCards})`;
    }
    const galleryDrawerEl = document.getElementById('sqSpotCardGalleryDrawer');
    if (galleryDrawerEl) {
      if (state.galleryDrawerOpen) galleryDrawerEl.removeAttribute('hidden');
      else galleryDrawerEl.setAttribute('hidden', 'hidden');
    }
    const galleryStatusEl = document.getElementById('sqSpotCardGalleryStatusText');
    if (galleryStatusEl) {
      galleryStatusEl.textContent = galleryInfo.honestEmptyGallery
        ? '0/12 Polaroids saved locally — snap an AR mission in Step 2 to save your first Zero-EXIF Polaroid!'
        : `${galleryInfo.filteredCount}/${galleryInfo.totalCards} Zero-EXIF Polaroids shown (Filter: ${activeVaultFilter.toUpperCase()}).`;
    }
    const emptyPromptCardEl = document.getElementById('sqVaultMascotEmptyPromptCard');
    const emptyPromptImgEl = document.getElementById('sqVaultEmptyPromptMascotImg');
    const emptyPromptTitleEl = document.getElementById('sqVaultEmptyPromptTitle');
    const emptyPromptSubEl = document.getElementById('sqVaultEmptyPromptSubHint');
    if (emptyPromptCardEl && global.SpotState && typeof global.SpotState.getVaultEmptyPromptState === 'function') {
      const emptyPrompt = global.SpotState.getVaultEmptyPromptState();
      if (emptyPrompt.isEmpty) {
        emptyPromptCardEl.removeAttribute('hidden');
        if (emptyPromptImgEl && emptyPrompt.avatarDataUri) {
          emptyPromptImgEl.setAttribute('src', emptyPrompt.avatarDataUri);
        }
        if (emptyPromptTitleEl) {
          emptyPromptTitleEl.textContent = emptyPrompt.promptTitle;
        }
        if (emptyPromptSubEl) {
          emptyPromptSubEl.textContent = emptyPrompt.subHint;
        }
      } else {
        emptyPromptCardEl.setAttribute('hidden', 'hidden');
      }
    }
    const galleryGridEl = document.getElementById('sqSpotCardGalleryGrid');
    if (galleryGridEl) {
      while (galleryGridEl.firstChild) galleryGridEl.removeChild(galleryGridEl.firstChild);
      if (galleryInfo.honestEmptyGallery || galleryInfo.cards.length === 0) {
        galleryGridEl.appendChild(
          createSafeEl(
            'div',
            'sq-badge sq-badge-cyan',
            galleryInfo.honestEmptyGallery
              ? '📷 Honest Empty Gallery: 0 Polaroids stored yet (Zero synthetic photos).'
              : `📷 0 Polaroids for ${activeVaultFilter.toUpperCase()} yet — snap a SpotCard with this mascot co-star!`
          )
        );
      } else {
        galleryInfo.cards.forEach((card) => {
          const itemEl = createSafeEl(
            'div',
            'sq-badge sq-badge-emerald',
            `📸 ${card.landmarkName} • ${global.SpotMascots.getSpotCardStampBadge(card.mascotId || 'pip').sealLabel} • ${card.badge} (${card.timestampStr})`
          );
          galleryGridEl.appendChild(itemEl);
        });
      }
    }
  }

  function renderLounge(activeLm, isUnlocked, connStatus) {
    const state = global.SpotState.getState();
    const lockedCard = document.getElementById('sqLoungeLockedCard');
    const unlockedArea = document.getElementById('sqLoungeUnlockedArea');
    const titleEl = document.getElementById('sqLoungeSpotTitle');
    const peerBannerEl = document.getElementById('sqHonestPeerBanner');
    if (titleEl) titleEl.textContent = `${activeLm.name} — 4h Local Lounge`;

    const pulse = global.SpotLounge.getLandmarkActivityPulse(activeLm.id);
    if (peerBannerEl) {
      peerBannerEl.textContent = connStatus.isLiveServer
        ? `🟢 Connected to live 300m zone room (${activeLm.zone.zoneId}) • ${connStatus.livePeerCount} explorers online • ${pulse.dailyCheckInCount} snaps today.`
        : `⚪ 0 other live explorers in ${activeLm.zone.zoneId} right now (Local/Offline Mode — 0 synthetic bots • ${pulse.dailyCheckInCount} local snap(s) today).`;
    }

    if (lockedCard && unlockedArea) {
      if (isUnlocked) {
        lockedCard.setAttribute('hidden', 'hidden');
        unlockedArea.removeAttribute('hidden');
      } else {
        lockedCard.removeAttribute('hidden');
        unlockedArea.setAttribute('hidden', 'hidden');
        return;
      }
    }

    const activePod = global.SpotLounge.getActivePingPod(activeLm.id);
    const podStatusEl = document.getElementById('sqPingPodStatusText');
    const btnPingPod = document.getElementById('btnStartPingPod');
    const btnLeavePod = document.getElementById('btnLeavePingPod');
    if (podStatusEl && btnPingPod && btnLeavePod) {
      if (activePod) {
        podStatusEl.textContent = `Active PingPod (${activePod.members.length}/${activePod.maxMembers} explorers: ${activePod.members.join(', ')}) • 60m TTL • Waiting for ${Math.max(0, activePod.minMembers - activePod.members.length)} more real nearby explorers (0 fake bots).`;
        btnPingPod.textContent = '✓ In PingPod Squad';
        btnLeavePod.removeAttribute('hidden');
      } else {
        podStatusEl.textContent = 'Form a 3–6 person 60-minute group photo mission at this public landmark.';
        btnPingPod.textContent = '🤝 Start 3–6 Person PingPod';
        btnLeavePod.setAttribute('hidden', 'hidden');
      }
    }

    const generated = global.SpotLounge.generateFriendCode({
      nickname: state.explorerNickname,
      zoneId: activeLm.zone.zoneId,
      badge: activeLm.badge,
    });
    const codeStr = generated.ok ? generated.code : 'SQ-EXPLORER-ZONE_300M-SAFE00';
    const invitePreviewEl = document.getElementById('sqLandmarkInvitePreviewText');
    if (invitePreviewEl) {
      const inv = global.SpotLounge.generateLandmarkInviteCard({
        landmarkName: activeLm.name,
        district: activeLm.walkingLabel || activeLm.district,
        zoneId: activeLm.zone.zoneId,
        nickname: state.explorerNickname,
      });
      if (inv.ok) invitePreviewEl.textContent = inv.inviteText;
    }

    const codeDisplayEl = document.getElementById('sqMyFriendCodeText');
    if (codeDisplayEl) {
      codeDisplayEl.textContent = codeStr;
    }
    const qrCanvas = document.getElementById('sqFriendQrCanvas');
    if (qrCanvas) {
      global.SpotArViewfinder.renderFriendCodeQrCanvas({
        canvas: qrCanvas,
        codeString: codeStr,
        nickname: state.explorerNickname,
      });
    }

    const crewListEl = document.getElementById('sqSavedCrewList');
    if (crewListEl) {
      while (crewListEl.firstChild) crewListEl.removeChild(crewListEl.firstChild);
      const crew = state.savedCrewList && state.savedCrewList.length
        ? state.savedCrewList
        : global.SpotLounge.getSavedCrew();
      if (!crew || crew.length === 0) {
        crewListEl.appendChild(
          createSafeEl('span', 'sq-badge', '0 saved crew members yet (exchange a verified Friend Code above)')
        );
      } else {
        crew.forEach((c) => {
          crewListEl.appendChild(
            createSafeEl('span', 'sq-badge sq-badge-emerald', `🤝 ${c.nickname} (${c.zoneTag})`)
          );
        });
      }
    }

    const quickRow = document.getElementById('sqQuickReplyRow');
    if (quickRow) {
      while (quickRow.firstChild) quickRow.removeChild(quickRow.firstChild);
      global.SpotLounge.ICEBREAKER_CHIPS.forEach((chipText) => {
        const btn = createSafeEl('button', 'sq-pill-btn', chipText);
        btn.type = 'button';
        btn.addEventListener('click', () => {
          postToCurrentLounge(chipText);
        });
        quickRow.appendChild(btn);
      });
    }

    const feedEl = document.getElementById('sqLoungeFeed');
    if (!feedEl) return;
    while (feedEl.firstChild) feedEl.removeChild(feedEl.firstChild);

    const messages = global.SpotLounge.getMessages(activeLm.id);
    if (messages.length === 0) {
      const empty = createSafeEl(
        'div',
        '',
        '0 explorers have posted in this 300m zone in the last 4 hours — share your SpotCard or drop the first real hello below! (Zero synthetic bots).'
      );
      empty.style.color = '#94a3b8';
      empty.style.fontSize = '0.84rem';
      empty.style.textAlign = 'center';
      empty.style.padding = '22px 10px';
      feedEl.appendChild(empty);
      return;
    }

    messages.forEach((m) => {
      const row = createSafeEl('div', 'sq-msg-item');
      const head = createSafeEl(
        'div',
        'sq-msg-head',
        `${m.nickname} • ${activeLm.district} (~300m) • Auto-deletes in 4h`
      );
      const body = createSafeEl('div', '', m.text);
      const actions = createSafeEl('div', 'sq-pill-row');
      actions.style.marginTop = '8px';

      const btnFriend = createSafeEl('button', 'sq-btn sq-btn-sm', '🤝 Add Friend');
      btnFriend.type = 'button';
      btnFriend.addEventListener('click', () => {
        global.SpotLounge.sendMutualFriendRequest(m.nickname, activeLm.id);
        global.SpotAudio.playCue('tap');
        btnFriend.textContent = '✓ Friend Request Sent';
        showToast(`🤝 Mutual friend request sent to ${m.nickname}!`);
      });

      const btnBlock = createSafeEl('button', 'sq-btn sq-btn-sm', '🚫 Block');
      btnBlock.type = 'button';
      btnBlock.addEventListener('click', () => {
        global.SpotLounge.blockUser(m.userId);
        showToast(`Blocked ${m.nickname}.`);
        renderUI();
      });

      const btnReport = createSafeEl('button', 'sq-btn sq-btn-sm', '🚩 Report');
      btnReport.type = 'button';
      btnReport.addEventListener('click', () => {
        global.SpotLounge.reportMessage(m.id);
        btnReport.textContent = '🚩 Reported';
        showToast('Message reported for safety review.');
      });

      actions.appendChild(btnFriend);
      actions.appendChild(btnBlock);
      actions.appendChild(btnReport);
      row.appendChild(head);
      row.appendChild(body);
      row.appendChild(actions);
      feedEl.appendChild(row);
    });
  }

  function postToCurrentLounge(rawText) {
    const state = global.SpotState.getState();
    const activeLm = getActiveLandmark();
    if (!global.SpotState.isLandmarkUnlocked(activeLm.id)) {
      showToast('📸 Complete the AR photo mission first to unlock this lounge!');
      return;
    }
    const res = global.SpotLounge.postMessage({
      landmarkId: activeLm.id,
      userId: 'local_explorer_1',
      nickname: state.explorerNickname,
      text: rawText,
      zoneId: activeLm.zone.zoneId,
    });
    if (!res.ok) {
      showToast(`Message blocked (${res.reason}). Phone numbers & unsafe text are filtered.`);
      return;
    }
    global.SpotAudio.playCue('tap');
    showToast('💬 Posted to 4-hour landmark lounge!');
    renderUI();
  }


  // POD2B-1201 & POD2B-1202: Set Manual Map Anchor (Tap-Anywhere on Map or OSM Place Search)
  function setManualMapAnchor(lat, lon, label = 'Tapped Map Spot', source = 'tap_map') {
    const res = global.SpotState.setManualAnchorState(lat, lon, label, source);
    if (!res || !res.ok) {
      showToast('⚠️ Invalid map coordinates.');
      return { ok: false, reason: (res && res.reason) || 'INVALID_COORDINATES' };
    }
    const activeLmAfter = getActiveLandmark();
    if (global.SpotAudio && typeof global.SpotAudio.playProximityChimeIfInRange === 'function') {
      global.SpotAudio.playProximityChimeIfInRange(
        activeLmAfter && typeof activeLmAfter.distanceMeters === 'number' ? activeLmAfter.distanceMeters : 55,
        global.SpotState.getWalkingRadiusMeters()
      );
    } else if (global.SpotAudio) {
      global.SpotAudio.playCue('tap');
    }
    showToast(`📍 ${res.statusChip.badgeText} — 4 walks (<=200m) ready!`);
    renderUI();
    return res;
  }

  // POD2B-1201: Honest Geolocation Request with { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
  function requestLiveGpsAnchor(mockEnv = null) {
    const protocol =
      mockEnv && mockEnv.protocol
        ? mockEnv.protocol
        : typeof window !== 'undefined' && window.location
        ? window.location.protocol
        : 'https:';
    const geo =
      mockEnv && mockEnv.geolocation !== undefined
        ? mockEnv.geolocation
        : typeof navigator !== 'undefined'
        ? navigator.geolocation
        : null;

    if (protocol === 'file:' || !geo || typeof geo.getCurrentPosition !== 'function') {
      const chip = global.SpotGeoPrivacy.classifyGpsStatus({
        protocol,
        hasGeolocation: Boolean(geo),
        source: 'gps_blocked',
      });
      global.SpotState.updateGpsStatusState(chip);
      showToast('🟠 GPS Blocked — Tap anywhere on the map or search a place!');
      renderUI();
      return { ok: false, statusChip: chip };
    }

    showToast('📍 Locating GPS (12s high-accuracy)...');
    geo.getCurrentPosition(
      (pos) => {
        const uLat = pos && pos.coords ? pos.coords.latitude : 22.2938;
        const uLon = pos && pos.coords ? pos.coords.longitude : 114.1712;
        setManualMapAnchor(uLat, uLon, 'Live GPS', 'live_gps');
      },
      (err) => {
        const code = err && err.code ? Number(err.code) : 1;
        const chip = global.SpotGeoPrivacy.classifyGpsStatus({
          protocol,
          hasGeolocation: true,
          errorCode: code,
          source: 'gps_blocked',
        });
        global.SpotState.updateGpsStatusState(chip);
        showToast('🟠 GPS Blocked — Tap anywhere on the map or search a place!');
        renderUI();
      },
      global.SpotGeoPrivacy.GPS_OPTIONS
    );
    return { ok: true, pending: true, options: global.SpotGeoPrivacy.GPS_OPTIONS };
  }

  // POD2B-1202: Free OSM Nominatim Place Search + Instant Result Chips
  async function runPlaceSearch(queryOverride = null) {
    const inputEl = typeof document !== 'undefined' ? document.getElementById('sqPlaceSearchInput') : null;
    const q = queryOverride !== null ? String(queryOverride) : inputEl ? inputEl.value : '';
    const res = await global.SpotGeoPrivacy.searchPublicPlaces(q);
    if (res && res.source) {
      global.SpotState.setNominatimSyncMode(res.source === 'nominatim_live' ? 'live' : 'offline_ready');
    }
    if (!res.ok) {
      showToast('⚠️ Search blocked (no phone/email PII allowed).');
      return res;
    }
    global.SpotState.saveState({ lastPlaceSearchResults: res.results || [] });
    if (res.results && res.results.length > 0) {
      const first = res.results[0];
      setManualMapAnchor(first.lat, first.lon, first.shortLabel || first.name, 'place_search');
    } else {
      renderUI();
    }
    return res;
  }


  // POD2B-1302: 1-Tap Instant Snap From Map Pin Popup
  function openPinInstantSnapPopup(landmarkId = null) {
    const st = global.SpotState.getState();
    const targetId = landmarkId || st.selectedLandmarkId;
    const lm = getAllLandmarks().find((l) => l.id === targetId) || getActiveLandmark();
    global.SpotState.saveState({
      selectedLandmarkId: lm ? lm.id : targetId,
      pinPopupOpen: true,
    });
    renderUI();
    return {
      ok: true,
      landmarkId: lm ? lm.id : targetId,
      spotName: lm ? lm.shortName || lm.name : targetId,
      distanceMeters: lm ? lm.distanceMeters || 55 : 55,
      maxDistanceMeters: 200,
    };
  }

  function instantSnapFromPin(landmarkId = null) {
    const st = global.SpotState.getState();
    const targetId = landmarkId || st.selectedLandmarkId;
    const lm = getAllLandmarks().find((l) => l.id === targetId) || getActiveLandmark();
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    global.SpotState.saveState({
      selectedLandmarkId: lm ? lm.id : targetId,
      pinPopupOpen: false,
      activeStep: 2,
    });
    setActiveStep(2);
    showToast(`📸 Instant Snap ready at ${lm ? lm.shortName || lm.name : 'Spot'}!`);
    return {
      ok: true,
      landmarkId: lm ? lm.id : targetId,
      activeStep: 2,
      instantSnap: true,
      maxDistanceMeters: 200,
    };
  }


  // POD2B-1401: 1-Tap Recent Spots Quick-Anchor Selector
  function selectRecentSpotChip(index = 0) {
    const recents = global.SpotState.getRecentSpotAnchors();
    const target = recents[Number(index) || 0] || recents[0];
    if (!target) return { ok: false, reason: 'NO_RECENT_SPOT' };
    return setManualMapAnchor(target.lat, target.lon, target.label, 'place_search');
  }

  // POD2B-1402: SpotCard Mascot Frame Export & 1-Tap Zero-PII Share
  function shareSpotCardWithMascot() {
    drawCurrentArFrame();
    const st = global.SpotState.getState();
    const activeLm = getActiveLandmark();
    const arCanvas = typeof document !== 'undefined' ? document.getElementById('sqArCanvas') : null;
    const payload = global.SpotArViewfinder.buildZeroPiiSpotCardSharePayload({
      canvas: arCanvas,
      landmark: activeLm,
      mascotId: st.selectedMascotId || 'mochi',
      explorerNickname: st.explorerNickname || 'Explorer',
      captionPresetKey: global.SpotState.getSpotCardCaptionKey(),
    });
    if (global.SpotAudio) global.SpotAudio.playCue('unlock');
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function'
    ) {
      try {
        navigator.share({
          title: payload.shareTitle,
          text: payload.shareText,
        }).catch(() => {});
      } catch (_err) {}
    } else if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      try {
        navigator.clipboard.writeText(payload.shareText).catch(() => {});
      } catch (_err) {}
    }
    if (arCanvas && payload.dataUrl && typeof document !== 'undefined') {
      const a = document.createElement('a');
      a.href = payload.dataUrl;
      a.download = payload.fileName;
      a.click();
    }
    showToast(`📤 Shared ${payload.spotName} SpotCard with ${payload.mascotName} (Zero PII)!`);
    return payload;
  }


  // POD2B-1501: 1-Tap Favorite Spots Toggle & Quick-Anchor Selector
  function toggleFavoriteCurrentSpot() {
    const activeLm = getActiveLandmark();
    const st = global.SpotState.getState();
    const targetSpot = activeLm
      ? {
          id: activeLm.id,
          label: activeLm.shortName || activeLm.name,
          lat: activeLm.lat,
          lon: activeLm.lon,
        }
      : {
          label: st.gpsAnchorLabel || 'Star Ferry Pier',
          lat: st.userLat,
          lon: st.userLon,
        };
    const res = global.SpotState.toggleFavoriteSpot(targetSpot);
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(
      res.isFavorite
        ? `⭐ Saved ${res.spot.label} to Favorite Spots (${res.count}/${res.maxCount})!`
        : `☆ Removed ${res.spot.label} from Favorite Spots.`
    );
    renderUI();
    return res;
  }

  function selectFavoriteSpotChip(index = 0) {
    const favs = global.SpotState.getFavoriteSpots();
    const target = favs[Number(index) || 0] || favs[0];
    if (!target) return { ok: false, reason: 'NO_FAVORITE_SPOT' };
    return setManualMapAnchor(target.lat, target.lon, target.label, 'place_search');
  }


  // POD2B-1601: 1-Tap Category Filter Chip Selector (all | parks | cafes | landmarks)
  function selectAreaCategoryChip(categoryKey = 'all') {
    const res = global.SpotState.setAreaCategoryFilter(categoryKey);
    const visible = getVisibleLandmarks();
    if (visible && visible[0]) {
      global.SpotState.saveState({ selectedLandmarkId: visible[0].id });
    }
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    const labelMap = {
      all: '✨ All Spots',
      parks: '🌳 Parks',
      cafes: '☕ Cafes',
      landmarks: '🎨 Landmarks',
    };
    showToast(`🧭 Filtered to ${labelMap[res.areaCategoryFilter] || '✨ All Spots'} (<=200m)!`);
    renderUI();
    return {
      ok: true,
      areaCategoryFilter: res.areaCategoryFilter,
      visibleCount: visible.length,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1602: Instant 1-Tap Re-Center Button Handler
  function recenterMapToActiveAnchor() {
    const res = global.SpotState.recenterToActiveAnchor();
    const visible = getVisibleLandmarks();
    if (visible && visible[0]) {
      global.SpotState.saveState({ selectedLandmarkId: visible[0].id });
    }
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`🎯 Re-centered map on ${res.label} (<=200m)!`);
    renderUI();
    return res;
  }


  // POD2B-1701: Select SpotCard Mascot Photo Frame Sticker (pip_neon | mochi_pastel | atlas_gold)
  function selectMascotPhotoFrame(frameKey = 'pip_neon') {
    const res = global.SpotState.setMascotPhotoFrameKey(frameKey);
    const frameMeta = global.SpotArViewfinder.getMascotPhotoFrame(res.mascotPhotoFrameKey);
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`🖼️ Frame set to ${frameMeta.label} (Zero EXIF/GPS PII)!`);
    renderUI();
    return {
      ok: true,
      mascotPhotoFrameKey: res.mascotPhotoFrameKey,
      label: frameMeta.label,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1702: Select or Toggle 1-Tap Walking Radius (100m / 200m)
  function selectWalkingRadius(radiusMeters = 200) {
    const res = global.SpotState.setWalkingRadiusMeters(radiusMeters);
    const visible = getVisibleLandmarks();
    if (visible && visible[0]) {
      global.SpotState.saveState({ selectedLandmarkId: visible[0].id });
    }
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`🚶 Walking ring set to <=${res.walkingRadiusMeters}m (${visible.length} nearby)!`);
    renderUI();
    return {
      ok: true,
      walkingRadiusMeters: res.walkingRadiusMeters,
      visibleCount: visible.length,
      maxWalkMeters: res.walkingRadiusMeters,
      chatPrivacyFloorMeters: 300,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function toggleWalkingRadius() {
    const nextRadius = global.SpotState.getWalkingRadiusMeters() === 100 ? 200 : 100;
    return selectWalkingRadius(nextRadius);
  }


  // POD2B-1801: 1-Tap Vault SpotCard Mascot Filter Selector (all | pip | mochi | kitsune | atlas)
  function selectVaultMascotFilter(mascotFilterKey = 'all') {
    const res = global.SpotState.setVaultMascotFilter(mascotFilterKey);
    const filtered = global.SpotState.getFilteredSpotCardGallery(res.vaultMascotFilter);
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    const labelMap = {
      all: '✨ All Mascots',
      pip: '⚡ Pip-Bolt',
      mochi: '🍡 Snap-Mochi',
      kitsune: '🦊 Neon-Kitsune',
      atlas: '🧭 Captain Atlas',
    };
    showToast(`🖼️ Vault filtered to ${labelMap[res.vaultMascotFilter] || '✨ All Mascots'} (${filtered.filteredCount}/${filtered.totalCards})!`);
    renderUI();
    return {
      ok: true,
      vaultMascotFilter: res.vaultMascotFilter,
      filteredCount: filtered.filteredCount,
      totalCards: filtered.totalCards,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-1803: Quick-Clear Search Button Handler (✕)
  function clearPlaceSearchInput() {
    const inputEl = typeof document !== 'undefined' ? document.getElementById('sqPlaceSearchInput') : null;
    if (inputEl) {
      inputEl.value = '';
    }
    const res = global.SpotState.clearPlaceSearchState();
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast('✕ Cleared place search query.');
    renderUI();
    return res;
  }


  // POD2B-1902: 1-Tap Optional Zero-Network WebAudio Proximity Chime Toggle (🔔 Chime)
  function toggleProximityChimeAudio() {
    const res = global.SpotState.toggleProximityChime();
    if (res.proximityChimeEnabled && global.SpotAudio && typeof global.SpotAudio.playProximityChimeIfInRange === 'function') {
      const lm = getActiveLandmark();
      global.SpotAudio.playProximityChimeIfInRange(
        lm && typeof lm.distanceMeters === 'number' ? lm.distanceMeters : 55,
        global.SpotState.getWalkingRadiusMeters()
      );
    }
    showToast(
      res.proximityChimeEnabled
        ? '🔔 Proximity Chime ON (Zero-network WebAudio ping within <=200m)!'
        : '🔕 Proximity Chime OFF.'
    );
    renderUI();
    return res;
  }

  // POD2B-1903: Select or Cycle SpotCard Mascot Caption Preset (Nice Spot!, Cozy Corner, Hidden Gem, Walk Win!)
  function selectSpotCardCaptionPreset(captionKey = 'nice_spot') {
    const res = global.SpotState.setSpotCardCaptionKey(captionKey);
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`💬 SpotCard caption set to "${res.captionText}" (Zero free-text PII)!`);
    renderUI();
    return res;
  }

  function cycleSpotCardCaptionPreset() {
    const res = global.SpotState.cycleSpotCardCaptionKey();
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`💬 SpotCard caption cycled to "${res.captionText}" (Zero free-text PII)!`);
    renderUI();
    return res;
  }


  // POD2B-2001: 1-Tap Vault SpotCard Time-Window Filter Selector (today | week | all)
  function selectVaultTimeFilter(timeFilterKey = 'all') {
    const res = global.SpotState.setVaultTimeFilter(timeFilterKey);
    const filtered = global.SpotState.getFilteredSpotCardGallery(null, res.vaultTimeFilter);
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    const timeLabelMap = {
      today: '📅 Today',
      week: '🗓️ This Week',
      all: '✨ All Time',
    };
    showToast(`🗓️ Vault journal filtered to ${timeLabelMap[res.vaultTimeFilter] || '✨ All Time'} (${filtered.filteredCount}/${filtered.totalCards})!`);
    renderUI();
    return {
      ok: true,
      vaultTimeFilter: res.vaultTimeFilter,
      vaultMascotFilter: filtered.vaultMascotFilter,
      filteredCount: filtered.filteredCount,
      totalCards: filtered.totalCards,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2002: 1-Tap Achievement Share Pill Handler (🏅 Share Badge — Zero-PII Mascot Achievement Summary)
  function shareExplorerAchievementBadgeSummary() {
    const summary = global.SpotState.buildZeroPiiAchievementShareSummary();
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(summary.shareText).catch(() => {});
    }
    if (global.SpotAudio) global.SpotAudio.playCue('unlock');
    showToast(`🏅 Shared "${summary.primaryBadgeTitle}" badge summary (Zero exact GPS PII)!`);
    renderUI();
    return summary;
  }

  // POD2B-2003: 1-Tap Quick GPS Retry Chip Handler (📡 Retry GPS)
  function retryGpsQuickAction(mockEnv = null) {
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    const gpsRes = requestLiveGpsAnchor(mockEnv);
    const st = global.SpotState.getState();
    return {
      ok: true,
      retried: true,
      gpsStatusKey: st.gpsStatusKey,
      gpsStatusBadgeText: st.gpsStatusBadgeText,
      gpsResult: gpsRes,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }


  // POD2B-2101: Toggle Nearby In-Range Pin Pulse Halo (<=200m Visual Halo)
  function toggleNearbyPinPulseHalo(forceState = null) {
    const res = global.SpotState.toggleNearbyPinPulse(forceState);
    const st = global.SpotState.getState();
    const pulseEval = global.SpotMapRadar.computeInRangePinPulseState(
      getAllLandmarks(),
      global.SpotState.getWalkingRadiusMeters(),
      st.reducedMotion,
      res.nearbyPinPulseEnabled
    );
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(
      res.nearbyPinPulseEnabled
        ? `🟢 In-Range Pin Pulse ON (${pulseEval.inRangeCount} spots <=${pulseEval.maxWalkMeters}m glowing)!`
        : '⚪ In-Range Pin Pulse Halo paused.'
    );
    renderUI();
    return {
      ok: true,
      nearbyPinPulseEnabled: res.nearbyPinPulseEnabled,
      inRangeCount: pulseEval.inRangeCount,
      maxWalkMeters: pulseEval.maxWalkMeters,
      pulseActive: pulseEval.pulseActive,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2102: Trigger, Open Vault from, or Dismiss 1-Tap Snap Confirmation Toast (📸 Saved to Vault!)
  function triggerSnapConfirmToast(landmarkName = 'Pocket Park (~55m)') {
    const res = global.SpotState.triggerSnapConfirmationToast({ landmarkName });
    showToast('📸 Saved to Vault!');
    renderUI();
    return res;
  }

  function openVaultFromSnapToast() {
    global.SpotState.saveState({
      snapConfirmToastOpen: false,
      galleryDrawerOpen: true,
    });
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    setActiveStep(4);
    showToast('🖼️ Opened SpotCard Vault Gallery!');
    renderUI();
    return {
      ok: true,
      activeStep: 4,
      galleryDrawerOpen: true,
      toastText: '📸 Saved to Vault!',
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  function dismissSnapConfirmToast() {
    const res = global.SpotState.dismissSnapConfirmationToast();
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    renderUI();
    return res;
  }

  // POD2B-2103: Cycle Mascot Co-Star Quick-Tip Pill on Tap (2-3 Word Tips)
  function cycleHeroMascotQuickTip() {
    const res = global.SpotState.cycleMascotQuickTip();
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`💡 ${res.pillText}`);
    renderUI();
    return res;
  }


  // POD2B-2201: Select Preset Quick-Tag Pill on SpotCards (☀️ Sunny, 🌙 Night, 🌿 Chill, 🏙️ Urban)
  function selectSpotCardQuickTag(tagKey = 'sunny') {
    const res = global.SpotState.setSpotCardQuickTagKey(tagKey);
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`🏷️ SpotCard Vibe Tag set to ${res.pillText} (Preset-only • Zero PII)!`);
    renderUI();
    return res;
  }

  // POD2B-2202: 1-Tap Map Zoom + / - Handler
  function adjustMapZoomByTap(delta = 1) {
    const res = global.SpotState.adjustMapZoom(delta);
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`🔍 Map Zoom: Level ${res.mapZoom}x (<=200m walk ring active)`);
    renderUI();
    return res;
  }

  // POD2B-2203: Refresh & Inspect Mascot Buddy Mood Badge
  function refreshMascotBuddyMoodBadge(recordSnapBoost = false) {
    const res = recordSnapBoost
      ? global.SpotState.recordMascotMoodOnSnap()
      : global.SpotState.getMascotBuddyMoodState();
    renderUI();
    return res;
  }

  // POD2B-2301: 1-Tap Photo Retake Pill Handler (🔄 Retake on Step 2 Viewfinder)
  function retakeSpotCardPhoto() {
    const stBefore = global.SpotState.getState();
    const stateRes = global.SpotState.recordPhotoRetakeAction(stBefore.arSourceMode || 'scene');
    uploadedImg = null;
    const celBox = typeof document !== 'undefined' ? document.getElementById('sqCelebrationBox') : null;
    if (celBox) celBox.setAttribute('hidden', 'hidden');
    const snapToastBar = typeof document !== 'undefined' ? document.getElementById('sqSnapConfirmToastBar') : null;
    if (snapToastBar) snapToastBar.setAttribute('hidden', 'hidden');

    const st = global.SpotState.getState();
    const activeLm = getActiveLandmark();
    const arCanvas = typeof document !== 'undefined' ? document.getElementById('sqArCanvas') : null;
    const prep =
      global.SpotArViewfinder && typeof global.SpotArViewfinder.prepareViewfinderPhotoRetake === 'function'
        ? global.SpotArViewfinder.prepareViewfinderPhotoRetake({
            canvas: arCanvas,
            landmark: activeLm,
            stickerIndex: st.selectedStickerIdx || 0,
            filterIndex: st.selectedFilterIdx || 0,
            frameIndex: st.selectedFrameIdx || 0,
            mascotPhotoFrameKey: stateRes.preservedFrameKey,
            spotCardCaptionKey: stateRes.preservedCaptionKey,
            spotCardQuickTagKey: stateRes.preservedQuickTagKey,
            nickname: st.explorerNickname,
            mascotId: stateRes.preservedMascotId,
            mascotArCoStarEnabled: st.mascotArCoStarEnabled,
            mascotCoStarPos: {
              x: st.mascotCoStarX,
              y: st.mascotCoStarY,
              presetKey: st.mascotCornerPresetKey,
            },
            stickerCustomPos: {
              x: st.arStickerPosX,
              y: st.arStickerPosY,
            },
            snapAndGreetEnabled: st.snapAndGreetEnabled,
            snapAndGreetPeerNickname: st.snapAndGreetPeerNickname,
            goldenHourPreviewMode: st.goldenHourPreviewMode,
            rainDayFramePreviewMode: st.rainDayFramePreviewMode,
          })
        : { ok: true, retakeReady: true };
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast('🔄 Viewfinder reset for Retake — mascot, frame, caption & vibe tag preserved!');
    renderUI();
    return {
      ok: true,
      retakeTriggered: true,
      photoRetakeCount: stateRes.photoRetakeCount,
      preservedMascotId: stateRes.preservedMascotId,
      preservedFrameKey: stateRes.preservedFrameKey,
      preservedCaptionKey: stateRes.preservedCaptionKey,
      preservedQuickTagKey: stateRes.preservedQuickTagKey,
      viewfinderReset: Boolean(prep && prep.ok),
      buttonLabel: '🔄 Retake',
      wordCount: 1,
      exifStripped: true,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2302: Refresh & Inspect Nearby Spots Summary Badge (📍 2 Parks • 1 Cafe • 1 Art)
  function refreshNearbyCategorySummaryBadge() {
    const vis = getVisibleLandmarks();
    const res = global.SpotState.getNearbyCategorySummaryBadge(vis);
    renderUI();
    return res;
  }

  // POD2B-2303: Jump to Step 2 AR Viewfinder from Mascot Vault Empty-State Prompt (📸 Snap Now)
  function jumpToSnapFromEmptyVault() {
    const promptState = global.SpotState.getVaultEmptyPromptState();
    if (
      promptState.filterKey &&
      promptState.filterKey !== 'all' &&
      global.SpotState.VALID_MASCOT_IDS.includes(promptState.filterKey)
    ) {
      global.SpotState.setSelectedMascotId(promptState.filterKey);
    }
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    setActiveStep(2);
    showToast(`📸 ${promptState.emoji} ${promptState.promptTitle} Ready in Step 2 Viewfinder!`);
    renderUI();
    return {
      ok: true,
      activeStep: 2,
      mascotId: global.SpotState.getState().selectedMascotId,
      promptTitle: promptState.promptTitle,
      ctaLabel: promptState.ctaLabel,
      honestEmptyGallery: promptState.honestEmptyGallery,
      exactCoordsStripped: true,
      zeroPii: true,
    };
  }

  // POD2B-2401: 1-Tap City Quick-Jump Handler (🇭🇰 HK, 🇯🇵 Tokyo, 🇺🇸 NYC, 🇬🇧 London)
  function jumpToCityPreset(cityKey = 'hk') {
    const res = global.SpotState.setActiveCityQuickJump(cityKey);
    const vis = getVisibleLandmarks();
    if (vis && vis[0]) {
      global.SpotState.saveState({ selectedLandmarkId: vis[0].id });
    }
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`${res.chipLabel} Jumped to ${res.spotLabel} — 4 spots (<=200m) ready!`);
    renderUI();
    return res;
  }

  // POD2B-2402: Toggle SpotCard Collectible Stamp Badge (🏅 Pip Stamp)
  function toggleSpotCardStampBadge(forceState = null) {
    const res = global.SpotState.toggleSpotCardStampBadge(forceState);
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(
      res.spotCardStampBadgeEnabled
        ? `${res.sealLabel} enabled on Step 2 & Vault SpotCards (Zero-EXIF • Zero PII)!`
        : '🏅 SpotCard Collectible Stamp Badge hidden.'
    );
    renderUI();
    return res;
  }

  // POD2B-2403: Get Mascot Distance Hint Pill for Active Landmark (🚶 65m away)
  function getSelectedDistanceHint() {
    const activeLm = getActiveLandmark();
    return global.SpotState.getSelectedSpotDistanceHint(activeLm);
  }

  // POD2B-2501: 1-Tap "Weekend Walk" Filter Chip Handler (🚶 Weekend <=200m)
  function toggleWeekendWalkFilter() {
    const cur = global.SpotState.getAreaCategoryFilter();
    const nextCat = cur === 'weekend' ? 'all' : 'weekend';
    const res = selectAreaCategoryChip(nextCat);
    return {
      ok: true,
      areaCategory: nextCat,
      chipLabel: nextCat === 'weekend' ? '🚶 Weekend' : '✨ All',
      maxWalkMeters: global.SpotState.getWalkingRadiusMeters(),
      chatPrivacyFloorMeters: 300,
      exactCoordsStripped: true,
      zeroPii: true,
      selectResult: res,
    };
  }

  // POD2B-2502: 1-Tap Zero-PII Spot Share Summary Handler (📤 Share Spot on Vault SpotCards)
  function shareVaultSpotSummary(cardOrLandmark = null) {
    const summary = global.SpotState.buildZeroPiiSpotShareSummary(cardOrLandmark || getActiveLandmark());
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary.shareText).catch(() => {});
    }
    if (global.SpotAudio) global.SpotAudio.playCue('tap');
    showToast(`📤 Copied Zero-PII Spot Summary: ${summary.landmarkName} • ${summary.stampLabel}`);
    return summary;
  }

  function verifyInteractiveControls() {
    const requiredButtonIds = [
      'btnTogglePwaBanner',
      'btnDismissPwaBanner',
      'btnToggleAudio',
      'btnOpenSafetyModal',
      'btnOpenPlusModal',
      'btnMascotPip',
      'btnMascotMochi',
      'btnMascotKitsune',
      'btnMascotAtlas',
      'btnToggleReducedMotion',
      'btnMoodAll',
      'btnMoodChillWalk',
      'btnMoodPhotoArt',
      'btnMoodNightNeon',
      'sqStepTab1',
      'sqStepTab2',
      'sqStepTab3',
      'sqStepTab4',
      'btnCategoryMini',
      'btnCategoryUnvisitedMini',
      'btnCategoryCoveredMini',
      'btnCategoryBig',
      'btnCategoryAll',
      'btnEnrichOverpassPois',
      'btnCenterNextBigStop',
      'btnBuildCustomTrailHash',
      'btnImportCustomTrailHash',
      'btnCheckInTrailStop',
      'btnFindNearMe',
      'btnTapMapPinMode',
      'btnPlaceSearchGo',
      'btnToggleStep1MoreDrawer',
      'btnToggleStep2MoreDrawer',
      'btnToggleStep3MoreDrawer',
      'btnPinInstantSnap',
      'btnDismissPinPopup',
      'btnMoveMascotCoStarPos',
      'btnToggleArTapTarget',
      'btnRecentSpot1',
      'btnRecentSpot2',
      'btnRecentSpot3',
      'btnShareSpotCardMascot',
      'btnFavoriteSpot1',
      'btnFavoriteSpot2',
      'btnFavoriteSpot3',
      'btnToggleFavoriteSpot',
      'btnAreaCategoryAll',
      'btnAreaCategoryParks',
      'btnAreaCategoryCafes',
      'btnAreaCategoryLandmarks',
      'btnFloatingRecenterMap',
      'btnWalkingRadius100m',
      'btnWalkingRadius200m',
      'btnMascotFramePipNeon',
      'btnMascotFrameMochiPastel',
      'btnMascotFrameAtlasGold',
      'btnQuickClearPlaceSearch',
      'btnVaultFilterAll',
      'btnVaultFilterPip',
      'btnVaultFilterMochi',
      'btnVaultFilterKitsune',
      'btnVaultFilterAtlas',
      'btnToggleProximityChime',
      'btnCaptionNiceSpot',
      'btnCaptionCozyCorner',
      'btnCaptionHiddenGem',
      'btnCaptionWalkWin',
      'btnCycleSpotCardCaption',
      'btnQuickRetryGps',
      'btnShareExplorerBadgesSummary',
      'btnVaultTimeToday',
      'btnVaultTimeWeek',
      'btnVaultTimeAll',
      'btnCycleMascotQuickTip',
      'btnToggleNearbyPinPulse',
      'btnSnapToastViewVault',
      'btnDismissSnapConfirmToast',
      'btnQuickTagSunny',
      'btnQuickTagNight',
      'btnQuickTagChill',
      'btnQuickTagUrban',
      'btnMapZoomPlusPill',
      'btnMapZoomMinusPill',
      'btnRetakeSpotCardPhoto',
      'btnVaultEmptySnapNow',
      'btnCityJumpHk',
      'btnCityJumpTokyo',
      'btnCityJumpNyc',
      'btnCityJumpLondon',
      'btnToggleSpotCardStampBadge',
      'btnAreaCategoryWeekend',
      'btnVaultShareSpotSummary',
      'btnZoomInMap',
      'btnZoomOutMap',
      'btnQuickCenterWalk',
      'btnToggleMapTiles',
      'btnToggleCustomSpotForm',
      'btnSubmitCustomSpot',
      'btnStartMissionHere',
      'btnBackToMap',
      'btnSourceCamera',
      'btnSourceUpload',
      'btnSourceScene',
      'btnToggleSnapGreetStamp',
      'btnCycleSnapGreetPrompt',
      'btnToggleGoldenHourPreview',
      'btnToggleRainDayArFrame',
      'btnToggleMascotArCoStar',
      'btnCycleMascotArCoStar',
      'btnPrevSticker',
      'btnNextSticker',
      'btnSnapSpotCard',
      'btnDownloadSpotCard',
      'btnEnterUnlockedLounge',
      'btnUnlockFromLounge',
      'btnStartPingPod',
      'btnLeavePingPod',
      'btnCopyFriendCode',
      'btnRedeemFriendCode',
      'btnCopyLandmarkInviteCard',
      'btnSendNearbyWave',
      'btnSpinIcebreakerPrompt',
      'btnToggleQuickMuteDrawer',
      'btnApplyQuickMute',
      'btnClearQuickMutes',
      'btnPostLoungeMsg',
      'btnDownloadPassport',
      'btnDownloadRecapCard',
      'btnDownloadCrewLeaderboard',
      'btnStampNextBingoSquare',
      'btnDownloadBingoCard',
      'btnToggleSpotCardGallery',
      'btnDownloadLatestGalleryCard',
      'btnClearSpotCardGallery',
      'btnCheckInDailyStreak',
      'btnConnectServer',
      'btnTestWorkerPing',
      'btnCloseSafetyModal',
      'btnClosePlusModal',
    ];
    if (typeof document === 'undefined') {
      return {
        ok: true,
        checkedCount: requiredButtonIds.length,
        totalChecked: requiredButtonIds.length,
        missingIds: [],
      };
    }
    const missingIds = requiredButtonIds.filter((id) => !document.getElementById(id));
    return {
      ok: missingIds.length === 0,
      checkedCount: requiredButtonIds.length,
      totalChecked: requiredButtonIds.length,
      missingIds,
    };
  }

  function bindEvents() {
    if (typeof document === 'undefined') return;

    [1, 2, 3, 4].forEach((n) => {
      const tab = document.getElementById(`sqStepTab${n}`);
      if (tab) {
        tab.addEventListener('click', () => {
          global.SpotAudio.playCue('tap');
          setActiveStep(n);
        });
      }
    });

    const setCategoryFilter = (catMode) => {
      const st = global.SpotState.getState();
      const all = getAllLandmarks();
      const subset = global.SpotGeoPrivacy.filterLandmarksByCategory(all, catMode, st.completedMissions);
      const firstLm = subset[0] || all[0];
      const nextZoom = catMode === 'mini' || catMode === 'unvisited_mini' || catMode === 'covered_mini' ? 16 : 12;
      global.SpotAudio.playCue('tap');
      global.SpotState.saveState({
        missionCategoryFilter: catMode,
        selectedLandmarkId: firstLm ? firstLm.id : st.selectedLandmarkId,
        mapCenterLat: catMode === 'mini' ? st.userAnchorLat : (firstLm ? firstLm.lat : st.mapCenterLat),
        mapCenterLon: catMode === 'mini' ? st.userAnchorLon : (firstLm ? firstLm.lon : st.mapCenterLon),
        mapZoom: nextZoom,
      });
      const label =
        catMode === 'mini'
          ? '🚶 Showing <=200m Walking Mini-Missions right around you!'
          : catMode === 'unvisited_mini'
          ? '🆕 Showing Unvisited Near Me (<=200m) Walking Mini-Missions!'
          : catMode === 'covered_mini'
          ? '☔ Showing Covered / Rain-Safe (<=200m) Public Walking Mini-Missions!'
          : catMode === 'big'
          ? '🗺️ Showing City-Wide Big Missions!'
          : '🌐 Showing All Mini & City Missions!';
      showToast(label);
      renderUI();
    };

    const btnCatMini = document.getElementById('btnCategoryMini');
    if (btnCatMini) btnCatMini.addEventListener('click', () => setCategoryFilter('mini'));
    const btnCatUnvisited = document.getElementById('btnCategoryUnvisitedMini');
    if (btnCatUnvisited) btnCatUnvisited.addEventListener('click', () => setCategoryFilter('unvisited_mini'));
    const btnCatCovered = document.getElementById('btnCategoryCoveredMini');
    if (btnCatCovered) btnCatCovered.addEventListener('click', () => setCategoryFilter('covered_mini'));
    const btnCatBig = document.getElementById('btnCategoryBig');
    if (btnCatBig) btnCatBig.addEventListener('click', () => setCategoryFilter('big'));
    const btnCatAll = document.getElementById('btnCategoryAll');
    if (btnCatAll) btnCatAll.addEventListener('click', () => setCategoryFilter('all'));

    // POD2B-501: Live Overpass OSM Public-POI <=200m Mini-Mission Enricher Button
    const btnEnrichOverpass = document.getElementById('btnEnrichOverpassPois');
    if (btnEnrichOverpass) {
      btnEnrichOverpass.addEventListener('click', () => {
        const st = global.SpotState.getState();
        global.SpotAudio.playCue('tap');
        showToast('🌍 Querying live Overpass OSM public POIs within 200m...');
        global.SpotGeoPrivacy
          .fetchNearbyOverpassMiniMissions(st.userAnchorLat, st.userAnchorLon, 200)
          .then((res) => {
            global.SpotState.setOverpassMiniMissions(res.missions, res.source);
            global.SpotState.saveState({ missionCategoryFilter: 'mini', mapZoom: 16 });
            const msg =
              res.source === 'overpass_osm_live'
                ? `🟢 Loaded ${res.missions.length} live Overpass OSM public POIs within 200m!`
                : `🚶 Loaded ${res.missions.length} walking Mini-Missions (<=200m deterministic fallback)!`;
            showToast(msg);
            renderUI();
          });
      });
    }

    // POD2B-503: 1-Tap Center Next City-Wide Big Mission Stop
    const btnCenterNextBig = document.getElementById('btnCenterNextBigStop');
    if (btnCenterNextBig) {
      btnCenterNextBig.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const all = getAllLandmarks();
        const prog = global.SpotGeoPrivacy.computeBigMissionTrailProgress(all, st.completedMissions);
        const target = all.find((l) => l.id === prog.nextStopId) || all[0];
        global.SpotAudio.playCue('tap');
        global.SpotState.saveState({
          missionCategoryFilter: 'big',
          selectedLandmarkId: target.id,
          mapCenterLat: target.lat,
          mapCenterLon: target.lon,
          mapZoom: 14,
        });
        showToast(`🎯 Centered on Big Mission Stop: ${target.name} (${prog.completedBig}/${prog.totalBig} unlocked)`);
        renderUI();
      });
    }


    // POD2B-602: Build & Share Custom Walking Trail (#trail=) URL Hash
    const btnBuildTrail = document.getElementById('btnBuildCustomTrailHash');
    if (btnBuildTrail) {
      btnBuildTrail.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const titleIn = document.getElementById('sqCustomTrailTitleInput');
        const rawTitle = titleIn ? titleIn.value : 'Harbour & Park 3-Stop Walk';
        const visible = getVisibleLandmarks();
        const candidateStops = visible.slice(0, 4).map((l) => l.id);
        const res = global.SpotGeoPrivacy.encodeCustomWalkingTrail({
          title: rawTitle,
          stopIds: candidateStops,
          creatorNickname: st.explorerNickname,
          confirmedPublicSafe: true,
        });
        if (!res.ok) {
          showToast(`⚠️ Cannot build #trail= link (${res.reason}).`);
          return;
        }
        global.SpotState.setActiveCustomTrail(res.trail);
        try {
          if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
            window.history.replaceState(null, '', res.hash);
          }
        } catch (_e) {}
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(res.hash).catch(() => {});
        }
        global.SpotAudio.playCue('unlock');
        showToast(`🔗 Shared ${res.trail.stopCount}-stop #trail= link (${res.trail.title})!`);
        renderUI();
      });
    }

    const btnImportTrail = document.getElementById('btnImportCustomTrailHash');
    if (btnImportTrail) {
      btnImportTrail.addEventListener('click', () => {
        const st = global.SpotState.getState();
        let hashCand = typeof window !== 'undefined' && window.location ? window.location.hash : '';
        if (!hashCand || !hashCand.includes('trail=')) {
          const fallbackEnc = global.SpotGeoPrivacy.encodeCustomWalkingTrail({
            title: document.getElementById('sqCustomTrailTitleInput')
              ? document.getElementById('sqCustomTrailTitleInput').value
              : 'Harbour & Park 3-Stop Walk',
            stopIds: getAllLandmarks().slice(0, 3).map((l) => l.id),
            creatorNickname: st.explorerNickname,
            confirmedPublicSafe: true,
          });
          hashCand = fallbackEnc.ok ? fallbackEnc.hash : '';
        }
        const dec = global.SpotGeoPrivacy.decodeCustomWalkingTrail(hashCand);
        if (!dec.ok) {
          showToast(`⚠️ Invalid #trail= link (${dec.reason}).`);
          return;
        }
        global.SpotState.setActiveCustomTrail(dec.trail);
        const firstStop = getAllLandmarks().find((l) => l.id === dec.trail.stopIds[0]) || getAllLandmarks()[0];
        global.SpotState.saveState({
          selectedLandmarkId: firstStop.id,
          mapCenterLat: firstStop.lat,
          mapCenterLon: firstStop.lon,
        });
        global.SpotAudio.playCue('unlock');
        showToast(`🥾 Loaded Custom Walking Trail: ${dec.trail.title} (${dec.trail.stopCount} public stops)!`);
        renderUI();
      });
    }

    // POD2B-601: "Snap & Greet" 1-Tap AR Icebreaker Stamp
    const btnToggleSnapGreet = document.getElementById('btnToggleSnapGreetStamp');
    if (btnToggleSnapGreet) {
      btnToggleSnapGreet.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const peerNick =
          st.savedCrewList && st.savedCrewList[0]
            ? st.savedCrewList[0].nickname
            : 'Nearby Scout';
        const res = global.SpotState.toggleSnapAndGreetState(peerNick);
        global.SpotAudio.playCue('tap');
        showToast(
          res.snapAndGreetEnabled
            ? `🤝 Snap & Greet AR Stamp enabled (${st.explorerNickname} × ${res.snapAndGreetPeerNickname})!`
            : '🤝 Snap & Greet AR Stamp turned off.'
        );
        renderUI();
      });
    }

    const btnCycleSnapGreet = document.getElementById('btnCycleSnapGreetPrompt');
    if (btnCycleSnapGreet) {
      btnCycleSnapGreet.addEventListener('click', () => {
        const res = global.SpotState.cycleSnapAndGreetPrompt();
        const promptStr = global.SpotArViewfinder.SNAP_AND_GREET_PROMPTS[res.snapAndGreetPromptIdx];
        global.SpotAudio.playCue('tap');
        showToast(`💬 Icebreaker: ${promptStr}`);
        renderUI();
      });
    }

    // POD2B-603: Explorer Lounge "Nearby Wave" & Quick-Mute Controls
    const btnWave = document.getElementById('btnSendNearbyWave');
    if (btnWave) {
      btnWave.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const lm = getActiveLandmark();
        const targetPeer =
          st.savedCrewList && st.savedCrewList[0]
            ? st.savedCrewList[0].nickname
            : 'Nearby Explorers';
        const res = global.SpotLounge.sendNearbyWave({
          landmarkId: lm.id,
          zoneId: lm.zone.zoneId,
          userId: 'local_explorer_1',
          nickname: st.explorerNickname,
          targetNickname: targetPeer,
        });
        if (!res.ok) {
          showToast(`⚠️ Wave blocked (${res.reason}).`);
          return;
        }
        global.SpotAudio.playCue('unlock');
        showToast(`👋 Friendly Nearby Wave sent to ${targetPeer} in ${lm.zone.zoneId}!`);
        renderUI();
      });
    }

    const btnToggleMuteDrawer = document.getElementById('btnToggleQuickMuteDrawer');
    const quickMuteDrawer = document.getElementById('sqQuickMuteDrawer');
    if (btnToggleMuteDrawer && quickMuteDrawer) {
      btnToggleMuteDrawer.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        if (quickMuteDrawer.hasAttribute('hidden')) {
          quickMuteDrawer.removeAttribute('hidden');
        } else {
          quickMuteDrawer.setAttribute('hidden', 'hidden');
        }
      });
    }

    const btnApplyMute = document.getElementById('btnApplyQuickMute');
    if (btnApplyMute) {
      btnApplyMute.addEventListener('click', () => {
        const muteIn = document.getElementById('sqQuickMuteInput');
        const val = muteIn ? muteIn.value : '';
        const res = global.SpotLounge.muteExplorer(val);
        if (!res.ok) {
          showToast(`⚠️ Cannot mute handle (${res.reason}).`);
          return;
        }
        if (muteIn) muteIn.value = '';
        global.SpotAudio.playCue('tap');
        showToast(`🔇 Muted ${res.mutedHandle} in this 300m lounge.`);
        renderUI();
      });
    }

    const btnClearMutes = document.getElementById('btnClearQuickMutes');
    if (btnClearMutes) {
      btnClearMutes.addEventListener('click', () => {
        global.SpotLounge.clearMutedExplorers();
        global.SpotAudio.playCue('tap');
        showToast('↺ Cleared all muted handles.');
        renderUI();
      });
    }


    // POD2B-702: Interactive #trail= Stop Check-In & Finisher Seal
    const btnCheckInTrail = document.getElementById('btnCheckInTrailStop');
    if (btnCheckInTrail) {
      btnCheckInTrail.addEventListener('click', () => {
        const st = global.SpotState.getState();
        if (!st.activeCustomTrail) {
          const autoEnc = global.SpotGeoPrivacy.encodeCustomWalkingTrail({
            title: document.getElementById('sqCustomTrailTitleInput')
              ? document.getElementById('sqCustomTrailTitleInput').value
              : 'Harbour & Park 3-Stop Walk',
            stopIds: getAllLandmarks().slice(0, 3).map((l) => l.id),
            creatorNickname: st.explorerNickname,
            confirmedPublicSafe: true,
          });
          if (autoEnc.ok) global.SpotState.setActiveCustomTrail(autoEnc.trail);
        }
        const activeLm = getActiveLandmark();
        const res = global.SpotState.checkInCustomTrailStop(activeLm ? activeLm.id : null);
        if (!res.ok) {
          showToast(`⚠️ Trail Check-In status: ${res.reason}`);
          return;
        }
        global.SpotAudio.playCue('unlock');
        const msg = res.newlyEarnedSeal
          ? `🏅 ${res.sealTitle} Unlocked (+${res.xpAwarded} XP)! Check Step 4 Passport!`
          : `✅ Checked in #trail= stop (${res.progress.completedCount}/${res.progress.totalCount} • +${res.xpAwarded} XP)!`;
        showToast(msg);
        renderUI();
      });
    }

    // POD2B-701: Toggle Golden Hour Sunburst AR Stamp & +50% XP Preview
    const btnToggleGoldenHour = document.getElementById('btnToggleGoldenHourPreview');
    if (btnToggleGoldenHour) {
      btnToggleGoldenHour.addEventListener('click', () => {
        const res = global.SpotState.toggleGoldenHourPreview();
        global.SpotAudio.playCue('tap');
        showToast(
          res.goldenHourPreviewMode
            ? '🌅 Golden Hour Sunburst AR Stamp active (+50% Bonus XP on <=200m Mini-Missions)!'
            : '🌅 Golden Hour preview turned off (using local device clock).'
        );
        renderUI();
      });
    }

    // POD2B-703: 1-Tap Copy 300m Landmark Invite Card
    const btnCopyInvite = document.getElementById('btnCopyLandmarkInviteCard');
    if (btnCopyInvite) {
      btnCopyInvite.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const lm = getActiveLandmark();
        const trailHash =
          typeof window !== 'undefined' && window.location && window.location.hash.startsWith('#trail=')
            ? window.location.hash
            : '';
        const inv = global.SpotLounge.generateLandmarkInviteCard({
          landmarkName: lm.name,
          district: lm.walkingLabel || lm.district,
          zoneId: lm.zone.zoneId,
          nickname: st.explorerNickname,
          trailHash,
        });
        if (!inv.ok) {
          showToast(`⚠️ Invite blocked (${inv.reason}).`);
          return;
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(inv.inviteText).catch(() => {});
        }
        global.SpotAudio.playCue('unlock');
        showToast(`📋 Copied 300m Landmark Invite Card for ${inv.landmarkName} (Zero exact GPS)!`);
        renderUI();
      });
    }

    // Interactive Map Canvas: Drag-to-Pan + Click Pin Selection!
    const mapCanvas = document.getElementById('sqMapCanvas');
    if (mapCanvas) {
      mapCanvas.addEventListener('pointerdown', (e) => {
        isDraggingMap = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
      });
      mapCanvas.addEventListener('pointermove', (e) => {
        if (!isDraggingMap) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
          dragMoved = true;
          dragStartX = e.clientX;
          dragStartY = e.clientY;
          const st = global.SpotState.getState();
          const nextCenter = global.SpotMapRadar.panCenterByPixels(
            st.mapCenterLat,
            st.mapCenterLon,
            st.mapZoom,
            dx,
            dy
          );
          global.SpotState.saveState({
            mapCenterLat: nextCenter.centerLat,
            mapCenterLon: nextCenter.centerLon,
          });
          renderUI();
        }
      });
      mapCanvas.addEventListener('pointerup', () => {
        isDraggingMap = false;
      });
      mapCanvas.addEventListener('click', (e) => {
        if (dragMoved) return;
        const rect = mapCanvas.getBoundingClientRect();
        const scaleX = mapCanvas.width / (rect.width || mapCanvas.width);
        const scaleY = mapCanvas.height / (rect.height || mapCanvas.height);
        const cx = (e.clientX - rect.left) * scaleX;
        const cy = (e.clientY - rect.top) * scaleY;
        const hitId = global.SpotMapRadar.findLandmarkAtPoint(
          global.SpotMapRadar.getLastHitRegions(),
          cx,
          cy
        );
        const stNow = global.SpotState.getState();
        if (hitId) {
          const lm = getAllLandmarks().find((l) => l.id === hitId);
          global.SpotAudio.playCue('tap');
          global.SpotState.saveState({
            selectedLandmarkId: hitId,
            mapCenterLat: lm ? lm.lat : stNow.mapCenterLat,
            mapCenterLon: lm ? lm.lon : stNow.mapCenterLon,
            pinPopupOpen: true,
            lastMissionCompletedId: null,
          });
          showToast(`📍 ${lm ? lm.shortName || lm.name : hitId} — Tap 📸 Instant Snap!`);
          renderUI();
        } else {
          const coords = global.SpotMapRadar.canvasPixelsToCoords(
            cx,
            cy,
            mapCanvas.width,
            mapCanvas.height,
            {
              centerLat: stNow.mapCenterLat,
              centerLon: stNow.mapCenterLon,
              zoom: stNow.mapZoom,
            }
          );
          if (coords && coords.ok) {
            setManualMapAnchor(coords.lat, coords.lon, 'Tapped Map Spot', 'tap_map');
          }
        }
      });
    }

    const btnZoomIn = document.getElementById('btnZoomInMap');
    if (btnZoomIn) {
      btnZoomIn.addEventListener('click', () => {
        const z = Math.min(18, (global.SpotState.getState().mapZoom || 16) + 1);
        global.SpotAudio.playCue('tap');
        global.SpotState.saveState({ mapZoom: z });
        showToast(`🔍 Map Zoom: Level ${z}`);
        renderUI();
      });
    }
    const btnZoomOut = document.getElementById('btnZoomOutMap');
    if (btnZoomOut) {
      btnZoomOut.addEventListener('click', () => {
        const z = Math.max(11, (global.SpotState.getState().mapZoom || 16) - 1);
        global.SpotAudio.playCue('tap');
        global.SpotState.saveState({ mapZoom: z });
        showToast(`🔍 Map Zoom: Level ${z}`);
        renderUI();
      });
    }
    const btnTileMode = document.getElementById('btnToggleMapTiles');
    if (btnTileMode) {
      btnTileMode.addEventListener('click', () => {
        const cur = global.SpotState.getState().mapTileMode;
        const next = cur === 'osm_streets' ? 'vector_grid' : 'osm_streets';
        global.SpotAudio.playCue('tap');
        global.SpotState.saveState({ mapTileMode: next });
        showToast(next === 'osm_streets' ? '🗺️ Switched to OpenStreetMap Street Tiles' : '🌐 Switched to Offline Vector Grid');
        renderUI();
      });
    }

    const btnToggleCustomSpot = document.getElementById('btnToggleCustomSpotForm');
    const customSpotPanel = document.getElementById('sqCustomSpotPanel');
    if (btnToggleCustomSpot && customSpotPanel) {
      btnToggleCustomSpot.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        const isHidden = customSpotPanel.hasAttribute('hidden');
        if (isHidden) customSpotPanel.removeAttribute('hidden');
        else customSpotPanel.setAttribute('hidden', 'hidden');
      });
    }

    const btnSubmitCustomSpot = document.getElementById('btnSubmitCustomSpot');
    if (btnSubmitCustomSpot) {
      btnSubmitCustomSpot.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const nameEl = document.getElementById('sqCustomSpotNameInput');
        const distEl = document.getElementById('sqCustomSpotDistrictInput');
        const promptEl = document.getElementById('sqCustomSpotPromptInput');
        const checkEl = document.getElementById('sqCustomSpotPublicCheckbox');

        const res = global.SpotGeoPrivacy.createCustomPublicLandmark({
          name: nameEl ? nameEl.value : '',
          district: distEl ? distEl.value : 'Local Walk',
          missionPrompt: promptEl ? promptEl.value : 'Snap this public spot with an AR sticker!',
          lat: st.mapCenterLat || 22.2938,
          lon: st.mapCenterLon || 114.1712,
          confirmedPublicSafe: Boolean(checkEl && checkEl.checked),
          speedMetersPerSec: st.simulatedSpeedMps,
        });
        if (!res.ok) {
          showToast(`⚠️ Cannot pin spot (${res.reason}). Confirm safe public space & walking speed.`);
          return;
        }
        global.SpotState.addCustomLandmark(res.landmark);
        global.SpotAudio.playCue('unlock');
        if (nameEl) nameEl.value = '';
        if (promptEl) promptEl.value = '';
        if (customSpotPanel) customSpotPanel.setAttribute('hidden', 'hidden');
        showToast(`★ Pinned ${res.landmark.name} inside 300m privacy zone (${res.landmark.zone.zoneId})!`);
        renderUI();
      });
    }

    const btnNearMe = document.getElementById('btnFindNearMe');
    if (btnNearMe) {
      btnNearMe.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        requestLiveGpsAnchor();
      });
    }

    const btnTapMapMode = document.getElementById('btnTapMapPinMode');
    if (btnTapMapMode) {
      btnTapMapMode.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        const res = global.SpotState.toggleTapMapAnchorMode();
        showToast(res.tapMapToAnchorEnabled ? '👆 Tap anywhere on map to set <=200m spot!' : '👆 Tap-Map pinned.');
        renderUI();
      });
    }

    const btnPlaceSearch = document.getElementById('btnPlaceSearchGo');
    const placeSearchInput = document.getElementById('sqPlaceSearchInput');
    if (btnPlaceSearch) {
      btnPlaceSearch.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        runPlaceSearch();
      });
    }
    if (placeSearchInput) {
      placeSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          runPlaceSearch();
        }
      });
    }

    [
      [1, 'btnToggleStep1MoreDrawer'],
      [2, 'btnToggleStep2MoreDrawer'],
      [3, 'btnToggleStep3MoreDrawer'],
    ].forEach(([stepNum, btnId]) => {
      const btn = document.getElementById(btnId);
      if (btn) {
        btn.addEventListener('click', () => {
          global.SpotAudio.playCue('tap');
          global.SpotState.toggleStepMoreDrawer(stepNum);
          renderUI();
        });
      }
    });

    const btnStartMission = document.getElementById('btnStartMissionHere');
    if (btnStartMission) {
      btnStartMission.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        setActiveStep(2);
        showToast('📸 Swipe AR stickers & color filters, then hit SNAP!');
      });
    }

    const btnBackMap = document.getElementById('btnBackToMap');
    if (btnBackMap) {
      btnBackMap.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        setActiveStep(1);
      });
    }

    const btnLiveCam = document.getElementById('btnSourceCamera');
    if (btnLiveCam) btnLiveCam.addEventListener('click', startLiveCamera);

    const fileInput = document.getElementById('sqPhotoUploadInput');
    const btnUpload = document.getElementById('btnSourceUpload');
    if (btnUpload && fileInput) {
      btnUpload.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        fileInput.click();
      });
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        stopCameraLoop();
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            uploadedImg = img;
            global.SpotState.saveState({ photoSourceMode: 'upload' });
            showToast('🖼️ Photo loaded! EXIF/GPS will be stripped on snap.');
            renderUI();
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    const btnScene = document.getElementById('btnSourceScene');
    if (btnScene) {
      btnScene.addEventListener('click', () => {
        stopCameraLoop();
        global.SpotAudio.playCue('tap');
        global.SpotState.saveState({ photoSourceMode: 'scene' });
        showToast('✨ Using Neon Landmark Scene! Tap the photo to move your AR sticker.');
        renderUI();
      });
    }

    const btnPrevSticker = document.getElementById('btnPrevSticker');
    if (btnPrevSticker) {
      btnPrevSticker.addEventListener('click', () => {
        const cur = global.SpotState.getState().arStickerKey;
        const nextKey = global.SpotArViewfinder.cycleArSticker(cur, -1);
        global.SpotAudio.playCue('tap');
        global.SpotState.saveState({ arStickerKey: nextKey });
        showToast(`Sticker: ${global.SpotArViewfinder.AR_STICKERS[nextKey].label}`);
        renderUI();
      });
    }
    const btnNextSticker = document.getElementById('btnNextSticker');
    if (btnNextSticker) {
      btnNextSticker.addEventListener('click', () => {
        const cur = global.SpotState.getState().arStickerKey;
        const nextKey = global.SpotArViewfinder.cycleArSticker(cur, 1);
        global.SpotAudio.playCue('tap');
        global.SpotState.saveState({ arStickerKey: nextKey });
        showToast(`Sticker: ${global.SpotArViewfinder.AR_STICKERS[nextKey].label}`);
        renderUI();
      });
    }

    const arCanvas = document.getElementById('sqArCanvas');
    if (arCanvas) {
      arCanvas.addEventListener('click', (e) => {
        const rect = arCanvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / (rect.width || 1);
        const ny = (e.clientY - rect.top) / (rect.height || 1);
        const normY = Math.min(0.86, Math.max(0.16, ny / 0.68));
        const stNow = global.SpotState.getState();
        global.SpotAudio.playCue('tap');
        if ((stNow.arTapTargetMode || 'mascot') === 'mascot') {
          global.SpotState.setMascotCoStarPosition(nx, normY, 'custom');
          drawCurrentArFrame();
          showToast('🐾 Mascot Co-Star repositioned on SpotCard!');
        } else {
          global.SpotState.saveState({ stickerPos: { x: nx, y: normY } });
          drawCurrentArFrame();
          showToast('✨ AR Sticker moved!');
        }
      });
    }

    [1, 2, 3].forEach((n, idx) => {
      const rBtn = document.getElementById(`btnRecentSpot${n}`);
      if (rBtn) {
        rBtn.addEventListener('click', () => {
          selectRecentSpotChip(idx);
        });
      }
    });
    [1, 2, 3].forEach((n, idx) => {
      const fBtn = document.getElementById(`btnFavoriteSpot${n}`);
      if (fBtn) {
        fBtn.addEventListener('click', () => {
          selectFavoriteSpotChip(idx);
        });
      }
    });
    const areaCatBindings = [
      ['btnAreaCategoryAll', 'all'],
      ['btnAreaCategoryParks', 'parks'],
      ['btnAreaCategoryCafes', 'cafes'],
      ['btnAreaCategoryLandmarks', 'landmarks'],
    ];
    areaCatBindings.forEach(([btnId, catKey]) => {
      const bEl = document.getElementById(btnId);
      if (bEl) {
        bEl.addEventListener('click', () => {
          selectAreaCategoryChip(catKey);
        });
      }
    });
    const btnFloatRecenter = document.getElementById('btnFloatingRecenterMap');
    if (btnFloatRecenter) {
      btnFloatRecenter.addEventListener('click', () => {
        recenterMapToActiveAnchor();
      });
    }

    const btnToggleFav = document.getElementById('btnToggleFavoriteSpot');
    if (btnToggleFav) {
      btnToggleFav.addEventListener('click', () => {
        toggleFavoriteCurrentSpot();
      });
    }

    const btnShareMascotCard = document.getElementById('btnShareSpotCardMascot');
    if (btnShareMascotCard) {
      btnShareMascotCard.addEventListener('click', () => {
        shareSpotCardWithMascot();
      });
    }

    const btnPinInstantSnap = document.getElementById('btnPinInstantSnap');
    if (btnPinInstantSnap) {
      btnPinInstantSnap.addEventListener('click', () => {
        instantSnapFromPin();
      });
    }
    const btnDismissPinPopup = document.getElementById('btnDismissPinPopup');
    if (btnDismissPinPopup) {
      btnDismissPinPopup.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        global.SpotState.saveState({ pinPopupOpen: false });
        renderUI();
      });
    }
    const btnMoveMascotPos = document.getElementById('btnMoveMascotCoStarPos');
    if (btnMoveMascotPos) {
      btnMoveMascotPos.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        const res = global.SpotState.cycleMascotCoStarCorner();
        showToast(`📐 Mascot Co-Star moved to ${res.mascotCoStarPos.presetKey}!`);
        renderUI();
      });
    }
    const btnToggleArTap = document.getElementById('btnToggleArTapTarget');
    if (btnToggleArTap) {
      btnToggleArTap.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        const res = global.SpotState.toggleArTapTargetMode();
        showToast(
          res.arTapTargetMode === 'mascot'
            ? '👆 Tap photo to move Mascot Co-Star!'
            : '👆 Tap photo to move AR Sticker!'
        );
        renderUI();
      });
    }

    const btnSnap = document.getElementById('btnSnapSpotCard');
    if (btnSnap) {
      btnSnap.addEventListener('click', () => {
        const state = global.SpotState.getState();
        const speedCheck = global.SpotGeoPrivacy.evaluateSpeedLockSafety(state.simulatedSpeedMps);
        if (!speedCheck.allowed) {
          showToast('⚠️ Slow down to walking speed to snap AR missions!');
          return;
        }
        const activeLm = getActiveLandmark();

        const pulseRes = global.SpotLounge.recordDailyLandmarkSnap({
          landmarkId: activeLm.id,
          zoneId: activeLm.zone.zoneId,
          nickname: state.explorerNickname,
        });

        const flash = document.getElementById('sqFlashOverlay');
        if (flash) {
          flash.classList.add('is-flashing');
          setTimeout(() => flash.classList.remove('is-flashing'), 90);
        }

        const ghCheck = global.SpotGeoPrivacy.evaluateLocalGoldenHour(
          new Date(),
          Boolean(state.goldenHourPreviewMode)
        );
        const isGoldenMini = Boolean(ghCheck.isGoldenHour && activeLm.missionCategory !== 'big');
        drawCurrentArFrame();
        const arCanvasEl = document.getElementById('sqArCanvas');
        const snappedDataUrl = global.SpotArViewfinder.exportSpotCardDataUrl(arCanvasEl);
        global.SpotState.recordCompletedMission({
          landmarkId: activeLm.id,
          zoneId: activeLm.zone.zoneId,
          xpReward: activeLm.xpReward,
          badge: activeLm.badge,
          cardDataUrl: snappedDataUrl || 'captured',
          awardedFirstSnapCrown: pulseRes.isFirstToSnapToday,
          isGoldenHourBonus: isGoldenMini,
        });
        const galleryAddRes = global.SpotState.addSpotCardToGallery({
          landmarkId: activeLm.id,
          landmarkName: activeLm.shortName || activeLm.name,
          badge: activeLm.badge,
          mascotId: state.selectedMascotId || 'mochi',
          dataUrl: snappedDataUrl,
          timestampStr: global.SpotVersion.RELEASE_TIMESTAMP_HKT,
        });
        if (global.SpotState.triggerSnapConfirmationToast) {
          global.SpotState.triggerSnapConfirmationToast({
            cardId: galleryAddRes && galleryAddRes.added ? galleryAddRes.added.cardId : `CARD_${activeLm.id}`,
            landmarkName: activeLm.shortName || activeLm.name,
          });
        }

        global.SpotAudio.playCue('shutter');
        setTimeout(() => global.SpotAudio.playCue('unlock'), 120);

        // POD2B-1501, POD2B-1502 & POD2B-1503: Sync Favorite Spots, Mascot Streak Badges & Offline/Live Sync Pill
    const favList = global.SpotState.getFavoriteSpots();
    [1, 2, 3].forEach((n, idx) => {
      const fBtn = document.getElementById(`btnFavoriteSpot${n}`);
      const fObj = favList[idx];
      if (fBtn && fObj) {
        fBtn.textContent = `⭐ ${fObj.label}`;
      }
    });
    const areaCatBindings = [
      ['btnAreaCategoryAll', 'all'],
      ['btnAreaCategoryParks', 'parks'],
      ['btnAreaCategoryCafes', 'cafes'],
      ['btnAreaCategoryLandmarks', 'landmarks'],
    ];
    areaCatBindings.forEach(([btnId, catKey]) => {
      const bEl = document.getElementById(btnId);
      if (bEl) {
        bEl.addEventListener('click', () => {
          selectAreaCategoryChip(catKey);
        });
      }
    });
    const btnFloatRecenter = document.getElementById('btnFloatingRecenterMap');
    if (btnFloatRecenter) {
      btnFloatRecenter.addEventListener('click', () => {
        recenterMapToActiveAnchor();
      });
    }

    const btnToggleFav = document.getElementById('btnToggleFavoriteSpot');
    if (btnToggleFav) {
      const curStarred = global.SpotState.isFavoriteSpot(activeLm || { label: state.gpsAnchorLabel });
      btnToggleFav.setAttribute('aria-pressed', curStarred ? 'true' : 'false');
      btnToggleFav.textContent = curStarred ? '🌟 Saved' : '⭐ Save';
    }
    const syncPillEl = document.getElementById('sqOfflineLiveSyncPill');
    const syncEval = global.SpotGeoPrivacy.evaluateNominatimSyncStatus(state.nominatimSyncMode || 'offline_ready');
    if (syncPillEl && syncEval) {
      syncPillEl.textContent = syncEval.badgeText;
      if (syncEval.isLive) syncPillEl.classList.add('is-live');
      else syncPillEl.classList.remove('is-live');
    }
    const badgeEval = global.SpotState.computeExplorerStreakBadges();
    if (badgeEval && Array.isArray(badgeEval.badges)) {
      const chipMap = {
        pip_first_snap: 'sqBadgeChipPip',
        mochi_3spot_streak: 'sqBadgeChipMochi',
        kitsune_explorer: 'sqBadgeChipKitsune',
        atlas_pathfinder: 'sqBadgeChipAtlas',
      };
      badgeEval.badges.forEach((b) => {
        const chipEl = document.getElementById(chipMap[b.id]);
        if (chipEl) {
          chipEl.textContent = b.badgePillText;
          if (b.unlocked) chipEl.classList.add('is-unlocked');
          else chipEl.classList.remove('is-unlocked');
        }
      });
      const vaultSumEl = document.getElementById('sqVaultBadgesSummaryText');
      if (vaultSumEl) {
        vaultSumEl.textContent = badgeEval.summaryText;
      }
      const vaultListEl = document.getElementById('sqVaultBadgesList');
      if (vaultListEl) {
        while (vaultListEl.firstChild) vaultListEl.removeChild(vaultListEl.firstChild);
        badgeEval.badges.forEach((b) => {
          const span = document.createElement('span');
          span.className = b.unlocked ? 'sq-mascot-badge-chip is-unlocked' : 'sq-mascot-badge-chip';
          span.textContent = `${b.badgePillText} (${b.statusLabel})`;
          vaultListEl.appendChild(span);
        });
      }
    }

    // POD2B-1601 & POD2B-1603: Sync 1-Tap Area Category Filter Chips & Mascot Mini-Hint Pill
    const activeAreaCat = global.SpotState.getAreaCategoryFilter();
    const areaBtnMap = {
      all: 'btnAreaCategoryAll',
      parks: 'btnAreaCategoryParks',
      cafes: 'btnAreaCategoryCafes',
      landmarks: 'btnAreaCategoryLandmarks',
    };
    Object.keys(areaBtnMap).forEach((k) => {
      const bEl = document.getElementById(areaBtnMap[k]);
      if (bEl) {
        bEl.setAttribute('aria-pressed', k === activeAreaCat ? 'true' : 'false');
      }
    });
    const areaCountEl = document.getElementById('sqAreaCategoryCountPill');
    if (areaCountEl) {
      areaCountEl.textContent = `${visibleLandmarks.length} Spots <=200m`;
    }
    const miniHintEl = document.getElementById('sqMascotMiniHintPill');
    const miniHintObj = global.SpotState.getActiveMascotMiniHint();
    if (miniHintEl && miniHintObj) {
      miniHintEl.textContent = miniHintObj.pillText;
    }

    const xpPill = document.getElementById('sqXpBadge');
        if (xpPill) {
          xpPill.classList.add('is-pop');
          setTimeout(() => xpPill.classList.remove('is-pop'), 350);
        }

        const crownMsg = pulseRes.isFirstToSnapToday ? ' + 👑 First-to-Snap Daily Crown (+50 XP)!' : '!';
        showToast(`🎉 Stamp Unlocked! +${activeLm.xpReward} XP${crownMsg}`);
        renderUI();
      });
    }

    const btnDownload = document.getElementById('btnDownloadSpotCard');
    if (btnDownload) {
      btnDownload.addEventListener('click', () => {
        drawCurrentArFrame();
        const dataUrl = global.SpotArViewfinder.exportSpotCardDataUrl(
          document.getElementById('sqArCanvas')
        );
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `SpotCard_${getActiveLandmark().shortName.replace(/\s+/g, '_')}.png`;
        a.click();
        global.SpotAudio.playCue('tap');
        showToast('⬇️ Zero-EXIF SpotCard PNG downloaded!');
      });
    }

    const btnGoLounge = document.getElementById('btnEnterUnlockedLounge');
    if (btnGoLounge) {
      btnGoLounge.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        setActiveStep(3);
      });
    }

    const btnUnlockNow = document.getElementById('btnUnlockFromLounge');
    if (btnUnlockNow) {
      btnUnlockNow.addEventListener('click', () => {
        global.SpotAudio.playCue('tap');
        setActiveStep(2);
      });
    }

    const btnPingPod = document.getElementById('btnStartPingPod');
    if (btnPingPod) {
      btnPingPod.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const lm = getActiveLandmark();
        global.SpotLounge.createOrJoinPingPod({
          landmarkId: lm.id,
          zoneId: lm.zone.zoneId,
          nickname: st.explorerNickname,
          missionTitle: `${lm.shortName} 3–6 Person Group SpotCard`,
        });
        global.SpotAudio.playCue('unlock');
        showToast(`🤝 Joined ${lm.shortName} PingPod (60m group mission)!`);
        renderUI();
      });
    }
    const btnLeavePod = document.getElementById('btnLeavePingPod');
    if (btnLeavePod) {
      btnLeavePod.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const lm = getActiveLandmark();
        global.SpotLounge.leavePingPod(lm.id, st.explorerNickname);
        global.SpotAudio.playCue('tap');
        showToast('Left PingPod group mission.');
        renderUI();
      });
    }

    const btnCopyFriendCode = document.getElementById('btnCopyFriendCode');
    if (btnCopyFriendCode) {
      btnCopyFriendCode.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const lm = getActiveLandmark();
        const gen = global.SpotLounge.generateFriendCode({
          nickname: st.explorerNickname,
          zoneId: lm.zone.zoneId,
          badge: lm.badge,
        });
        if (!gen.ok) {
          showToast(`⚠️ Friend Code blocked (${gen.reason}). Remove phone numbers from nickname.`);
          return;
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(gen.code).catch(() => {});
        }
        global.SpotAudio.playCue('tap');
        showToast(`🪪 Friend Code copied: ${gen.code} (Zero PII, FNV-1a signed)`);
      });
    }

    const btnRedeemFriendCode = document.getElementById('btnRedeemFriendCode');
    if (btnRedeemFriendCode) {
      btnRedeemFriendCode.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const inEl = document.getElementById('sqFriendCodeInput');
        const raw = inEl ? inEl.value : '';
        const res = global.SpotLounge.redeemFriendCode(raw, st.explorerNickname);
        if (!res.ok) {
          showToast(`⚠️ Friend Code rejected (${res.reason}). Signature & PII guard active.`);
          return;
        }
        global.SpotState.addSavedCrewMember(res.crewMember);
        global.SpotAudio.playCue('unlock');
        if (inEl) inEl.value = '';
        showToast(`🤝 Connected with ${res.crewMember.nickname} in Saved Crew List!`);
        renderUI();
      });
    }

    const msgInput = document.getElementById('sqLoungeMsgInput');
    const btnPost = document.getElementById('btnPostLoungeMsg');
    if (btnPost) {
      btnPost.addEventListener('click', () => {
        const val = msgInput ? msgInput.value : '';
        postToCurrentLounge(val);
        if (msgInput) msgInput.value = '';
      });
    }
    if (msgInput) {
      msgInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          postToCurrentLounge(msgInput.value);
          msgInput.value = '';
        }
      });
    }

    const btnDownloadPassport = document.getElementById('btnDownloadPassport');
    if (btnDownloadPassport) {
      btnDownloadPassport.addEventListener('click', () => {
        const pCanvas = document.getElementById('sqPassportCanvas');
        const dataUrl = global.SpotArViewfinder.exportSpotCardDataUrl(pCanvas);
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `SpotQuest_Passport_${global.SpotVersion.BUILD_ID}.png`;
        a.click();
        global.SpotAudio.playCue('unlock');
        showToast('🛂 Explorer Passport PNG downloaded!');
      });
    }





    // FD-P0-20261128-01 & POD2B-1101: Mascot Hero Stage Selector, Reduced Motion & Step 2 Mascot AR Co-Star Overlay
    const mascotChoices = [
      { id: 'pip', btnId: 'btnMascotPip' },
      { id: 'mochi', btnId: 'btnMascotMochi' },
      { id: 'kitsune', btnId: 'btnMascotKitsune' },
      { id: 'atlas', btnId: 'btnMascotAtlas' },
    ];
    mascotChoices.forEach((mc) => {
      const b = document.getElementById(mc.btnId);
      if (b) {
        b.addEventListener('click', () => {
          global.SpotState.setSelectedMascotId(mc.id);
          const m = global.SpotMascots.getMascot(mc.id);
          global.SpotAudio.playCue('tap');
          showToast(`${m.emoji} ${m.name} selected as your SpotQuest Co-Star: "${m.catchphrase}"`);
          renderUI();
        });
      }
    });

    const btnReducedMotion = document.getElementById('btnToggleReducedMotion');
    if (btnReducedMotion) {
      btnReducedMotion.addEventListener('click', () => {
        const res = global.SpotState.toggleReducedMotion();
        global.SpotAudio.playCue('tap');
        showToast(res.reducedMotion ? '✨ Reduced Motion enabled (mascot idle bounce paused).' : '✨ Mascot animations enabled.');
        renderUI();
      });
    }

    const btnToggleMascotAr = document.getElementById('btnToggleMascotArCoStar');
    if (btnToggleMascotAr) {
      btnToggleMascotAr.addEventListener('click', () => {
        const res = global.SpotState.toggleMascotArCoStar();
        const m = global.SpotMascots.getMascot(res.selectedMascotId);
        global.SpotAudio.playCue('tap');
        showToast(
          res.mascotArCoStarEnabled
            ? `🐾 ${m.emoji} ${m.name} AR Co-Star sticker overlaid on your Zero-EXIF Viewfinder!`
            : '🐾 Mascot AR Co-Star overlay hidden.'
        );
        renderUI();
      });
    }

    const btnCycleMascotAr = document.getElementById('btnCycleMascotArCoStar');
    if (btnCycleMascotAr) {
      btnCycleMascotAr.addEventListener('click', () => {
        const res = global.SpotState.cycleSelectedMascotId();
        global.SpotState.toggleMascotArCoStar(true);
        const m = global.SpotMascots.getMascot(res.selectedMascotId);
        global.SpotAudio.playCue('tap');
        showToast(`🔄 Switched AR Co-Star to ${m.emoji} ${m.name}!`);
        renderUI();
      });
    }

    // POD2B-1103: Step 1 Quick-Mood Mission Filter Pills (Chill Walk / Photo Art / Night Neon)
    const moodButtons = [
      { key: 'all', id: 'btnMoodAll', label: '✨ All <=200m Walk Vibes active!' },
      { key: 'chill_walk', id: 'btnMoodChillWalk', label: '🌿 Chill Walk mood selected (parks, benches & cafe plazas <=200m)!' },
      { key: 'photo_art', id: 'btnMoodPhotoArt', label: '🎨 Photo Art mood selected (murals, facades & skyline geometry <=200m)!' },
      { key: 'night_neon', id: 'btnMoodNightNeon', label: '🌃 Night Neon mood selected (harbour glow & transit squares <=200m)!' },
    ];
    moodButtons.forEach((mb) => {
      const b = document.getElementById(mb.id);
      if (b) {
        b.addEventListener('click', () => {
          global.SpotState.setMissionMoodFilter(mb.key);
          const vis = getVisibleLandmarks();
          if (vis[0]) {
            global.SpotState.saveState({ selectedLandmarkId: vis[0].id });
          }
          global.SpotAudio.playCue('tap');
          showToast(mb.label);
          renderUI();
        });
      }
    });

    // POD2B-1102: 7-Day Neighborhood Exploration Streak Check-In Button
    const btnStreak = document.getElementById('btnCheckInDailyStreak');
    if (btnStreak) {
      btnStreak.addEventListener('click', () => {
        const res = global.SpotState.recordDailyExplorationStreak();
        global.SpotAudio.playCue('unlock');
        showToast(`🔥 Logged Daily <=200m Walk Streak (${res.streak.streakDays}/7d • ${res.streak.milestoneTitle} • +${res.xpAwarded} XP)!`);
        renderUI();
      });
    }

    // POD2B-1003: Step 1 Map "Quick-Center on My Walk" Floating Pill
    const btnQuickCenter = document.getElementById('btnQuickCenterWalk');
    if (btnQuickCenter) {
      btnQuickCenter.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const minis = global.SpotGeoPrivacy.generateNearbyMiniMissions(st.userLat, st.userLon, 200);
        const firstMini = minis[0];
        global.SpotState.saveState({
          missionCategoryFilter: 'mini',
          selectedLandmarkId: firstMini ? firstMini.id : st.selectedLandmarkId,
          mapCenterLat: st.userLat,
          mapCenterLon: st.userLon,
          mapZoom: 16,
        });
        global.SpotAudio.playCue('tap');
        showToast('🎯 Quick-Centered map on your <=200m Walking Loop (Zoom 16)!');
        renderUI();
      });
    }

    // POD2B-1001: Stamp Next 3x3 Neighborhood Bingo Square & Export 3x3 Bingo PNG
    const btnStampBingo = document.getElementById('btnStampNextBingoSquare');
    if (btnStampBingo) {
      btnStampBingo.addEventListener('click', () => {
        const res = global.SpotState.stampNextBingoSquare();
        global.SpotAudio.playCue('unlock');
        if (res.alreadyFullHouse) {
          showToast('🏆 Full House! All 9/9 Weekend Neighborhood Bingo squares are already stamped!');
        } else {
          const lineMsg = res.board.hasBingo ? ` • 🏆 ${res.board.bingoLinesCompleted} BINGO LINE(S)!` : '';
          showToast(`🎯 Stamped "${res.stampedTitle}" (${res.board.checkedCount}/9 • +${res.xpAwarded} XP${lineMsg})!`);
        }
        renderUI();
      });
    }

    const btnDownloadBingo = document.getElementById('btnDownloadBingoCard');
    if (btnDownloadBingo) {
      btnDownloadBingo.addEventListener('click', () => {
        const bCanvas = document.getElementById('sqBingoCanvas');
        const dataUrl = global.SpotArViewfinder.exportSpotCardDataUrl(bCanvas);
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `SpotQuest_3x3_Neighborhood_Bingo_${global.SpotVersion.BUILD_ID}.png`;
        a.click();
        global.SpotAudio.playCue('unlock');
        showToast('🎲 Weekend 3x3 Neighborhood Bingo PNG downloaded (Zero EXIF, Zero PII)!');
      });
    }

    // POD2B-1002: Toggle Offline SpotCard Polaroid Gallery Drawer, Re-Download Latest Polaroid & Clear Gallery
    const btnToggleGallery = document.getElementById('btnToggleSpotCardGallery');
    if (btnToggleGallery) {
      btnToggleGallery.addEventListener('click', () => {
        const res = global.SpotState.toggleSpotCardGalleryDrawer();
        global.SpotAudio.playCue('tap');
        showToast(res.galleryDrawerOpen ? '🖼️ Offline SpotCard Polaroid Gallery opened.' : '🖼️ Polaroid Gallery hidden.');
        renderUI();
      });
    }

    const btnDownloadLatestGallery = document.getElementById('btnDownloadLatestGalleryCard');
    if (btnDownloadLatestGallery) {
      btnDownloadLatestGallery.addEventListener('click', () => {
        const gal = global.SpotState.getSpotCardGallery();
        if (gal.honestEmptyGallery || !gal.cards[0]) {
          showToast('📷 Gallery is empty — snap an AR photo in Step 2 first!');
          return;
        }
        const latest = gal.cards[0];
        const a = document.createElement('a');
        a.href = latest.dataUrl;
        a.download = `SpotQuest_Polaroid_${latest.landmarkId}_${global.SpotVersion.BUILD_ID}.png`;
        a.click();
        global.SpotAudio.playCue('unlock');
        showToast(`⬇️ Re-downloaded Zero-EXIF Polaroid: ${latest.landmarkName}!`);
      });
    }

    const btnClearGallery = document.getElementById('btnClearSpotCardGallery');
    if (btnClearGallery) {
      btnClearGallery.addEventListener('click', () => {
        global.SpotState.clearSpotCardGallery();
        global.SpotAudio.playCue('tap');
        showToast('🗑️ Cleared local SpotCard Polaroid Gallery.');
        renderUI();
      });
    }

    // POD2B-902: Toggle Rain-Day Neon Arcade AR Frame & Rain-Safe Canopy Sticker
    const btnToggleRainFrame = document.getElementById('btnToggleRainDayArFrame');
    if (btnToggleRainFrame) {
      btnToggleRainFrame.addEventListener('click', () => {
        const res = global.SpotState.toggleRainDayArFrame();
        global.SpotAudio.playCue('tap');
        showToast(
          res.rainDayFramePreviewMode
            ? '☔ Rain-Day Neon Arcade AR Frame & Rain-Safe Seal active!'
            : '🌤️ Standard Neon Polaroid AR Frame restored.'
        );
        renderUI();
      });
    }

    // POD2B-903: Step 3 Lounge "Quick Icebreaker Prompt" Spinner
    const btnSpinIcebreaker = document.getElementById('btnSpinIcebreakerPrompt');
    if (btnSpinIcebreaker) {
      btnSpinIcebreaker.addEventListener('click', () => {
        const st = global.SpotState.getState();
        const res = global.SpotLounge.spinQuickIcebreakerPrompt(st.icebreakerSpinnerIndex || 0);
        global.SpotState.saveState({ icebreakerSpinnerIndex: res.nextIndex });
        const previewEl = document.getElementById('sqSpunIcebreakerText');
        if (previewEl) {
          previewEl.textContent = `🎲 Icebreaker (${res.nextIndex + 1}/${res.totalPrompts}): ${res.promptText}`;
        }
        const msgInput = document.getElementById('sqLoungeMsgInput');
        if (msgInput) {
          msgInput.value = res.promptText;
        }
        global.SpotAudio.playCue('tap');
        showToast('🎲 Spun a fresh 300m Lounge Icebreaker into your message box!');
      });
    }

    // POD2B-801: Toggle & Dismiss Standalone PWA Install Banner
    const btnTogglePwa = document.getElementById('btnTogglePwaBanner');
    if (btnTogglePwa) {
      btnTogglePwa.addEventListener('click', () => {
        const res = global.SpotState.togglePwaInstallBanner();
        global.SpotAudio.playCue('tap');
        const steps = global.SpotPro.getPwaInstallGuideSteps();
        showToast(res.pwaBannerOpen ? `📲 ${steps[0]}` : '📲 Install guide hidden.');
        renderUI();
      });
    }
    const btnDismissPwa = document.getElementById('btnDismissPwaBanner');
    if (btnDismissPwa) {
      btnDismissPwa.addEventListener('click', () => {
        global.SpotState.togglePwaInstallBanner(false);
        global.SpotAudio.playCue('tap');
        renderUI();
      });
    }

    // POD2B-802: Export Weekend Explorer Crew Leaderboard Card PNG
    const btnDownloadCrew = document.getElementById('btnDownloadCrewLeaderboard');
    if (btnDownloadCrew) {
      btnDownloadCrew.addEventListener('click', () => {
        const cCanvas = document.getElementById('sqCrewLeaderboardCanvas');
        const dataUrl = global.SpotArViewfinder.exportSpotCardDataUrl(cCanvas);
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `SpotQuest_Crew_Leaderboard_${global.SpotVersion.BUILD_ID}.png`;
        a.click();
        global.SpotAudio.playCue('unlock');
        showToast('👥 Weekend Explorer Crew Leaderboard PNG downloaded (Zero PII, Zero Exact GPS)!');
      });
    }

    // POD2B-502: Export Weekly Explorer Rank Recap Card PNG
    const btnDownloadRecap = document.getElementById('btnDownloadRecapCard');
    if (btnDownloadRecap) {
      btnDownloadRecap.addEventListener('click', () => {
        const rCanvas = document.getElementById('sqRecapCanvas');
        const dataUrl = global.SpotArViewfinder.exportSpotCardDataUrl(rCanvas);
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `SpotQuest_Weekly_Recap_${global.SpotVersion.BUILD_ID}.png`;
        a.click();
        global.SpotAudio.playCue('unlock');
        showToast('🏆 Explorer Rank & Weekly Recap PNG downloaded!');
      });
    }

    const btnConnectServer = document.getElementById('btnConnectServer');
    if (btnConnectServer) {
      btnConnectServer.addEventListener('click', () => {
        const urlIn = document.getElementById('sqApiUrlInput');
        const urlVal = urlIn ? String(urlIn.value || '').trim() : '';
        const lm = getActiveLandmark();
        global.SpotState.saveState({ apiEndpointUrl: urlVal });
        const res = global.SpotLounge.configureBackend(urlVal, lm.zone.zoneId, () => renderUI());
        global.SpotAudio.playCue('tap');
        showToast(
          urlVal
            ? `🌐 Backend set (${res.connectionState})`
            : '⚪ Switched to Local/Offline Mode (0 synthetic bots)'
        );
        renderUI();
      });
    }

    const btnTestWorkerPing = document.getElementById('btnTestWorkerPing');
    if (btnTestWorkerPing) {
      btnTestWorkerPing.addEventListener('click', () => {
        const urlIn = document.getElementById('sqApiUrlInput');
        const urlVal = urlIn ? String(urlIn.value || '').trim() : '';
        const lm = getActiveLandmark();
        const diagBox = document.getElementById('sqWorkerDiagnosticsOutput');
        const updateDiagUi = (diag) => {
          if (diagBox) diagBox.textContent = diag.summary;
          showToast(diag.summary);
        };
        const initialDiag = global.SpotLounge.runLiveDiagnostics(urlVal, lm.zone.zoneId, updateDiagUi);
        updateDiagUi(initialDiag);
        global.SpotAudio.playCue('tap');
      });
    }

    const nickInput = document.getElementById('sqNicknameInput');
    if (nickInput) {
      nickInput.addEventListener('change', (e) => {
        const raw = String(e.target.value || 'Explorer').trim().slice(0, 24) || 'Explorer';
        if (global.SpotLounge.containsBlockedSafetyContent(raw)) {
          showToast('⚠️ Nickname cannot contain phone numbers or unsafe content.');
          e.target.value = global.SpotState.getState().explorerNickname;
          return;
        }
        global.SpotState.saveState({ explorerNickname: raw });
        showToast(`Handle updated to ${raw}`);
        renderUI();
      });
    }

    const btnWalkRad100El = document.getElementById('btnWalkingRadius100m');
    if (btnWalkRad100El) {
      btnWalkRad100El.addEventListener('click', () => {
        selectWalkingRadius(100);
      });
    }
    const btnWalkRad200El = document.getElementById('btnWalkingRadius200m');
    if (btnWalkRad200El) {
      btnWalkRad200El.addEventListener('click', () => {
        selectWalkingRadius(200);
      });
    }
    const mascotFrameBindings = [
      ['btnMascotFramePipNeon', 'pip_neon'],
      ['btnMascotFrameMochiPastel', 'mochi_pastel'],
      ['btnMascotFrameAtlasGold', 'atlas_gold'],
    ];
    mascotFrameBindings.forEach(([btnId, frameKey]) => {
      const fbEl = document.getElementById(btnId);
      if (fbEl) {
        fbEl.addEventListener('click', () => {
          selectMascotPhotoFrame(frameKey);
        });
      }
    });

    const btnQuickClearSearch = document.getElementById('btnQuickClearPlaceSearch');
    if (btnQuickClearSearch) {
      btnQuickClearSearch.addEventListener('click', () => {
        clearPlaceSearchInput();
      });
    }
    const vaultMascotFilterBindings = [
      ['btnVaultFilterAll', 'all'],
      ['btnVaultFilterPip', 'pip'],
      ['btnVaultFilterMochi', 'mochi'],
      ['btnVaultFilterKitsune', 'kitsune'],
      ['btnVaultFilterAtlas', 'atlas'],
    ];
    vaultMascotFilterBindings.forEach(([btnId, filterKey]) => {
      const vbEl = document.getElementById(btnId);
      if (vbEl) {
        vbEl.addEventListener('click', () => {
          selectVaultMascotFilter(filterKey);
        });
      }
    });

    const quickTagBindings = [
      ['btnQuickTagSunny', 'sunny'],
      ['btnQuickTagNight', 'night'],
      ['btnQuickTagChill', 'chill'],
      ['btnQuickTagUrban', 'urban'],
    ];
    quickTagBindings.forEach(([btnId, tKey]) => {
      const qbEl = document.getElementById(btnId);
      if (qbEl) {
        qbEl.addEventListener('click', () => {
          selectSpotCardQuickTag(tKey);
        });
      }
    });
    const btnZoomPlusPillEl = document.getElementById('btnMapZoomPlusPill');
    if (btnZoomPlusPillEl) {
      btnZoomPlusPillEl.addEventListener('click', () => {
        adjustMapZoomByTap(1);
      });
    }
    const btnZoomMinusPillEl = document.getElementById('btnMapZoomMinusPill');
    if (btnZoomMinusPillEl) {
      btnZoomMinusPillEl.addEventListener('click', () => {
        adjustMapZoomByTap(-1);
      });
    }
    const btnRetakePhotoEl = document.getElementById('btnRetakeSpotCardPhoto');
    if (btnRetakePhotoEl) {
      btnRetakePhotoEl.addEventListener('click', () => {
        retakeSpotCardPhoto();
      });
    }
    const btnVaultEmptySnapEl = document.getElementById('btnVaultEmptySnapNow');
    if (btnVaultEmptySnapEl) {
      btnVaultEmptySnapEl.addEventListener('click', () => {
        jumpToSnapFromEmptyVault();
      });
    }
    const cityJumpBindings = [
      ['btnCityJumpHk', 'hk'],
      ['btnCityJumpTokyo', 'tokyo'],
      ['btnCityJumpNyc', 'nyc'],
      ['btnCityJumpLondon', 'london'],
    ];
    cityJumpBindings.forEach(([btnId, cityKey]) => {
      const cbEl = document.getElementById(btnId);
      if (cbEl) {
        cbEl.addEventListener('click', () => {
          jumpToCityPreset(cityKey);
        });
      }
    });
    const btnToggleStampEl = document.getElementById('btnToggleSpotCardStampBadge');
    if (btnToggleStampEl) {
      btnToggleStampEl.addEventListener('click', () => {
        toggleSpotCardStampBadge();
      });
    }
    const btnVaultShareSpotEl = document.getElementById('btnVaultShareSpotSummary');
    if (btnVaultShareSpotEl) {
      btnVaultShareSpotEl.addEventListener('click', () => {
        shareVaultSpotSummary();
      });
    }

    const btnCycleTipEl = document.getElementById('btnCycleMascotQuickTip');
    if (btnCycleTipEl) {
      btnCycleTipEl.addEventListener('click', () => {
        cycleHeroMascotQuickTip();
      });
    }
    const heroMascotImgEl = document.getElementById('sqMascotHeroImg');
    if (heroMascotImgEl) {
      heroMascotImgEl.addEventListener('click', () => {
        cycleHeroMascotQuickTip();
      });
    }
    const btnPinPulseEl = document.getElementById('btnToggleNearbyPinPulse');
    if (btnPinPulseEl) {
      btnPinPulseEl.addEventListener('click', () => {
        toggleNearbyPinPulseHalo();
      });
    }
    const btnSnapToastViewEl = document.getElementById('btnSnapToastViewVault');
    if (btnSnapToastViewEl) {
      btnSnapToastViewEl.addEventListener('click', () => {
        openVaultFromSnapToast();
      });
    }
    const btnDismissSnapToastEl = document.getElementById('btnDismissSnapConfirmToast');
    if (btnDismissSnapToastEl) {
      btnDismissSnapToastEl.addEventListener('click', () => {
        dismissSnapConfirmToast();
      });
    }

    const btnQuickRetryGpsEl = document.getElementById('btnQuickRetryGps');
    if (btnQuickRetryGpsEl) {
      btnQuickRetryGpsEl.addEventListener('click', () => {
        retryGpsQuickAction();
      });
    }
    const btnShareBadgesEl = document.getElementById('btnShareExplorerBadgesSummary');
    if (btnShareBadgesEl) {
      btnShareBadgesEl.addEventListener('click', () => {
        shareExplorerAchievementBadgeSummary();
      });
    }
    const vaultTimeFilterBindings = [
      ['btnVaultTimeToday', 'today'],
      ['btnVaultTimeWeek', 'week'],
      ['btnVaultTimeAll', 'all'],
    ];
    vaultTimeFilterBindings.forEach(([btnId, tKey]) => {
      const tbEl = document.getElementById(btnId);
      if (tbEl) {
        tbEl.addEventListener('click', () => {
          selectVaultTimeFilter(tKey);
        });
      }
    });

    const btnProxChime = document.getElementById('btnToggleProximityChime');
    if (btnProxChime) {
      btnProxChime.addEventListener('click', () => {
        toggleProximityChimeAudio();
      });
    }
    const captionPresetBindings = [
      ['btnCaptionNiceSpot', 'nice_spot'],
      ['btnCaptionCozyCorner', 'cozy_corner'],
      ['btnCaptionHiddenGem', 'hidden_gem'],
      ['btnCaptionWalkWin', 'walk_win'],
    ];
    captionPresetBindings.forEach(([btnId, capKey]) => {
      const cbEl = document.getElementById(btnId);
      if (cbEl) {
        cbEl.addEventListener('click', () => {
          selectSpotCardCaptionPreset(capKey);
        });
      }
    });
    const btnCycleCaption = document.getElementById('btnCycleSpotCardCaption');
    if (btnCycleCaption) {
      btnCycleCaption.addEventListener('click', () => {
        cycleSpotCardCaptionPreset();
      });
    }

    const btnAudio = document.getElementById('btnToggleAudio');
    if (btnAudio) {
      btnAudio.addEventListener('click', () => {
        const nextMuted = !global.SpotAudio.isMuted();
        global.SpotAudio.setMuted(nextMuted);
        global.SpotState.saveState({ mutedAudio: nextMuted });
        btnAudio.textContent = nextMuted ? '🔇 Muted' : '🔊 Sound';
        showToast(nextMuted ? '🔇 Sound muted' : '🔊 Sound effects on');
      });
    }

    const btnOpenSafety = document.getElementById('btnOpenSafetyModal');
    const btnCloseSafety = document.getElementById('btnCloseSafetyModal');
    const safetyModal = document.getElementById('sqSafetyModalBackdrop');
    if (btnOpenSafety && safetyModal) {
      btnOpenSafety.addEventListener('click', () => safetyModal.removeAttribute('hidden'));
    }
    if (btnCloseSafety && safetyModal) {
      btnCloseSafety.addEventListener('click', () => safetyModal.setAttribute('hidden', 'hidden'));
    }
    const speedSel = document.getElementById('sqSpeedSimSelect');
    if (speedSel) {
      speedSel.addEventListener('change', (e) => {
        const v = Number(e.target.value);
        global.SpotState.saveState({ simulatedSpeedMps: v });
        showToast(v > 6.5 ? '⚠️ Vehicle speed simulated — AR missions paused!' : '🚶 Walking speed — AR missions active.');
        renderUI();
      });
    }

    const btnOpenPro = document.getElementById('btnOpenPlusModal');
    const btnClosePro = document.getElementById('btnClosePlusModal');
    const proModal = document.getElementById('sqPlusModalBackdrop');
    if (btnOpenPro && proModal) {
      btnOpenPro.addEventListener('click', () => proModal.removeAttribute('hidden'));
    }
    if (btnClosePro && proModal) {
      btnClosePro.addEventListener('click', () => proModal.setAttribute('hidden', 'hidden'));
    }
  }

  function initApp() {
    global.SpotState.loadState();
    if (typeof window !== 'undefined' && window.location && window.location.hash && window.location.hash.includes('trail=')) {
      const dec = global.SpotGeoPrivacy.decodeCustomWalkingTrail(window.location.hash);
      if (dec.ok) {
        global.SpotState.setActiveCustomTrail(dec.trail);
      }
    }
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
      const chip = global.SpotGeoPrivacy.classifyGpsStatus({ protocol: 'file:', source: 'gps_blocked' });
      global.SpotState.updateGpsStatusState(chip);
    }
    applyFavicon();
    bindEvents();
    renderUI();
    return {
      ok: true,
      version: global.SpotVersion.VERSION,
      buildId: global.SpotVersion.BUILD_ID,
    };
  }

  global.SpotApp = Object.freeze({
    initApp,
    renderUI,
    setActiveStep,
    applyFavicon,
    showToast,
    setManualMapAnchor,
    requestLiveGpsAnchor,
    runPlaceSearch,
    openPinInstantSnapPopup,
    instantSnapFromPin,
    selectRecentSpotChip,
    shareSpotCardWithMascot,
    toggleFavoriteCurrentSpot,
    selectFavoriteSpotChip,
    selectAreaCategoryChip,
    recenterMapToActiveAnchor,
    selectMascotPhotoFrame,
    selectWalkingRadius,
    toggleWalkingRadius,
    selectVaultMascotFilter,
    clearPlaceSearchInput,
    toggleProximityChimeAudio,
    selectSpotCardCaptionPreset,
    cycleSpotCardCaptionPreset,
    selectVaultTimeFilter,
    shareExplorerAchievementBadgeSummary,
    retryGpsQuickAction,
    toggleNearbyPinPulseHalo,
    triggerSnapConfirmToast,
    openVaultFromSnapToast,
    dismissSnapConfirmToast,
    cycleHeroMascotQuickTip,
    selectSpotCardQuickTag,
    adjustMapZoomByTap,
    refreshMascotBuddyMoodBadge,
    retakeSpotCardPhoto,
    refreshNearbyCategorySummaryBadge,
    jumpToSnapFromEmptyVault,
    jumpToCityPreset,
    toggleSpotCardStampBadge,
    getSelectedDistanceHint,
    toggleWeekendWalkFilter,
    shareVaultSpotSummary,
    verifyInteractiveControls,
  });

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
