import {
  CelebrationStyle,
  Language,
  TacticalMentality,
  TacticalPlanId,
} from './types';

export const COPY: Record<
  Language,
  {
    clubName: string;
    subtitle: string;
    chooseMode: string;
    modeOpenWorldTitle: string;
    modeOpenWorldShort: string;
    modeTournamentTitle: string;
    modeTournamentShort: string;
    modeTournamentInfoTitle: string;
    modeTournamentInfoDesc: string;
    modeSquad5v5Title: string;
    modeSquad5v5Short: string;
    modeSquad5v5Desc: string;
    onlinePlayBtn: string;
    packStoreBtn: string;
    squadBuilderBtn: string;
    subsBtn: string;
    gemsLabel: string;
    cloudSyncBtn: string;
    cloudConnectedLabel: string;
    mode1v1Title: string;
    mode1v1Short: string;
    mode1v1Desc: string;
    modeZakiTitle: string;
    modeZakiShort: string;
    modeZakiDesc: string;
    modeSharedGoalTitle: string;
    modeSharedGoalShort: string;
    modeSharedGoalInfoTitle: string;
    modeSharedGoalInfoDesc: string;
    streetRivalLabel: string;
    streetCupBtnLabel: string;
    streetCupStudioTitle: string;
    streetCupSubtitle: string;
    streetCupNextMatchBtn: string;
    streetCupOpenBracketBtn: string;
    streetCupNewTournamentBtn: string;
    streetCupChampionTitle: string;
    streetCupChampionSub: string;
    streetCupEliminatedTitle: string;
    streetCupEliminatedSub: string;
    streetCupAdvanceTitle: string;
    streetCupAdvanceSub: string;
    streetCupRosterTitle: string;
    streetCupTabRoster: string;
    derbyHomeLabel: string;
    derbyAwayLabel: string;
    mode2v2Title: string;
    mode2v2Short: string;
    mode2v2Desc: string;
    mode5v5Title: string;
    mode5v5Short: string;
    mode5v5Desc: string;
    modePenaltiesTitle: string;
    modePenaltiesShort: string;
    modePenaltiesDesc: string;
    modeFreeKicksTitle: string;
    modeFreeKicksShort: string;
    modeFreeKicksDesc: string;
    modeTrainingTitle: string;
    modeTrainingShort: string;
    modeTrainingDesc: string;
    rival1v1Label: string;
    partnerLabel: string;
    stadiumLabel: string;
    stadiumNight: string;
    stadiumDome: string;
    stadiumDay: string;
    ballLabel: string;
    ballUclStar: string;
    ballUclBlueRed: string;
    ballClassic: string;
    ballPro: string;
    controlLabel: string;
    controlAuto: string;
    controlSync: string;
    difficultyLabel: string;
    easy: string;
    medium: string;
    hard: string;
    durationLabel: string;
    startMatch: string;
    careerTitle: string;
    matches: string;
    wins: string;
    goals: string;
    streak: string;
    homeTeam: string;
    awayTeam: string;
    goalBanner: string;
    scoredBy: string;
    pausedTitle: string;
    resume: string;
    restart: string;
    backMenu: string;
    fulltimeTitle: string;
    victory: string;
    draw: string;
    defeat: string;
    shots: string;
    passes: string;
    possession: string;
    playAgain: string;
    switchMode: string;
    cameraDynamicWide: string;
    cameraBroadcast: string;
    cameraAction: string;
    cameraOverhead: string;
    hideControls: string;
    showControls: string;
    controlsHint: string;
    passBtn: string;
    throughBtn: string;
    crossBtn: string;
    shootBtn: string;
    skillBtn: string;
    skillRainbow: string;
    skillRonaldo: string;
    skillRoulette: string;
    skillHeel: string;
    switchBtn: string;
    pressBtn: string;
    sprintBtn: string;
    stamina: string;
    shotPower: string;
    passPower: string;
    crossPower: string;
    finesseShot: string;
    touchToggle: string;
    kickoffGo: string;
    pressActive: string;
    commentatorBadge: string;
    commentatorToggle: string;
    settingsBtn: string;
    settingsTitle: string;
    graphicsQuality: string;
    frameRate: string;
    stadiumLighting: string;
    gameplaySpeed: string;
    playerPhysics: string;
    cameraLabel: string;
    levelLow: string;
    levelMedium: string;
    levelHigh: string;
    levelUltra: string;
    graphicsLightPerf: string;
    graphicsMediumPerf: string;
    graphicsHighPerf: string;
    graphicsLightPerfHint: string;
    physicsRealistic: string;
    physicsArcade: string;
    restoreDefault: string;
    saveApply: string;
    modManagerBtn: string;
    modManagerHeader: string;
    modTitle: string;
    modVisualsTitle: string;
    modVisualsList: string[];
    modGameplayTitle: string;
    modGameplayList: string[];
    modCancel: string;
    modApply: string;
    modDisable: string;
    modActiveBadge: string;
    penaltyKickHint: string;
    penaltySaveHint: string;
    freeKickHint: string;
    freeKickSaveHint: string;
    restartKickInTitle: string;
    restartCornerTitle: string;
    restartGoalKickTitle: string;
    restartUserHint: string;
    touchRestartUserHint: string;
    roundLabel: string;
    savedBanner: string;
    missedBanner: string;
    aiBehaviorBtn: string;
    aiModuleHeader: string;
    aiModuleTitle: string;
    aiTabPrompt: string;
    aiTabCode: string;
    aiSectionTitle: string;
    aiBehaviorsList: string[];
    aiEngineBadge: string;
    aiLoadPreset: string;
    aiApplyLogic: string;
    aiRunSimulation: string;
    aiInertiaLabel: string;
    aiPassSupportLabel: string;
    aiPressingLabel: string;
    aiZonalLabel: string;
    aiFirstTouchLabel: string;
    aiSpinDecayLabel: string;
    aiPassTriangular: string;
    aiPassBalanced: string;
    aiPassDirect: string;
    aiPressHigh: string;
    aiPressMid: string;
    aiPressCompact: string;
    aiPresetBalanced: string;
    aiPresetTikiTaka: string;
    aiPresetHighPress: string;
    aiPresetCounter: string;
    controlsShortHint: string;
    touchControlsShortHint: string;
    touchPenaltyKickHint: string;
    touchPenaltySaveHint: string;
    touchFreeKickHint: string;
    touchFreeKickSaveHint: string;
    controlsGuideBtn: string;
    controlsGuideTitle: string;
    controlsClose: string;
    controlsGroupMove: string;
    controlsGroupAttack: string;
    controlsGroupDefense: string;
    controlsGroupSetPiece: string;
    mode5v5LineupTitle: string;
    mode5v5LineupSub: string;
    modePenaltiesInfoTitle: string;
    modePenaltiesInfoDesc: string;
    modeFreeKicksInfoTitle: string;
    modeFreeKicksInfoDesc: string;
    mode1v1InfoTitle: string;
    mode1v1InfoDesc: string;
    modeZakiInfoTitle: string;
    modeZakiInfoDesc: string;
    modeTrainingInfoTitle: string;
    modeTrainingInfoDesc: string;
    trainingDrillDribble: string;
    trainingDrillPass: string;
    trainingDrillShoot: string;
    trainingDrillsBadge: string;
    coachIntroBtn: string;
    coachWelcomeTitle: string;
    coachWelcomeRole: string;
    coachSteps: { title: string; body: string; tip: string }[];
    coachPrev: string;
    coachNext: string;
    coachStartTraining: string;
    coachEnterLobby: string;
    settingsModulesTitle: string;
    settingsQuickTogglesTitle: string;
    modeOpenWorldInfoTitle: string;
    modeOpenWorldInfoDesc: string;
    openWorldExploreHint: string;
    openWorldEnterPortal: string;
    openWorldBackHub: string;
    playerStatsBtn: string;
    playerStatsTitle: string;
    statsTabMatch: string;
    statsTabCareer: string;
    statPlayer: string;
    statGoals: string;
    statAssists: string;
    statShots: string;
    statPasses: string;
    statTackles: string;
    statSaves: string;
    statRating: string;
    statMatches: string;
    statMvp: string;
    statsNoMatchYet: string;
    statsResetCareer: string;
    manOfTheMatch: string;
    kitCustomizeBtn: string;
    kitStudioTitle: string;
    kitTabJersey: string;
    kitTabBadge: string;
    kitPresetsLabel: string;
    kitTeamNameLabel: string;
    kitPatternLabel: string;
    kitPatternSolid: string;
    kitPatternStripes: string;
    kitPatternSash: string;
    kitPatternHoops: string;
    kitPatternSplit: string;
    kitPrimaryColor: string;
    kitSecondaryColor: string;
    kitShortsColor: string;
    kitSocksColor: string;
    badgeShapeLabel: string;
    badgeShapeShield: string;
    badgeShapeCircle: string;
    badgeShapeDiamond: string;
    badgeShapeBanner: string;
    badgeEmblemLabel: string;
    badgeEmblemStar: string;
    badgeEmblemCrown: string;
    badgeEmblemWings: string;
    badgeEmblemBolt: string;
    badgeEmblemFlame: string;
    badgeEmblemBall: string;
    badgePrimaryColor: string;
    badgeAccentColor: string;
    badgeTextLabel: string;
    kitPreviewFront: string;
    kitPreviewBack: string;
    kitReset: string;
    kitSaveApply: string;
    cupsWonLabel: string;
    cupBtnLabel: string;
    cupStudioTitle: string;
    cupSubtitle: string;
    cupFormatLabel: string;
    cupRoundGroup: string;
    cupRoundQf: string;
    cupRoundSf: string;
    cupRoundFinal: string;
    cupTrophyStage: string;
    cupNextMatchBtn: string;
    cupOpenBracketBtn: string;
    cupNewTournamentBtn: string;
    cupRematchRoundBtn: string;
    cupChampionTitle: string;
    cupChampionSub: string;
    cupEliminatedTitle: string;
    cupEliminatedSub: string;
    cupAdvanceTitle: string;
    cupAdvanceSub: string;
    cupGoldenGoalBanner: string;
    cupGoldenGoalWinTag: string;
    cupPenaltiesWinTag: string;
    cupPenaltiesShootoutBanner: string;
    cupTiebreakerLabel: string;
    cupTiebreakerPenalties: string;
    cupTiebreakerGolden: string;
    cupTabGroups: string;
    cupTabBracket: string;
    cupTabSquads: string;
    cupColPlayed: string;
    cupColWon: string;
    cupColDrawn: string;
    cupColLost: string;
    cupColGd: string;
    cupColPts: string;
    cupRosterTitle: string;
    cupYourGoals: string;
    cupClose: string;
    audioMixerTitle: string;
    audioCommentaryLabel: string;
    audioCrowdLabel: string;
    audioSfxLabel: string;
    goalCinemaTag: string;
    skipCelebration: string;
    replayGoalTag: string;
    replaySaveTag: string;
    replaySlowMoBadge: string;
    skipReplay: string;
    trophyCeremonyTag: string;
    trophyLiftTitle: string;
    trophyLiftSub: string;
    rotateDeviceTitle: string;
    rotateDeviceDesc: string;
    rotateFullscreenBtn: string;
    celebrationNames: Record<CelebrationStyle, string>;
    tacticsBtn: string;
    tacticsModalTitle: string;
    tacticsModalSub: string;
    tacticsPitchTitle: string;
    tacticsMentalityLabel: string;
    tacticsMentalityNames: Record<TacticalMentality, string>;
    tacticsPlans: Record<
      TacticalPlanId,
      { name: string; badge: string; desc: string }
    >;
    tacticsAttrAttack: string;
    tacticsAttrPossession: string;
    tacticsAttrDefense: string;
    tacticsAttrPress: string;
    tacticsReset: string;
    tacticsApply: string;
    tacticsHotkeyHint: string;
    twoVTwoGoalModeLabel: string;
    twoVTwoNoGk: string;
    twoVTwoWithGk: string;
    diveLeftBtn: string;
    diveCenterBtn: string;
    diveRightBtn: string;
    diveZonesHint: string;
    fkLeftKeeperBtn: string;
    fkRightKeeperBtn: string;
    fkJumpWallBtn: string;
    fkShootQuickBtn: string;
    coachMandatoryBadge: string;
    playerNames: {
      ahmed: string;
      zaki: string;
      ibrahim: string;
      messi: string;
      ronaldo: string;
      neymar: string;
      dembele: string;
      mano: string;
    };
  }
> = {
  ar: {
    clubName: 'AhmedHanyFC',
    subtitle: 'دوري 2027 ثلاثي الأبعاد · نجوم العالم · 2 ضد 2 وخماسي',
    chooseMode: 'نظام المباراة',
    modeOpenWorldTitle: 'العالم المفتوح',
    modeOpenWorldShort: 'ساحة فيفا 2027',
    modeTournamentTitle: 'بطولة الكأس',
    modeTournamentShort: 'مجموعات + خروج المغلوب',
    modeTournamentInfoTitle: 'كأس أبطال AhmedHanyFC · 16 نادياً (مجموعات + إقصاء)',
    modeTournamentInfoDesc:
      'نافس 15 نادياً بأسماء لاعبيهم عبر 4 مجموعات ثم ربع ونصف النهائي حتى رفع الكأس الذهبية!',
    modeSquad5v5Title: 'مود تشكيلتي 5+3',
    modeSquad5v5Short: '5 أساسيين + 3 بدلاء',
    modeSquad5v5Desc:
      'العب بكروتك التي فتحتها من البكجات (5 أساسيين + 3 بدلاء مع تبديلات حية داخل المباراة)!',
    onlinePlayBtn: 'لعب أونلاين',
    packStoreBtn: 'البكجات والكروت',
    squadBuilderBtn: 'تشكيلتي 5+3',
    subsBtn: 'التبديلات',
    gemsLabel: 'جواهر',
    cloudSyncBtn: 'ربط سحابي',
    cloudConnectedLabel: 'متصل سحابياً',
    mode1v1Title: '1 ضد 1 · تحدي فردي',
    mode1v1Short: 'أحمد هاني · أجوان صغيرة',
    mode1v1Desc: 'العب بشخصية أحمد هاني وجهاً لوجه ضد نجم عالمي بأجوان صغيرة سريعة',
    modeZakiTitle: 'ديربي الثلاثي: هاني / ذكي / إبراهيم',
    modeZakiShort: 'اختر أي 2 · أجوان صغيرة',
    modeZakiDesc: 'اختر أي لاعب من الثلاثة (أحمد هاني أو ذكي محمد أو إبراهيم ربيع) ضد أي منافس بدون حراس وبأجوان صغيرة!',
    modeSharedGoalTitle: 'جون مشترك',
    modeSharedGoalShort: 'في الشارع · 1 ضد 1 + حارس',
    modeSharedGoalInfoTitle: 'مود جون مشترك · كرة الشارع وسط الجماهير والاحتفالات!',
    modeSharedGoalInfoDesc:
      'جون واحد فقط في الشارع! نافس خصمك وجهاً لوجه على نفس المرمى بينما الحارس يرمي الكرة ورا ضهره وسط تشجيع الجماهير.',
    streetRivalLabel: 'اختر منافسك في الشارع (أنت تلعب بأحمد هاني #10)',
    streetCupBtnLabel: 'بطولة الشارع',
    streetCupStudioTitle: 'بطولة الشارع الكبرى 2027 (جون مشترك)',
    streetCupSubtitle: '16 لاعب شوارع · مجموعات (A–D) ثم خروج المغلوب على جون مشترك في الشارع',
    streetCupNextMatchBtn: 'العب ماتش الشارع القادم',
    streetCupOpenBracketBtn: 'جدول بطولة الشارع',
    streetCupNewTournamentBtn: 'بطولة شارع جديدة',
    streetCupChampionTitle: 'ملك الشارع وبطل البطولة!',
    streetCupChampionSub: 'اكتسحت جميع نجوم الشارع في مود جون مشترك وتوّجت باللقب!',
    streetCupEliminatedTitle: 'خرجت من بطولة الشارع في',
    streetCupEliminatedSub: 'ابدأ بطولة شارع جديدة ونافس على اللقب من جديد.',
    streetCupAdvanceTitle: 'تأهلت في بطولة الشارع!',
    streetCupAdvanceSub: 'انتصار قوي وسط هتافات الجمهور — استعد لمواجهتك القادمة في الشارع.',
    streetCupRosterTitle: 'نجوم بطولة الشارع (16 لاعباً)',
    streetCupTabRoster: 'نجوم الشارع',
    derbyHomeLabel: 'لاعبك (الفريق الأول)',
    derbyAwayLabel: 'المنافس (الفريق الثاني)',
    mode2v2Title: '2 ضد 2 · ساحة الأبطال',
    mode2v2Short: 'ثنائي الأبطال',
    mode2v2Desc: 'العب مع نجمك المفضل ضد الثنائي المنافس في ملعب سريع',
    mode5v5Title: 'خماسي 5 ضد 5',
    mode5v5Short: 'فريق النجوم',
    mode5v5Desc: 'أحمد هاني وميسي ورونالدو ونيمار في فريق واحد ضد ديمبيلي',
    modePenaltiesTitle: 'ضربات جزاء',
    modePenaltiesShort: 'حسم 5 جولات',
    modePenaltiesDesc: 'سدد بالنجوم وتصدى بالكابتن والحارس في ضربات جزاء ثلاثية الأبعاد',
    modeFreeKicksTitle: 'ضربات حرة',
    modeFreeKicksShort: 'سدد وتصدى R2',
    modeFreeKicksDesc: 'سدد فوق الحائط البشري وتصدى لضربات المنافس الحرة بالحارس في 5 جولات!',
    modeTrainingTitle: 'ملعب التدريب',
    modeTrainingShort: 'تعلّم وتمرن',
    modeTrainingDesc: 'تدرّب على المراوغة عبر الأقماع والتمرير مع ميسي والتسديد على الحارس مانو',
    rival1v1Label: 'اختر منافسك في 1 ضد 1 (أنت تلعب بأحمد هاني #10)',
    partnerLabel: 'اختر شريكك في 2 ضد 2',
    stadiumLabel: 'اختر الاستاد',
    stadiumNight: 'استاد الليل',
    stadiumDome: 'القبة الكبرى',
    stadiumDay: 'الاستاد الأحمر',
    ballLabel: 'اختر الكرة',
    ballUclStar: 'أبطال ملونة',
    ballUclBlueRed: 'أبطال زرقاء',
    ballClassic: 'جلد قديم',
    ballPro: 'برو 2027',
    controlLabel: 'نظام التحكم بالفريق',
    controlAuto: 'تبديل ذكي + 1-5',
    controlSync: 'تحكم شامل بالفريق',
    difficultyLabel: 'المستوى',
    easy: 'سهل',
    medium: 'متوسط',
    hard: 'صعب',
    durationLabel: 'الوقت',
    startMatch: 'انطلاق المباراة',
    careerTitle: 'كابتن نادي AhmedHanyFC',
    matches: 'مباريات',
    wins: 'انتصارات',
    goals: 'أهداف',
    streak: 'أفضل سلسلة',
    homeTeam: 'AhmedHanyFC',
    awayTeam: 'المنافسون',
    goalBanner: 'جووول!',
    scoredBy: 'الهدف بتوقيع',
    pausedTitle: 'إيقاف مؤقت',
    resume: 'استكمال المباراة',
    restart: 'إعادة المباراة',
    backMenu: 'القائمة الرئيسية',
    fulltimeTitle: 'صافرة النهاية',
    victory: 'فوز كبير لنادي AhmedHanyFC',
    draw: 'تعادل مثير',
    defeat: 'خسارة قريبة · جاهز للرد',
    shots: 'التسديدات',
    passes: 'التمريرات',
    possession: 'الاستحواذ',
    playAgain: 'العب مجدداً',
    switchMode: 'تغيير الإعدادات',
    cameraDynamicWide: 'ديناميك وايد',
    cameraBroadcast: 'كاميرا بيس',
    cameraAction: 'خلف اللاعب',
    cameraOverhead: 'تكتيكية',
    hideControls: 'إخفاء الشريط',
    showControls: 'إظهار التحكم',
    controlsHint:
      'حركة: WASD · تسديد: Space (مع Z للـ R2 المقوسة) · تمرير: E · بينية: R · عرضية: G · مهارة/زحلقة: V · تبديل: Q · ضغط: C · سرعة: Shift',
    passBtn: 'تمرير',
    throughBtn: 'بينية',
    crossBtn: 'عرضية',
    shootBtn: 'تسديد',
    skillBtn: 'مهارة/تكلنج',
    skillRainbow: 'قوس قزح',
    skillRonaldo: 'حركة رونالدو',
    skillRoulette: 'لفة زيدان',
    skillHeel: 'كعب لكعب',
    switchBtn: 'تبديل',
    pressBtn: 'ضغط',
    sprintBtn: 'سرعة',
    stamina: 'اللياقة',
    shotPower: 'قوة التسديد',
    passPower: 'قوة التمرير',
    crossPower: 'قوة العرضية',
    finesseShot: 'تسديدة R2',
    touchToggle: 'أزرار اللمس',
    kickoffGo: 'انطلاق!',
    pressActive: 'ضغط جماعي',
    commentatorBadge: 'الشوالي',
    commentatorToggle: 'المعلق',
    settingsBtn: 'إعدادات اللعب والجرافيك',
    settingsTitle: 'إعدادات اللعب والجرافيك',
    graphicsQuality: 'جودة الجرافيك',
    frameRate: 'معدل الإطارات',
    stadiumLighting: 'إضاءة الاستاد',
    gameplaySpeed: 'سرعة اللعب',
    playerPhysics: 'فيزياء اللاعبين',
    cameraLabel: 'الكاميرا',
    levelLow: 'منخفض',
    levelMedium: 'متوسط',
    levelHigh: 'عالي',
    levelUltra: 'فائق ULTRA',
    graphicsLightPerf: 'خفيفة (أجهزة ضعيفة)',
    graphicsMediumPerf: 'متوسطة',
    graphicsHighPerf: 'عالية',
    graphicsLightPerfHint: 'تقليل الظلال وتأثيرات الإضاءة لضمان سلاسة 60 FPS بدون تقطيع',
    physicsRealistic: 'واقعية REALISTIC',
    physicsArcade: 'سريعة ARCADE',
    restoreDefault: 'استعادة الافتراضي',
    saveApply: 'حفظ وتطبيق',
    modManagerBtn: 'مود الواقعية 2027',
    modManagerHeader: 'إدارة المودات',
    modTitle: 'مود الواقعية والجيم بلاي 2027',
    modVisualsTitle: 'الجرافيك والإضاءة',
    modVisualsList: [
      'إضاءة ملاعب واقعية وتوهج كشافات ليلي سينمائي',
      'ظلال ديناميكية عالية الدقة وتباين نجيلة الملاعب',
      'انعكاس إضاءة على القمصان وتفاصيل اللاعبين',
      'كثافة جماهيرية متفاعلة وأرضية ملعب طبيعية',
    ],
    modGameplayTitle: 'أسلوب اللعب والفيزياء',
    modGameplayList: [
      'فيزياء كرة حقيقية مع التفاف ماجنوس وارتداد طبيعي',
      'وزن وحركة لاعبين واقعية ولمسة أولى متزنة',
      'تمركز ذكي للذكاء الاصطناعي وضغط جماعي منظم',
      'سلاسة حركات 60 إطار وكاميرا بث ديناميكية',
    ],
    modCancel: 'إلغاء',
    modApply: 'تطبيق باتش الواقعية',
    modDisable: 'إيقاف الباتش',
    modActiveBadge: 'مفعل الآن',
    penaltyKickHint: 'وجّه بالأسهم أو الجويستيك واضغط تسديد (+Z للـ R2)',
    penaltySaveHint: 'تحرك يمين ويسار بالأسهم واضغط تسديد للقفز والتصدي!',
    freeKickHint: 'وجّه الهدف فوق الحائط واضغط تسديد (+Z للف الكرة في المقص)',
    freeKickSaveHint: 'دور المنافس! تحرك يمين ويسار بالأسهم واضغط تسديد للقفز والتصدي!',
    restartKickInTitle: 'أوت بالقدم!',
    restartCornerTitle: 'ركلة ركنية بالقدم!',
    restartGoalKickTitle: 'ضربة مرمى!',
    restartUserHint: 'وجّه بالأسهم واضغط تمرير (E) أو عرضية (G) أو تسديد لتنفيذ الركلة بالقدم',
    touchRestartUserHint: 'وجّه بالعصا واضغط تمرير أو عرضية أو تسديد لتنفيذ الركلة بالقدم',
    roundLabel: 'الجولة',
    savedBanner: 'تصدّي رائع!',
    missedBanner: 'ضاعت!',
    aiBehaviorBtn: 'ذكاء اللعب AI',
    aiModuleHeader: 'وحدة سلوك الذكاء الاصطناعي',
    aiModuleTitle: 'تكتيك الذكاء الاصطناعي وأسلوب اللعب 2027',
    aiTabPrompt: 'السلوك والتكتيك',
    aiTabCode: 'كود المحرك AI',
    aiSectionTitle: 'حركة اللاعبين وسلوك الذكاء الاصطناعي:',
    aiBehaviorsList: [
      'قصور ذاتي ووزن واقعي للاعبين مع فيزياء الزخم والحركة.',
      'تحركات ذكية بدون كرة نحو المساحات المفتوحة ومثلثات التمرير.',
      'رقابة دفاعية منطقية وتقارب خط الدفاع والضغط التكتيكي.',
      'فيزياء كرة أصلية مع دوران واقعي وارتداد ولمسة أولى متزنة.',
      'مزج سلس للحركات في المراوغة وحماية الكرة والتدخلات الأرضية.',
    ],
    aiEngineBadge: 'محرك الذكاء الاصطناعي الواقعي',
    aiLoadPreset: 'تكتيك جاهز:',
    aiApplyLogic: 'تطبيق منطق الذكاء الاصطناعي',
    aiRunSimulation: 'تشغيل المحاكاة',
    aiInertiaLabel: 'القصور الذاتي والزخم (Inertia)',
    aiPassSupportLabel: 'دعم التمرير والتحرك',
    aiPressingLabel: 'أسلوب الضغط الدفاعي',
    aiZonalLabel: 'الرقابة المنطقية وتقارب الدفاع',
    aiFirstTouchLabel: 'تحكم اللمسة الأولى وارتداد الكرة',
    aiSpinDecayLabel: 'ثبات دوران الكرة (Spin)',
    aiPassTriangular: 'مثلثات تمرير',
    aiPassBalanced: 'متوازن',
    aiPassDirect: 'انطلاق مباشر',
    aiPressHigh: 'ضغط تكتيكي عالي',
    aiPressMid: 'كتلة وسطية',
    aiPressCompact: 'دفاع متقارب',
    aiPresetBalanced: 'واقعي PES 2027',
    aiPresetTikiTaka: 'تيكي تاكا مثلثات',
    aiPresetHighPress: 'ضغط عالي هجومي',
    aiPresetCounter: 'دفاع متماسك ومرتدات',
    controlsShortHint: 'WASD للحركة · Space تسديد · E تمرير',
    touchControlsShortHint: 'عصا الحركة يساراً · التمرير والتسديد والسرعة وتبديل اللاعب يميناً',
    touchPenaltyKickHint: 'وجّه بالعصا واضغط تسديد للتنفيذ',
    touchPenaltySaveHint: 'تحرك بالعصا يميناً ويساراً واضغط تسديد للتصدي!',
    touchFreeKickHint: 'وجّه الكرة بالعصا فوق الحائط واضغط تسديد',
    touchFreeKickSaveHint: 'دور المنافس! تحرك بالعصا يميناً ويساراً واضغط تسديد للتصدي!',
    controlsGuideBtn: 'دليل الأزرار والمهارات',
    controlsGuideTitle: 'دليل التحكم والمهارات',
    controlsClose: 'إغلاق',
    controlsGroupMove: 'الحركة والمهارات',
    controlsGroupAttack: 'التمرير والتسديد',
    controlsGroupDefense: 'الدفاع والتبديل',
    controlsGroupSetPiece: 'الركلات الثابتة والجزاء',
    mode5v5LineupTitle: 'تشكيلة فريق النجوم (5 ضد 5)',
    mode5v5LineupSub: 'ضد ديمبيلي وذكي ومازن',
    modePenaltiesInfoTitle: 'نظام تحدي ضربات الجزاء (5 جولات)',
    modePenaltiesInfoDesc:
      'سدد 5 ركلات بالنجوم وتصدّى لركلات الخصم بتوجيه الحارس مانو والقفز في اللحظة المناسبة.',
    modeFreeKicksInfoTitle: 'نظام تحدي الضربات الحرة (سدد وتصدّى · 5 جولات)',
    modeFreeKicksInfoDesc:
      'جولة تسدد فيها R2 فوق الحائط وجولة أخرى تتحكم فيها بالحارس للتصدي لضربة المنافس الحرة!',
    mode1v1InfoTitle: 'تحدي 1 ضد 1 · تحكم كامل بالكابتن أحمد هاني (#10)',
    mode1v1InfoDesc:
      'أنت تتحكم طوال المباراة بالكابتن أحمد هاني في مواجهة مباشرة لإظهار مهارات المراوغة والتسديد.',
    modeZakiInfoTitle: 'ديربي الثلاثي: أحمد هاني ضد ذكي محمد ضد إبراهيم ربيع',
    modeZakiInfoDesc:
      'مواجهة فردية صافية بدون حراس! اختر أي نجم من الثلاثة ضد منافسه بأجوان صغيرة وتشجيع الجماهير.',
    modeTrainingInfoTitle: 'ملعب التدريب المفتوح · حسّن مهاراتك',
    modeTrainingInfoDesc:
      'ابدأ بالمراوغة داخل الدائرة المضيئة، ثم مرّر لميسي (E)، ثم سدد R2 (Z + Space) في شباك مانو!',
    trainingDrillDribble: 'التدريب 1: وجّه الكرة داخل الحلقة المضيئة',
    trainingDrillPass: 'التدريب 2: مرّر الكرة لميسي (E) واستلمها',
    trainingDrillShoot: 'التدريب 3: سدد هدفاً في شباك مانو (Space أو Z+Space)',
    trainingDrillsBadge: 'تمارين مكتملة',
    coachIntroBtn: 'شرح أحمد هاني',
    coachWelcomeTitle: 'أهلاً بك في AhmedHanyFC! أنا الكابتن أحمد هاني',
    coachWelcomeRole: 'الكابتن #10 · شرح إلزامي قبل بداية اللعب',
    coachSteps: [
      {
        title: 'مرحباً بك في ملعب الأبطال AhmedHanyFC',
        body: 'أنا الكابتن أحمد هاني! استمتع بأجوان صغيرة في 1 ضد 1 وديربي الثلاثي، أو جرّب مود جون مشترك الجديد في الشارع وسط الجماهير مع بطولة الشارع الخاصة به!',
        tip: 'اضغط التالي لإكمال شرح الكابتن أحمد هاني قبل دخول الملعب.',
      },
      {
        title: 'التحكم السهل بالكمبيوتر والهاتف',
        body: 'على الهاتف تنقلب الشاشة بالعرض تلقائياً واستخدم عصا التحكم يساراً وأزرار التمرير والتسديد والبينيه والسرعة يميناً. على الكمبيوتر تحرك بـ WASD، مرر بـ E، بينية بـ R، وسدد بـ Space (+Z للفة R2).',
        tip: 'في وضع الخماسي والبطولة الكرة التي تخرج من الملعب تُلعب أوت وركنية بالقدم مباشرة!',
      },
      {
        title: 'ضربات الجزاء والضربات الحرة',
        body: 'وجّه الكرة بالأسهم أو العصا واضغط تسديد (مع Z للف الكرة R2 فوق الحائط في الضربات الحرة). وعندما تصد بالحارس تحرك يميناً ويساراً بالأسهم أو العصا واضغط تسديد للقفز والتصدي!',
        tip: 'اضغط تسديد في اللحظة المناسبة أثناء حركة الحارس لإنقاذ مرماك!',
      },
      {
        title: 'بطولة الكأس وخطط اللعب والعالم المفتوح',
        body: 'نافس 16 نادياً في بطولة الكأس بنظام المجموعات ثم خروج المغلوب (بضربات الجزاء أو الهدف الذهبي) حتى رفع الكأس، أو تجوّل في العالم المفتوح واختر خطتك التكتيكية!',
        tip: 'الآن أصبحت جاهزاً بالكامل! اضغط دخول الملعب أو ابدأ التدريب الآن.',
      },
    ],
    coachPrev: 'السابق',
    coachNext: 'التالي',
    coachStartTraining: 'ابدأ التدريب الآن',
    coachEnterLobby: 'دخول الملعب',
    settingsModulesTitle: 'المودات والذكاء الاصطناعي',
    settingsQuickTogglesTitle: 'التحكم السريع',
    modeOpenWorldInfoTitle: 'العالم المفتوح · ساحة فيفا 2027 التفاعلية',
    modeOpenWorldInfoDesc:
      'تحرك بحرية بالكابتن أحمد هاني وسط النجوم، وادخل البوابات المضيئة لبدء أي مود (1 ضد 1، ذكي محمد، 2 ضد 2، خماسي، تدريب، جزاء، حرة)!',
    openWorldExploreHint:
      'تجول بالكرة واقترب من أي بوابة مضيئة للدخول إلى المود فوراً',
    openWorldEnterPortal: 'دخول المود الآن',
    openWorldBackHub: 'العودة للعالم المفتوح',
    playerStatsBtn: 'إحصائيات اللاعبين',
    playerStatsTitle: 'إحصائيات اللاعبين والأداء الفردي',
    statsTabMatch: 'إحصائيات المباراة',
    statsTabCareer: 'سجل الأداء الإجمالي',
    statPlayer: 'اللاعب',
    statGoals: 'أهداف',
    statAssists: 'صناعة',
    statShots: 'تسديدات',
    statPasses: 'تمريرات',
    statTackles: 'افتكاك',
    statSaves: 'تصديات',
    statRating: 'التقييم',
    statMatches: 'مباريات',
    statMvp: 'الأفضل',
    statsNoMatchYet: 'ابدأ مباراة الآن لعرض تفاصيل الأداء الفردي لكل لاعب.',
    statsResetCareer: 'تصفير السجل',
    manOfTheMatch: 'رجل المباراة',
    kitCustomizeBtn: 'القميص والشعار',
    kitStudioTitle: 'تصميم طقم الفريق والشعار',
    kitTabJersey: 'القميص والألوان',
    kitTabBadge: 'تصميم الشعار',
    kitPresetsLabel: 'أطقم جاهزة',
    kitTeamNameLabel: 'اسم الفريق على القميص',
    kitPatternLabel: 'نقشة القميص',
    kitPatternSolid: 'سادة كلاسيكي',
    kitPatternStripes: 'خطوط طولية',
    kitPatternSash: 'وشاح مائل',
    kitPatternHoops: 'حزام أفقي',
    kitPatternSplit: 'نصفين متقابلين',
    kitPrimaryColor: 'لون القميص الأساسي',
    kitSecondaryColor: 'اللون الثانوي والتفاصيل',
    kitShortsColor: 'لون الشورت',
    kitSocksColor: 'لون الجوارب',
    badgeShapeLabel: 'شكل الدرع',
    badgeShapeShield: 'درع كلاسيكي',
    badgeShapeCircle: 'دائري',
    badgeShapeDiamond: 'ماسي',
    badgeShapeBanner: 'راية حديثة',
    badgeEmblemLabel: 'رمز الشعار',
    badgeEmblemStar: 'نجمة',
    badgeEmblemCrown: 'تاج',
    badgeEmblemWings: 'أجنحة',
    badgeEmblemBolt: 'صاعقة',
    badgeEmblemFlame: 'شعلة',
    badgeEmblemBall: 'كرة',
    badgePrimaryColor: 'لون الشعار الأساسي',
    badgeAccentColor: 'لون الإطار والرمز',
    badgeTextLabel: 'اختصار الشعار (حرفين)',
    kitPreviewFront: 'الأمام',
    kitPreviewBack: 'الخلف',
    kitReset: 'استعادة الافتراضي',
    kitSaveApply: 'حفظ وتطبيق الطقم',
    cupsWonLabel: 'بطولات',
    cupBtnLabel: 'جدول الكأس',
    cupStudioTitle: 'كأس أبطال AhmedHanyFC 2027',
    cupSubtitle: '16 نادياً · دور المجموعات (A–D) ثم خروج المغلوب حتى التتويج بالكأس',
    cupFormatLabel: 'نظام المباريات',
    cupRoundGroup: 'دور المجموعات',
    cupRoundQf: 'ربع النهائي',
    cupRoundSf: 'نصف النهائي',
    cupRoundFinal: 'النهائي الكبير',
    cupTrophyStage: 'البطل المتوّج',
    cupNextMatchBtn: 'العب المباراة القادمة',
    cupOpenBracketBtn: 'عرض الكأس والمجموعات',
    cupNewTournamentBtn: 'بطولة كأس جديدة',
    cupRematchRoundBtn: 'إعادة الدور',
    cupChampionTitle: 'بطل كأس أبطال 2027!',
    cupChampionSub: 'تتويج مستحق بعد الفوز في النهائي الكبير ورفع الكأس الذهبية!',
    cupEliminatedTitle: 'ودّعت البطولة من',
    cupEliminatedSub: 'يمكنك بدء بطولة كأس جديدة والمحاولة مجدداً.',
    cupAdvanceTitle: 'تأهلت إلى الدور التالي!',
    cupAdvanceSub: 'نتيجة رائعة تقربك خطوة من منصة التتويج.',
    cupGoldenGoalBanner: 'الهدف الذهبي — أول هدف يحسم التأهل فوراً!',
    cupGoldenGoalWinTag: 'هدف ذهبي',
    cupPenaltiesWinTag: 'ضربات جزاء',
    cupPenaltiesShootoutBanner: 'تعادل في الوقت الأصلي — الحسم الآن بضربات الجزاء!',
    cupTiebreakerLabel: 'نظام حسم التعادل الإقصائي',
    cupTiebreakerPenalties: 'ضربات جزاء',
    cupTiebreakerGolden: 'هدف ذهبي',
    cupTabGroups: 'دور المجموعات',
    cupTabBracket: 'الأدوار الإقصائية',
    cupTabSquads: 'الأندية واللاعبين',
    cupColPlayed: 'ل',
    cupColWon: 'ف',
    cupColDrawn: 'ت',
    cupColLost: 'خ',
    cupColGd: 'فارق',
    cupColPts: 'نقاط',
    cupRosterTitle: 'قائمة لاعبي النادي',
    cupYourGoals: 'أهدافك في الكأس',
    cupClose: 'إغلاق',
    audioMixerTitle: 'مستويات الصوت والمؤثرات',
    audioCommentaryLabel: 'صوت المعلق (الشوالي)',
    audioCrowdLabel: 'هتافات الجماهير والاستاد',
    audioSfxLabel: 'المؤثرات الصوتية والكرة',
    goalCinemaTag: 'مشهد سينمائي',
    skipCelebration: 'تخطي',
    replayGoalTag: 'إعادة الهدف · تصوير بطيء',
    replaySaveTag: 'إعادة التصدّي الخرافي · تصوير بطيء',
    replaySlowMoBadge: 'إعادة سينمائية 0.4x',
    skipReplay: 'تخطي الإعادة',
    trophyCeremonyTag: 'مراسم التتويج بالكأس',
    trophyLiftTitle: 'لحظة رفع الكأس الذهبية!',
    trophyLiftSub: 'البطل يرفع كأس أبطال AhmedHanyFC أمام الجماهير!',
    rotateDeviceTitle: 'اقلب الهاتف بالعرض للعب',
    rotateDeviceDesc: 'لعبة كرة القدم ثلاثية الأبعاد مصممة للعب بالوضع الأفقي الكامل مثل ألعاب الكرة.',
    rotateFullscreenBtn: 'تفعيل الوضع الأفقي ملء الشاشة',
    celebrationNames: {
      siuuu: 'احتفال SIUUU!',
      knee_slide: 'انزلاق على الركبة',
      airplane: 'طيران الأجنحة',
      team_salute: 'تحية الجماهير',
    },
    tacticsBtn: 'خطط اللعب',
    tacticsModalTitle: 'خطط اللعب والتشكيل التكتيكي',
    tacticsModalSub: 'اختر أسلوب اللعب وتمركز اللاعبين قبل المباراة أو أثناء اللعب المباشر',
    tacticsPitchTitle: 'التمركز على أرض الملعب',
    tacticsMentalityLabel: 'عقلية الفريق',
    tacticsMentalityNames: {
      defensive: 'دفاعي',
      balanced: 'متوازن',
      attacking: 'هجومي',
    },
    tacticsPlans: {
      balanced: {
        name: '1-2-1 متوازنة',
        badge: 'توازن شامل',
        desc: 'تشكيل متزن بين الهجوم والدفاع مع دعم وسط متواصل.',
      },
      tiki_taka: {
        name: '1-2-1 تيكي تاكا',
        badge: 'استحواذ ومثلثات',
        desc: 'تمريرات قصيرة سريعة وتقارب مثلثي للسيطرة على الكرة.',
      },
      high_press: {
        name: '1-1-2 ضغط عالي',
        badge: 'هجوم ضاغط',
        desc: 'ثنائي هجومي متقدم وضغط مبكر لاستخلاص الكرة قرب مرمى الخصم.',
      },
      counter_wings: {
        name: '2-1-1 أجنحة ومرتدات',
        badge: 'سرعة على الأطراف',
        desc: 'دفاع متماسك مع انطلاقات سريعة على الأجنحة عند المرتدات.',
      },
      park_bus: {
        name: '3-1 دفاع محكم',
        badge: 'حصن دفاعي',
        desc: 'ثلاثة مدافعين لإغلاق المساحات مع اعتماد أحمد هاني في الهجوم المرتد.',
      },
    },
    tacticsAttrAttack: 'الهجوم',
    tacticsAttrPossession: 'الاستحواذ',
    tacticsAttrDefense: 'الدفاع',
    tacticsAttrPress: 'الضغط',
    tacticsReset: 'الافتراضي',
    tacticsApply: 'تطبيق الخطة',
    tacticsHotkeyHint: 'اضغط T أثناء المباراة لتبديل خطة اللعب بسرعة',
    twoVTwoGoalModeLabel: 'الحراس وحجم المرمى (2 ضد 2)',
    twoVTwoNoGk: 'بدون حراس (أجوان صغيرة)',
    twoVTwoWithGk: 'مع حراس (أجوان كبيرة)',
    diveLeftBtn: 'شمال',
    diveCenterBtn: 'في النص',
    diveRightBtn: 'يمين',
    diveZonesHint: 'اختر زاوية الارتماء للتصدي!',
    fkLeftKeeperBtn: 'شمال الحارس',
    fkRightKeeperBtn: 'يمين الحارس',
    fkJumpWallBtn: 'قفز الجدار',
    fkShootQuickBtn: 'تسديد',
    coachMandatoryBadge: 'اقرأ الشرح بالكامل للدخول',
    playerNames: {
      ahmed: 'أحمد هاني',
      zaki: 'ذكي محمد',
      ibrahim: 'إبراهيم ربيع',
      messi: 'ليونيل ميسي',
      ronaldo: 'كريستيانو رونالدو',
      neymar: 'نيمار جونيور',
      dembele: 'عثمان ديمبيلي',
      mano: 'مانو (حارس)',
    },
  },
  en: {
    clubName: 'AhmedHanyFC',
    subtitle: 'League Football 2027 · World Superstars · 2v2 & 5v5',
    chooseMode: 'Match Format',
    modeOpenWorldTitle: 'Open World',
    modeOpenWorldShort: 'FIFA Hub Plaza',
    modeTournamentTitle: 'Cup Bracket',
    modeTournamentShort: 'Groups + Knockout',
    modeTournamentInfoTitle: 'AhmedHanyFC Champions Cup · 16 Clubs (Groups + Knockout)',
    modeTournamentInfoDesc:
      'Compete across 4 Groups of named squads before entering QF, SF, and the Grand Final trophy ceremony!',
    modeSquad5v5Title: 'My 5+3 Squad',
    modeSquad5v5Short: '5 Starters + 3 Subs',
    modeSquad5v5Desc:
      'Play with your packed star cards (5 starters + 3 bench subs with live in-match substitutions)!',
    onlinePlayBtn: 'Online Arena',
    packStoreBtn: 'Packs & Cards',
    squadBuilderBtn: 'Squad 5+3',
    subsBtn: 'Subs',
    gemsLabel: 'Gems',
    cloudSyncBtn: 'Cloud Save',
    cloudConnectedLabel: 'Cloud Synced',
    mode1v1Title: '1v1 Duel',
    mode1v1Short: 'Small Mini-Goals',
    mode1v1Desc: 'Control Ahmed Hany 1-on-1 against a superstar rival with compact mini-goals',
    modeZakiTitle: 'Trio Derby Duel',
    modeZakiShort: 'Any vs Any · Mini-Goals',
    modeZakiDesc: 'Pick Ahmed Hany, Zaki Mohamed, or Ibrahim Rabi against any rival on a no-GK mini-goal pitch',
    modeSharedGoalTitle: 'Shared Goal',
    modeSharedGoalShort: 'Street 1v1 + Keeper',
    modeSharedGoalInfoTitle: 'Shared Goal · Street Football Under the Crowd!',
    modeSharedGoalInfoDesc:
      'One shared goal in the street! Battle your rival for every ball while the keeper flings saves high behind his back.',
    streetRivalLabel: 'Choose Street Rival (You play as Ahmed Hany #10)',
    streetCupBtnLabel: 'Street Cup',
    streetCupStudioTitle: 'Street Shared-Goal Cup 2027',
    streetCupSubtitle: '16 Street Ballers · Groups (A–D) + Knockout in the 3D Street Arena',
    streetCupNextMatchBtn: 'Play Next Street Match',
    streetCupOpenBracketBtn: 'Open Street Cup',
    streetCupNewTournamentBtn: 'New Street Cup',
    streetCupChampionTitle: 'King of the Street Champion!',
    streetCupChampionSub: 'You defeated all street stars in Shared Goal and claimed the Street Cup!',
    streetCupEliminatedTitle: 'Knocked out of Street Cup in',
    streetCupEliminatedSub: 'Start a fresh Street Cup and take the street court again.',
    streetCupAdvanceTitle: 'Advanced in Street Cup!',
    streetCupAdvanceSub: 'Huge street win in front of the neighborhood crowd!',
    streetCupRosterTitle: '16 Street Ballers Roster',
    streetCupTabRoster: 'Street Stars',
    derbyHomeLabel: 'Your Star (Home)',
    derbyAwayLabel: 'Opponent Star (Away)',
    mode2v2Title: '2v2 Champions',
    mode2v2Short: 'Duo Arena',
    mode2v2Desc: 'Team up with your chosen superstar in fast 2-a-side battles',
    mode5v5Title: '5v5 All-Stars',
    mode5v5Short: 'Full Squad',
    mode5v5Desc: 'Ahmed Hany, Messi, Ronaldo & Neymar unite vs Dembélé & squad',
    modePenaltiesTitle: 'Penalties',
    modePenaltiesShort: '5-Round Drama',
    modePenaltiesDesc: 'Step up to the spot and dive as keeper in 5-round drama',
    modeFreeKicksTitle: 'Free Kicks',
    modeFreeKicksShort: 'Shoot & Save R2',
    modeFreeKicksDesc: 'Curl shots over the wall AND dive to save rival free kicks across 5 rounds',
    modeTrainingTitle: 'Training',
    modeTrainingShort: 'Drills & Cones',
    modeTrainingDesc: 'Practice cone dribbling, 1-2 passing with Messi, and shooting vs Mano',
    rival1v1Label: 'Choose 1v1 Rival (You play as Ahmed Hany #10)',
    partnerLabel: 'Choose 2v2 Partner',
    stadiumLabel: 'Stadium',
    stadiumNight: 'Night Arena',
    stadiumDome: 'Grand Dome',
    stadiumDay: 'Red Classic',
    ballLabel: 'Match Ball',
    ballUclStar: 'UCL Stars',
    ballUclBlueRed: 'UCL Blue/Red',
    ballClassic: 'Vintage 1970',
    ballPro: 'Pro 2027',
    controlLabel: 'Team Control',
    controlAuto: 'Auto-Switch + 1-5',
    controlSync: 'Full Squad Sync',
    difficultyLabel: 'Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    durationLabel: 'Duration',
    startMatch: 'Kick Off',
    careerTitle: 'Captain of AhmedHanyFC',
    matches: 'Matches',
    wins: 'Wins',
    goals: 'Goals',
    streak: 'Best Streak',
    homeTeam: 'AhmedHanyFC',
    awayTeam: 'Challengers',
    goalBanner: 'GOAL!',
    scoredBy: 'Scored by',
    pausedTitle: 'Match Paused',
    resume: 'Resume',
    restart: 'Restart',
    backMenu: 'Main Menu',
    fulltimeTitle: 'Full Time',
    victory: 'Victory for AhmedHanyFC',
    draw: 'Thrilling Draw',
    defeat: 'Close Defeat · Rematch Ready',
    shots: 'Shots',
    passes: 'Passes',
    possession: 'Possession',
    playAgain: 'Play Again',
    switchMode: 'Change Setup',
    cameraDynamicWide: 'Dynamic Wide',
    cameraBroadcast: 'Wide Cam',
    cameraAction: 'Pro Cam',
    cameraOverhead: 'Tactical',
    hideControls: 'Hide Dock',
    showControls: 'Show Controls',
    controlsHint:
      'Move: WASD · Shoot: Space (+Z Finesse) · Pass: E · Through: R · Cross: G · Skill/Slide: V · Switch: Q · Press: C · Sprint: Shift',
    passBtn: 'Pass',
    throughBtn: 'Through',
    crossBtn: 'Cross',
    shootBtn: 'Shoot',
    skillBtn: 'Skill/Slide',
    skillRainbow: 'Rainbow',
    skillRonaldo: 'Ronaldo',
    skillRoulette: 'Zidane Spin',
    skillHeel: 'Heel-to-Heel',
    switchBtn: 'Switch',
    pressBtn: 'Press',
    sprintBtn: 'Sprint',
    stamina: 'Stamina',
    shotPower: 'Shot Power',
    passPower: 'Pass Power',
    crossPower: 'Cross Power',
    finesseShot: 'Finesse Curl',
    touchToggle: 'Touch Pad',
    kickoffGo: 'PLAY!',
    pressActive: 'Team Press',
    commentatorBadge: 'Chaouali',
    commentatorToggle: 'Comms',
    settingsBtn: 'Gameplay & Graphics',
    settingsTitle: 'GAMEPLAY & GRAPHICS SETTINGS',
    graphicsQuality: 'GRAPHICS QUALITY',
    frameRate: 'FRAME RATE',
    stadiumLighting: 'STADIUM LIGHTING',
    gameplaySpeed: 'GAMEPLAY SPEED',
    playerPhysics: 'PLAYER PHYSICS',
    cameraLabel: 'CAMERA',
    levelLow: 'LOW',
    levelMedium: 'MEDIUM',
    levelHigh: 'HIGH',
    levelUltra: 'ULTRA',
    graphicsLightPerf: 'Light (Low-End)',
    graphicsMediumPerf: 'Medium',
    graphicsHighPerf: 'High',
    graphicsLightPerfHint: 'Reduces shadows & lighting effects for smooth 60 FPS',
    physicsRealistic: 'REALISTIC',
    physicsArcade: 'ARCADE',
    restoreDefault: 'RESTORE DEFAULT',
    saveApply: 'SAVE & APPLY',
    modManagerBtn: 'Realism Mod',
    modManagerHeader: 'MOD MANAGER',
    modTitle: 'REALISM & GAMEPLAY MOD',
    modVisualsTitle: 'VISUALS',
    modVisualsList: [
      'Photorealistic stadium floodlight illumination & night haze',
      'High-definition dynamic shadows & stadium atmosphere',
      'Jersey fabric sheen & athlete rim specular lighting',
      'High-density reactive crowd & textured turf stripes',
    ],
    modGameplayTitle: 'GAMEPLAY',
    modGameplayList: [
      'True ball Magnus curve & realistic rebound inertia',
      'Realistic player momentum, weight & first-touch control',
      'Smart AI tactical positioning & team press reactions',
      'Ultra-smooth 60FPS animation blending & Dynamic Wide cam',
    ],
    modCancel: 'CANCEL',
    modApply: 'APPLY REALISM PATCH',
    modDisable: 'DISABLE PATCH',
    modActiveBadge: 'ACTIVE',
    penaltyKickHint: 'Aim with Move / Stick and hold Shoot (+Z Finesse)',
    penaltySaveHint: 'Move Left/Right and press Shoot to dive & save!',
    freeKickHint: 'Aim around the wall and hold Shoot (+Z for curl)',
    freeKickSaveHint: 'Opponent Free Kick! Move Left/Right and press Shoot to dive & save!',
    restartKickInTitle: 'FOOT KICK-IN!',
    restartCornerTitle: 'CORNER KICK!',
    restartGoalKickTitle: 'GOAL KICK!',
    restartUserHint: 'Aim with Move and press Pass (E), Cross (G) or Shoot to kick it back in play',
    touchRestartUserHint: 'Aim with Stick and tap Pass, Cross or Shoot to kick with the foot',
    roundLabel: 'Round',
    savedBanner: 'SAVED!',
    missedBanner: 'WIDE!',
    aiBehaviorBtn: 'AI Behavior',
    aiModuleHeader: 'AI BEHAVIOR MODULE',
    aiModuleTitle: 'AI & GAMEPLAY BEHAVIOR PROMPT',
    aiTabPrompt: 'Behavior & Tactics',
    aiTabCode: 'FootballAI Script',
    aiSectionTitle: 'PLAYER MOVEMENT & AI BEHAVIOR:',
    aiBehaviorsList: [
      'Realistic player inertia, weight, and momentum physics.',
      'Smart off-the-ball runs into open spaces and triangular passing support.',
      'Dynamic defensive zonal marking, compact backline, and tactical pressing.',
      'Authentic ball physics with realistic spin, bounce, and first-touch control.',
      'Smooth animation blending for dribbling, shielding, and sliding tackles.',
    ],
    aiEngineBadge: 'REALISTIC FOOTBALL AI ENGINE',
    aiLoadPreset: 'LOAD PRESET:',
    aiApplyLogic: 'APPLY AI LOGIC',
    aiRunSimulation: 'RUN SIMULATION',
    aiInertiaLabel: 'Player Inertia & Momentum',
    aiPassSupportLabel: 'Passing Support & Runs',
    aiPressingLabel: 'Defensive Pressing',
    aiZonalLabel: 'Zonal Marking & Compact Line',
    aiFirstTouchLabel: 'First-Touch Control & Bounce',
    aiSpinDecayLabel: 'Ball Spin Retention',
    aiPassTriangular: 'TRIANGULAR',
    aiPassBalanced: 'BALANCED',
    aiPassDirect: 'DIRECT RUNS',
    aiPressHigh: 'TACTICAL HIGH',
    aiPressMid: 'MID BLOCK',
    aiPressCompact: 'COMPACT',
    aiPresetBalanced: 'Realistic 2027',
    aiPresetTikiTaka: 'Triangular Tiki-Taka',
    aiPresetHighPress: 'High Tactical Press',
    aiPresetCounter: 'Compact Counter',
    controlsShortHint: 'Move: WASD · Shoot: Space · Pass: E',
    touchControlsShortHint: 'Left stick to move · Pass, Shoot, Sprint & Switch buttons on right',
    touchPenaltyKickHint: 'Aim with stick and tap Shoot to kick',
    touchPenaltySaveHint: 'Move stick left/right and tap Shoot to dive!',
    touchFreeKickHint: 'Aim with stick over the wall and tap Shoot',
    touchFreeKickSaveHint: 'Rival Free Kick! Move stick left/right and tap Shoot to save!',
    controlsGuideBtn: 'Controls & Skills Guide',
    controlsGuideTitle: 'CONTROLS & SKILLS GUIDE',
    controlsClose: 'Close',
    controlsGroupMove: 'Movement & Dribbling',
    controlsGroupAttack: 'Passing & Shooting',
    controlsGroupDefense: 'Defense & Switching',
    controlsGroupSetPiece: 'Penalties & Free Kicks',
    mode5v5LineupTitle: 'All-Star Khomasi Lineup (5v5)',
    mode5v5LineupSub: 'vs Dembélé, Zaki & Mazen',
    modePenaltiesInfoTitle: '5-Round Penalty Shootout Format',
    modePenaltiesInfoDesc:
      'Take 5 spot kicks with your superstars and dive as keeper Mano to save opponent penalties.',
    modeFreeKicksInfoTitle: '5-Round Alternating Free Kick Challenge',
    modeFreeKicksInfoDesc:
      'Curl shots over a jumping 3-man wall AND switch to keeper to save your opponent’s free kicks!',
    mode1v1InfoTitle: '1v1 Arena · Play Purely as Captain Ahmed Hany (#10)',
    mode1v1InfoDesc:
      'Stay locked onto Ahmed Hany the whole match in a pure 1v1 skill & finishing showdown.',
    modeZakiInfoTitle: 'Trio Derby: Ahmed Hany vs Zaki Mohamed vs Ibrahim Rabi',
    modeZakiInfoDesc:
      'Pure 1v1 mini-goal showdown with NO goalkeepers! Pick your star against any rival in front of the crowd.',
    modeTrainingInfoTitle: 'Open Training Pitch · Master Your Touch',
    modeTrainingInfoDesc:
      'Dribble into the glowing target ring, play a quick pass with Messi (E), and bend a shot past Mano!',
    trainingDrillDribble: 'Drill 1: Dribble into the glowing pitch ring',
    trainingDrillPass: 'Drill 2: Pass to Messi (E) for a 1-2 return',
    trainingDrillShoot: 'Drill 3: Score past Mano (Space or Z + Space)',
    trainingDrillsBadge: 'Drills',
    coachIntroBtn: 'Ahmed Guide',
    coachWelcomeTitle: 'Welcome to AhmedHanyFC! I am Captain Ahmed Hany',
    coachWelcomeRole: 'Captain #10 · Required Guide Before Play',
    coachSteps: [
      {
        title: 'Welcome to AhmedHanyFC Stadium',
        body: 'I am Captain Ahmed Hany! Enjoy compact mini-goals in 1v1 and Trio Derby, or jump into Shared Goal on the 3D Street court alongside its own Street Cup!',
        tip: 'Tap Next to read Captain Ahmed Hany’s complete guide before kickoff.',
      },
      {
        title: 'Auto Landscape & Touch Controls',
        body: 'On phone/tablet the screen switches automatically into full landscape with the left stick and right action buttons. On keyboard: WASD to move, E Pass, R Through, Space Shoot (+Z Finesse).',
        tip: 'In 5v5 and Cup matches, out-of-bounds restarts are played cleanly with the foot!',
      },
      {
        title: 'Penalties & Free Kicks',
        body: 'Aim with Move / Stick and hold Shoot (+Z to curl free kicks over the wall). When defending in goal, steer Left/Right and press Shoot to dive and make the save!',
        tip: 'Time your lateral movement and Shoot dive just as the taker strikes!',
      },
      {
        title: 'Champions Cup, Tactics & Open World',
        body: 'Battle 16 clubs from Groups through Knockouts (Penalties or Golden Goal) to lift the trophy, or roam Open World and switch live Gameplans!',
        tip: 'You are ready for kickoff — tap Enter Pitch or start Training now.',
      },
    ],
    coachPrev: 'Back',
    coachNext: 'Next',
    coachStartTraining: 'Start Training',
    coachEnterLobby: 'Enter Pitch',
    settingsModulesTitle: 'Mods & Football AI',
    settingsQuickTogglesTitle: 'Quick Controls',
    modeOpenWorldInfoTitle: 'Open World Hub · Free-Roam Football Campus',
    modeOpenWorldInfoDesc:
      'Roam freely as Captain Ahmed Hany alongside the stars and walk into any glowing 3D portal to launch Training, 1v1, Ahmed vs Zaki, 2v2, 5v5, Penalties or Free Kicks!',
    openWorldExploreHint:
      'Dribble freely and step into any glowing mode portal to jump straight in',
    openWorldEnterPortal: 'Enter Mode',
    openWorldBackHub: 'Return to Open World',
    playerStatsBtn: 'Player Stats',
    playerStatsTitle: 'Player Stats & Individual Performance',
    statsTabMatch: 'Match Performance',
    statsTabCareer: 'Career Leaderboard',
    statPlayer: 'Player',
    statGoals: 'Goals',
    statAssists: 'Assists',
    statShots: 'Shots',
    statPasses: 'Passes',
    statTackles: 'Tackles',
    statSaves: 'Saves',
    statRating: 'Rating',
    statMatches: 'Matches',
    statMvp: 'MVP',
    statsNoMatchYet: 'Kick off a match to track live per-player ratings and stats.',
    statsResetCareer: 'Reset Career',
    manOfTheMatch: 'MOTM',
    kitCustomizeBtn: 'Kit & Badge',
    kitStudioTitle: 'Team Kit & Badge Studio',
    kitTabJersey: 'Jersey & Colors',
    kitTabBadge: 'Team Badge',
    kitPresetsLabel: 'Club Presets',
    kitTeamNameLabel: 'Shirt Text / Sponsor',
    kitPatternLabel: 'Jersey Pattern',
    kitPatternSolid: 'Classic Solid',
    kitPatternStripes: 'Vertical Stripes',
    kitPatternSash: 'Diagonal Sash',
    kitPatternHoops: 'Chest Band',
    kitPatternSplit: 'Half & Half',
    kitPrimaryColor: 'Primary Jersey Color',
    kitSecondaryColor: 'Secondary Accent',
    kitShortsColor: 'Shorts Color',
    kitSocksColor: 'Socks Color',
    badgeShapeLabel: 'Crest Shape',
    badgeShapeShield: 'Shield',
    badgeShapeCircle: 'Circle',
    badgeShapeDiamond: 'Diamond',
    badgeShapeBanner: 'Pennant',
    badgeEmblemLabel: 'Crest Emblem',
    badgeEmblemStar: 'Star',
    badgeEmblemCrown: 'Crown',
    badgeEmblemWings: 'Wings',
    badgeEmblemBolt: 'Bolt',
    badgeEmblemFlame: 'Flame',
    badgeEmblemBall: 'Ball',
    badgePrimaryColor: 'Badge Fill Color',
    badgeAccentColor: 'Badge Trim & Icon',
    badgeTextLabel: 'Monogram (1-3 chars)',
    kitPreviewFront: 'Front',
    kitPreviewBack: 'Back',
    kitReset: 'Reset Default',
    kitSaveApply: 'Save & Apply Kit',
    cupsWonLabel: 'Cups',
    cupBtnLabel: 'Cup Bracket',
    cupStudioTitle: 'AhmedHanyFC Champions Cup 2027',
    cupSubtitle: '16 Clubs · 4 Groups (A–D) to Knockout Rounds & Trophy Lift',
    cupFormatLabel: 'Cup Format',
    cupRoundGroup: 'Group Stage',
    cupRoundQf: 'Quarter-Finals',
    cupRoundSf: 'Semi-Finals',
    cupRoundFinal: 'Grand Final',
    cupTrophyStage: 'Cup Champion',
    cupNextMatchBtn: 'Play Next Cup Match',
    cupOpenBracketBtn: 'Open Cup & Groups',
    cupNewTournamentBtn: 'Start New Cup',
    cupRematchRoundBtn: 'Rematch Round',
    cupChampionTitle: '2027 Champions Cup Winner!',
    cupChampionSub: 'You conquered the Cup and lifted the Championship Trophy!',
    cupEliminatedTitle: 'Eliminated in',
    cupEliminatedSub: 'Start a new 16-club tournament and fight back to the Final.',
    cupAdvanceTitle: 'Advanced to the Next Stage!',
    cupAdvanceSub: 'Crucial result — check standings and bracket for your next rival.',
    cupGoldenGoalBanner: 'GOLDEN GOAL — NEXT GOAL WINS THE KNOCKOUT!',
    cupGoldenGoalWinTag: 'Golden Goal',
    cupPenaltiesWinTag: 'Penalties',
    cupPenaltiesShootoutBanner: 'LEVEL AT FULL TIME — PENALTY SHOOTOUT DECIDER!',
    cupTiebreakerLabel: 'Knockout Tiebreaker',
    cupTiebreakerPenalties: 'Penalties',
    cupTiebreakerGolden: 'Golden Goal',
    cupTabGroups: 'Group Stage',
    cupTabBracket: 'Knockout Bracket',
    cupTabSquads: 'Clubs & Rosters',
    cupColPlayed: 'P',
    cupColWon: 'W',
    cupColDrawn: 'D',
    cupColLost: 'L',
    cupColGd: 'GD',
    cupColPts: 'PTS',
    cupRosterTitle: 'Club Starting Squad',
    cupYourGoals: 'Cup Goals',
    cupClose: 'Close',
    audioMixerTitle: 'AUDIO MIXER & VOLUME',
    audioCommentaryLabel: 'Commentary Voice',
    audioCrowdLabel: 'Stadium Crowd Cheers',
    audioSfxLabel: 'Sound Effects (SFX)',
    goalCinemaTag: 'CINEMA CAM',
    skipCelebration: 'Skip',
    replayGoalTag: 'INSTANT REPLAY · GOAL',
    replaySaveTag: 'INSTANT REPLAY · BRILLIANT SAVE',
    replaySlowMoBadge: 'SLOW-MO 0.4x',
    skipReplay: 'Skip Replay',
    trophyCeremonyTag: 'TROPHY CEREMONY',
    trophyLiftTitle: 'CHAMPIONS LIFT THE CUP!',
    trophyLiftSub: 'The captain hoists the golden trophy in front of the roaring crowd!',
    rotateDeviceTitle: 'Rotate Phone to Landscape',
    rotateDeviceDesc: '3D football matches require horizontal landscape orientation for full pitch visibility & touch controls.',
    rotateFullscreenBtn: 'Lock Landscape Fullscreen',
    celebrationNames: {
      siuuu: 'SIUUU JUMP!',
      knee_slide: 'KNEE SLIDE',
      airplane: 'AIRPLANE GLIDE',
      team_salute: 'CROWD SALUTE',
    },
    tacticsBtn: 'Gameplans',
    tacticsModalTitle: 'Tactical Gameplans & Formations',
    tacticsModalSub: 'Customize team formation, player roles, and live match mentality',
    tacticsPitchTitle: 'Pitch Formation Preview',
    tacticsMentalityLabel: 'Team Mentality',
    tacticsMentalityNames: {
      defensive: 'Defensive',
      balanced: 'Balanced',
      attacking: 'Attacking',
    },
    tacticsPlans: {
      balanced: {
        name: '1-2-1 Balanced',
        badge: 'All-Round',
        desc: 'Classic shape balancing midfield support with solid defensive cover.',
      },
      tiki_taka: {
        name: '1-2-1 Tiki-Taka',
        badge: 'Possession',
        desc: 'Tight triangular links for quick 1-2 passing and ball control.',
      },
      high_press: {
        name: '1-1-2 High Press',
        badge: 'All-Out Attack',
        desc: 'Twin forwards pressing high to win possession near the rival box.',
      },
      counter_wings: {
        name: '2-1-1 Counter Wings',
        badge: 'Fast Flanks',
        desc: 'Twin defenders holding the backline while wingers burst forward.',
      },
      park_bus: {
        name: '3-1 Fortress',
        badge: 'Low Block',
        desc: 'Three deep defenders locking the box while Ahmed leads counters.',
      },
    },
    tacticsAttrAttack: 'Attack',
    tacticsAttrPossession: 'Possession',
    tacticsAttrDefense: 'Defense',
    tacticsAttrPress: 'Pressing',
    tacticsReset: 'Reset',
    tacticsApply: 'Apply Plan',
    tacticsHotkeyHint: 'Press T during a match to cycle gameplans live',
    twoVTwoGoalModeLabel: 'Goalkeepers & Goal Size (2v2)',
    twoVTwoNoGk: 'No GKs (Mini-Goals)',
    twoVTwoWithGk: 'With GKs (Large Goals)',
    diveLeftBtn: 'Left',
    diveCenterBtn: 'Center',
    diveRightBtn: 'Right',
    diveZonesHint: 'Tap a goal zone to dive & save!',
    fkLeftKeeperBtn: 'Left of GK',
    fkRightKeeperBtn: 'Right of GK',
    fkJumpWallBtn: 'Jump Wall',
    fkShootQuickBtn: 'Shoot',
    coachMandatoryBadge: 'View all steps to enter pitch',
    playerNames: {
      ahmed: 'Ahmed Hany',
      zaki: 'Zaki Mohamed',
      ibrahim: 'Ibrahim Rabi',
      messi: 'Lionel Messi',
      ronaldo: 'Cristiano Ronaldo',
      neymar: 'Neymar Jr',
      dembele: 'Ousmane Dembélé',
      mano: 'Mano (GK)',
    },
  },
};
