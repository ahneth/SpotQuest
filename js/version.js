/* SpotQuest v2.15.0 — Build 20261205_1125 | Last Modified: 2026-12-05 11:25 HKT | File: js/version.js | Author: Kai Lindqvist (17) & Priya Nair (18) | Approved by: Victor Lin (03) & Ronan Sterling-Kwan (15) | Changelog: v2.1.0..v2.15.0 (POD2B-HOTFIX-01 P0-20261205-01 mascotCoStarId fix, POD2B-2501 1-Tap Weekend Walk Filter Chip, POD2B-2502 1-Tap Zero-PII Spot Share Summary, POD2B-2503/2504 Node VM initApp() E2E Gate) */
(function (global) {
  'use strict';

  const VERSION_META = Object.freeze({
    productName: 'SpotQuest',
    tagline: 'Snap Nearby Spots (<=200m) with Chibi Mascot Co-Stars & Chat in 300m Lounges',
    motto: 'Make money, Legally, NEVER HARM ANY HUMAN',
    version: '2.15.0',
    buildId: '20261205_1125',
    releaseTimestampHkt: '2026-12-05 11:25 HKT',
    sprintId: 'APPROVED_SPRINT_20261205_069_SpotQuest_v2.15_WeekendWalkFilter_and_1TapSpotShare',
    resolvedDefects: ['P0-20261205-01', 'CAR-20261205-01'],
    founderDirectives: [
      'FD-P0-20261124-01_Both_Apps_Real_Functionality_Overhaul',
      'FD-P0-20261128-01_Prominent_Visible_Cartoon_Mascots_in_Both_Apps',
      'FD-P0-20261128-02_Autonomous_Execution_Minimal_Copy_UX_and_SpotQuest_GPS_Fix',
    ],
    walkingRadiusMaxMeters: 200,
    privacyZoneFloorMeters: 300,
    loungeMessageTtlMs: 4 * 60 * 60 * 1000,
    pingPodTtlMs: 60 * 60 * 1000,
    incrementalCogsUsd: 0.0,
    syntheticBotsCount: 0,
    honestEmptyGallery: true,
    features: [
      'POD2B-HOTFIX-01: P0-20261205-01 / CAR-20261205-01 fix mascotId -> mascotCoStarId || pip in renderSpotCardCanvas() with full Node VM initApp() E2E gate',
      'POD2B-2501: 1-Tap Weekend Walk Filter Chip (🚶 Weekend highlighting scenic parks & landmarks <=200m)',
      'POD2B-2502: 1-Tap Zero-PII Spot Share Summary (📤 Share Spot on Vault SpotCards copying landmark + mascot badge)',
      'POD2B-2503: Automated initApp() E2E, GPS/Nominatim PII-Block, <=200m & 300m Floor Gate',
      'POD2B-2504: SpotQuest v2.15.0 Build & Packaging ($0.000000 Incremental COGS)',
    ],
  });

  global.SpotVersion = Object.freeze({
    VERSION: VERSION_META.version,
    BUILD_ID: VERSION_META.buildId,
    RELEASE_TIMESTAMP_HKT: VERSION_META.releaseTimestampHkt,
    MOTTO: VERSION_META.motto,
    WALKING_RADIUS_MAX_METERS: VERSION_META.walkingRadiusMaxMeters,
    PRIVACY_ZONE_FLOOR_METERS: VERSION_META.privacyZoneFloorMeters,
    INCREMENTAL_COGS_USD: VERSION_META.incrementalCogsUsd,
    getVersionMeta: function () {
      return VERSION_META;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
