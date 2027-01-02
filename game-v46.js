/* ============================================================================
 * 朝霧沼保育園 調査記録（縒児） — game-v46.js（のぶよ家探索に12/24ディスク追加・必須化＆日誌12/24途中の映像再生フロー追加）
 * ============================================================================
 * ・物語進行は1吹き出しずつクリック／タップ／ボタンで表示
 * ・キーワード入力欄を脳内テキスト（会話）の中に直接織り込み
 * ・一人称視点（「〜した」「〜してみた」）で統一、冒頭はのぶよのボケ設定を自然に描写
 * ・呪禁具（総称）の赤い玉（固有名称なし）：1986年は首飾り、現代は元の玉の状態
 * ・日誌読了 → アルバムで黒いもや＆久世静子の電話番号が目に入る → 玉なしで電話 → 途中で玉を手に取りWAV再生→END
 * ・WAV確実再生（アンロック＋二重再生防止）／リセットでタイトル復帰／オートセーブ対応
 * ============================================================================ */

const SAVE_KEY = "asagirinuma_save_v10";

const ASSETS = {
  // --- 卒園アルバム（7点） ---
  album_cover: {
    src: "assets/album_cover.jpg",
    desc: "『昭和六十年度 朝霧沼保育園 卒園アルバム すみれ組』の古い表紙"
  },
  album_group_before: {
    src: "assets/album_group_before.jpg",
    desc: "集合写真：久世静子の顔だけが油性マジックで真っ黒に塗りつぶされている"
  },
  album_group_mist: {
    src: "assets/album_group_mist.jpg",
    desc: "集合写真（赤い玉を手に持っている状態）：久世静子そのものが輪郭の曖昧な『黒いもや』になっている"
  },
  album_event_sports: {
    src: "assets/album_event_sports.jpg",
    desc: "運動会のスナップ写真：久世静子のみ顔が黒塗りされている"
  },
  album_event_sports_mist: {
    src: "assets/album_event_sports_mist.jpg",
    desc: "運動会のスナップ写真（赤い玉を手に持っている状態）：走る園児たちの真ん中に輪郭の曖昧な『黒いもや』が混ざっている"
  },
  album_event_play: {
    src: "assets/album_event_play.jpg",
    desc: "お遊戯会のスナップ写真：ここでも久世静子だけが黒塗りされている"
  },
  album_event_play_mist: {
    src: "assets/album_event_play_mist.jpg",
    desc: "お遊戯会のスナップ写真（赤い玉を手に持っている状態）：舞台中央に輪郭の曖昧な『黒いもや』が立っている"
  },

  // --- 新聞・日報（3点） ---
  news_shiga: {
    src: "assets/news_shiga.jpg",
    desc: "滋賀新聞（昭和61年6月24日）『朝霧沼保育園 閉園 保育士たちに問題か』"
  },
  news_shizuoka: {
    src: "assets/news_shizuoka.jpg",
    desc: "静岡日報（平成元年10月19日）『かざみ森保育園、引責廃園へ』"
  },
  news_hyogo: {
    src: "assets/news_hyogo.jpg",
    desc: "兵庫日報（平成6年11月12日）切り抜き画像（個人ブログ内引用）"
  },

  // --- 最終電話音声（WAV） ---
  audio_final_voice: {
    src: "assets/yojirigo_voice_seed1986.wav",
    desc: "最終通話：人外の言葉（WAV）"
  },

  // --- 帰路・夜中の林道ムービー（MP4） ---
  video_return_forest: {
    src: "assets/kaeri.mp4",
    fallbackSrcs: ["kaeri.mp4"],
    desc: "のぶよの家へ戻る途中、夜中の林道で車を降りた後の映像（MP4）"
  },

  // --- のぶよ家の引き出しのディスク映像（12/24・恐竜ごっこ）（MP4） ---
  video_disc_1224: {
    src: "assets/kyoryu.mp4",
    fallbackSrcs: ["kyoryu.mp4", "assets/video_1.mp4", "video_1.mp4"],
    desc: "のぶよの家の仏壇下の引き出しから見つかった『12/24』のディスク映像（MP4）"
  }
};

/* ============================================================================
 * 連絡網データ
 * 最初は5名の同級生のみ表示。日誌読了後にアルバムを見直した際、
 * 巻末余白の久世静子の電話番号が目に入り、電話タブへ追加される。
 * ============================================================================ */
const ALBUM_CONTACTS = [
  { name: "中川 麻衣子", parent: "中川 浩一", address: "朝霧市沼ノ辺町112", phone: "0775-61-4209", key: "nakagawa", tag: "地元局番" },
  { name: "谷口 達也",   parent: "谷口 誠",   address: "朝霧市沼ノ辺町356", phone: "0775-61-3814", key: "taniguchi", tag: "地元局番" },
  { name: "井田 陽子",   parent: "井田 良二", address: "朝霧市沼ノ辺町264", phone: "0775-61-3128", key: "other", tag: "" },
  { name: "大田 健太",   parent: "大田 美美", address: "朝霧市沼ノ辺町164", phone: "0775-61-2872", key: "other", tag: "" },
  { name: "松田 衣子",   parent: "松田 誠",   address: "朝霧市沼ノ辺町268", phone: "0775-61-3841", key: "other", tag: "" }
];

const SHIZUKO_CONTACT = {
  name: "久世 静子",
  parent: "（記載なし）",
  address: "朝霧市沼ノ辺町247",
  phone: "0775-61-4112",
  key: "shizuko",
  tag: "アルバム巻末の余白に記載"
};

/* ============================================================================
 * ゲーム状態（すべて JSON シリアライズ可能・オートセーブ対象）
 * ============================================================================ */
function createInitialNengaState() {
  return {
    selectedParcelId: "p1",
    inspectedWeight: {},
    inspectedTilt: {},
    assignments: { p1: null, p2: null, p3: null, p4: null },
    itemMemos: { p1: "", p2: "", p3: "", p4: "" },
    activeClueTab: "talk",
    askedNeighbors: [],
    selectedNeighborTalk: null,
    quickPicker: null, // null | { parcelId: string, type: "sticky" | "memo" }
    feedback: null,
    puzzleSolved: false
  };
}

function createInitialRouteState() {
  return {
    cpIndex: 0,            // 0..3 = チェックポイント, 4 = 到着リザルト
    minutes: 11 * 60 + 40, // 11:40 (上越JCT到達時点)
    fuel: 78,
    activeTab: "nav",      // "nav" | "radio" | "memo"
    mistakes: 0,
    triedWrong: [],
    blockedEdges: [],
    feedback: null,
    history: ["10:30 新潟・のぶよの家を出発 → 北陸自動車道（長岡JCT経由）"]
  };
}

function createInitialNhState() {
  return {
    room: "living",
    visitedRooms: ["living"],
    invTab: "items",
    hasFlashlight: false,
    flashlightOn: false,
    hasReceipt: false,
    hasDisc1224: false,
    boxUnlocked: false,
    livingSideboardOpen: false,
    butsudanDrawerOpen: false,
    butsudanScrollChecked: false,
    kitchenCupboardOpen: false,
    kitchenSinkOpen: false,
    kitchenFloorOpen: false,
    kitchenHorrorSeen: false,
    bedroomDrawerTop: false,
    bedroomDrawerMid: false,
    bedroomDrawerBot: false,
    bedroomKimonoLifted: false,
    closetFusumaOpen: false,
    closetFutonStage: 0,
    boxFound: false,
    clues: ["Wikipedia控え：朝霧沼保育園は1986年6月30日に閉園。"],
    logs: [
      { kind: "text", text: "のぶよからの電話を受け、再び家へ戻ってきた。家の奥にしまった大切なものを探すことにした。" }
    ]
  };
}

function createInitialState() {
  return {
    version: 10,
    started: false,
    nengaReady: false,
    nengaOpen: false,
    nengaSolved: false,
    nengaState: createInitialNengaState(),
    openingDone: false,
    toolsUnlocked: false,
    mainTitlePending: false,
    mainTitleRevealed: false,
    mobileView: "story",    // "story" | "tool"
    mobileStoryUnread: false,
    mobileAlbumPulse: false,

    phase: 1, // 1:冒頭アルバム 2:検索① 3:電話 4:現地 5:類似事例 6:オカルトスレ 7:のぶよ家/日誌/玉 8:アルバム再確認〜最終電話〜END
    activeTab: "album",

    // アルバム
    albumPage: 0,
    albumRestUnlocked: false,
    loggedFirstPhoto: false,
    albumIntroTriggered: false,
    inspectedAlbumSpots: [], // ["group", "sports", "play"]
    albumSummaryPrompted: false,
    inspectedMistAlbumPages: [], // ["group", "sports", "play"]
    viewedAlbumWithAmulet: false,
    shizukoContactNoticed: false,

    // Web検索
    searchUnlocked: false,
    searchQuery: "",
    searchHistory: [],
    searchedShizukoZero: false,
    viewedDocs: [],
    unlockedDocs: [],
    activeDocId: null,
    activeDocSource: "search",
    unreadArchiveCount: 0,

    // 滋賀新聞デジタルアーカイブ（会員ログイン・新規登録演出）
    shigaNewsAuthMode: "login", // "login" | "register"
    shigaMemberId: "",
    shigaMemberPass: "",
    shigaNewsLoggedIn: false,
    shigaNewsGateLogged: false,
    shigaNewsReadLogged: false,
    shigaAuthMsg: "",
    shigaAuthMsgType: "", // "info" | "error"
    phase2SummaryLogged: false,
    phase5SummaryLogged: false,

    // 文中キーワード入力（全13箇所）
    kwSolved: {},

    // 電話
    phoneUnlocked: false,
    dialBuffer: "",
    calledNakagawa: false,
    calledTaniguchi: false,
    triedPhoneNumbers: [],
    phoneLogTarget: "",
    phoneLogStatus: "",
    phoneLogEntries: [],
    taniguchiTranscript: [],
    taniguchiTopics: [], // ["shizuko", "closure"]
    taniguchiDone: false,
    inCallWith: null, // null | "taniguchi" | "shizuko"
    incomingNobuyoPending: false,
    incomingNobuyoDone: false,
    returnVideoPending: false,
    returnVideoWatched: false,
    finalCallUnlocked: false,
    finalCallStarted: false,
    finalCallStage: 0, // 0:発信中 1:接続(普通の女性) 2:質問1後 3:質問2後(玉を手に取る直前) 4:玉を手に取った(WAV再生)
    finalCallSec: 0,
    finalTranscriptText: "……",
    ended: false,

    // 現地視察（Phase 4：新潟→滋賀ルート選択＋朝霧市現地）
    fieldUnlocked: false,
    fieldMode: "asagiri", // "asagiri" | "nobuyo_house"
    stageMinimized: false,
    stageMuted: false,
    routeCleared: false,
    routeState: createInitialRouteState(),
    visitedAsagiriSpots: [], // ["numa", "archive", "principal"]
    lastAsagiriView: null,
    ptaOpen: false,
    ptaStep: 0,
    ptaMaxStep: 0,

    // のぶよ家探索（Phase 7：ポイント＆クリック探索）
    nhForceFullView: false,
    nhState: createInitialNhState(),
    nobuyoSpotsVisited: [],
    lastHouseSpot: null,
    foundMedicalReceipt: false,
    foundDisc1224: false,
    boxFound: false,
    boxFoundLogged: false,
    boxUnlocked: false,
    lockboxStoryLogged: false,
    lockAttempts: 0,
    dialDigits: [0, 0, 0, 0],

    // 日誌・12/24ディスク映像・赤い玉（呪禁具のひとつ）
    diaryOpen: false,
    diaryIndex: 0,
    diaryReadIndices: [],
    diaryReactedIndices: [],
    diaryMidSummaryTriggered: false,
    discVideoReady: false,
    discVideoPending: false,
    discVideoWatched: false,
    diaryMidSummaryDone: false,
    diaryCompleted: false,
    hasAmulet: false,
    holdingAmulet: false,

    // 出典リンク管理
    nextGroupId: 1,
    activeSourceKey: null,
    lastSourceInfo: null,
    sourceGroupMap: {},
    freshUpdatedKey: null,

    // 物語ログ（表示済）と待機キュー（1吹き出しずつクリック表示）
    logs: [],
    pendingLogs: []
  };
}

let state = createInitialState();

/* ============================================================================
 * オートセーブ / ロード（localStorage）
 * ============================================================================ */
function formatNowHM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function saveGame() {
  try {
    if (!state.started) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    const el = document.getElementById("save-status");
    if (el) el.textContent = `自動保存済 ${formatNowHM()}`;
  } catch (e) {}
}

function loadSavedGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 10 || !parsed.started) return null;
    const merged = Object.assign(createInitialState(), parsed);
    merged.nengaState = Object.assign(createInitialNengaState(), parsed.nengaState || {});
    merged.nengaState.quickPicker = null;
    merged.routeState = Object.assign(createInitialRouteState(), parsed.routeState || {});
    merged.nhState = Object.assign(createInitialNhState(), parsed.nhState || {});
    if (merged.openingDone || merged.toolsUnlocked) {
      merged.nengaReady = true;
      merged.nengaSolved = true;
      merged.nengaOpen = false;
    }
    if (merged.kwSolved && merged.kwSolved.kw_album_name && merged.phase >= 1) {
      if (typeof parsed.mainTitleRevealed !== "boolean") {
        merged.mainTitleRevealed = true;
      }
    }
    if (typeof parsed.albumRestUnlocked !== "boolean") {
      merged.albumRestUnlocked = Boolean(
        merged.phase >= 2 ||
        merged.mainTitleRevealed ||
        (merged.inspectedAlbumSpots && (merged.inspectedAlbumSpots.includes("sports") || merged.inspectedAlbumSpots.includes("play")))
      );
    }
    if (merged.kwSolved && merged.kwSolved.kw_shiga_cause) {
      merged.shigaNewsLoggedIn = true;
      merged.shigaNewsReadLogged = true;
      merged.phase2SummaryLogged = true;
    }
    if (merged.kwSolved && merged.kwSolved.kw_blog_term) {
      merged.phase5SummaryLogged = true;
    }
    if (!Array.isArray(merged.triedPhoneNumbers)) merged.triedPhoneNumbers = [];
    if (!Array.isArray(merged.phoneLogEntries)) merged.phoneLogEntries = [];
    if (!Array.isArray(merged.taniguchiTranscript)) merged.taniguchiTranscript = [];
    if ((merged.visitedAsagiriSpots && merged.visitedAsagiriSpots.length > 0) || merged.phase >= 5) {
      merged.routeCleared = true;
    }
    if (merged.foundMedicalReceipt) {
      merged.nhState.hasReceipt = true;
      merged.nhState.bedroomDrawerBot = true;
      merged.nhState.bedroomKimonoLifted = true;
    }
    if (merged.boxFound) {
      merged.nhState.boxFound = true;
      merged.nhState.closetFusumaOpen = true;
      merged.nhState.closetFutonStage = 2;
      merged.nhState.hasFlashlight = true;
    }
    if (merged.boxUnlocked) {
      merged.nhState.boxUnlocked = true;
      merged.lockboxStoryLogged = true;
    }
    if (!Array.isArray(merged.diaryReadIndices)) merged.diaryReadIndices = [];
    if (merged.foundDisc1224 || (merged.nhState && merged.nhState.hasDisc1224)) {
      merged.foundDisc1224 = true;
      merged.nhState.hasDisc1224 = true;
      merged.nhState.butsudanDrawerOpen = true;
    }
    // すでに日誌を読み始めていた旧セーブデータは進行不能にならないようディスク取得済扱い
    if (merged.diaryReadIndices.length > 0 || merged.diaryCompleted || merged.phase >= 8) {
      merged.foundDisc1224 = true;
      merged.nhState.hasDisc1224 = true;
      merged.nhState.butsudanDrawerOpen = true;
    }
    if (merged.diaryCompleted || merged.diaryIndex >= 6 || merged.diaryReadIndices.some((i) => i >= 6)) {
      merged.diaryMidSummaryTriggered = true;
      merged.discVideoReady = true;
      merged.discVideoWatched = true;
      merged.discVideoPending = false;
      merged.diaryMidSummaryDone = true;
    }
    if (merged.diaryCompleted) {
      for (let i = 0; i < DIARY_ENTRIES.length; i++) {
        if (!merged.diaryReadIndices.includes(i)) merged.diaryReadIndices.push(i);
      }
    }
    if (merged.foundMedicalReceipt || merged.boxFound || merged.boxUnlocked || merged.phase >= 8 || (merged.nobuyoSpotsVisited && merged.nobuyoSpotsVisited.length > 0)) {
      merged.returnVideoWatched = true;
      merged.returnVideoPending = false;
    }
    if (merged.finalCallStarted && !merged.ended) {
      merged.finalCallStarted = false;
      merged.inCallWith = null;
      merged.finalCallStage = 0;
      merged.finalCallSec = 0;
      merged.finalTranscriptText = "……";
      merged.holdingAmulet = false;
      // 途中の最終通話の未解決インライン入力があれば整理
      merged.logs = merged.logs.filter((x) => !(x.kind === "inline_kw" && x.kwId === "kw_pickup_orb" && !x.solved));
      merged.pendingLogs = [];
    }
    return merged;
  } catch (e) {
    return null;
  }
}

function clearSavedGame() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {}
}

/* ============================================================================
 * Web Audio API 効果音・代替ボイス合成
 * ============================================================================ */
const SFX = {
  ctx: null,
  ringInterval: null,
  _incomingNodes: [],
  ensure(forceUnlock = false) {
    if (!forceUnlock && typeof state !== "undefined" && state && state.stageMuted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },
  beep(freq = 660, duration = 0.08, vol = 0.055, type = "sine") {
    // 画面が黒くなってからはゲーム的な電子ビープ音を鳴らさない
    if (typeof state !== "undefined" && state && state.mainTitleRevealed) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  },
  phoneBusyTone() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.3, 0.6].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 400;
      gain.gain.setValueAtTime(0.04, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.17);
    });
  },
  gentleAlbumOpenSound() {
    // 最初にアルバムを開くときは、普通にページをめくる紙の音のみ鳴らす
    this.pageTurnHeavy();
  },
  inspectionStartChime() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 4;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.92, now);
    comp.connect(master).connect(ctx.destination);

    // 検査室・古い放送設備のような暗く長い残響（ディレイ反射）
    const wetGain = ctx.createGain();
    wetGain.gain.setValueAtTime(0.28, now);
    wetGain.gain.setValueAtTime(0.28, now + 5.2);
    wetGain.gain.linearRampToValueAtTime(0.0001, now + 6.8);
    const wetLp = ctx.createBiquadFilter();
    wetLp.type = "lowpass";
    wetLp.frequency.value = 1400;
    const d1 = ctx.createDelay(0.6);
    d1.delayTime.value = 0.165;
    const d2 = ctx.createDelay(0.6);
    d2.delayTime.value = 0.34;
    const fb = ctx.createGain();
    fb.gain.setValueAtTime(0.3, now);
    fb.gain.setValueAtTime(0.3, now + 5.0);
    fb.gain.linearRampToValueAtTime(0.0001, now + 6.6);

    wetGain.connect(d1).connect(wetLp).connect(comp);
    d1.connect(d2).connect(fb).connect(d1);
    d2.connect(wetLp);

    const toneBus = ctx.createGain();
    toneBus.connect(comp);
    toneBus.connect(wetGain);

    // 1. 低めで長く伸びる「ポーーーーン……」の本体（F4=349.23Hz＋オクターブ下のF3=174.61Hz＋極微デチューン）
    [
      { freq: 349.23, vol: 0.3,  hold: 0.38, dur: 5.2 },
      { freq: 349.65, vol: 0.065, hold: 0.35, dur: 5.0 },
      { freq: 174.61, vol: 0.19, hold: 0.42, dur: 5.1 }
    ].forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(p.freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.vol, now + 0.018);
      g.gain.setValueAtTime(p.vol * 0.94, now + p.hold);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
      osc.connect(g).connect(toneBus);
      osc.start(now);
      osc.stop(now + p.dur + 0.08);
    });

    // 2. 立ち上がりの「ポッ」というチャイム輪郭（2倍音・3倍音を控えめに重ねて丸く減衰）
    [
      { freq: 698.46, vol: 0.055, dur: 0.55 },
      { freq: 1047.69, vol: 0.018, dur: 0.24 }
    ].forEach((h) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(h.freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(h.vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + h.dur);
      osc.connect(g).connect(toneBus);
      osc.start(now);
      osc.stop(now + h.dur + 0.04);
    });

    // 3. 立ち上がりの微かな電子スイッチ音（丸めの帯域で検査機・録音開始のクリック感）
    const clickLen = Math.floor(ctx.sampleRate * 0.02);
    const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
    const clickData = clickBuf.getChannelData(0);
    for (let i = 0; i < clickLen; i++) {
      clickData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.005));
    }
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = clickBuf;
    const clickBp = ctx.createBiquadFilter();
    clickBp.type = "bandpass";
    clickBp.frequency.value = 1300;
    clickBp.Q.value = 1.3;
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.04, now);
    clickSrc.connect(clickBp).connect(clickGain).connect(comp);
    clickSrc.start(now);
  },
  albumUnlockSound() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.85, now);
    comp.connect(master).connect(ctx.destination);

    // 1. 乾いた紙めくり＋不穏な息遣いノイズ
    const nLen = Math.floor(ctx.sampleRate * 0.75);
    const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const nData = nBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      nData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = nBuf;
    const nBp = ctx.createBiquadFilter();
    nBp.type = "bandpass";
    nBp.Q.value = 2.4;
    nBp.frequency.setValueAtTime(520, now);
    nBp.frequency.exponentialRampToValueAtTime(1900, now + 0.16);
    nBp.frequency.exponentialRampToValueAtTime(340, now + 0.72);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.24, now + 0.04);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.74);
    noise.connect(nBp).connect(nGain).connect(comp);
    noise.start(now);

    // 2. 重く沈み込む低音インパクト（ドォン…）
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(76, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 1.9);
    subG.gain.setValueAtTime(0.001, now);
    subG.gain.linearRampToValueAtTime(0.32, now + 0.03);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
    sub.connect(subG).connect(comp);
    sub.start(now);
    sub.stop(now + 2.15);

    // 3. うねりながら沈む不協和な低音ドローン（わずかにずらしたノコギリ波）
    const droneLp = ctx.createBiquadFilter();
    droneLp.type = "lowpass";
    droneLp.Q.value = 4.2;
    droneLp.frequency.setValueAtTime(340, now + 0.04);
    droneLp.frequency.exponentialRampToValueAtTime(95, now + 2.2);
    const droneG = ctx.createGain();
    droneG.gain.setValueAtTime(0.0001, now);
    droneG.gain.linearRampToValueAtTime(0.14, now + 0.18);
    droneG.gain.exponentialRampToValueAtTime(0.0001, now + 2.35);
    droneLp.connect(droneG).connect(comp);

    [55.0, 58.2, 82.4].forEach((freq) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(freq, now + 0.03);
      o.frequency.exponentialRampToValueAtTime(freq * 0.86, now + 2.3);
      o.connect(droneLp);
      o.start(now + 0.03);
      o.stop(now + 2.4);
    });

    // 4. 耳鳴りのように残る不協和な高音倍音（短二度＋増四度＋ゆらぎ）
    const eerieBp = ctx.createBiquadFilter();
    eerieBp.type = "bandpass";
    eerieBp.frequency.value = 1100;
    eerieBp.Q.value = 1.6;
    const eerieG = ctx.createGain();
    eerieG.gain.setValueAtTime(0.0001, now + 0.08);
    eerieG.gain.linearRampToValueAtTime(0.065, now + 0.35);
    eerieG.gain.exponentialRampToValueAtTime(0.0001, now + 2.55);

    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.value = 6.2;
    lfoG.gain.value = 0.025;
    lfo.connect(lfoG).connect(eerieG.gain);
    lfo.start(now + 0.08);
    lfo.stop(now + 2.6);

    eerieBp.connect(eerieG).connect(comp);
    [440, 466.16, 622.25].forEach((f, idx) => {
      const o = ctx.createOscillator();
      o.type = idx === 2 ? "triangle" : "sine";
      o.frequency.setValueAtTime(f, now + 0.08);
      o.frequency.exponentialRampToValueAtTime(f * 0.94, now + 2.5);
      o.connect(eerieBp);
      o.start(now + 0.08);
      o.stop(now + 2.6);
    });
  },
  dtmf(digit) {
    const map = {
      "1": 697, "2": 730, "3": 770, "4": 810, "5": 852,
      "6": 895, "7": 941, "8": 980, "9": 1020, "0": 1080, "*": 620, "#": 1150
    };
    this.beep(map[digit] || 750, 0.07, 0.04, "sine");
  },
  phoneRingPulse() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.frequency.value = 400;
    osc2.frequency.value = 416;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.042, now + 0.03);
    gain.gain.setValueAtTime(0.042, now + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.02);
    osc2.stop(now + 1.02);
  },
  incomingRingPulse() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 大きくハッとさせる着信音（二連の甲高いベル音＋バイブ振動音）
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 5;
    comp.connect(ctx.destination);

    const scheduleBurst = (offset, dur) => {
      const t0 = now + offset;
      const t1 = t0 + dur;

      const bellGain = ctx.createGain();
      bellGain.gain.setValueAtTime(0.0001, t0);
      bellGain.gain.linearRampToValueAtTime(0.28, t0 + 0.015);
      bellGain.gain.setValueAtTime(0.28, t1 - 0.03);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, t1);

      // 18Hzの高速トレモロで実機電話の着信ベル感を演出
      const trill = ctx.createOscillator();
      const trillG = ctx.createGain();
      trill.frequency.value = 18;
      trillG.gain.value = 0.14;
      trill.connect(trillG).connect(bellGain.gain);

      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const o3 = ctx.createOscillator();
      o1.type = "triangle";
      o2.type = "sine";
      o3.type = "sine";
      o1.frequency.value = 1318.5; // E6
      o2.frequency.value = 1661.2; // G#6
      o3.frequency.value = 659.25; // E5

      o1.connect(bellGain);
      o2.connect(bellGain);
      o3.connect(bellGain);
      bellGain.connect(comp);

      // スマホのバイブレーション低音（ブブッ）
      const vib = ctx.createOscillator();
      const vibLp = ctx.createBiquadFilter();
      const vibG = ctx.createGain();
      vib.type = "sawtooth";
      vib.frequency.value = 115;
      vibLp.type = "lowpass";
      vibLp.frequency.value = 260;
      vibG.gain.setValueAtTime(0.0001, t0);
      vibG.gain.linearRampToValueAtTime(0.16, t0 + 0.02);
      vibG.gain.setValueAtTime(0.16, t1 - 0.02);
      vibG.gain.exponentialRampToValueAtTime(0.0001, t1);
      vib.connect(vibLp).connect(vibG).connect(comp);

      [o1, o2, o3, trill, vib].forEach((node) => {
        node.start(t0);
        node.stop(t1 + 0.02);
        this._incomingNodes.push(node);
      });
    };

    scheduleBurst(0.0, 0.42);
    scheduleBurst(0.50, 0.46);
  },
  startIncomingRing() {
    this.stopRing();
    this.incomingRingPulse();
    this.ringInterval = setInterval(() => this.incomingRingPulse(), 1950);
  },
  stopRing() {
    if (this.ringInterval) {
      clearInterval(this.ringInterval);
      this.ringInterval = null;
    }
    if (this._incomingNodes && this._incomingNodes.length) {
      this._incomingNodes.forEach((n) => {
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      });
      this._incomingNodes = [];
    }
  },
  amuletChime() {
    // チャイム音ではなく、布の奥からそっと取り出す衣擦れ音のみ
    this.nhCloth();
  },
  contactAddedTone() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554.37, 329.63].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + i * 0.14);
      g.gain.linearRampToValueAtTime(0.045, now + i * 0.14 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.45);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.48);
    });
  },
  // --- ルート選択＆のぶよ家探索 専用効果音（テスト版と同一） ---
  _stageCtx() {
    if (state && state.stageMuted) return null;
    return this.ensure();
  },
  rtNavChime() {
    // 黒画面後のピンポン系チャイムは鳴らさない
  },
  rtRadioCutOff() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // ラジオが「プツッ」と勝手に切れる電源・電波遮断音
    const snap = ctx.createOscillator();
    const snapG = ctx.createGain();
    snap.type = "square";
    snap.frequency.setValueAtTime(1400, now);
    snap.frequency.exponentialRampToValueAtTime(95, now + 0.032);
    snapG.gain.setValueAtTime(0.16, now);
    snapG.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
    snap.connect(snapG).connect(ctx.destination);
    snap.start(now);
    snap.stop(now + 0.042);

    const len = Math.floor(ctx.sampleRate * 0.07);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1750;
    const g = ctx.createGain();
    g.gain.value = 0.22;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
  },
  rtRadioStatic() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.16);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.07));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.value = 0.2;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
  },
  rtWarningBeep() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.16].forEach((offset) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 240;
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.16, now + offset + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.13);
      osc.connect(g).connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.14);
    });
  },
  rtFogHorror() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [62, 65.5, 415].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 2 ? "sine" : "sawtooth";
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.9, now + 1.4);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 2 ? 0.085 : 0.135, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.55);
    });
  },
  rtArrivalChime() {
    // 到着時のファンファーレチャイムは鳴らさず、静かにエンジンを切る余韻を残す
  },
  nhNoiseBurst(dur, freq, q, vol) {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * dur * 0.45));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq;
    bp.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
  },
  nhFootstep() { this.nhNoiseBurst(0.11, 220, 1.2, 0.14); },
  nhFusuma()   { this.nhNoiseBurst(0.32, 420, 1.8, 0.16); },
  nhDrawer()   { this.nhNoiseBurst(0.24, 300, 1.5, 0.15); },
  nhCloth()    { this.nhNoiseBurst(0.22, 950, 1.1, 0.12); },
  nhPaper()    { this.nhNoiseBurst(0.16, 1900, 1.4, 0.11); },
  nhClickLight() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(1400, now);
    o.frequency.exponentialRampToValueAtTime(420, now + 0.03);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.045);
  },
  nhDialTick() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = 780;
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.035);
  },
  nhKitchenHorror() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [68, 72.5, 466.16].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = idx === 2 ? "sine" : "sawtooth";
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 0.92, now + 1.5);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 2 ? 0.04 : 0.06, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + 1.65);
    });
  },
  nhUnlock() {
    // チャイム音ではなく、手提げ金庫の金具がカチリと外れる現実的な金属音
    this.nhMetalClick();
    setTimeout(() => this.nhNoiseBurst(0.14, 620, 2.2, 0.14), 110);
  },
  // --- お年賀の包み 宛先メモ復元 専用効果音（穏やかな日常音） ---
  ngSoftClick(freq = 440) {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.05);
  },
  ngNoiseBurst(dur, freq, q, vol) {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * dur * 0.45));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = freq;
    bp.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
  },
  ngPaper()     { this.ngNoiseBurst(0.14, 1800, 1.4, 0.2); },
  ngSticky()    { this.ngNoiseBurst(0.08, 2200, 1.8, 0.16); this.ngSoftClick(580); },
  ngLiftHeavy() { this.ngNoiseBurst(0.16, 170, 1.2, 0.32); },
  ngLiftLight() { this.ngNoiseBurst(0.1, 620, 1.3, 0.2); },
  ngTiltCrinkle() {
    this.ngNoiseBurst(0.11, 2400, 1.2, 0.22);
    setTimeout(() => this.ngNoiseBurst(0.09, 2700, 1.3, 0.18), 120);
  },
  ngTiltTea() {
    this.ngNoiseBurst(0.24, 3400, 0.9, 0.2);
  },
  ngTiltTin() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(340, now);
    o.frequency.exponentialRampToValueAtTime(190, now + 0.09);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.12);
  },
  ngTiltSilent() { this.ngNoiseBurst(0.09, 480, 1.5, 0.12); },
  ngGentleWrong() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 293.66].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + idx * 0.11);
      g.gain.linearRampToValueAtTime(0.12, now + idx * 0.11 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.24);
      o.connect(g).connect(ctx.destination);
      o.start(now + idx * 0.11);
      o.stop(now + idx * 0.11 + 0.26);
    });
  },
  ngWarmClear() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + i * 0.09);
      g.gain.linearRampToValueAtTime(0.15, now + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.09 + 0.55);
      o.connect(g).connect(ctx.destination);
      o.start(now + i * 0.09);
      o.stop(now + i * 0.09 + 0.6);
    });
  },
  // --- 物語進行・雰囲気転換・資料閲覧・通話の抑揚効果音 ---
  playByName(name) {
    if (!name || typeof this[name] !== "function") return;
    this[name]();
  },
  storyAdvance(isDark = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    if (!isDark) {
      // 序盤（日常）：柔らかい木のような丸いクリック
      o.type = "triangle";
      o.frequency.setValueAtTime(520, now);
      o.frequency.exponentialRampToValueAtTime(360, now + 0.032);
      g.gain.setValueAtTime(0.022, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    } else {
      // 調査パート（ダーク）：乾いて落ち着いた低めのクリック
      o.type = "sine";
      o.frequency.setValueAtTime(310, now);
      o.frequency.exponentialRampToValueAtTime(195, now + 0.035);
      g.gain.setValueAtTime(0.024, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    }
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.045);
  },
  warmStartChime() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 正月の冬の午後・こたつを思わせる温かな和音
    [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t0 = now + idx * 0.075;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.042 / (1 + idx * 0.15), t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.95);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 1.0);
    });
  },
  warmTeaAmbient() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // お茶を注ぐような柔らかい湯気ノイズ＋ほっとする温かな響き
    const len = Math.floor(ctx.sampleRate * 0.65);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(900, now);
    bp.frequency.linearRampToValueAtTime(1600, now + 0.6);
    bp.Q.value = 1.6;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.032, now);
    src.connect(bp).connect(ng).connect(ctx.destination);
    src.start(now);

    [329.63, 440.0, 554.37].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      const t0 = now + 0.18 + idx * 0.08;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.028, t0 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.85);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.9);
    });
  },
  chillShift(intensity = 1.0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = Math.max(0.45, Math.min(1.25, intensity));

    // 空気がふっと冷える低音うねり＋微かな高い耳鳴り倍音
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(98, now);
    sub.frequency.exponentialRampToValueAtTime(62, now + 1.45);
    subG.gain.setValueAtTime(0.0001, now);
    subG.gain.linearRampToValueAtTime(0.11 * volScale, now + 0.12);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    sub.connect(subG).connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 1.6);

    [622.25, 659.25].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(f, now + 0.04);
      o.frequency.linearRampToValueAtTime(f * (idx === 0 ? 0.985 : 1.012), now + 1.5);
      g.gain.setValueAtTime(0.0001, now + 0.04);
      g.gain.linearRampToValueAtTime(0.018 * volScale, now + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
      o.connect(g).connect(ctx.destination);
      o.start(now + 0.04);
      o.stop(now + 1.6);
    });
  },
  chillSoft() {
    this.chillShift(0.62);
  },
  horrorLinePulse() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 不穏なテキスト行で静かに響く低い鼓動トーン
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o1.type = "sine";
    o2.type = "triangle";
    o1.frequency.setValueAtTime(68, now);
    o1.frequency.exponentialRampToValueAtTime(48, now + 0.85);
    o2.frequency.setValueAtTime(71.5, now);
    o2.frequency.exponentialRampToValueAtTime(51, now + 0.85);
    lp.type = "lowpass";
    lp.frequency.value = 180;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.095, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g).connect(ctx.destination);
    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.95);
    o2.stop(now + 0.95);
  },
  dreadDrop(intensity = 1.0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const v = Math.max(0.5, Math.min(1.25, intensity));

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 5;
    comp.connect(ctx.destination);

    // 1. ずしんと沈む低音サブドロップ
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(84, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 1.9);
    subG.gain.setValueAtTime(0.0001, now);
    subG.gain.linearRampToValueAtTime(0.24 * v, now + 0.045);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 2.15);
    sub.connect(subG).connect(comp);
    sub.start(now);
    sub.stop(now + 2.2);

    // 2. 不協和な暗いクラスター（短二度＋増四度）
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(620, now);
    lp.frequency.exponentialRampToValueAtTime(160, now + 2.0);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.0001, now);
    cg.gain.linearRampToValueAtTime(0.075 * v, now + 0.12);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
    lp.connect(cg).connect(comp);

    [110.0, 116.54, 155.56].forEach((f) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 0.91, now + 2.05);
      o.connect(lp);
      o.start(now);
      o.stop(now + 2.15);
    });

    // 3. 細い耳鳴り倍音
    const ring = ctx.createOscillator();
    const ringG = ctx.createGain();
    ring.type = "sine";
    ring.frequency.setValueAtTime(1864, now + 0.06);
    ring.frequency.linearRampToValueAtTime(1810, now + 2.0);
    ringG.gain.setValueAtTime(0.0001, now + 0.06);
    ringG.gain.linearRampToValueAtTime(0.014 * v, now + 0.3);
    ringG.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
    ring.connect(ringG).connect(comp);
    ring.start(now + 0.06);
    ring.stop(now + 2.15);
  },
  dreadSoft() {
    this.dreadDrop(0.68);
  },
  titleTransitionDark() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // ライト→ダーク画面切替の重いシャッター＆余韻
    const nLen = Math.floor(ctx.sampleRate * 0.22);
    const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const nd = nBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      nd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
    }
    const ns = ctx.createBufferSource();
    ns.buffer = nBuf;
    const nLp = ctx.createBiquadFilter();
    nLp.type = "lowpass";
    nLp.frequency.value = 650;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.16, now);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    ns.connect(nLp).connect(ng).connect(ctx.destination);
    ns.start(now);

    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(110, now);
    o.frequency.exponentialRampToValueAtTime(46, now + 1.15);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 1.25);
  },
  kwCorrectTone() {
    // 画面が黒くなってからの「ピンポン！」正解チャイムは鳴らさない
    const isDark = typeof state !== "undefined" && state && state.mainTitleRevealed;
    if (isDark) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      const t0 = now + i * 0.065;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.038, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.26);
    });
  },
  kwWrongTone() {
    // 画面が黒くなってからの電子ブザー音は鳴らさない
    if (typeof state !== "undefined" && state && state.mainTitleRevealed) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    [240, 210].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t0 = now + i * 0.09;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.036, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.18);
    });
  },
  toolUnlockCue() {
    // 黒画面後のツール解放ファンファーレ（「ピロリン／ピンポン」）は鳴らさない
  },
  pageTurnHeavy() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 卒園アルバムの厚紙を普通にめくる自然な紙音
    const len = Math.floor(ctx.sampleRate * 0.21);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI) * Math.exp(-i / (ctx.sampleRate * 0.11));
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(950, now);
    bp.frequency.exponentialRampToValueAtTime(2150, now + 0.09);
    bp.frequency.exponentialRampToValueAtTime(1050, now + 0.20);
    bp.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.value = 0.14;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
  },
  pageTurnNotebook() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 古いノート・日誌・保護者会記録の乾いた薄紙めくり音
    const len = Math.floor(ctx.sampleRate * 0.17);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.065));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2100, now);
    bp.frequency.exponentialRampToValueAtTime(1350, now + 0.16);
    bp.Q.value = 1.5;
    const g = ctx.createGain();
    g.gain.value = 0.1;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
  },
  webSearchCue(hasResult = true) {
    // 検索時の「ピポン！」電子音は鳴らさない
  },
  docOpenCue(docId) {
    const ctx = this.ensure();
    if (!ctx) return;
    // 資料閲覧時は不穏なシンセ音を重ねず、紙・ページ切替音のみにする
    if (docId === "news_shiga" || docId === "news_shizuoka") {
      this.pageTurnHeavy();
      return;
    }
    this.pageTurnNotebook();
  },
  paywallLockCue() {
    // ペイウォール時の電子音は鳴らさない
  },
  loginSuccessCue() {
    // ログイン成功時の「ピンポーン♪」チャイムは鳴らさない
  },
  shrineBellCue() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 霧見神社：澄んだ神楽鈴・おりんのような清廉な響き
    [587.33, 1174.66, 1762.0, 2349.32].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f + (idx % 2 ? 1.2 : 0);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.052 / (idx + 1), now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.3 / (1 + idx * 0.25));
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + 2.4);
    });
  },
  melancholyLow() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 閉園・別れ・重苦しい諦めの静かな低音和音（短調）
    [146.83, 174.61, 220.0].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now + i * 0.06);
      g.gain.linearRampToValueAtTime(0.036 / (1 + i * 0.2), now + i * 0.06 + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      o.connect(g).connect(ctx.destination);
      o.start(now + i * 0.06);
      o.stop(now + 1.85);
    });
  },
  diaryPageMood(idx, isFirstRead = false) {
    this.pageTurnNotebook();
    // 日誌最大の核心「1986年1月20日 黒いもや」を初めて開いた1回のみ控えめな低音を鳴らす
    if (idx === 8 && isFirstRead) {
      this.dreadDrop(0.7);
    }
  },
  coldWindCue() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 朝霧沼のほとり：冬の低い風音
    const len = Math.floor(ctx.sampleRate * 1.45);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(280, now);
    bp.frequency.linearRampToValueAtTime(520, now + 0.7);
    bp.frequency.linearRampToValueAtTime(240, now + 1.4);
    bp.Q.value = 2.6;
    const g = ctx.createGain();
    g.gain.value = 0.08;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
  },
  doorChimeCue() {
    // ピンポーン音は使わず、玄関の木戸を軽くノックする現実的な音（コン、コン）にする
    this.nhNoiseBurst(0.07, 260, 2.2, 0.14);
    setTimeout(() => this.nhNoiseBurst(0.07, 240, 2.2, 0.12), 210);
  },
  phoneUnreachableTone() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 「おかけになった電話番号は…」直前の3音上昇案内音（ピ・ポ・パ）
    [950, 1400, 1800].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      const t0 = now + i * 0.21;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.042, t0 + 0.01);
      g.gain.setValueAtTime(0.042, t0 + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.185);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.19);
    });
  },
  phoneConnectClick() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 受話器が上がる乾いたガチャリ音
    const len = Math.floor(ctx.sampleRate * 0.05);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.012));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1100;
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.value = 0.12;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
  },
  phoneHangupClick() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 通話終了のガチャン＋短い終話トーン
    this.phoneConnectClick();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = 380;
    g.gain.setValueAtTime(0.035, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    o.connect(g).connect(ctx.destination);
    o.start(now + 0.04);
    o.stop(now + 0.2);
  },
  mistRevealHit(stage = 1) {
    // 赤い玉越しに初めて黒いもやを見た1回目だけ控えめな低音を鳴らし、以降は通常の紙めくり音のみ
    if (stage === 1) {
      this.dreadDrop(0.62);
    }
  },
  phoneDiscoverySting() {
    // アルバム巻末で久世静子の電話番号が目に入った瞬間：紙音＋控えめな低音のみ（高いシンセ音は鳴らさない）
    this.pageTurnHeavy();
    this.dreadDrop(0.68);
  },
  amuletSnapVoid() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 最終通話で赤い玉を掴んだ瞬間：現実の音がぷつりと切れ、冷たい真空と低音だけが残る
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 5;
    comp.connect(ctx.destination);

    // ぷつり、という硬い遮断クリック
    const snap = ctx.createOscillator();
    const snapG = ctx.createGain();
    snap.type = "square";
    snap.frequency.setValueAtTime(1600, now);
    snap.frequency.exponentialRampToValueAtTime(120, now + 0.028);
    snapG.gain.setValueAtTime(0.11, now);
    snapG.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    snap.connect(snapG).connect(comp);
    snap.start(now);
    snap.stop(now + 0.035);

    // 玉の冷たい金属・石の響き＋沈み込む超低音
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(72, now + 0.03);
    sub.frequency.exponentialRampToValueAtTime(34, now + 1.7);
    subG.gain.setValueAtTime(0.0001, now + 0.03);
    subG.gain.linearRampToValueAtTime(0.26, now + 0.09);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.75);
    sub.connect(subG).connect(comp);
    sub.start(now + 0.03);
    sub.stop(now + 1.8);

    const ear = ctx.createOscillator();
    const earG = ctx.createGain();
    ear.type = "sine";
    ear.frequency.setValueAtTime(2489, now + 0.05);
    earG.gain.setValueAtTime(0.0001, now + 0.05);
    earG.gain.linearRampToValueAtTime(0.018, now + 0.25);
    earG.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
    ear.connect(earG).connect(comp);
    ear.start(now + 0.05);
    ear.stop(now + 1.75);
  },
  endCurtainTone() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // END暗転時の静かで深い余韻
    [174.61, 87.31].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.1 : 0.14, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + 4.5);
    });
  },
  carHitClunk() {
    const ctx = this.ensure();
    if (!ctx) return;

    const trigger = () => {
      const now = ctx.currentTime + 0.005;

      // スマホ・PC内蔵スピーカーでもはっきり「ドンッ！」と聴こえるよう倍音飽和＋コンプを通す
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        curve[i] = Math.tanh(x * 2.6);
      }
      shaper.curve = curve;
      shaper.oversample = "2x";

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 6;
      comp.ratio.value = 8;

      const master = ctx.createGain();
      master.gain.setValueAtTime(1.0, now);

      shaper.connect(comp).connect(master).connect(ctx.destination);

      // 1. 「ドンッ！」の中核となる重い打撃パンチ（220Hz→62Hz→36Hz）
      const punch = ctx.createOscillator();
      const punchG = ctx.createGain();
      punch.type = "sine";
      punch.frequency.setValueAtTime(220, now);
      punch.frequency.exponentialRampToValueAtTime(62, now + 0.09);
      punch.frequency.exponentialRampToValueAtTime(36, now + 0.44);
      punchG.gain.setValueAtTime(0.001, now);
      punchG.gain.linearRampToValueAtTime(1.35, now + 0.006);
      punchG.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      punch.connect(punchG).connect(shaper);
      punch.start(now);
      punch.stop(now + 0.50);

      // 2. 小型スピーカーでも一発で衝撃と分かる中低域のアタック（「ドッ」の輪郭）
      const atk = ctx.createOscillator();
      const atkLp = ctx.createBiquadFilter();
      const atkG = ctx.createGain();
      atk.type = "triangle";
      atk.frequency.setValueAtTime(420, now);
      atk.frequency.exponentialRampToValueAtTime(115, now + 0.085);
      atkLp.type = "lowpass";
      atkLp.frequency.setValueAtTime(1400, now);
      atkLp.frequency.exponentialRampToValueAtTime(280, now + 0.14);
      atkG.gain.setValueAtTime(0.001, now);
      atkG.gain.linearRampToValueAtTime(1.05, now + 0.004);
      atkG.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      atk.connect(atkLp).connect(atkG).connect(shaper);
      atk.start(now);
      atk.stop(now + 0.20);

      // 3. 車体が揺れて跳ね返る二度目の鈍い振動（65ms後にわずかに追従）
      const reb = ctx.createOscillator();
      const rebG = ctx.createGain();
      reb.type = "triangle";
      reb.frequency.setValueAtTime(155, now + 0.065);
      reb.frequency.exponentialRampToValueAtTime(48, now + 0.28);
      rebG.gain.setValueAtTime(0.001, now + 0.065);
      rebG.gain.linearRampToValueAtTime(0.55, now + 0.075);
      rebG.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      reb.connect(rebG).connect(shaper);
      reb.start(now + 0.065);
      reb.stop(now + 0.36);

      // 4. 衝撃の空気圧・車体への接触ノイズ（中域まで通して明瞭に）
      const nLen = Math.floor(ctx.sampleRate * 0.36);
      const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
      const nd = nBuf.getChannelData(0);
      for (let i = 0; i < nLen; i++) {
        nd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.075));
      }
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = nBuf;
      const nBp = ctx.createBiquadFilter();
      nBp.type = "bandpass";
      nBp.frequency.setValueAtTime(720, now);
      nBp.frequency.exponentialRampToValueAtTime(170, now + 0.28);
      nBp.Q.value = 0.75;
      const nG = ctx.createGain();
      nG.gain.setValueAtTime(1.15, now);
      nG.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      nSrc.connect(nBp).connect(nG).connect(shaper);
      nSrc.start(now);
    };

    if (ctx.state === "suspended") {
      ctx.resume().then(trigger).catch(() => {});
    } else {
      trigger();
    }
  },
  carDoorOpen() {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // ラッチの「ガチャッ」＋重いドアが開く空気音
    const click = ctx.createOscillator();
    const clickG = ctx.createGain();
    click.type = "square";
    click.frequency.setValueAtTime(760, now);
    click.frequency.exponentialRampToValueAtTime(210, now + 0.04);
    clickG.gain.setValueAtTime(0.12, now);
    clickG.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    click.connect(clickG).connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.055);

    this.nhNoiseBurst(0.28, 340, 1.3, 0.22);
    setTimeout(() => this.coldWindCue(), 180);
  },
  rtEngineStart() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(52, now);
    o.frequency.linearRampToValueAtTime(74, now + 0.25);
    o.frequency.exponentialRampToValueAtTime(56, now + 0.65);
    lp.type = "lowpass";
    lp.frequency.value = 180;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
    o.connect(lp).connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.75);
  },
  rtGlitchNav() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 濃霧の三叉路の異常カーナビ：微かな電子グリッチ
    [0, 0.08, 0.15].forEach((off, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "square";
      o.frequency.value = idx === 1 ? 185 : 940 - idx * 240;
      g.gain.setValueAtTime(0.09, now + off);
      g.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.05);
      o.connect(g).connect(ctx.destination);
      o.start(now + off);
      o.stop(now + off + 0.055);
    });
  },
  nhButsudanBell() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // 仏壇の静かなおりん余韻
    [528, 1058].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.045 : 0.015, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + 1.85);
    });
  },
  nhGlassTap() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(1180, now);
    o.frequency.exponentialRampToValueAtTime(760, now + 0.045);
    g.gain.setValueAtTime(0.035, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.06);
  },
  nhMetalClick() {
    const ctx = this._stageCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(920, now);
    o.frequency.exponentialRampToValueAtTime(340, now + 0.06);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    o.connect(g).connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.08);
  },
  playFallbackInhumanVoice(durationSec = 5.2, onEnd) {
    const ctx = this.ensure();
    if (!ctx) {
      setTimeout(() => onEnd && onEnd(), durationSec * 1000);
      return;
    }
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.24, now);
    master.gain.setValueAtTime(0.24, now + durationSec - 0.15);
    master.gain.linearRampToValueAtTime(0.0001, now + durationSec);

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1050;
    bp.Q.value = 1.4;
    bp.connect(master).connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.001, now);

    const bufLen = Math.floor(ctx.sampleRate * durationSec);
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.25;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.28;

    let t = now + 0.1;
    const freqs = [92, 138, 78, 165, 86, 118, 72, 152, 95, 80, 128];
    let idx = 0;
    while (t < now + durationSec - 0.25) {
      const seg = 0.18 + ((idx * 37) % 24) / 100;
      const gap = 0.08 + ((idx * 19) % 16) / 100;
      const f = freqs[idx % freqs.length];
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * (idx % 2 ? 0.76 : 1.28), t + seg);
      bp.frequency.setValueAtTime(520 + (idx * 211) % 1300, t);
      oscGain.gain.setValueAtTime(0.001, t);
      oscGain.gain.linearRampToValueAtTime(0.55, t + 0.03);
      oscGain.gain.linearRampToValueAtTime(0.08, t + seg);
      oscGain.gain.setValueAtTime(0.001, t + seg + 0.01);
      t += seg + gap;
      idx++;
    }

    osc.connect(oscGain).connect(bp);
    noise.connect(noiseGain).connect(bp);
    osc.start(now);
    noise.start(now);
    osc.stop(now + durationSec);
    noise.stop(now + durationSec);
    setTimeout(() => onEnd && onEnd(), durationSec * 1000);
  }
};


/* ============================================================================
 * ステージ専用オーディオエンジン（Web Audio API）
 * ・"nenga" : 最初の付箋パズル中 — はっきり聴こえる知的な謎解き・推理BGM
 * ・"route" : 新潟→滋賀の車移動中 — 曲ではなく、電波が悪くて何を言っているか
 *             聞き取れないレベルのAMカーラジオ（ザーザー砂嵐＋途切れ途切れの
 *             話し声・アナウンス＋車内の低い走行音）
 * ============================================================================ */
const BGM = {
  currentMode: null,
  timerId: null,
  gen: 0,
  masterGain: null,
  cleanupFns: [],
  routeFog: false,
  routeNodes: null,

  midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  },

  makeRadioCurve(amount = 24) {
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  },

  desiredMode() {
    if (!state || !state.started || state.stageMuted || state.ended) return null;
    if (typeof document !== "undefined" && document.hidden) return null;
    const stageMode = computeStageMode();
    if (stageMode === "nenga") {
      if (state.nengaState && state.nengaState.puzzleSolved) return null;
      return "nenga";
    }
    if (stageMode === "route") {
      if (state.routeState) {
        const idx = state.routeState.cpIndex;
        if (idx >= RT_CHECKPOINTS.length) return null;
        if (RT_CHECKPOINTS[idx] && RT_CHECKPOINTS[idx].isFogZone) return null;
      }
      return "route";
    }
    return null;
  },

  sync() {
    const want = this.desiredMode();
    const fogNow = Boolean(want === "route" && state.routeState && state.routeState.cpIndex === 3);

    if (want === this.currentMode) {
      if (want === "route" && this.routeFog !== fogNow) {
        this.setRouteFog(fogNow);
      }
      if (want && !this.timerId) {
        this.start(want);
      }
      return;
    }

    const abruptRadioCut = Boolean(
      this.currentMode === "route" &&
      !want &&
      computeStageMode() === "route" &&
      state.routeState &&
      RT_CHECKPOINTS[state.routeState.cpIndex] &&
      RT_CHECKPOINTS[state.routeState.cpIndex].isFogZone
    );
    this.stop(!abruptRadioCut);
    if (want) {
      this.start(want);
    }
  },

  resumeIfNeeded() {
    const want = this.desiredMode();
    if (!want) {
      if (this.currentMode) this.stop(true);
      return;
    }
    const ctx = SFX.ensure();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().then(() => {
        if (this.desiredMode() === want && !this.timerId) {
          this.start(want);
        }
      }).catch(() => {});
      return;
    }
    if (this.currentMode !== want || !this.timerId) {
      this.stop(false);
      this.start(want);
    }
  },

  stop(fade = true) {
    this.gen++;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentMode = null;
    this.routeNodes = null;
    const oldMaster = this.masterGain;
    const oldCleanups = this.cleanupFns.slice();
    this.masterGain = null;
    this.cleanupFns = [];

    const teardown = () => {
      oldCleanups.forEach((fn) => {
        try { fn(); } catch (_) {}
      });
      if (oldMaster) {
        try { oldMaster.disconnect(); } catch (_) {}
      }
    };

    if (oldMaster && SFX.ctx && fade) {
      const now = SFX.ctx.currentTime;
      try {
        oldMaster.gain.cancelScheduledValues(now);
        oldMaster.gain.setValueAtTime(Math.max(0.0001, oldMaster.gain.value), now);
        oldMaster.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      } catch (_) {}
      setTimeout(teardown, 400);
    } else {
      teardown();
    }
  },

  start(mode) {
    const ctx = SFX.ensure();
    if (!ctx) return;
    this.currentMode = mode;
    const launch = () => {
      if (this.currentMode !== mode || this.timerId) return;
      if (this.desiredMode() !== mode) return;
      if (mode === "nenga") {
        this._startNengaLoop(ctx);
      } else if (mode === "route") {
        this._startRouteLoop(ctx);
      }
    };
    if (ctx.state === "suspended") {
      ctx.resume().then(launch).catch(() => {});
      return;
    }
    launch();
  },

  // --- 1. 付箋パズル用：はっきり聴こえる知的な謎解きBGM（108 BPM・16小節ループ） ---
  _startNengaLoop(ctx) {
    const myGen = ++this.gen;
    const now = ctx.currentTime;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 12;
    comp.ratio.value = 4;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.88, now + 0.65);
    comp.connect(master).connect(ctx.destination);
    this.masterGain = master;

    // 柔らかい室内残響（控えめなショートディレイ）
    const delay = ctx.createDelay(0.5);
    delay.delayTime.value = 0.24;
    const dLp = ctx.createBiquadFilter();
    dLp.type = "lowpass";
    dLp.frequency.value = 1900;
    const dFb = ctx.createGain();
    dFb.gain.value = 0.22;
    const dWet = ctx.createGain();
    dWet.gain.value = 0.22;
    delay.connect(dLp).connect(dWet).connect(comp);
    dLp.connect(dFb).connect(delay);

    const dryBus = ctx.createGain();
    dryBus.connect(comp);
    dryBus.connect(delay);

    // 時計のチクタク用の短いノイズバッファ
    const tickLen = Math.floor(ctx.sampleRate * 0.03);
    const tickBuf = ctx.createBuffer(1, tickLen, ctx.sampleRate);
    const td = tickBuf.getChannelData(0);
    for (let i = 0; i < tickLen; i++) {
      td[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.006));
    }

    this.cleanupFns.push(() => {
      [comp, delay, dLp, dFb, dWet, dryBus].forEach((n) => {
        try { n.disconnect(); } catch (_) {}
      });
    });

    // コード進行（16小節、各小節8ステップ＝8分音符）
    const chords = [
      // Part A
      { bass: 50, walk: 57, notes: [62, 65, 69, 72] }, // Dm7
      { bass: 55, walk: 50, notes: [62, 65, 67, 70] }, // Gm7
      { bass: 48, walk: 55, notes: [60, 64, 67, 70] }, // C7
      { bass: 53, walk: 48, notes: [60, 64, 65, 69] }, // Fmaj7
      { bass: 46, walk: 53, notes: [58, 62, 65, 69] }, // Bbmaj7
      { bass: 55, walk: 50, notes: [62, 65, 67, 70] }, // Gm7
      { bass: 45, walk: 52, notes: [62, 64, 69]     }, // Asus4
      { bass: 45, walk: 49, notes: [61, 64, 67, 69] }, // A7
      // Part B
      { bass: 55, walk: 50, notes: [62, 65, 67, 70] }, // Gm7
      { bass: 48, walk: 55, notes: [60, 64, 67, 70] }, // C7
      { bass: 53, walk: 52, notes: [60, 64, 65, 69] }, // Fmaj7
      { bass: 46, walk: 53, notes: [58, 62, 65, 69] }, // Bbmaj7
      { bass: 52, walk: 47, notes: [62, 64, 67, 70] }, // Em7b5
      { bass: 45, walk: 52, notes: [61, 64, 67, 69] }, // A7
      { bass: 50, walk: 57, notes: [62, 65, 69, 72] }, // Dm7
      { bass: 45, walk: 49, notes: [61, 64, 67, 69] }  // A7
    ];

    // 16小節×8ステップ＝128ステップの謎解き風マリンバ／ピチカート旋律（nullは休符）
    const melody = [
      // Bar 1 (Dm7)
      69, null, 74, 72, 69, null, 65, null,
      // Bar 2 (Gm7)
      67, null, 70, 69, 67, null, 62, null,
      // Bar 3 (C7)
      64, 67, 70, null, 69, 67, 64, null,
      // Bar 4 (Fmaj7)
      65, null, 69, 72, 69, null, null, null,
      // Bar 5 (Bbmaj7)
      74, null, 70, 69, 65, null, 69, null,
      // Bar 6 (Gm7)
      67, 69, 70, null, 74, null, 70, null,
      // Bar 7 (Asus4)
      69, null, 67, 69, 74, null, 69, null,
      // Bar 8 (A7)
      73, null, 69, null, 64, null, null, null,
      // Bar 9 (Gm7)
      70, null, 74, 72, 70, null, 67, null,
      // Bar 10 (C7)
      72, null, 76, 74, 72, null, 70, null,
      // Bar 11 (Fmaj7)
      69, 72, 77, null, 76, 74, 72, null,
      // Bar 12 (Bbmaj7)
      74, null, 70, 65, 69, null, null, null,
      // Bar 13 (Em7b5)
      70, null, 67, 64, 70, null, 69, null,
      // Bar 14 (A7)
      67, 69, 73, null, 69, null, 64, null,
      // Bar 15 (Dm7)
      65, null, 69, 74, 72, 69, 65, null,
      // Bar 16 (A7)
      64, null, 67, null, 69, null, null, null
    ];

    const playPizz = (midi, t, vol = 0.38) => {
      const o = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(this.midiToFreq(midi), t);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(580, t);
      lp.frequency.exponentialRampToValueAtTime(160, t + 0.26);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(lp).connect(g).connect(dryBus);
      o.start(t);
      o.stop(t + 0.32);
    };

    const playMarimba = (midi, t, vol = 0.34) => {
      const freq = this.midiToFreq(midi);
      // 基音（丸い木琴）
      const o1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      o1.type = "sine";
      o1.frequency.setValueAtTime(freq, t);
      g1.gain.setValueAtTime(0.0001, t);
      g1.gain.linearRampToValueAtTime(vol, t + 0.008);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      o1.connect(g1).connect(dryBus);
      o1.start(t);
      o1.stop(t + 0.38);

      // 4倍音（木を叩くコツンとした輪郭）
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.type = "sine";
      o2.frequency.setValueAtTime(freq * 4, t);
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.linearRampToValueAtTime(vol * 0.2, t + 0.004);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      o2.connect(g2).connect(dryBus);
      o2.start(t);
      o2.stop(t + 0.065);
    };

    const playComp = (notes, t, vol = 0.075) => {
      notes.forEach((m) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(this.midiToFreq(m), t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        o.connect(g).connect(dryBus);
        o.start(t);
        o.stop(t + 0.26);
      });
    };

    const playTick = (t, accent = false) => {
      const src = ctx.createBufferSource();
      src.buffer = tickBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = accent ? 3600 : 2500;
      hp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.value = accent ? 0.095 : 0.048;
      src.connect(hp).connect(g).connect(comp);
      src.start(t);
    };

    const stepDur = 60 / 108 / 2; // 8分音符 ≒ 0.2778s
    let step = 0;
    let nextTime = ctx.currentTime + 0.08;

    const schedule = () => {
      if (myGen !== this.gen) return;
      while (nextTime < ctx.currentTime + 0.25) {
        const bar = Math.floor(step / 8) % chords.length;
        const pos = step % 8;
        const ch = chords[bar];
        const t = nextTime;

        // ベース（1拍目・3拍目＋4拍目裏のウォーキング）
        if (pos === 0) playPizz(ch.bass, t, 0.40);
        else if (pos === 4) playPizz(ch.walk, t, 0.30);
        else if (pos === 7 && bar % 2 === 1) playPizz(ch.bass + 2, t, 0.22);

        // オフビートの柔らかな和音伴奏
        if (pos === 2 || pos === 6) {
          playComp(ch.notes, t, 0.075);
        }

        // 謎解きメロディ
        const mNote = melody[step % melody.length];
        if (mNote !== null) {
          playMarimba(mNote, t, pos === 0 || pos === 4 ? 0.36 : 0.30);
        }

        // 時計のチクタク風リズム
        if (pos % 2 === 0) {
          playTick(t, pos === 2 || pos === 6);
        }

        step = (step + 1) % melody.length;
        nextTime += stepDur;
      }
    };

    schedule();
    this.timerId = setInterval(schedule, 75);
  },

  // --- 2. 滋賀移動中用：聞き取れないレベルのAMカーラジオ（ザーザー砂嵐＋途切れ途切れの話し声＋走行音） ---
  _startRouteLoop(ctx) {
    const myGen = ++this.gen;
    const now = ctx.currentTime;
    const isFog = Boolean(state.routeState && state.routeState.cpIndex === 3);
    this.routeFog = isFog;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.knee.value = 12;
    comp.ratio.value = 4.5;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.92, now + 0.9);
    comp.connect(master).connect(ctx.destination);
    this.masterGain = master;

    // 1) AMカーラジオの音声受信チェイン（極端に狭い中波帯域＋歪み＋フェージングで聞き取れない質感にする）
    const radioVoiceInput = ctx.createGain();

    // わずかな電波・チューニング揺れ
    const wobbleDelay = ctx.createDelay(0.08);
    wobbleDelay.delayTime.value = 0.018;
    const wobbleLfo = ctx.createOscillator();
    wobbleLfo.type = "sine";
    wobbleLfo.frequency.value = 0.37;
    const wobbleDepth = ctx.createGain();
    wobbleDepth.gain.value = isFog ? 0.0038 : 0.0018;
    wobbleLfo.connect(wobbleDepth).connect(wobbleDelay.delayTime);
    wobbleLfo.start(now);

    // こもったAMカーラジオ帯域（460Hz〜1750Hz：声の気配はあるが言葉の輪郭が潰れて聞き取れない）
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 460;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1720;
    lp.Q.value = 1.9;

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.makeRadioCurve(24);
    shaper.oversample = "2x";

    // 電波フェージング（山道で声が砂嵐の下へ沈んだり浮かんだりする）
    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.58, now);
    const signalDipGain = ctx.createGain();
    signalDipGain.gain.setValueAtTime(1.0, now);

    const fadeLfo = ctx.createOscillator();
    fadeLfo.type = "sine";
    fadeLfo.frequency.value = 0.23;
    const fadeLfoDepth = ctx.createGain();
    fadeLfoDepth.gain.value = isFog ? 0.34 : 0.25;
    fadeLfo.connect(fadeLfoDepth).connect(voiceGain.gain);
    fadeLfo.start(now);

    radioVoiceInput
      .connect(wobbleDelay)
      .connect(hp)
      .connect(lp)
      .connect(shaper)
      .connect(voiceGain)
      .connect(signalDipGain)
      .connect(comp);

    // 2) AMラジオの砂嵐（「ザーーーッ」＋プチプチ空電ノイズ）
    const noiseLen = Math.floor(ctx.sampleRate * 5.0);
    const staticBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const sd = staticBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < noiseLen; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.16 * white) / 1.16;
      const crackle = Math.random() < 0.0024 ? (Math.random() * 2 - 1) * 1.75 : 0;
      sd[i] = white * 0.52 + lastOut * 0.68 + crackle;
    }

    const staticSrc = ctx.createBufferSource();
    staticSrc.buffer = staticBuf;
    staticSrc.loop = true;

    const staticBp = ctx.createBiquadFilter();
    staticBp.type = "bandpass";
    staticBp.frequency.value = 1550;
    staticBp.Q.value = 0.6;

    const staticGain = ctx.createGain();
    staticGain.gain.setValueAtTime(isFog ? 0.36 : 0.24, now);
    const staticDipGain = ctx.createGain();
    staticDipGain.gain.setValueAtTime(1.0, now);

    const staticLfo = ctx.createOscillator();
    staticLfo.type = "sine";
    staticLfo.frequency.value = 0.31;
    const staticLfoDepth = ctx.createGain();
    staticLfoDepth.gain.value = 0.065;
    staticLfo.connect(staticLfoDepth).connect(staticGain.gain);
    staticLfo.start(now);

    staticSrc.connect(staticBp).connect(staticGain).connect(staticDipGain).connect(comp);
    staticSrc.start(now);

    // 3) 車内走行の低いロードノイズ（高速・雪道を運転している密閉感）
    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = staticBuf;
    rumbleSrc.loop = true;
    const rumbleLp = ctx.createBiquadFilter();
    rumbleLp.type = "lowpass";
    rumbleLp.frequency.value = 88;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.22;
    rumbleSrc.connect(rumbleLp).connect(rumbleGain).connect(comp);
    rumbleSrc.start(now);

    // 短い子音・呼気用のノイズバッファ
    const consLen = Math.floor(ctx.sampleRate * 0.08);
    const consBuf = ctx.createBuffer(1, consLen, ctx.sampleRate);
    const cd = consBuf.getChannelData(0);
    for (let i = 0; i < consLen; i++) {
      cd[i] = Math.random() * 2 - 1;
    }

    this.routeNodes = {
      staticGain,
      staticDipGain,
      wobbleDepth,
      fadeLfoDepth,
      signalDipGain
    };

    this.cleanupFns.push(() => {
      [staticSrc, rumbleSrc, fadeLfo, wobbleLfo, staticLfo].forEach((n) => {
        try { n.stop(); } catch (_) {}
        try { n.disconnect(); } catch (_) {}
      });
      [comp, radioVoiceInput, hp, lp, shaper, voiceGain, signalDipGain, wobbleDelay, wobbleDepth, fadeLfoDepth, staticBp, staticGain, staticDipGain, staticLfoDepth, rumbleLp, rumbleGain].forEach((n) => {
        try { n.disconnect(); } catch (_) {}
      });
    });

    // 4) フォルマント合成による「聞き取れないレベルのAMラジオ話し声（アナウンサー／トーク風）」
    // 日本語5母音＋あいまい母音のフォルマント中心周波数 [F1, F2, F3]
    const VOWELS = [
      [740, 1220, 2550], // あ
      [330, 2150, 2850], // い
      [380, 1180, 2380], // う
      [500, 1820, 2550], // え
      [520,  940, 2420], // お
      [560, 1420, 2480]  // あいまい
    ];

    // 1音節ぶんの「もごもごとラジオ越しに喋る声」を鳴らす
    const playSyllable = (t, dur, f0Start, f0End, vowelA, vowelB, vol, addConsonant) => {
      const srcGain = ctx.createGain();
      srcGain.gain.setValueAtTime(0.0001, t);
      srcGain.gain.linearRampToValueAtTime(vol, t + Math.min(0.024, dur * 0.28));
      srcGain.gain.setValueAtTime(vol * 0.9, t + Math.max(0.025, dur * 0.65));
      srcGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      // 声帯パルス（ノコギリ波をローパスで丸めて人の喉の倍音特性へ近づける）
      const glottal = ctx.createOscillator();
      glottal.type = "sawtooth";
      glottal.frequency.setValueAtTime(f0Start, t);
      glottal.frequency.linearRampToValueAtTime(f0End, t + dur);

      const glotLp = ctx.createBiquadFilter();
      glotLp.type = "lowpass";
      glotLp.frequency.value = 1850;
      glottal.connect(glotLp).connect(srcGain);

      // 3つのフォルマントフィルタへ並列入力
      const formants = [
        { fA: vowelA[0], fB: vowelB[0], q: 5.5, gain: 0.95 },
        { fA: vowelA[1], fB: vowelB[1], q: 7.0, gain: 0.72 },
        { fA: vowelA[2], fB: vowelB[2], q: 8.5, gain: 0.28 }
      ];
      formants.forEach((fm) => {
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(fm.fA, t);
        bp.frequency.linearRampToValueAtTime(fm.fB, t + dur);
        bp.Q.value = fm.q;
        const fg = ctx.createGain();
        fg.gain.value = fm.gain;
        srcGain.connect(bp).connect(fg).connect(radioVoiceInput);
      });

      glottal.start(t);
      glottal.stop(t + dur + 0.02);

      // 音節頭の短い無声子音（サ行・タ行・カ行っぽい息の擦れ）
      if (addConsonant) {
        const cSrc = ctx.createBufferSource();
        cSrc.buffer = consBuf;
        const cBp = ctx.createBiquadFilter();
        cBp.type = "bandpass";
        cBp.frequency.value = 1350 + Math.random() * 900;
        cBp.Q.value = 2.0;
        const cG = ctx.createGain();
        cG.gain.setValueAtTime(0.0001, t);
        cG.gain.linearRampToValueAtTime(vol * 0.42, t + 0.008);
        cG.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
        cSrc.connect(cBp).connect(cG).connect(radioVoiceInput);
        cSrc.start(t);
        cSrc.stop(t + 0.042);
      }
    };

    // 時々起こる電波の一瞬の乱れ（山道・トンネルの受信不良＋極微AM混信ビート）
    const triggerReceptionDip = (t) => {
      if (!this.routeNodes) return;
      const sdg = this.routeNodes.signalDipGain.gain;
      const stdg = this.routeNodes.staticDipGain.gain;
      try {
        sdg.setValueAtTime(1.0, t);
        sdg.linearRampToValueAtTime(this.routeFog ? 0.14 : 0.28, t + 0.12);
        sdg.linearRampToValueAtTime(1.0, t + 0.72);
        stdg.setValueAtTime(1.0, t);
        stdg.linearRampToValueAtTime(this.routeFog ? 1.85 : 1.65, t + 0.10);
        stdg.linearRampToValueAtTime(1.0, t + 0.68);
      } catch (_) {}

      // 遠局の混信を思わせる微かなAMヘテロダイン揺れ
      if (Math.random() < (this.routeFog ? 0.6 : 0.3)) {
        const het = ctx.createOscillator();
        const hetG = ctx.createGain();
        het.type = "sine";
        const fStart = 780 + Math.random() * 680;
        het.frequency.setValueAtTime(fStart, t + 0.04);
        het.frequency.exponentialRampToValueAtTime(fStart * (0.85 + Math.random() * 0.3), t + 0.52);
        hetG.gain.setValueAtTime(0.0001, t + 0.04);
        hetG.gain.linearRampToValueAtTime(this.routeFog ? 0.045 : 0.025, t + 0.18);
        hetG.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
        het.connect(hetG).connect(comp);
        het.start(t + 0.04);
        het.stop(t + 0.58);
      }
    };

    // 話し声のフレーズ生成状態（アナウンサーがニュース・交通情報を淡々と喋っている感じ）
    let speakerBaseF0 = 122; // 男性アナウンサー基調
    let phraseCount = 0;
    let phraseLen = 7;
    let sylInPhrase = 0;
    let nextTime = ctx.currentTime + 0.25;

    const schedule = () => {
      if (myGen !== this.gen) return;
      while (nextTime < ctx.currentTime + 0.45) {
        const t = nextTime;

        // フレーズの開始時に話者や長さを少し変化させる
        if (sylInPhrase === 0) {
          phraseCount++;
          if (phraseCount % 4 === 0) {
            // たまに別話者（女性アナウンサー／別局の混信）に切り替わる
            speakerBaseF0 = Math.random() < 0.42 ? 190 + Math.random() * 28 : 112 + Math.random() * 24;
          }
          phraseLen = 5 + Math.floor(Math.random() * 8); // 5〜12音節
        }

        const progress = sylInPhrase / Math.max(1, phraseLen - 1);
        const fogShift = this.routeFog ? 0.88 : 1.0;
        // 日本語のニュース読み上げのようなイントネーション（前半高め→文末にかけて自然下降）
        const contour = 1.08 - progress * 0.22 + (Math.random() - 0.5) * 0.07;
        const f0Start = speakerBaseF0 * fogShift * contour;
        const f0End = f0Start * (sylInPhrase === phraseLen - 1 ? 0.84 : (0.95 + Math.random() * 0.08));

        const dur = (sylInPhrase === phraseLen - 1)
          ? 0.19 + Math.random() * 0.11
          : 0.10 + Math.random() * 0.095;

        const vA = VOWELS[Math.floor(Math.random() * VOWELS.length)];
        const vB = VOWELS[Math.floor(Math.random() * VOWELS.length)];
        const sylVol = (0.44 + Math.random() * 0.24) * (sylInPhrase === phraseLen - 1 ? 0.82 : 1.0);
        const addCons = Math.random() < 0.42;

        playSyllable(t, dur, f0Start, f0End, vA, vB, sylVol, addCons);

        // ときどき電波が不安定になる
        if (sylInPhrase === 0 && Math.random() < (this.routeFog ? 0.55 : 0.30)) {
          triggerReceptionDip(t + Math.random() * 0.35);
        }

        sylInPhrase++;
        if (sylInPhrase >= phraseLen) {
          sylInPhrase = 0;
          // 息継ぎ・次の文までの間（砂嵐と走行音だけの時間が挟まることでラジオらしさが出る）
          const longPause = Math.random() < 0.38;
          nextTime += dur + (longPause ? (0.85 + Math.random() * 1.15) : (0.24 + Math.random() * 0.34));
        } else {
          // 音節間のわずかな区切り
          const microGap = Math.random() < 0.22 ? 0.07 + Math.random() * 0.07 : 0.015 + Math.random() * 0.025;
          nextTime += dur + microGap;
        }
      }
    };

    schedule();
    this.timerId = setInterval(schedule, 90);
  },

  setRouteFog(isFog) {
    this.routeFog = Boolean(isFog);
    if (!this.routeNodes || !SFX.ctx) return;
    const now = SFX.ctx.currentTime;
    try {
      this.routeNodes.staticGain.gain.setTargetAtTime(isFog ? 0.36 : 0.24, now, 0.6);
      this.routeNodes.wobbleDepth.gain.setTargetAtTime(isFog ? 0.0038 : 0.0018, now, 0.6);
      this.routeNodes.fadeLfoDepth.gain.setTargetAtTime(isFog ? 0.34 : 0.25, now, 0.6);
    } catch (_) {}
  }
};

/* ============================================================================
 * 資料テキスト（保護者会記録・保育日誌・Webドキュメント）
 * ============================================================================ */
const PTA_PAGES = [
  {
    step: 0,
    pageNum: "P.1",
    date: "昭和二十八年七月十二日（1953年7月）",
    title: "保護者会 記録（開園初年度）",
    body: `
      <p><strong>園長</strong>「開園より三か月が経ち、子どもたちもすっかり新しい園舎に慣れてまいりました。本日は夏休み前の保育予定と、秋の運動会についてご相談いたします。」</p>
      <p><strong>保護者A</strong>「うちの娘は毎日お絵描きと絵本の時間を楽しみにしています。先生方がとても丁寧に向き合ってくださるので安心しております。」</p>
      <p><strong>保護者B</strong>「秋の運動会では、親子で参加できる玉入れやかけっこがあると嬉しいです。お弁当の時間も園庭の桜の木の下でできれば素敵ですね。」</p>
      <p><strong>保育士</strong>「ありがとうございます。それでは桜の木陰にござを敷いて、ご家族みんなで楽しめる形を検討いたします。」</p>
      <p style="margin-top:14px;color:#5a5245;font-size:0.84rem;">（穏やかで丁寧な万年筆の字で、開園当時の和やかな話し合いが記されている）</p>
    `
  },
  {
    step: 1,
    pageNum: "P.68（最終ページ）",
    date: "昭和六十一年五月十六日（1986年5月）",
    title: "保護者会 記録",
    body: `
      <p><strong>保護者</strong>「私の子供が保育士たちのことを怖がっている。この前も子供たちに異常な遊びを提案したそうじゃないか。“土葬ごっこ”だったか？ 子供は名前をきいても何かわからなかったようだが、その内容を見たらさすがに子供でも違和感を感じたのか、家に帰ってから怖がった様子で聞いてきたんだ。あんたらは普段からそういった遊びをさせているのか」</p>
      <p><strong>保育士</strong>「はい。私たちはお子さんに楽しんでもらおうと日々いろいろな遊びを提案しています。その遊びは久世静子ちゃんがやっていた遊びで、昨年度はみなさんとっても楽しんで遊んでいましたよ」</p>
      <p><strong>保護者</strong>「子供がよく『くぜしずこってだれ？』って聞いてくるんだが、保育士たちが頻繁にその名前を言っているようじゃないか。<mark style="background:#f5d68a;padding:0 3px;">前年度の1月の保護者会でも保育士に対して色々問題が挙げられていたが、全然対応しなかったらしいな。</mark>やっぱり日常的にそういうのを隠しているんじゃないのか」</p>
      <p><strong>保育士</strong>「特に隠しているものはありませんよ。久世静子ちゃんは昨年度の子です。いろんな遊びを提案してくれたんです」</p>
      <p class="nobuyo-shake"><strong>のぶよ</strong>「誠に申し訳ございません。私では手に負えないので今年度でこの保育園は閉園します。わたしがさせます」</p>
    `
  },
  {
    step: 2,
    pageNum: "P.67（1ページ前）",
    date: "昭和六十一年一月十日（1986年1月）",
    title: "保護者会 記録",
    body: `
      <p><strong>保護者</strong>「最近、保育士さんたちの言動が倫理的におかしいと感じることが増えています。先日も家で子どもが急に『木になる！』と言い出して、自分の腕を無理やり引っ張り始めたんです。どこでそんなことを覚えたのかと聞いたら『しずこちゃんもやってた、先生も褒めてくれた』と言っていました。一体園で何をさせているんですか」</p>
      <p><strong>保育士A</strong>「あら、ご家庭でも楽しんでいらっしゃるんですね！ 中庭の桜の木の下で、みんなとても創造力豊かに遊んでいましたよ。静子ちゃんがとっても上手にお手本を見せてくれて」</p>
      <p><strong>保育士B</strong>「ええ、子どもたちもみんな笑顔でしたし、個性を伸ばす素晴らしい遊びだと思って見守っておりました」</p>
      <p><strong>保護者</strong>「笑顔で言うことじゃないでしょう！ 普通じゃないと言っているんです。園長先生もどうして止めないんですか！」</p>
      <p class="nobuyo-shake"><strong>のぶよ</strong>「……誠に申し訳ございません。私から、これ以上申し上げられることが……」</p>
      <p style="margin-top:12px;color:#5a5245;font-size:0.84rem;">（ページの余白には、のぶよの筆跡と思われる強い筆圧の小さな走り書きが消しかけで残っている――「だれも、おかしいと、おもっていない」）</p>
    `
  }
];

/* ============================================================================
 * のぶよの保育日誌（玄関での出来事・恐竜ごっこと幻肢痛・呪禁具の総称・
 * 1月20日の「黒いもやが動き人間ではない言葉を話している」描写を省略せず記載）
 * ============================================================================ */
const DIARY_ENTRIES = [
  {
    date: "1985年4月1日（月）",
    title: "入職",
    text: `今日から朝霧沼保育園で働くことになった。新しい職場で少し緊張していたが、園長先生も他の先生方もみな優しく、沼のそばの静かな環境もとても心地よい。これから子どもたちと過ごす毎日が楽しみだ。`
  },
  {
    date: "1985年12月6日（金）",
    title: "復帰・久世静子との初対面",
    text: `5月からの長い入院生活を終え、半年ぶりに園へ復帰した。休んでいる間に季節はすっかり冬になり、すみれ組には見慣れないおとなしい女の子が一人増えていた。他の先生に聞くと「10月ごろに転入してきた久世静子ちゃんよ」と笑っていた。\n\n一見すると普通の女の子なのだが、向かい合った瞬間、言葉にできない妙な居心地の悪さを覚えた。まばたきの間合いが微妙に噛み合っていないというか、こちらの目を見ているようで、顔の皮膚の少し奥をじっと覗き込まれているような感覚があった。周囲の子どもたちにすっかり溶け込んでいるはずなのに、その子の周りだけ空間の質感がわずかに違っているような、拭い切れない異物感があった。`
  },
  {
    date: "1985年12月9日（月）",
    title: "事務室の書類",
    text: `事務室のファイルを確認していて奇妙なことに気づいた。久世静子ちゃんの転入届も、緊急連絡票も、アレルギー調査表も見当たらないのだ。園長先生に尋ねても「あら、最初からここにいたじゃない」と穏やかに笑うばかりで話が噛み合わない。\n\n夕方のお迎えの時間も妙だった。静子ちゃんは決まって私が目を離した一瞬のうちにいなくなっていて、親御さんの顔を一度も見たことがない。明日こそ、朝の登園のときに親御さんへご挨拶しておこうと思う。`
  },
  {
    date: "1985年12月10日（火）〜11日（水）",
    title: "玄関での出来事",
    text: `12月10日。\n今朝は親御さんの顔を確かめたくて、開園直後から玄関先でずっと待機し、登園してくる子どもたちと保護者の方々を一人ずつ迎えていた。目を離した瞬間など一度もなかったはずだ。\n\nところが、登園時間が過ぎてすみれ組の保育室へ戻ると、もう久世静子ちゃんが自分の席に座ってクレヨンを持っていたのだ。脳が状況を理解するより先に、胃の奥がずしりと重く沈み、手のひらに冷たい脂汗が滲んだ。慌てて玄関へ引き返して下駄箱を確かめたが、静子ちゃんの名前が貼られた場所にも、それ以外の場所にも、見覚えのない外履きが増えた気配すらない。それなのに保育室の静子ちゃんの白い靴下は、外を歩いた土埃ひとつ付いていないほど不自然にきれいなままだった。他の先生に「静子ちゃんはいつ来たの」と尋ねても、「さっき玄関でお母様と手を振って入ってこられたじゃないですか」と不思議そうに笑うだけだった。\n\n12月11日。\n昨日のことがどうしても気になり、今朝も誰よりも早く玄関の戸口に立ち続け、門から入ってくる人影を一人残らず目で追っていた。けれど、やはり静子ちゃんも親御さんも一度も門を通っていない。それなのに、保育室の戸を開けると、静子ちゃんは当たり前のように輪の中へ座り、こちらを見てにこりと笑った。\n\nその笑顔を見た瞬間、生き物としての本能が「そこにいるのは人間ではない」と拒絶するような、言いようのない気持ち悪さが背中を這い上がった。夕方になっても親御さんの姿は一度も見かけなかった。私が玄関のほうを見た一瞬のうちに静子ちゃんはいなくなっており、他の先生には「今お父様と手をつないで帰られたところですよ」と真顔で言われた。私の目がおかしくなったのではない。あの子には、こちらの生理が本能的に拒絶するような、何か異常な異物感がある。`
  },
  {
    date: "1985年12月17日（火）",
    title: "中庭の「木になる人」",
    text: `今日、中庭の桜の木の下で、正気を保っていられないほど異様な光景を見てしまった。\n\n久世静子ちゃんが、にこにこ笑いながら、自分の左腕を肩の付け根から思い切りもいだのだ。\n\n人間の関節が外れるのとはまるで違っていた。骨が軋む音も、肉が裂ける音もしない。まるで柔らかい粘土細工を引きちぎるみたいに、ぬるりと肩から左腕をもぎ取り、そのまま枯れた桜の枝にひょいと掛けたのだ。血は一滴も出ていない。断面も生々しい傷口ではなく、ただつるりとした肌色のまま閉じている。痛がる素振りすらない。\n\nその様子はあまりに現実離れしていて、怖いと思うよりも先に、脳の処理が追いつかなくなるほどの異常な異物感を感じた。人間の身体が目の前で壊れているはずなのに、血の匂いも悲鳴もなく、ただ「この世にあってはいけないもの」が平然とそこにある――その光景に耐え難い生理的な気持ち悪さを感じ、胃の奥がぎゅっと捻じれて思わず口元を押さえた。喉の奥から酸っぱいものがせり上がり、その場で吐き出しそうになった。\n\nさらに私を追い詰めたのは、その直後だった。片腕のないままの静子ちゃんが「これから、木になる人は？」と明るい声で言うと、すみれ組の子どもたちが嬉しそうに一列に並び、自分の袖や腕を「よいしょ、よいしょ」と本気で引っ張り始めたのだ。\n\n私が声を振り絞って止めに入ろうとしたとき、すぐそばで見ていた他の先生たちが拍手をしながら「まあ、上手ね」「みんな楽しそうね」と平坦な笑顔で頷いているのが目に入った。全身から血の気が引き、膝が震えて立っていられなかった。私の知っている現実だけが、音もなく足元から抜け落ちてしまったようだった。あの人たちには、あれが一体何に見えているのだ。`
  },
  {
    date: "1985年12月24日（火）〜26日（木）",
    title: "恐竜ごっこと病院の診断",
    text: `12月24日。\nクリスマスの日、遊戯室で静子ちゃんが「きょうりゅうごっこ」を始めた。何人かの子どもが連なって大きな恐竜になる遊びで、静子ちゃんは一番後ろの尻尾役になった。\n\nそのとき、静子ちゃんの身体が人間の関節ではあり得ない方向へくねくねと折れ曲がり、床を引きずるように揺れていたのだ。背骨が節ごとに外れて別の生き物のように蠢いているというか、そもそも身体の中に骨という枠組みが存在しないかのような、ぬめりのある不自然な柔らかさだった。それを見た瞬間、腕から首筋にかけて鳥肌が総毛立ち、本能的な嫌悪感で視線をそらさずにはいられなかった。それなのに遊戯室じゅうが屈託のない笑い声で満ちていて、子どもたちは静子ちゃんの気持ちの悪い動きを無邪気に真似しようとしていた。\n\n12月26日。\n二日後の今日、恐竜ごっこで胴体役だった男の子のこう君が、急に腰の後ろを押さえて泣き出した。「尻尾が痛い、さっきからずっと引っ張られてる、ぬるぬるする」と自分の腰を掻きむしりながら訴えるのだ。もちろん人間の子どもに尻尾など生えていない。あまりの泣きように、慌てたお母さんがすぐ病院へ連れて行ったそうだ。\n\nあとでお母さんから聞いた話によると、診察したお医者様には「身体に外傷も異常も見当たらない。存在しないはずの部位に痛みを感じる、いわゆる幻肢痛に近い症状だが、なぜこんなことが起きているのか原因は分からない」と言われたという。それなのに園の他の先生たちは、泣きじゃくるこう君を見て「まあ、まだ恐竜さんの続きなのね」と穏やかに微笑みながら頭を撫でていた。子どもたちが無邪気に静子ちゃんの遊びを真似するうちに、周囲の肉体の感覚まで内側から異物に侵食されていっているのではないか――そう思うと、皮膚の下を虫が這うような生理的な嫌悪感と恐怖で、夜も眠れなくなった。`
  },
  {
    date: "1986年1月10日（金）",
    title: "保護者会",
    text: `保護者会が開かれた。あるお母さんが「家で子どもが『木になる！』と言って腕を引っ張り、『しずこちゃんもやってた』と言う。園はおかしいのではないか」と強く抗議してくれた。やっと誰かが気づいてくれたと胸が詰まった。\n\nけれど、他の先生たちは誰一人悪びれず、まるで同じ型から抜いたような満面の笑みで「創造的な良い遊びです」と肯定し続けた。人間の言葉がまったく通じない相手と同じ部屋に閉じ込められているような窒息感と吐き気に襲われ、私も何か言わなければいけなかったのに、周囲の異様な空気に呑まれて「誠に申し訳ございません」と頭を下げることしかできなかった。情けない。もう誰も信用できない。私までおかしくなってしまわないよう、園で見たことはすべてこの日誌に書き留め、絶対に誰の目にも触れないよう隠すことに決めた。`
  },
  {
    date: "1986年1月19日（日）",
    title: "霧見神社と赤い玉",
    text: `あの保護者会から一週間以上が経ったが、園の中の異常さは一向に変わらない。人間の理屈や話し合いでは、もうどうにもならないところまで来ている。久世静子は、きっと私たちが知っているような人間の子どもではなく、何か怪異的な存在なのだと思うようになった。\n\n藁にもすがる思いで、休日の今日、町の奥にある霧見神社を訪ねた。誰にも話せなかったこれまでの出来事――書類がないこと、玄関を通らず保育室にいること、腕をもいだこと、先生たちが笑って見守っていることを、震える声で神主さんにすべて打ち明けた。\n\n話を聞き終えた神主さんは、しばらく黙って私の顔を見つめたあと、静かにこう言った。\n「あなたには、悪意の念がとりついています。これは強力過ぎて、私の力で直接退けることは困難です。せめてあなたの命だけは守れるように、これを持っていきなさい」\n\nそう言って神主さんが私の手のひらにそっと置いたのは、小指の先ほどの、ひとつの赤い玉だった。古びた艶を帯びた小さな玉ひとつだけで、紐も飾りもついていない。神主さんによると、古来より人の目を惑わす障りや強い悪意から身を守り、正気と命を繋ぎ止めるための道具を総じて「呪禁具（じゅごんぐ）」と呼び、この玉もそのひとつなのだという。\n\n……けれど、家へ帰って机の上に置いた赤い玉を眺めていると、急に馬鹿馬鹿しいような、情けないような気持ちにもなってきた。正直なところ、今でも半信半疑でしかない。\nこんな小さな赤い玉ひとつに、本当に命を守るほどの力があるのだろうか。いや、それ以前に、そもそも「怪異」だの「悪意の念」だの、そんな得体の知れないものがこの現実に存在するはずがないのだ。いい歳をした大人が、神社まで足を運んで何を本気で信じ込もうとしているのか。本当は久世静子なんてただの少し変わった女の子で、長い入院から復帰したばかりの私のほうが、疲労や孤立のせいで頭をおかしくしてしまっただけなのではないか――そう疑ってしまう自分が、心のどこかにまだ残っている。\n\nそれでも、中庭で見たあの粘土のようにちぎれた腕の感触も、胃をひっくり返すような生理的な嫌悪感も、先生たちの平坦な笑顔も、どうしても夢や見間違いだとは思えない。もしこれが全部私の思い違いだったなら、そのときはただの笑い話で済めばいい。今の私には、他に頼れるものが何ひとつないのだから。\n半ば自分に言い聞かせるようにして、明日から保育園へ持って行くことにした。ただの玉のままポケットに入れていては、子どもと遊んでいるうちに落としてなくしてしまいそうだ。家にあった細い組み紐を玉の穴に通して首飾りに仕立て、服の下に隠して持ち歩くことにした。`
  },
  {
    date: "1986年1月20日（月）",
    title: "黒いもや",
    text: `今朝、神主さんからもらった赤い玉を首飾りにしたものを、服の下に隠して出勤した。\n\n保育室の戸を開けた瞬間、私はその場に立ちすくみ、思わず息を呑んだ。\n部屋のテーブルのひとつの席に、得体の知れないものがいたのだ。\n\n幼児ほどの背丈をした、輪郭の定まらない「黒いもや」のような塊が、椅子の上でぐずぐずと煮立つように蠢いていた。目も口も髪もない。ただ濃く淀んだ闇のかたまりが、時折ひとの形を不格好に真似るようにうねりながら、机の上の折り紙のあたりへぬるりと伸びている。視線を合わせただけで視界の端がチカチカと軋み、虫唾が走るような本能的な嫌悪感が全身を突き抜けた。生き物としての本能が「これを見てはいけない、同じ空間にいてはいけない」と必死に警鐘を鳴らしているような、吐き気のする異物感だった。\n\nさらに耳を塞ぎたくなったのは、音だった。その黒いもやのあたりから、湿った空気が喉の奥で擦れ続けるような、音程も区切りも壊れた異様な声が途切れなく響いていたのだ。\n\n「ああああああああああえええええええええええええうええええええええ」\n「ぎぃぅるぁああああああああ、ぉえぇえええええええ、ぬぅぅぅ……」\n\n日本語ではない。英語でもない。人間の声帯から出る音ではなかった。抑揚のないまま不気味に引き伸ばされた声が鼓膜の内側にべっとりとへばりつき、頭蓋骨の奥を引っ掻かれるような生理的な気持ち悪さに襲われた。\n\n一体何が教室に紛れ込んだのか分からず、私は声も出せなかった。\nそれなのに、すぐ隣に座っている子どもたちは、その動く黒いもやに向かって屈託なく笑い、「静子ちゃん、じょうずだね」と返事をしているのだ。他の先生たちも、穏やかな笑顔でその蠢くもやの頭を撫でていた。\n\n慌てて教室じゅうを見渡したが、久世静子の姿はどこにも見当たらない。\n――そのときになってようやく、私の頭の中で繋がってしまった。あの動いて人間ではない声を上げている「黒いもや」こそが、今まで私たちが「久世静子」だと思っていた存在なのだ。\n\n昼前のお絵描きの時間にも、目を背けたくなるものを見てしまった。他の先生は、もやがクレヨンで書いた画用紙を覗き込んで「まあ、静子ちゃん、お名前とっても上手に書けたわね」と嬉しそうに褒めていた。けれど、赤い玉を下げた私の目には、ひらがなでも何でもない、ひどく気味の悪い文字列が紙いっぱいにびっしりと書き連ねられているように見えた。\n\n　頸ヴぁ手絵を耳濁んどぉ右耳児爾\n　あぁ耳耳縒手ぁ頸をぬぉ児絵ぁ濁ぁ\n\n目で追った瞬間、文字の形そのものを脳が拒絶するような激しい頭痛と吐き気が込み上げ、思わず画用紙から顔を背けた。漢字とひらがなとカタカナが歪に混ざり合い、頸や手や耳といった人の身体を思わせる字面ばかりが執拗に並んでいるのに、何の意味も成していない。それが「子どもの可愛らしい文字」として周囲の目に映っていると思うと、胃の底がひっくり返るほど気持ちが悪かった。\n\n吐き気を堪えながら、私は服の上から胸元の赤い玉を強く握りしめた。今まで見えていた「おとなしい女の子」の顔も、可愛らしい声も、クレヨンの文字も、すべてあの存在が周囲の目を惑わせて見せていた仮の姿に過ぎなかったのだ。呪禁具であるこの玉が、私の目と耳からそのまやかしを剥がしてしまったのかもしれない。あんなものが毎日この部屋にいたのかと思うと、足がすくんで一歩も動けなかった。`
  },
  {
    date: "1986年2月19日（水）",
    title: "卒園アルバムの黒塗り",
    text: `あの日から、私は一日も欠かさず赤い玉の首飾りを服の下につけて園へ通っている。保育室では、いつもの席でうねりながら「ああああああああああえええええええええええええうええええええええ」と人外の声を発する「黒いもや」と、それを囲んで屈託なく笑う子どもたちの光景が、もはや日常になってしまった。それでも慣れることは一度もなく、毎日トイレで胃液を吐きそうになりながらやり過ごしている。\n\n今日、出来上がったばかりの卒園アルバムの見本が職員室に届いた。恐る恐るページを開くと、写真の中でも、いつもの場所に居座っているのは輪郭のない「黒いもや」だった。それなのに、横から覗き込んだ他の先生たちは「まあ、静子ちゃんいい笑顔ね」「本当に可愛く撮れてるわ」と嬉しそうに指をさして笑っているのだ。\n\n私は一体、何を見ているのだろう。他の人たちの目には、今どんな風に映っているのだろう。誰もいなくなった職員室で、私は思わず首から赤い玉の首飾りを外し、おそるおそる集合写真へ目を落とした。\n\n――息が止まりそうになった。そこには、かつて私自身も見ていたはずの、普通の可愛い女の子が笑って写っていたのだ。\n\n私は弾かれたように首飾りを首へ戻した。写真の上の「黒いもや」が戻ってくるのを見て、皮膚の下を冷たい虫が這い回るような、言葉にできない本能的な嫌悪感と激しい吐き気が込み上げてきた。あのぐずぐずと蠢く闇も、耳にへばりつく声も、画用紙いっぱいの気味の悪い文字列も、私はもう知ってしまった。あの子は人間の子どもなどではなく、人の形を真似て紛れ込んだ、人ではない異物だということを。それなのに、この玉を手放せば、あるいは他の誰かの目には、あの嘘くさい無垢な笑顔がそのまま残ってしまうのだ。\n\n私は自分の手元に配られたアルバムを開き、静子ちゃんのいる場所――黒く揺らめくその上から、油性マジックで真っ黒に塗りつぶした。ツンとするインクの匂いが鼻を刺す中、何度も、紙が毛羽立って破れそうになるほど強く塗りつぶした。あんな人外の異物が、さも人間の子どものように笑って残ることが、生理的にどうしても許せなかった。\nいっそ燃やしてしまおうかと思った。けれど、やめた。もし私がこれを捨てて、いつか歳をとって記憶が薄れてしまったら、「本当にあんなものが存在したのか」すら分からなくなってしまう気がしたからだ。アルバムはこのまま手元に残しておくことにする。`
  },
  {
    date: "1986年3月24日（月）",
    title: "卒園式",
    text: `卒園式が終わった。赤い玉を握りしめたまま迎えた式の間も、列の中に並んでいたのは輪郭のない黒いもやだった。名前を呼ばれたもやが「ああああああああああえええええええええええええ」と低く引き伸ばされた異様な声を上げているのに、他の先生たちは涙ぐみながら「立派になったね」と拍手をしてその頭を撫でていた。そのあまりの現実離れした光景に、私は式のあいだ中ずっと奥歯を噛み締めて寒気と吐き気を堪えていた。夕方にはまた誰も親の姿を見ないまま、あのもやは門の外へ溶けるように消えていった。もう二度と、この園へ来ることはないだろう。\n\nこれで終わると思っていた。あの子がいなくなれば、先生たちも元の優しい先生に戻るはずだと願っていた。\n――けれど、式が終わって片付けをしている職員室で、先生たちはまだうっとりしたような、どこか焦点の合わない顔で「来年度の新しい子たちにも、静子ちゃんが教えてくれた遊びを教えてあげなきゃね」と話し合っていた。\n\n全身の血の気が引いた。久世静子がいなくなっても、先生たちの歪んでしまった頭の中は、もう元には戻らないのだ。4月から入ってくる、あの子を知らない新しい子どもたちをこのまま放っておくわけにはいかない。せめて見届けなければいけない。`
  },
  {
    date: "1986年5月16日（金）",
    title: "二度目の保護者会と閉園宣言",
    text: `4月に入った新入園児たちは、先生たちが笑顔で奇妙な遊びや「くぜしずこちゃん」の話をするたび、理由もわからない気味悪さに怯えて次々と泣き出し、退園が相次いだ。子どもたちのほうが、大人よりもずっと敏感に、この園に染みついた異物感を本能で嗅ぎ取っていたのだと思う。\n\n今日の保護者会で、お父さんたちが園での異常な遊びのことや「くぜしずこってだれだ」と激しく追及した。それでも他の先生たちは笑顔のままだった。もう、この園をこのまま続けさせてはいけない。私は震える声で言った。\n「誠に申し訳ございません。私では手に負えないので今年度でこの保育園は閉園します。わたしがさせます」\n\nこれでいい。世間からどう責められても、保育士たちに問題があったと新聞に書かれても構わない。この歪んだ場所を終わらせなければならない。`
  },
  {
    date: "1986年6月30日（月）",
    title: "閉園・退職",
    text: `今日をもって朝霧沼保育園は閉園した。私も同時に退職した。新聞には「保育士たちの常軌を逸脱した行動」と書かれた。それでいい。あの存在のことを話したところで、誰にも信じてもらえないのだから。\n\nこの日誌と、霧見神社の赤い玉は、家の奥の誰にも見つからない場所へ鍵をかけて隠すことにする。もう保育園へ持ち歩くこともないのだから、組み紐は外して、神主さんから渡された元の玉だけの状態に戻してしまっておく。番号は、忘れたくなくて、忘れたい日――この園が終わった日にした。\n\nどうか、あのもやが二度と誰の前にも現れませんように。`
  }
];

/* ============================================================================
 * ドキュメント定義（2つ目の類似資料は個人ブログ、
 * オカルトサイトは他怪異も含むスレッド会話形式）
 * ============================================================================ */
const DOCUMENTS = {
  wiki_asagiri: {
    id: "wiki_asagiri",
    category: "Wikipedia",
    title: "朝霧沼保育園 - Wikipedia",
    url: "https://ja.wikipedia.org/wiki/朝霧沼保育園",
    snippet: "滋賀県朝霧市沼ノ辺町247番地に存在した私立保育園。1953年4月1日開園、1986年6月30日閉園。",
    render() {
      return `
        <div class="doc-paper-wiki">
          <h1>朝霧沼保育園</h1>
          <table class="wiki-infobox">
            <tr><th colspan="2" style="text-align:center;background:#dce4ef;">朝霧沼保育園</th></tr>
            <tr><th>所在地</th><td>〒520-0621 滋賀県朝霧市沼ノ辺町247番地</td></tr>
            <tr><th>設置者</th><td>社会福祉法人 朝霧福祉会</td></tr>
            <tr><th>開園</th><td>1953年（昭和28年）4月1日</td></tr>
            <tr><th>閉園</th><td><strong>1986年（昭和61年）6月30日</strong></td></tr>
            <tr><th>跡地</th><td>沼ノ辺町児童公園・地域倉庫</td></tr>
          </table>
          <p><strong>朝霧沼保育園</strong>（あさぎりぬまほいくえん）は、かつて滋賀県朝霧市沼ノ辺町に所在した私立の認可保育園である。近隣の朝霧沼のほとりに位置し、長年にわたり地域の幼児教育を担っていたが、1986年6月末をもって突如閉園した。</p>
          <h3>沿革</h3>
          <ul>
            <li>1953年（昭和28年）4月1日 - 朝霧沼保育園として開園。</li>
            <li>1968年（昭和43年） - 木造平屋園舎の一部を増築。</li>
            <li>1986年（昭和61年）5月 - 保護者との間で保育内容に関する深刻なトラブルが表面化。</li>
            <li>1986年（昭和61年）6月30日 - 園児の相次ぐ退園および運営継続困難により閉園（33年の歴史に幕）。</li>
          </ul>
          <h3>閉園の経緯</h3>
          <p>1986年春の新入園児受け入れ直後から、複数の保護者が「保育士らの言動が不気味」「不適切な遊びを指導している」と市へ相談し、退園が相次いだ。当時の地方紙報道によれば、園側は具体的な説明を行わないまま同年6月末での閉園を決定し、在籍していた職員も全員退職したとされる<sup>[1]</sup>。</p>
          <p style="font-size:0.8rem;color:#54595d;">[1] 「朝霧沼保育園 閉園 保育士たちに問題か」『滋賀新聞』1986年（昭和61年）6月24日付朝刊、社会面。</p>
        </div>
      `;
    }
  },

  news_shiga: {
    id: "news_shiga",
    category: "地方紙アーカイブ",
    title: "滋賀新聞（1986年6月24日）「朝霧沼保育園 閉園 保育士たちに問題か」",
    url: "https://archive.shiga-news.local/1986/0624/asagiri",
    snippet: "朝霧沼保育園が今月三十日をもって閉園。背景には保育士たちの常軌を逸脱した行動があったとみられる。",
    render() {
      const firstParagraph = "滋賀県朝霧市沼ノ辺町の私立・朝霧沼保育園（園児数・春時点で約四十人）が、今月三十日をもって閉園し、三十三年の歴史に幕を下ろすことが二十三日、関係者への取材で分かった。閉園の背景には、同園に勤務する保育士たちの常軌を逸脱した言動や、不適切な遊びの指導があったとみられている。";

      if (state.shigaNewsLoggedIn) {
        const memberLabel = state.shigaMemberId ? `（ID: ${escapeHtml(state.shigaMemberId)}）` : "";
        return `
          <div class="doc-paper-news">
            <div class="news-masthead">
              <span>滋 賀 新 聞</span>
              <span>昭和六十一年（1986年）六月二十四日</span>
            </div>
            <div class="news-member-bar">
              <span class="news-member-badge">● 滋賀新聞アーカイブ 会員ログイン中${memberLabel}</span>
              <span>全文閲覧可</span>
            </div>
            <h2 class="news-headline">朝霧沼保育園 閉園<br>保育士たちに問題か — 新入園児ら怯え退園相次ぐ</h2>
            ${renderAssetImg("news_shiga", "滋賀新聞 1986年6月24日 社会面切り抜き")}
            <p>${firstParagraph}</p>
            <p>市児童福祉課や保護者の話によると、今年四月に入園したばかりの園児の間で「先生が怖い」「変な遊びをさせられる」と登園を拒むケースが急増。五月に開かれた保護者会では、園での不気味な遊びなどを巡り保護者側から強い抗議が相次いだという。</p>
            <p>これに対し、一部の保育士らは「楽しい遊びを提案しているだけ」と終始笑顔で応答し、話し合いは平行線をたどった。会見や取材に対し園側は詳細を語っておらず、中堅女性保育士の一人が「園を閉める」と申し出た後、今月末の閉園とともに全職員が退職する見通しとなっている。</p>
          </div>
        `;
      }

      const mode = state.shigaNewsAuthMode === "register" ? "register" : "login";
      const hasAccount = Boolean(state.shigaMemberId && state.shigaMemberPass);
      const msgHtml = state.shigaAuthMsg
        ? `<div class="news-auth-msg ${state.shigaAuthMsgType === "error" ? "error" : "info"}">${escapeHtml(state.shigaAuthMsg)}</div>`
        : "";

      const formHtml = mode === "register"
        ? `
          <form class="news-auth-form" onsubmit="event.preventDefault(); submitShigaRegister();">
            <div class="news-auth-field">
              <label for="shiga-reg-id">新規登録するID</label>
              <input id="shiga-reg-id" class="news-auth-input" type="text" autocomplete="off" placeholder="お好きなIDを入力してください" />
            </div>
            <div class="news-auth-field">
              <label for="shiga-reg-pass">パスワード</label>
              <input id="shiga-reg-pass" class="news-auth-input" type="password" autocomplete="new-password" placeholder="お好きなパスワードを入力してください" />
            </div>
            <div class="news-auth-note">※登録後、同じID・パスワードでログインすると記事の全文が表示されます。</div>
            <div class="news-auth-actions">
              <button type="submit" class="news-auth-submit register-btn">新規登録する</button>
              <button type="button" class="news-auth-link" onclick="setShigaAuthMode('login')">すでにIDをお持ちの方（ログイン）</button>
            </div>
          </form>
        `
        : `
          <form class="news-auth-form" onsubmit="event.preventDefault(); submitShigaLogin();">
            <div class="news-auth-field">
              <label for="shiga-login-id">会員ID</label>
              <input id="shiga-login-id" class="news-auth-input" type="text" autocomplete="username" placeholder="登録したIDを入力" />
            </div>
            <div class="news-auth-field">
              <label for="shiga-login-pass">パスワード</label>
              <input id="shiga-login-pass" class="news-auth-input" type="password" autocomplete="current-password" placeholder="登録したパスワードを入力" />
            </div>
            <div class="news-auth-actions">
              <button type="submit" class="news-auth-submit">ログインして続きを読む</button>
              <button type="button" class="news-auth-link" onclick="setShigaAuthMode('register')">${hasAccount ? "新規登録をやり直す" : "初めての方はこちら（新規登録）"}</button>
            </div>
          </form>
        `;

      return `
        <div class="doc-paper-news">
          <div class="news-masthead">
            <span>滋 賀 新 聞</span>
            <span>昭和六十一年（1986年）六月二十四日</span>
          </div>
          <h2 class="news-headline">朝霧沼保育園 閉園<br>保育士たちに問題か — 新入園児ら怯え退園相次ぐ</h2>
          ${renderAssetImg("news_shiga", "滋賀新聞 1986年6月24日 社会面切り抜き")}
          <div class="news-preview-clamp">
            <p>${firstParagraph}</p>
            <div class="news-preview-fade"></div>
          </div>
          <div class="news-paywall-card">
            <div class="news-paywall-badge">会員限定アーカイブ記事</div>
            <h3 class="news-paywall-title">続きを読まれる方はログインしてください</h3>
            <p class="news-paywall-sub">この記事の全文を読むには、滋賀新聞オンラインアーカイブへのログインが必要です。アカウントをお持ちでない方は「新規登録」からIDとパスワードを登録してください。</p>
            <div class="news-auth-tabs">
              <button type="button" class="news-auth-tab ${mode === "login" ? "active" : ""}" onclick="setShigaAuthMode('login')">ログイン</button>
              <button type="button" class="news-auth-tab ${mode === "register" ? "active" : ""}" onclick="setShigaAuthMode('register')">新規登録</button>
            </div>
            ${msgHtml}
            ${formHtml}
          </div>
        </div>
      `;
    }
  },

  news_shizuoka: {
    id: "news_shizuoka",
    category: "地方紙アーカイブ",
    title: "静岡日報（1989年10月19日）「かざみ森保育園、引責廃園へ」",
    url: "https://archive.shizuoka-nippo.local/1989/1019/kazamimori",
    snippet: "静岡県風見市のかざみ森保育園で園児4人が救急搬送。異常な「首ひねり体操」を放置か。",
    render() {
      return `
        <div class="doc-paper-news">
          <div class="news-masthead">
            <span>静 岡 日 報</span>
            <span>平成元年（1989年）十月十九日 社会面</span>
          </div>
          <h2 class="news-headline">かざみ森保育園、引責廃園へ<br>園児4人救急搬送 — 異常な「首ひねり体操」放置か</h2>
          ${renderAssetImg("news_shizuoka", "静岡日報 1989年10月19日 記事")}
          <p>静岡県風見市の私立「かざみ森保育園」で先月、年長クラスの園児四人が首や肩の激痛を訴えて救急搬送されていたことが分かった。園児らは保育室内で流行していた「首ひねり体操」と呼ばれる遊びを真似て負傷したとみられるが、現場にいた保育士らは異常を認識しておらず、園は今月末での引責廃園を決めた。</p>
          <p>途中着任したばかりの若手保育士が異常に気づき消防へ通報したものの、ベテラン職員や在園児の保護者の多くは「とても楽しい体操だった」「みんな笑顔でやっていた」と証言しており、市や警察の聞き取りでも経緯が噛み合っていない。なお、最初にこの遊びを始めたとされる転入女児の在籍記録は確認できなかった。</p>
        </div>
      `;
    }
  },

  blog_hyogo: {
    id: "blog_hyogo",
    category: "個人ブログ",
    title: "古新聞と地方の妙な話「平成6年の兵庫日報『ことがおか中央保育園』の記事を読み返して」",
    url: "https://koushinbun-memo.blog.local/entry/2006/08/19",
    snippet: "1994年の兵庫日報の記事について個人の見解をまとめた雑記。ネット上で囁かれる『縒児』という言葉にも言及。",
    render() {
      return `
        <div class="doc-paper-blog">
          <div class="blog-site-head">
            <div class="blog-site-name">古新聞と地方の妙な話</div>
            <div class="blog-site-desc">図書館の縮刷版で見つけた、ちょっと腑に落ちない昔の地方紙記事を勝手に考察する個人ブログ</div>
          </div>
          <div class="blog-post-date">2006-08-19 22:14 ／ カテゴリ：地方紙メモ</div>
          <h2 class="blog-post-title">平成6年の兵庫日報「市立ことがおか中央保育園、管理不備で園長訓告」を読み返して</h2>

          <p>先日、県立図書館のマイクロフィルムで平成6年（1994年）11月12日付の『兵庫日報』を見ていたとき、地域社会面の隅に載っていた小さな記事がどうにも頭から離れなくなった。</p>

          ${renderAssetImg("news_hyogo", "図書館で複写した平成6年11月12日付 兵庫日報の記事")}

          <div class="blog-quote">
            <strong>【記事の要約】</strong><br>
            兵庫県琴ヶ丘市の「市立ことがおか中央保育園」で、他園から一時応援に入った臨時保育士が「年長児の一人が自分の指を外して粘土工作に混ぜているのに、職員全員が拍手している」と市役所へ通報。市は管理体制の不備として園長を訓告処分としたが、鑑定では工作物に異常は認められず、園児も職員も「ごく普通の粘土遊びだった」と証言した。通報した応援保育士は「強い過労による見間違い・誤認」と結論づけられ、直後に退職した。
          </div>

          <p>一見すると「疲れていた臨時職員の早とちり」で片付きそうな話なのだが、私が引っかかったのはその後の推移だ。当時の市議会だよりや統廃合の記録を追ってみると、この騒動の<strong>翌春以降、同園では新入園児の理由不明の退園が相次ぎ、数年後にひっそりと閉園</strong>している。</p>

          <p>単なる臨時保育士一人の見間違いだったのなら、なぜ翌年に入ってきた新しい子どもたちが揃って園を嫌がるようになったのか。以前ブログで取り上げた平成元年の静岡の保育園（かざみ森保育園）の廃園騒動とも、妙に構図が似ている気がしてならない。どちらも「途中から来た職員」だけが異常を訴え、中にいた大人たちは終始笑顔で「楽しかった」と口を揃えているのだ。</p>

          <p>少し気になってネットのオカルト系の掲示板を覗いてみたところ、こういう「園の中に馴染んで周囲の感覚をおかしくする子どもの噂」を<strong>「縒児（よじりご）」</strong>と呼んで語り合っている書き込みを見かけた。もちろん都市伝説の類いだろうが、縮刷版の文章だけでは説明がつかない不気味さが残る一件である。</p>
        </div>
      `;
    }
  },

  occult_thread: {
    id: "occult_thread",
    category: "匿名掲示板ログ",
    title: "【学校・園】小さい頃に見た変な話・不思議な出来事語るスレ Part.14",
    url: "https://occult-bbs.local/test/read.cgi/occ/1223991042/",
    snippet: "学校や保育園にまつわる体験談・噂を語り合うスレッド。複数の話題の中で『縒児』についても触れられている。",
    render() {
      const posts = [
        {
          num: 1, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:08:11 ID:k9aT2x0P",
          body: "保育園とか小学校の頃に見た変な出来事とか、地元で噂になってた話とか淡々と語るスレ。\n釣りでも体験談でもどうぞ。\n\n前スレ：小さい頃に見た変な話 Part.13"
        },
        {
          num: 2, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:14:32 ID:mP4nQ1wS",
          body: ">>1 乙\nうちの小学校、放課後に旧校舎の階段を数えると1段増えてるって噂あったな。\n13段目で後ろから小さい声で「じゅうさん」って言われるやつ。"
        },
        {
          num: 3, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:19:05 ID:R7vL8bK2",
          body: ">>2 階段増える系は全国どこでもあるよなｗ\n俺が通ってた保育園はお昼寝室の天井のシミが日によって人の横顔に見えるって話があった。\n真下で寝た子だけ同じ夢見るとか。"
        },
        {
          num: 4, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:26:40 ID:cE2yH5nM",
          body: "うちは名簿ネタだわ。出席番号の一番最後に誰も知らない名前が印字されてたけど、\n担任もクラスメイトも「ずっと休んでる子」で納得してて、卒業してから誰も顔知らないことに気づいた。"
        },
        {
          num: 5, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:35:18 ID:xQ8jD3pL",
          body: "保育園の話で思い出したんだけど、前に古い地方紙の記事調べてた時に変なの見つけたわ。\n園児が首ひねる変な体操して救急搬送されたのに、ベテランの先生も親も「楽しい体操だった」って証言してたやつ。\n結局その園すぐ潰れたらしい。"
        },
        {
          num: 6, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:39:52 ID:V4tK9sA1",
          body: ">>5 あー、それ静岡のかざみ森じゃね？ 兵庫でも似たようなのあったよな。\n粘土に自分の指外して混ぜてるのに職員が拍手してたって通報した臨時保育士が、頭おかしい扱いされたやつ。"
        },
        {
          num: 7, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:44:10 ID:zN1wF6rT",
          body: ">>5 >>6\nそれ、昔この板で『縒児（よじりご）』って呼ばれてた話に似てないか？"
        },
        {
          num: 8, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:47:03 ID:xQ8jD3pL",
          body: ">>7 よじりご？ 初めて聞いた。どういう話？"
        },
        {
          num: 9, name: "本当にあった怖い名無し", date: "2008/10/14(火) 21:55:27 ID:zN1wF6rT",
          body: ">>8 だいぶ前の過去ログで見ただけだからうろ覚えだけどな。\n普通の子どもの姿で保育園とか幼稚園みたいな閉じた集団に紛れ込むやつがいるらしい。\n人間の身体じゃあり得ないような不気味な振る舞いを「楽しい遊び」として広めるんだけど、\n同じ空間で毎日関わってる子どもも先生も、じわじわ感覚がおかしくなって違和感を持たなくなるんだと。やることは園によって全然違うらしい。"
        },
        {
          num: 10, name: "本当にあった怖い名無し", date: "2008/10/14(火) 22:01:49 ID:mP4nQ1wS",
          body: ">>9 うわ気持ち悪っ。\n前に別のスレで見た話だと、お絵描きの時間に「顔を畳むあそび」とか言い出して、\n園児たちが鏡を見ながら自分の頬を折り紙みたいに折り曲げようとしてたのに、先生は「上手に折れたね」って褒めてたってのがあったな。\n家に帰った子がずっと「顔の折り目が戻らない」って泣いてたらしい。"
        },
        {
          num: 11, name: "本当にあった怖い名無し", date: "2008/10/14(火) 22:06:15 ID:zN1wF6rT",
          body: ">>9の続き。\n怖いのが、気づけるのが「長期入院から戻った先生」とか「途中から応援に来た人」とか「見学者」みたいに、外から来た目だけらしいんだよな。\nでも中の人間はみんな普通に笑顔で「いい遊びです」って庇うから、気づいた側が孤立して終わり。"
        },
        {
          num: 12, name: "本当にあった怖い名無し", date: "2008/10/14(火) 22:11:38 ID:V4tK9sA1",
          body: ">>11 しかもそいつが卒園とかでいなくなった後も、残された先生たちの歪みは元に戻らないって話だったよな。\nそれで次の年に入ってきた新入園児が「なんかこの園の先生おかしい」って怖がってどんどん辞めて、静かに閉園するパターンが多いとか。"
        },
        {
          num: 13, name: "本当にあった怖い名無し", date: "2008/10/14(火) 22:16:04 ID:R7vL8bK2",
          body: ">>12 よく出来てるけど普通に作り話だろｗ\nただの集団ヒステリーとか虐待隠蔽をオカルトっぽく脚色してるだけじゃね？"
        },
        {
          num: 14, name: "本当にあった怖い名無し", date: "2008/10/14(火) 22:22:50 ID:cE2yH5nM",
          body: ">>13 まあね。でも「中にいると気づけなくて、外から来た人だけ異変に気づく」って構図はリアルで嫌だな。"
        },
        {
          num: 15, name: "本当にあった怖い名無し", date: "2008/10/14(火) 22:31:19 ID:hB6kW2dE",
          body: "話題戻すけど、うちの小学校の音楽室、誰もいない放課後にメトロノームが勝手に鳴ってたことあるわ。\n止めに行ったらちょうど自分の脈拍と同じテンポになってて走って逃げた。"
        },
        {
          num: 16, name: "本当にあった怖い名無し", date: "2008/10/14(火) 22:38:44 ID:pL9sM4cX",
          body: ">>15 音楽室系は定番だけどメトロノームは怖いな。\nうちは晴れてる日に園門の外で青い傘さして立ってる人に手を振ると、帰り道がわからなくなるって噂があった。"
        }
      ];

      return `
        <div class="doc-paper-thread">
          <div class="thread-board-bar">オカルト超常現象＠過去ログ倉庫 ＞ スレッド表示</div>
          <h2 class="thread-title">【学校・園】小さい頃に見た変な話・不思議な出来事語るスレ Part.14</h2>
          ${posts
            .map(
              (p) => `
            <div class="thread-post">
              <div class="thread-post-head">
                <strong>${p.num}</strong> ：<span class="thread-name">${escapeHtml(p.name)}</span>：${escapeHtml(p.date)}
              </div>
              <div class="thread-body">${escapeHtml(p.body).replace(/&gt;&gt;(\d+)/g, '<span class="thread-anchor">&gt;&gt;$1</span>')}</div>
            </div>
          `
            )
            .join("")}
        </div>
      `;
    }
  },

  blog_math_prize: {
    id: "blog_math_prize",
    category: "個人ブログ",
    title: "数理の備忘録「『賞品は全10問解くと分かる』謎の数学サイト、賞品が気になるので頑張って解いてみた」",
    url: "https://math-student-memo.blog.local/entry/2026/12/28",
    snippet: "賞品が気になって全10問の数学問題を数か月かけて自力で解き切った大学生の記録。10問の答えと解説つき。",
    render() {
      const items = [
        {
          num: 1,
          ans: "712/375",
          topic: "3階線形常微分方程式（デルタ関数・超関数微分）",
          exp: "t &lt; 0 で y(t) ≡ 0 なので片側ラプラス変換をとると、(s<sup>3</sup> + 7s<sup>2</sup> + 14s + 8)Y(s) = 13 − 7s + 19e<sup>−s ln 2</sup>。左辺は (s + 1)(s + 2)(s + 4) と因数分解できる。部分分数分解すると (13 − 7s)/{(s+1)(s+2)(s+4)} = 20/{3(s+1)} − 27/{2(s+2)} + 41/{6(s+4)}、19/{(s+1)(s+2)(s+4)} = 19/{3(s+1)} − 19/{2(s+2)} + 19/{6(s+4)}。逆変換して t = ln 5（e<sup>−t</sup> = 1/5、e<sup>−(t−ln 2)</sup> = 2/5）を代入すると、1508/1875 + 684/625 = 712/375。",
          memo: "最初から δ'(t) が出てきて符号を2回ミスった。ラプラス変換で s を掛けるときに初期値 0 を確認するのが肝。"
        },
        {
          num: 2,
          ans: "89/216",
          topic: "複素解析・留数定理（3位の極を含む実広義積分）",
          exp: "上半平面の極は z = i（3位の極）と z = 2i（1位の極）。それぞれ留数を計算すると、Res(f, 2i) = (16 − 20 + 3)/{(−3)<sup>3</sup>・4i} = −i/108。また z = i は 1/2!・d<sup>2</sup>/dz<sup>2</sup>[(z<sup>4</sup>+5z<sup>2</sup>+3)/{(z+i)<sup>3</sup>(z<sup>2</sup>+4)}]|<sub>z=i</sub> を丁寧に展開して計算すると Res(f, i) = −85i/432。よって I = 2πi(−85i/432 − i/108) = (89/216)π。",
          memo: "3位の極の2階微分で計算用紙を3枚潰した。結局 z = i + w と置換してテイラー展開で w<sup>2</sup> の係数を見る方が速かった。"
        },
        {
          num: 3,
          ans: "-347/29",
          topic: "関数解析・フレドホルム第2種積分方程式（退化核）",
          exp: "c<sub>1</sub> = ∫<sub>0</sub><sup>1</sup> t u(t) dt、c<sub>2</sub> = ∫<sub>0</sub><sup>1</sup> t<sup>2</sup> u(t) dt とおくと u(x) = x + 1 + 2c<sub>1</sub>x + 3c<sub>2</sub>x<sup>2</sup>。これを c<sub>1</sub>, c<sub>2</sub> の定義式に戻して積分すると、c<sub>1</sub> = 5/6 + (2/3)c<sub>1</sub> + (3/4)c<sub>2</sub>、c<sub>2</sub> = 7/12 + (1/2)c<sub>1</sub> + (3/5)c<sub>2</sub>。整理して 4c<sub>1</sub> − 9c<sub>2</sub> = 10、−30c<sub>1</sub> + 24c<sub>2</sub> = 35 を解くと c<sub>1</sub> = −185/58、c<sub>2</sub> = −220/87。よって u(1) = 2 + 2c<sub>1</sub> + 3c<sub>2</sub> = −347/29。",
          memo: "核が分離できるタイプだと気づけば連立一次方程式に落ちるのに、最初ノイマン級数を書き始めて迷子になった。"
        },
        {
          num: 4,
          ans: "12/5,-14/15,31/15",
          topic: "線形代数・連続時間リアプノフ方程式 AᵀP + PA = −Q",
          exp: "P は対称行列なので独立な成分は p<sub>11</sub>, p<sub>12</sub>, p<sub>22</sub> の3つ。A<sup>T</sup>P + PA = −Q を成分ごとに書き下すと、−4p<sub>11</sub> − 6p<sub>12</sub> = −4、p<sub>11</sub> − 3p<sub>12</sub> − 3p<sub>22</sub> = −1、2p<sub>12</sub> − 2p<sub>22</sub> = −6。第3式から p<sub>22</sub> = p<sub>12</sub> + 3、第1式から p<sub>11</sub> = 1 − (3/2)p<sub>12</sub> を第2式に代入すると −(15/2)p<sub>12</sub> = 7 より p<sub>12</sub> = −14/15。これより p<sub>11</sub> = 12/5、p<sub>22</sub> = 31/15。",
          memo: "制御工学の講義ノートを引っ張り出して検算。A の固有値の実部が負なので正定値対称解が一意に決まる。"
        },
        {
          num: 5,
          ans: "67/3000",
          topic: "フーリエ解析・ソボレフ空間 H¹(ℝ) ノルム",
          exp: "方程式 (4 − d<sup>2</sup>/dx<sup>2</sup>)u = e<sup>−3|x|</sup> を偶関数かつ減衰条件のもとで x &gt; 0 で解くと、特解 −(1/5)e<sup>−3x</sup> と同次解 B e<sup>−2x</sup> の和になり、x = 0 での滑らかさ u'(0+) = 0 から B = 3/10。よって u(x) = (3/10)e<sup>−2|x|</sup> − (1/5)e<sup>−3|x|</sup>。これより ‖u‖<sub>L²</sub><sup>2</sup> = 2∫<sub>0</sub><sup>∞</sup> u(x)<sup>2</sup> dx = 31/3000、‖u'‖<sub>L²</sub><sup>2</sup> = 2∫<sub>0</sub><sup>∞</sup> u'(x)<sup>2</sup> dx = 3/250。和をとって ‖u‖<sub>H¹</sub><sup>2</sup> = 31/3000 + 36/3000 = 67/3000（フーリエ変換とパーセバルの等式でも一致）。",
          memo: "フーリエ変換の 2π の係数ズレで1週間悩んだ。実空間で直接 u(x) を求めて検算してようやく通った。"
        },
        {
          num: 6,
          ans: "820/243",
          topic: "確率過程・伊藤の補題 / ディンキン公式（脱出時刻の分散）",
          exp: "u(x) = E<sub>x</sub>[τ] は (1/2)u'' = −1、u(−1) = u(2) = 0 を満たすので u(x) = (x + 1)(2 − x)。また 2次モーメント v(x) = E<sub>x</sub>[τ<sup>2</sup>] はマルチンゲール t<sup>2</sup> + 2tu(W<sub>t</sub>) + v(W<sub>t</sub>) より (1/2)v'' = −2u(x)、v(−1) = v(2) = 0 を満たす。これを積分して境界条件を合わせると v(x) = (1/3)x<sup>4</sup> − (2/3)x<sup>3</sup> − 4x<sup>2</sup> + (13/3)x + 22/3。x = 1/3 を代入すると u(1/3) = 20/9、v(1/3) = 2020/243 となり、Var(τ) = 2020/243 − 400/81 = 820/243。",
          memo: "2次モーメントをそのまま答えて不正解連発。「分散」だと気づいて (20/9)² を引いたら通った。問題文はよく読もう。"
        },
        {
          num: 7,
          ans: "25751/700",
          topic: "変分法・高階オイラー＝ポアソン方程式",
          exp: "被積分関数 L(x, y, y'') = (y'')<sup>2</sup> + 12xy に対するオイラー＝ポアソン方程式 ∂L/∂y + d<sup>2</sup>/dx<sup>2</sup>(∂L/∂y'') = 0 より 12x + 2y<sup>(4)</sup> = 0、すなわち y<sup>(4)</sup> = −6x。4回積分して y(x) = −x<sup>5</sup>/20 + c<sub>3</sub>x<sup>3</sup> + c<sub>2</sub>x<sup>2</sup> + c<sub>1</sub>x + c<sub>0</sub>。4つの境界条件 y(0)=0, y'(0)=1, y(1)=2, y'(1)=0 を解くと y(x) = −x<sup>5</sup>/20 − (57/20)x<sup>3</sup> + (39/10)x<sup>2</sup> + x。これを J[y] に代入すると ∫<sub>0</sub><sup>1</sup> (y'')<sup>2</sup> dx = 19609/700、∫<sub>0</sub><sup>1</sup> 12xy dx = 3071/350 より最小値 25751/700。",
          memo: "分母700の通分が手計算地獄すぎてここで半月放置した。気合いで部分積分も使って二重検算した。"
        },
        {
          num: 8,
          ans: "359/216",
          topic: "偏微分方程式・3次元ラプラス方程式と球面調和関数",
          exp: "境界値をルジャンドル多項式 P<sub>l</sub>(cos θ) と球面調和関数に分解すると、5cos<sup>3</sup>θ − 3cos<sup>2</sup>θ + 2 = 2P<sub>3</sub>(cos θ) − 2P<sub>2</sub>(cos θ) + 3P<sub>1</sub>(cos θ) + P<sub>0</sub>(cos θ)。また sin<sup>2</sup>θ cos 2φ は l = 2 の球面調和関数なので、単位球内の調和解は u(r, θ, φ) = 1 + 3r P<sub>1</sub>(cos θ) + r<sup>2</sup>(−2P<sub>2</sub>(cos θ) + 4sin<sup>2</sup>θ cos 2φ) + 2r<sup>3</sup> P<sub>3</sub>(cos θ)。r = 1/3, θ = π/3, φ = π/6 を代入すると P<sub>1</sub>(1/2) = 1/2, P<sub>2</sub>(1/2) = −1/8, P<sub>3</sub>(1/2) = −7/16、sin<sup>2</sup>θ cos 2φ = 3/8 より u = 1 + 1/2 + (1/9)(1/4 + 3/2) + (2/27)(−7/16) = 359/216。",
          memo: "デカルト座標の調和多項式に書き直しても検算できた。球面調和関数の次数を揃えるのが気持ちいい問題。"
        },
        {
          num: 9,
          ans: "280832",
          topic: "有限群論・バーンサイドの補題（正十二面体の回転群 A₅）",
          exp: "正十二面体の回転群 A<sub>5</sub>（位数60）の12面への作用を巡回置換型で分類すると、恒等元（1個）：サイクル数12、面を通る軸の5回回転（6軸×4 = 24個）：固定面2＋5サイクル2でサイクル数4、頂点を通る軸の3回回転（10軸×2 = 20個）：3サイクル4でサイクル数4、辺の中点を通る軸の2回回転（15軸×1 = 15個）：2サイクル6でサイクル数6。バーンサイドの補題より (4<sup>12</sup> + 24·4<sup>4</sup> + 20·4<sup>4</sup> + 15·4<sup>6</sup>) / 60 = (16777216 + 6144 + 5120 + 61440) / 60 = 16849920 / 60 = 280832。",
          memo: "大学の空き教室で正十二面体の模型を眺めながら軸を数えた。2色の場合 96 になるのを思い出して検算に成功。"
        },
        {
          num: 10,
          ans: "-137/78",
          topic: "微分幾何学・共形リーマン計量とガウス曲率",
          exp: "f(x, y) = 2 + x<sup>2</sup> + xy + 3y<sup>2</sup> とおくと ds<sup>2</sup> = e<sup>2φ</sup>(dx<sup>2</sup> + dy<sup>2</sup>) で φ = −(1/2)ln f。共形計量のガウス曲率公式 K = −e<sup>−2φ</sup> Δφ を展開すると K = {f·Δf − (f<sub>x</sub><sup>2</sup> + f<sub>y</sub><sup>2</sup>)} / (2f)。ここで f<sub>x</sub> = 2x + y, f<sub>y</sub> = x + 6y, Δf = f<sub>xx</sub> + f<sub>yy</sub> = 2 + 6 = 8。点 (2, 3) で f = 39, f<sub>x</sub> = 7, f<sub>y</sub> = 20 なので、K(2, 3) = (39×8 − 49 − 400) / (2×39) = −137/78。",
          memo: "最後の最後で公式のマイナス符号を付け忘れて1回弾かれた。クリストッフェル記号からも検算してついに完走！"
        }
      ];

      const listHtml = items.map((it) => `
        <div class="math-ans-item">
          <div class="math-ans-row">
            <div class="math-ans-left">
              <span class="math-ans-num">第${it.num}問</span>
              <code class="math-ans-val">${it.ans}</code>
            </div>
            <button type="button" class="math-exp-toggle" onclick="toggleMathExp(${it.num}, this)" aria-expanded="false">解説 ▾</button>
          </div>
          <div id="math-exp-${it.num}" class="math-exp-panel">
            <div class="math-exp-topic">【${it.topic}】</div>
            <div>${it.exp}</div>
            <div class="math-exp-memo">※メモ：${it.memo}</div>
          </div>
        </div>
      `).join("");

      return `
        <div class="doc-paper-blog">
          <div class="blog-site-head">
            <div class="blog-site-name">数理の備忘録 ― とある数学科生の雑記</div>
            <div class="blog-site-desc">大学数学科のゼミや講義の合間に解いた問題・日々のどうでもいい記録</div>
          </div>
          <div class="blog-post-date">2026-12-28 03:42 ／ カテゴリ：雑記・数学メモ</div>
          <h2 class="blog-post-title">「賞品は全10問解くと分かる」謎の数学サイト、賞品が気になるので頑張って解いてみた</h2>

          <p>10月の初めごろ、ネットの隅で見かけた妙なページに引っかかってしまった。ページの上には「賞品は全10問すべてを解き終えると分かります」とだけ書いてあり、下には大学院入試か専門ゼミかというレベルの数学の問題が並んでいる。</p>

          <p>「まあ数学科だし、賞品が気になるので頑張って解いてみるか」と軽い気持ちで始めたのが運の尽きだった。1問目のデルタ関数の微分からいきなり計算ミスを連発し、2問目の3位の極の留数でノートが真っ黒になり、中盤のソボレフ空間や確率過程のあたりで秋学期のレポートとゼミ発表が重なって完全に停滞。図書館で微分幾何や関数解析の教科書を引っ張り出し、合間合間にちまちま解き直して、結局10問すべて解き終わるまでに<strong>約3か月</strong>もかかってしまった。</p>

          <p>せっかくなので、未来の自分の備忘録も兼ねて全10問の答えと簡単な解説をここにまとめておく（各答えの右のボタンから解説を開けます）。</p>

          <div class="math-ans-list">
            ${listHtml}
          </div>

          <p>――そして先ほど、深夜3時半すぎ。最後の10問目の答えを打ち込んで、ついに全問正解の画面が開き、念願の賞品が何なのか分かった。</p>

          <p>3か月弱の苦労と積み上がった計算用紙の山を思い返しながら画面を見つめた結果、正直なところ<strong>何とも言えない気持ちになった</strong>。</p>

          <p>いや、美味しいとは思うんだけどね。もう寝ます。</p>
        </div>
      `;
    }
  },

  medical_receipt: {
    id: "medical_receipt",
    category: "のぶよ宅で発見",
    title: "朝霧市民病院 入院診療費領収書・退院証明書（1985年）",
    url: "item://nobuyo_house/medical_receipt",
    snippet: "昭和60年（1985年）5月12日〜12月2日までの入院記録。",
    render() {
      return `
        <div class="doc-paper-news" style="background:#f5f2ea;">
          <div class="news-masthead">
            <span>朝 霧 市 民 病 院</span>
            <span>退院証明書・入院診療費領収書（写）</span>
          </div>
          <table class="contact-table" style="margin:12px 0;">
            <tr><th style="width:30%;">患者氏名</th><td>のぶよ（当時39歳）</td></tr>
            <tr><th>入院期間</th><td><strong>昭和60年（1985年）5月12日 〜 昭和60年（1985年）12月2日</strong></td></tr>
            <tr><th>備考</th><td>療養のため入院。12月初旬より職場復帰許可。</td></tr>
          </table>
        </div>
      `;
    }
  }
};

/* ============================================================================
 * ユーティリティ & 1吹き出しずつクリック進行エンジン
 * ============================================================================ */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeText(q) {
  return String(q || "").trim().toLowerCase().replace(/[\s　\-ー－]/g, "");
}

function renderAssetImg(key, caption = "") {
  const asset = ASSETS[key] || { src: "", desc: key };
  const cap = caption || asset.desc;

  return `
    <figure class="asset-figure">
      <div class="album-hotspot-wrap">
        <img
          src="${escapeHtml(asset.src)}"
          alt="${escapeHtml(asset.desc)}"
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
        />
        <div class="asset-placeholder" style="display:none;">
          <span class="ph-key">${escapeHtml(asset.src)}</span>
          <span class="ph-desc">${escapeHtml(asset.desc)}</span>
          <span style="font-size:0.7rem;color:#7e8594;">（※画像を配置するとここに表示されます）</span>
        </div>
      </div>
      ${cap ? `<figcaption class="asset-caption">${escapeHtml(cap)}</figcaption>` : ""}
    </figure>
  `;
}

function mobileBackStoryButton() {
  return `
    <div class="mobile-back-story">
      <button class="btn-secondary" style="font-size:0.75rem;padding:4px 10px;" onclick="setMobileView('story')">← 物語ページへ戻る</button>
    </div>
  `;
}

function scrollToolToTop() {
  const tb = document.getElementById("tool-body");
  if (tb) tb.scrollTop = 0;
  window.scrollTo(0, 0);
  if (document.documentElement) document.documentElement.scrollTop = 0;
  if (document.body) document.body.scrollTop = 0;
  requestAnimationFrame(() => {
    const tb2 = document.getElementById("tool-body");
    if (tb2) tb2.scrollTop = 0;
    window.scrollTo(0, 0);
  });
}

function renderStoryLinkBanner(sourceKey) {
  const gid = state.sourceGroupMap && state.sourceGroupMap[sourceKey];
  if (!gid) return "";
  const isFresh = state.freshUpdatedKey === sourceKey;
  return `
    <div class="story-link-banner ${isFresh ? "new-update" : ""}">
      <span>${isFresh ? "一通り確認できました。物語ページで内容を整理しましょう。" : "この資料の整理が物語ページに残っています。"}</span>
      <button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="jumpToStoryGroup(${gid})">${isFresh ? "物語へ戻って整理する →" : "該当箇所を見る"}</button>
    </div>
  `;
}

function hasUnsolvedInlineKw() {
  return state.logs.some((item) => item.kind === "inline_kw" && !item.solved);
}

// 1つ以上のストーリー要素をキューへ積む。待機がなければ最初の1吹き出しだけ即表示する
function queueStory(sourceDef, entries) {
  const hadPending = state.pendingLogs.length > 0;
  const blockedByKw = hasUnsolvedInlineKw();

  if (sourceDef) {
    const existingGid = state.sourceGroupMap[sourceDef.key];
    if (state.activeSourceKey !== sourceDef.key) {
      const groupId = existingGid || state.nextGroupId++;
      state.activeSourceKey = sourceDef.key;
      state.sourceGroupMap[sourceDef.key] = groupId;
      state.freshUpdatedKey = sourceDef.key;
      state.lastSourceInfo = {
        sourceKey: sourceDef.key,
        cat: sourceDef.cat,
        catLabel: sourceDef.catLabel,
        label: sourceDef.label,
        jump: sourceDef.jump || null,
        groupId
      };
      state.pendingLogs.push({
        kind: "source",
        groupId,
        sourceKey: sourceDef.key,
        cat: sourceDef.cat,
        catLabel: sourceDef.catLabel,
        label: sourceDef.label,
        jump: sourceDef.jump || null
      });
    } else {
      state.freshUpdatedKey = sourceDef.key;
    }
  }

  for (const e of entries) {
    state.pendingLogs.push(e);
  }

  if (state.toolsUnlocked && state.mobileView === "tool") {
    state.mobileStoryUnread = true;
  }

  if (!hadPending && !blockedByKw) {
    revealNextBubble(true);
  } else {
    renderLogs();
    updateNavs();
    saveGame();
  }
}

let _mainTitleShowing = false;
let _mainTitleTimers = [];

function clearMainTitleTimers() {
  _mainTitleTimers.forEach((id) => clearTimeout(id));
  _mainTitleTimers = [];
}

function confirmMainTitleAndResume() {
  if (!_mainTitleShowing) return;
  const ov = document.getElementById("main-title-overlay");
  const btn = document.getElementById("btn-main-title-continue");
  if (btn) btn.disabled = true;

  SFX.titleTransitionDark();

  // ボタンを押したタイミングで本タイトル確定＆画面テーマを黒（ダーク）へ切り替え
  state.mainTitlePending = false;
  state.mainTitleRevealed = true;
  syncAppTitle();
  updateNavs();
  renderToolBody();
  saveGame();

  if (!ov) {
    _mainTitleShowing = false;
    if (state.pendingLogs.length > 0 && !hasUnsolvedInlineKw()) {
      revealNextBubble(true);
    }
    return;
  }

  clearMainTitleTimers();
  ov.classList.add("fading");
  const tEnd = setTimeout(() => {
    ov.classList.remove("open", "visible", "fading");
    ov.setAttribute("aria-hidden", "true");
    if (btn) btn.disabled = false;
    _mainTitleShowing = false;
    if (state.pendingLogs.length > 0 && !hasUnsolvedInlineKw()) {
      revealNextBubble(true);
    }
  }, 900);
  _mainTitleTimers.push(tEnd);
}

function showMainTitleCard(silentAudio = false) {
  const ov = document.getElementById("main-title-overlay");
  const btn = document.getElementById("btn-main-title-continue");
  state.mainTitlePending = true;
  saveGame();

  if (!ov) {
    state.mainTitlePending = false;
    state.mainTitleRevealed = true;
    syncAppTitle();
    updateNavs();
    if (state.pendingLogs.length > 0) revealNextBubble(true);
    return;
  }

  clearMainTitleTimers();
  _mainTitleShowing = true;
  if (btn) btn.disabled = false;
  if (!silentAudio) SFX.inspectionStartChime();

  ov.classList.remove("visible", "fading");
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  void ov.offsetWidth;
  ov.classList.add("visible");
}

function syncAppTitle() {
  const darkTheme = Boolean(state.mainTitleRevealed);
  document.body.setAttribute("data-theme", darkTheme ? "dark" : "light");
  const titleText = darkTheme ? "朝霧沼保育園 調査記録" : "こたつと、古いアルバム";
  document.title = titleText;
  const brandEl = document.getElementById("app-brand");
  if (brandEl) brandEl.textContent = titleText;
}


/* ============================================================================
 * ストーリー挿入ムービー 全画面再生コントローラ（帰路の林道＆12/24ディスク映像）
 * ============================================================================ */
let _returnVideoPlaying = false;
let _returnVideoIsReplay = false;
let _returnVideoMode = "return"; // "return" | "disc1224"
let _returnVideoTimers = [];
let _returnVideoFinishing = false;

function clearReturnVideoTimers() {
  _returnVideoTimers.forEach((id) => clearTimeout(id));
  _returnVideoTimers = [];
}

function getVideoAssetSources(assetKey) {
  const a = ASSETS[assetKey];
  if (!a) return [];
  const list = [a.src];
  if (Array.isArray(a.fallbackSrcs)) {
    for (const s of a.fallbackSrcs) {
      if (s && !list.includes(s)) list.push(s);
    }
  } else if (a.fallbackSrc && !list.includes(a.fallbackSrc)) {
    list.push(a.fallbackSrc);
  }
  return list;
}

function preloadReturnForestVideo() {
  const videoEl = document.getElementById("story-video-player");
  if (!videoEl || _returnVideoPlaying) return;
  if (videoEl.dataset.loadedKey === "video_return_forest" && videoEl.dataset.loadedOk === "1") return;
  const sources = getVideoAssetSources("video_return_forest");
  if (!sources.length) return;
  let idx = 0;
  videoEl.dataset.loadedKey = "video_return_forest";
  videoEl.dataset.loadedOk = "0";
  videoEl.onerror = () => {
    idx++;
    if (idx < sources.length) {
      videoEl.src = sources[idx];
      videoEl.load();
    }
  };
  videoEl.oncanplay = () => {
    videoEl.dataset.loadedOk = "1";
  };
  videoEl.src = sources[0];
  videoEl.load();
}

function stopReturnForestVideo() {
  clearReturnVideoTimers();
  _returnVideoPlaying = false;
  _returnVideoFinishing = false;
  _returnVideoIsReplay = false;
  const ov = document.getElementById("story-video-overlay");
  const videoEl = document.getElementById("story-video-player");
  const tapEl = document.getElementById("story-video-tap-prompt");
  const errEl = document.getElementById("story-video-error");
  if (videoEl) {
    try {
      videoEl.onended = null;
      videoEl.onerror = null;
      videoEl.pause();
      if (videoEl.readyState > 0) videoEl.currentTime = 0;
    } catch (_) {}
  }
  if (tapEl) tapEl.classList.remove("show");
  if (errEl) errEl.classList.remove("show");
  if (ov) {
    ov.classList.remove("open", "visible", "fading");
    ov.setAttribute("aria-hidden", "true");
  }
}

function openStoryVideoOverlay(mode, assetKey, isReplay = false, requireManualTap = false) {
  const ov = document.getElementById("story-video-overlay");
  const videoEl = document.getElementById("story-video-player");
  const tapEl = document.getElementById("story-video-tap-prompt");
  const errEl = document.getElementById("story-video-error");
  const errMsgEl = document.getElementById("story-video-error-msg");

  _returnVideoMode = mode;
  _returnVideoIsReplay = Boolean(isReplay);

  if (!ov || !videoEl) {
    finishStoryVideoOverlay();
    return;
  }

  clearReturnVideoTimers();
  BGM.stop(true);
  SFX.stopRing();

  _returnVideoPlaying = true;
  _returnVideoFinishing = false;

  if (mode === "return" && !isReplay && !state.returnVideoWatched) {
    state.returnVideoPending = true;
    saveGame();
  } else if (mode === "disc1224" && !isReplay && !state.discVideoWatched) {
    state.discVideoPending = true;
    saveGame();
  }

  if (tapEl) tapEl.classList.remove("show");
  if (errEl) errEl.classList.remove("show");

  const sources = getVideoAssetSources(assetKey);
  if (errMsgEl) {
    errMsgEl.textContent = `映像ファイル（${sources[0] || assetKey}）を読み込めませんでした。`;
  }

  let srcIdx = 0;

  const showLoadError = () => {
    if (tapEl) tapEl.classList.remove("show");
    if (errEl) errEl.classList.add("show");
  };

  const attemptPlay = () => {
    videoEl.muted = Boolean(state.stageMuted);
    videoEl.volume = 1.0;
    videoEl.playbackRate = 1.0;
    if (videoEl.readyState > 0) {
      try { videoEl.currentTime = 0; } catch (_) {}
    }
    const p = videoEl.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        if (!_returnVideoPlaying || _returnVideoFinishing) return;
        if (errEl && errEl.classList.contains("show")) return;
        if (tapEl) tapEl.classList.add("show");
      });
    }
  };

  videoEl.onerror = () => {
    srcIdx++;
    if (srcIdx < sources.length) {
      videoEl.src = sources[srcIdx];
      videoEl.load();
      if (!requireManualTap) attemptPlay();
    } else {
      showLoadError();
    }
  };

  videoEl.onended = () => {
    finishStoryVideoOverlay();
  };

  const needsReload = videoEl.dataset.loadedKey !== assetKey || Boolean(videoEl.error) || !videoEl.getAttribute("src");
  if (needsReload && sources.length) {
    videoEl.dataset.loadedKey = assetKey;
    videoEl.dataset.loadedOk = "0";
    videoEl.src = sources[0];
    videoEl.load();
  }

  ov.classList.remove("visible", "fading");
  ov.classList.add("open");
  ov.setAttribute("aria-hidden", "false");
  void ov.offsetWidth;
  ov.classList.add("visible");

  if (requireManualTap) {
    if (tapEl) tapEl.classList.add("show");
  } else {
    attemptPlay();
  }
}

window.playReturnForestVideo = function (isReplay = false, requireManualTap = false) {
  openStoryVideoOverlay("return", "video_return_forest", isReplay, requireManualTap);
};

window.playDisc1224Video = function (isReplay = false, requireManualTap = false) {
  openStoryVideoOverlay("disc1224", "video_disc_1224", isReplay, requireManualTap);
};

function finishStoryVideoOverlay() {
  if (_returnVideoFinishing) return;
  _returnVideoFinishing = true;
  clearReturnVideoTimers();

  const ov = document.getElementById("story-video-overlay");
  const videoEl = document.getElementById("story-video-player");
  const tapEl = document.getElementById("story-video-tap-prompt");
  const errEl = document.getElementById("story-video-error");
  const wasReplay = _returnVideoIsReplay;
  const mode = _returnVideoMode;

  if (videoEl) {
    try {
      videoEl.onended = null;
      videoEl.onerror = null;
      videoEl.pause();
    } catch (_) {}
  }
  if (tapEl) tapEl.classList.remove("show");
  if (errEl) errEl.classList.remove("show");

  const completeAfterFade = () => {
    if (ov) {
      ov.classList.remove("open", "visible", "fading");
      ov.setAttribute("aria-hidden", "true");
    }
    if (videoEl && videoEl.readyState > 0) {
      try { videoEl.currentTime = 0; } catch (_) {}
    }
    _returnVideoPlaying = false;
    _returnVideoFinishing = false;
    _returnVideoIsReplay = false;

    if (mode === "return") {
      if (!wasReplay && !state.returnVideoWatched) {
        state.returnVideoPending = false;
        state.returnVideoWatched = true;
        state.fieldUnlocked = true;
        state.fieldMode = "nobuyo_house";
        state.stageMinimized = false;
        state.nhForceFullView = false;
        state.mobileView = "story";
        queueStory(
          null,
          [
            { kind: "thought", text: "外はとても寒かった。私は再び車に乗った。" },
            { kind: "thought", text: "無事のぶよの家に到着した。" },
            { kind: "thought", text: "玄関は開けっ放し、のぶよは寝ていた。" },
            { kind: "thought", text: "それじゃあ、のぶよが言っていた「大切なもの」を探すとするか。そういえば、この家を隅々まで見たことは今までなかったな。" }
          ]
        );
        updateNavs();
        renderToolBody();
        saveGame();
      } else {
        updateNavs();
        saveGame();
      }
      return;
    }

    if (mode === "disc1224") {
      if (!wasReplay && !state.discVideoWatched) {
        state.discVideoPending = false;
        state.discVideoWatched = true;
        state.mobileView = "story";
        state.mobileStoryUnread = false;
        queueStory(
          { key: "disc_1224_video", cat: "horror", catLabel: "ディスク映像（12/24）", label: "仏壇下の引き出しにあった『12/24』の映像", jump: { type: "disc_video" } },
          [
            { kind: "thought", text: "……画面が暗転し、映像が終わった。" },
            { kind: "horror", text: "今の映像……日誌の12月24日に書かれていた、あの『恐竜ごっこ』のときの様子だ。薄暗い教室の隅で遊ぶ子どもたちを、園児よりも高い目線から静かに映していた。おそらく、のぶよ自身が撮影していたのだろう。" },
            { kind: "horror", text: "人の姿までははっきり映っていなかったけれど、教室に漂う異様な空気と、日誌に書かれていた出来事が単なるのぶよの思い込みや記憶違いではなかったことが、はっきりと分かってしまった。" },
            { kind: "thought", text: "ここで一度、1985年12月末までの情報を頭の中で整理しておこう。半年間の長期入院から12月に復帰したのぶよが見たのは、事務室に書類が一切なく、玄関を通らないのにいつの間にか保育室に座っている『久世静子』だった。" },
            { kind: "thought", text: "中庭の桜の木の下で血も出さずに左腕をもぐ『木になる』遊び、そして今の映像に映っていたクリスマスの『恐竜ごっこ』と、二日後に男の子が訴えた幻肢痛――長期入院で園の『外』にいたのぶよだけは異常に気づけていたのに、ずっと園の中にいた他の先生たちは全員、笑顔で見守っていた。以前掲示板で見た『縒児』の話と完全に重なっている……。" },
            { kind: "thought", text: "けれど、これだけではまだ『なぜ卒園アルバムの静子だけが黒く塗りつぶされていたのか』も、1986年1月以降に何が起きたのかも分からない。私は大きく息を吐き、再び日誌の続き（1986年1月10日〜）を読み進めることにした。" },
            { kind: "effect", name: "unlock_diary_second_half" }
          ]
        );
        updateNavs();
        renderToolBody();
        saveGame();
      } else {
        updateNavs();
        saveGame();
      }
    }
  };

  if (!ov || !ov.classList.contains("open")) {
    completeAfterFade();
    return;
  }

  // 暗転の余韻を少し残してから物語画面へ滑らかに戻る
  _returnVideoTimers.push(setTimeout(() => {
    ov.classList.add("fading");
    _returnVideoTimers.push(setTimeout(completeAfterFade, 850));
  }, 350));
}

function finishReturnForestVideo() {
  finishStoryVideoOverlay();
}

// クリック／タップ／ボタンで待機キューから1吹き出しだけ表示する
window.revealNextBubble = function (silent = false) {
  if (_mainTitleShowing || _returnVideoPlaying) return false;
  if (hasUnsolvedInlineKw()) return false;
  if (state.pendingLogs.length === 0) return false;

  // クリック待ちの途中タイトル演出などが先頭にある場合はそれを発火して一時停止
  if (state.pendingLogs[0].kind === "effect" && state.pendingLogs[0].waitClick) {
    const eff = state.pendingLogs.shift();
    runStoryEffect(eff.name);
    renderLogs();
    updateNavs();
    renderToolBody();
    saveGame();
    return true;
  }

  let revealedVisible = false;
  let revealedItem = null;
  while (state.pendingLogs.length > 0 && !revealedVisible) {
    const item = state.pendingLogs.shift();
    if (item.kind === "effect") {
      runStoryEffect(item.name);
      if (item.waitClick) return true;
      continue;
    }
    state.logs.push(item);
    if (item.kind !== "source" && item.kind !== "divider") {
      revealedVisible = true;
      revealedItem = item;
    }
  }

  if (revealedItem && revealedItem.sfx) {
    SFX.playByName(revealedItem.sfx);
  } else if (!silent) {
    SFX.storyAdvance(Boolean(state.mainTitleRevealed));
  }

  // 直後に控えている即発エフェクトがあれば実行（waitClick付きは次のクリックまで待機）
  while (state.pendingLogs.length > 0 && state.pendingLogs[0].kind === "effect" && !state.pendingLogs[0].waitClick) {
    const eff = state.pendingLogs.shift();
    runStoryEffect(eff.name);
  }

  renderLogs();
  updateNavs();
  renderToolBody();
  saveGame();

  // インラインキーワードが出た場合は自動フォーカス
  const last = state.logs[state.logs.length - 1];
  if (last && last.kind === "inline_kw" && !last.solved) {
    setTimeout(() => {
      const inp = document.getElementById(`inline-kw-input-${last.kwId}`);
      if (inp) inp.focus();
    }, 60);
  }
  return true;
};

function runStoryEffect(name) {
  if (name === "opening_ready_nenga") {
    state.nengaReady = true;
  } else if (name === "opening_ready_album") {
    state.openingDone = true;
  } else if (name === "show_main_title") {
    showMainTitleCard();
  } else if (name === "unlock_album_rest") {
    state.albumRestUnlocked = true;
    SFX.toolUnlockCue();
  } else if (name === "unlock_search") {
    state.searchUnlocked = true;
    state.phase = 2;
    SFX.toolUnlockCue();
  } else if (name === "unlock_phone") {
    state.phoneUnlocked = true;
    state.phase = 3;
    SFX.toolUnlockCue();
  } else if (name === "unlock_field") {
    state.fieldUnlocked = true;
    state.fieldMode = "asagiri";
    state.stageMinimized = false;
    state.phase = 4;
    state.inCallWith = null;
    SFX.toolUnlockCue();
  } else if (name === "unlock_similar_docs") {
    state.phase = 5;
    state.ptaOpen = false;
    unlockDoc("blog_hyogo", true);
    unlockDoc("news_shizuoka", true);
    SFX.toolUnlockCue();
  } else if (name === "trigger_incoming_nobuyo") {
    state.incomingNobuyoPending = true;
    document.getElementById("incoming-modal").classList.add("open");
    SFX.startIncomingRing();
  } else if (name === "play_return_video") {
    playReturnForestVideo(false, false);
  } else if (name === "ready_disc_video") {
    state.discVideoReady = true;
  } else if (name === "unlock_diary_second_half") {
    state.diaryMidSummaryDone = true;
    SFX.toolUnlockCue();
  } else if (name === "reveal_album_shizuko") {
    state.holdingAmulet = false;
    state.shizukoContactNoticed = true;
    state.finalCallUnlocked = true;
    state.phase = 8;
    state.dialBuffer = SHIZUKO_CONTACT.phone;
    SFX.phoneDiscoverySting();
  }
}

/* ============================================================================
 * ログ描画（出典グループ＋吹き出し＋文中インラインキーワード入力）
 * ============================================================================ */
const _jumpRegistry = {};

function renderLogs() {
  const container = document.getElementById("story-log");
  if (!container) return;

  Object.keys(_jumpRegistry).forEach((k) => delete _jumpRegistry[k]);

  let html = "";
  let inGroup = false;

  for (const item of state.logs) {
    if (item.kind === "source") {
      if (inGroup) html += `</div>`;
      if (item.jump) _jumpRegistry[item.groupId] = item.jump;
      const jumpBtn = item.jump
        ? `<button type="button" class="source-jump-btn" onclick="event.stopPropagation(); triggerJump(${item.groupId})">見返す ↗</button>`
        : "";
      html += `
        <div class="source-group" data-src-cat="${escapeHtml(item.cat || "doc")}" id="src-grp-${item.groupId}">
          <div class="source-group-head">
            <div class="source-head-left">
              <span class="source-cat-pill">${escapeHtml(item.catLabel || "記録")}</span>
              <span class="source-title-text">${escapeHtml(item.label || "")}</span>
            </div>
            ${jumpBtn}
          </div>
      `;
      inGroup = true;
      continue;
    }

    if (item.kind === "inline_kw") {
      const beforeHtml = escapeHtml(item.before || "").replace(/\n/g, "<br>");
      const afterHtml = escapeHtml(item.after || "").replace(/\n/g, "<br>");
      if (item.solved) {
        html += `
          <div class="entry-inline-kw solved">
            ${beforeHtml}<span class="inline-kw-filled">${escapeHtml(item.filledText)}</span>${afterHtml}
          </div>
        `;
      } else {
        const hintBtn = item.hint
          ? `<button type="button" class="btn-hint-inline" onclick="event.stopPropagation(); showInlineHint('${escapeHtml(item.kwId)}')">記憶を辿る</button>`
          : "";
        const fbHtml = item.feedback
          ? `<div class="inline-kw-feedback">${escapeHtml(item.feedback)}</div>`
          : "";
        html += `
          <div class="entry-inline-kw" onclick="event.stopPropagation();">
            <form class="inline-kw-form" onsubmit="event.preventDefault(); submitInlineKeyword('${escapeHtml(item.kwId)}');">
              ${beforeHtml}<input
                id="inline-kw-input-${escapeHtml(item.kwId)}"
                class="inline-kw-input"
                type="text"
                autocomplete="off"
                placeholder="${escapeHtml(item.placeholder || "言葉を入力…")}"
              /><button type="submit" class="inline-kw-submit">確定</button>${afterHtml}
            </form>
            ${fbHtml}
            <div class="inline-kw-meta">
              <span>文中の空欄に当てはまる言葉を入力</span>
              ${hintBtn}
            </div>
          </div>
        `;
      }
      continue;
    }

    const body = escapeHtml(item.text || "").replace(/\n/g, "<br>");
    if (item.kind === "date") {
      if (inGroup) { html += `</div>`; inGroup = false; }
      html += `<div class="entry-thought date-stamp">${body}</div>`;
    } else if (item.kind === "divider") {
      if (inGroup) { html += `</div>`; inGroup = false; }
      html += `<div class="entry-divider">${body}</div>`;
    } else if (item.kind === "horror") {
      html += `<div class="entry-thought horror">${body}</div>`;
    } else if (item.kind === "dialogue") {
      html += `
        <div class="entry-dialogue speaker-${item.style || "default"}">
          <div class="dialogue-name">${escapeHtml(item.speaker)}</div>
          <div>${body}</div>
        </div>
      `;
    } else {
      html += `<div class="entry-thought">${body}</div>`;
    }
  }

  if (inGroup) html += `</div>`;
  container.innerHTML = html;

  const canAdvance = state.pendingLogs.length > 0 && !hasUnsolvedInlineKw();
  container.classList.toggle("has-pending", canAdvance);

  const nextBar = document.getElementById("story-next-bar");
  if (nextBar) {
    nextBar.classList.toggle("show", canAdvance);
  }

  container.scrollTop = container.scrollHeight;
}

window.showInlineHint = function (kwId) {
  const item = state.logs.find((x) => x.kind === "inline_kw" && x.kwId === kwId && !x.solved);
  if (!item || !item.hint) return;
  SFX.beep(480, 0.05, 0.025, "triangle");
  item.feedback = item.hint;
  renderLogs();
  const inp = document.getElementById(`inline-kw-input-${kwId}`);
  if (inp) inp.focus();
  saveGame();
};

window.triggerJump = function (groupId) {
  const jump = _jumpRegistry[groupId];
  if (!jump) return;
  executeJump(jump);
};

window.jumpToLastSource = function () {
  if (state.lastSourceInfo && state.lastSourceInfo.jump) {
    executeJump(state.lastSourceInfo.jump);
  }
};

function executeJump(jump) {
  if (!jump) return;
  if (jump.type === "doc") {
    state.activeDocId = jump.id;
    state.activeDocSource = "archive";
    state.activeTab = "archive";
    state.unreadArchiveCount = 0;
    state.mobileView = "tool";
  } else if (jump.type === "album") {
    const reqPage = jump.page || 0;
    state.albumPage = (reqPage >= 2 && !state.albumRestUnlocked) ? 1 : reqPage;
    state.activeTab = "album";
    state.mobileView = "tool";
    handleAlbumPageOpened(state.albumPage);
  } else if (jump.type === "phone") {
    state.activeTab = "phone";
    state.mobileView = "tool";
  } else if (jump.type === "asagiri") {
    state.fieldMode = "asagiri";
    state.ptaOpen = false;
    state.lastAsagiriView = jump.spot || state.lastAsagiriView;
    state.activeTab = "field";
    state.mobileView = "tool";
  } else if (jump.type === "pta") {
    state.fieldMode = "asagiri";
    state.ptaOpen = true;
    state.ptaStep = typeof jump.step === "number" ? jump.step : state.ptaStep;
    state.activeTab = "field";
    state.mobileView = "tool";
  } else if (jump.type === "house") {
    state.fieldMode = "nobuyo_house";
    state.diaryOpen = false;
    state.stageMinimized = false;
    state.nhForceFullView = true;
    state.lastHouseSpot = jump.spot || state.lastHouseSpot;
    if (jump.spot && state.nhState) state.nhState.room = jump.spot;
    state.activeTab = "field";
    state.mobileView = "tool";
  } else if (jump.type === "diary") {
    state.fieldMode = "nobuyo_house";
    state.diaryOpen = true;
    if (typeof jump.index === "number" && isDiaryPageUnlocked(jump.index)) {
      state.diaryIndex = jump.index;
    }
    state.activeTab = "field";
    state.mobileView = "tool";
  } else if (jump.type === "return_video") {
    playReturnForestVideo(true, false);
    return;
  } else if (jump.type === "disc_video") {
    playDisc1224Video(true, false);
    return;
  }
  updateNavs();
  renderToolBody();
  saveGame();
}

window.jumpToStoryGroup = function (groupId) {
  state.mobileView = "story";
  state.mobileStoryUnread = false;
  updateNavs();
  setTimeout(() => {
    const el = document.getElementById(`src-grp-${groupId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("highlight-flash");
      void el.offsetWidth;
      el.classList.add("highlight-flash");
    }
  }, 60);
  saveGame();
};

/* ============================================================================
 * 文中インラインキーワード判定（全13箇所）
 * ============================================================================ */
window.submitInlineKeyword = function (kwId) {
  const item = state.logs.find((x) => x.kind === "inline_kw" && x.kwId === kwId && !x.solved);
  if (!item) return;

  const inp = document.getElementById(`inline-kw-input-${kwId}`);
  const trimmed = inp ? inp.value.trim() : "";
  if (!trimmed) return;

  const q = normalizeText(trimmed);

  const solve = (filled) => {
    item.solved = true;
    item.filledText = filled || trimmed;
    item.feedback = "";
    state.kwSolved[kwId] = true;
    SFX.kwCorrectTone();
  };

  // 1. アルバム集合写真の黒塗り少女「久世静子」
  if (kwId === "kw_album_name") {
    if (["久世静子", "くぜしずこ"].some((k) => q === k || q.includes(k))) {
      solve("久世静子");
      queueStory(null, [
        { kind: "thought", text: "のぶよに聞こうとしてのぶよの方を見た。" },
        { kind: "dialogue", speaker: "私", text: "「のぶよおばあちゃん、この子、なんで顔が黒く塗りつぶされてるの？」", style: "default" },
        { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「あら……なんで黒く塗ってあるのかしら。私、こんなことしたかしら？」", style: "nobuyo" },
        { kind: "thought", text: "そう言って首を傾げた直後、のぶよの顔色が明らかに悪くなった。写真を避けるようにそっと身を引く、嫌悪的な反応だった。" },
        { kind: "thought", text: "覚えていないはずなのに、何かを恐れているような、そんな様子だった。" },
        { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「……忘れちゃいけないことを、忘れたような気がするの」", style: "nobuyo" },
        { kind: "thought", text: "震える声だった。私はこれ以上聞くことができなかった。" },
        { kind: "thought", text: "いつも穏やかで、物忘れが増えてからも笑って受け流していたあののぶよが、ここまで顔色を変えて怯えるような反応を見せるなんて初めてだった。" },
        { kind: "thought", text: "さっきの「忘れちゃいけないことを、忘れたような気がする」という言葉も、ただの加齢による物忘れとは思えなかった。記憶が薄れた今でも心の奥底に焼きついているくらい、のぶよにとって決して軽く済ませてはいけない何かだったはずだ。" },
        { kind: "thought", text: "そして何より、理由はうまく説明できないのに、このまま見なかったことにして放置してはいけない――そう直感的に強く感じてしまった。" },
        { kind: "thought", text: "いったい何があったのか。久世静子とは誰なのか。のぶよは何を忘れてしまったのか。私は自分で調べてみることにした。" },
        { kind: "effect", name: "show_main_title", waitClick: true },
        { kind: "thought", text: "まずは手に持っているアルバムから、追加で何か分かることがないか、他のページもめくってみるか。" },
        { kind: "effect", name: "unlock_album_rest" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "集合写真で顔が黒く塗りつぶされていた子の名前を、名簿欄で見直してみるか。";
    renderLogs();
    return;
  }

  // 2. アルバムの組名「すみれ組」
  if (kwId === "kw_album_class") {
    if (["すみれ組", "すみれ", "スミレ組", "スミレ"].some((k) => q === k || q.includes(k))) {
      solve("すみれ組");
      queueStory(null, [
        { kind: "thought", text: "得られる情報はこれくらいだ。とりあえず、スマホで何か検索してみるか。" },
        { kind: "effect", name: "unlock_search" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "表紙や集合写真の見出しに、何組のアルバムか書かれていたはずだ。";
    renderLogs();
    return;
  }

  // 3. 滋賀新聞が問題視した立場「保育士」 -> ネットに情報がなく40年前の連絡網へダメ元で電話
  if (kwId === "kw_shiga_cause") {
    if (["保育士", "ほいくし", "先生", "せんせい", "職員", "しょくいん"].some((k) => q.includes(k))) {
      solve("保育士");
      queueStory(null, [
        { kind: "thought", text: "その後もネット上で関連しそうな言葉をいくつか検索してみたが、この記事以上の情報はどこにも出てこなかった。" },
        { kind: "thought", text: "今の手がかりは、手元にある卒園アルバムの巻末に載っていた連絡網くらいだ。あれからもう40年も経っているのだから、どうせ電話番号なんてとっくに変わっているかもしれない。" },
        { kind: "thought", text: "ほとんど望みは薄いと思いながらも、実家暮らしのまま番号が残っている人が一人くらいいるかもしれないと考え、ダメ元で当時の同級生に電話を掛けてみることにした。" },
        { kind: "effect", name: "unlock_phone" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "滋賀新聞の大きな見出しに『〇〇たちに問題か』と書かれていた。";
    renderLogs();
    return;
  }

  // 4. 現地視察へ向かう土地「朝霧市 / 沼ノ辺町」
  if (kwId === "kw_field_dest") {
    if (["朝霧市", "沼ノ辺町", "沼ノ辺", "あさぎりし", "あさぎり", "ぬまのべ", "滋賀県朝霧市", "朝霧", "滋賀"].some((k) => q.includes(k))) {
      solve(trimmed);
      queueStory(null, [
        { kind: "thought", text: "画面の文字と電話越しの記憶だけでは、何が起きたのかまるで掴めない。車を出して、実際に朝霧沼保育園があった滋賀県へ向かうことにした。" },
        { kind: "effect", name: "unlock_field" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "Wikipediaの所在地に、滋賀県の市や町の名前が載っていた。";
    renderLogs();
    return;
  }

  // 5. 保護者会記録（1986年5月）で追及されていた遊び「土葬ごっこ」 -> そのまま1月・5月の共通人物へ整理
  if (kwId === "kw_pta_play") {
    if (["土葬ごっこ", "どそうごっこ", "土葬", "どそう"].some((k) => q.includes(k))) {
      solve("土葬ごっこ");
      if (state.ptaMaxStep >= 2) {
        queueStory(null, [
          {
            kind: "inline_kw",
            kwId: "kw_pta_culprit",
            before: "待って……おかしいのは保育士たちの方じゃなかったのか？ 1月も5月も、話の中心に出てくる ",
            after: " に何かあったのだろうか……？",
            placeholder: "子どもの名前",
            hint: "1月の記録にも5月の記録にも出ていた、昨年度の園児の名前だ。",
            solved: false,
            filledText: "",
            feedback: ""
          }
        ]);
      } else {
        queueStory(null, [
          { kind: "thought", text: "本文の続きには『前年度の1月の保護者会でも保育士に対して色々問題が挙げられていた』と書かれていた。気になって、1ページだけ戻って見ることにした。" }
        ]);
      }
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "1986年5月の記録の冒頭で、保護者が『“〇〇ごっこ”だったか？』と口にしていた。";
    renderLogs();
    return;
  }

  // 6. 保護者会記録（1986年1月）後の疑問形「久世静子」
  if (kwId === "kw_pta_culprit") {
    if (["久世静子", "くぜしずこ", "静子", "しずこ"].some((k) => q.includes(k))) {
      solve("久世静子");
      queueStory(null, [
        { kind: "thought", text: "お礼を言って元園長宅を後にした。帰りの道中、全国の他の保育園でも似たような騒動が起きていないか調べてみたところ、1989年の『静岡日報』の記事と、1994年の兵庫の新聞記事について書かれた個人ブログが見つかった。" },
        { kind: "thought", text: "見つけた2つの資料を資料アーカイブへ保存した。落ち着いて目を通してみるか。" },
        { kind: "effect", name: "unlock_similar_docs" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "1月の記録にも5月の記録にも、共通して一人の子どもの名前が出ていた。";
    renderLogs();
    return;
  }

  // 7. 静岡日報＆個人ブログから見つけた怪異の言葉「縒児」
  if (kwId === "kw_blog_term") {
    if (["縒児", "よじりご", "ヨジリゴ", "保育園の怪異"].some((k) => q.includes(k))) {
      solve("縒児");
      queueStory(null, [
        { kind: "thought", text: "ブログに書かれていたその言葉を、検索タブで調べてみることにした。" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "個人ブログの末尾に、ネットの掲示板で呼ばれているという二文字の漢字（ひらがなでも可）が書かれていた。";
    renderLogs();
    return;
  }

  // 8. オカルトスレッド読了後に浮かんだ名前「のぶよ」 -> 着信発生
  if (kwId === "kw_thread_nobuyo") {
    if (["のぶよ", "おばあちゃん", "祖母", "そぼ", "のぶよ先生"].some((k) => q.includes(k))) {
      solve("のぶよ");
      queueStory(null, [
        { kind: "horror", text: "スレッドのやり取りを思い返したまさにその瞬間、手元のスマホが甲高く震え始めた。画面に表示された発信元は――『のぶよ』だった。" },
        { kind: "effect", name: "trigger_incoming_nobuyo" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "当時、朝霧沼保育園で働いていた身近な親戚の名前だ。";
    renderLogs();
    return;
  }

  // 9. 寝室の病院記録「入院」
  if (kwId === "kw_nobuyo_hospital") {
    if (["入院", "長期入院", "にゅういん", "療養", "入院生活"].some((k) => q.includes(k))) {
      solve("入院");
      queueStory(null, [
        { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「あら、病院の紙……？ そういえば私、昔半年くらい入院していたわね。……あ、なんだか少し思い出してきたわ」", style: "nobuyo" },
        { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「しまった箱はね、樟脳（しょうのう）の匂いがする暗いところ……和室の押入れの、重い冬用布団の奥に入れた気がするのよ」", style: "nobuyo" },
        { kind: "thought", text: "のぶよの言葉を頼りに、和室の押入れの奥を調べてみることにした。" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "寝室で見つけた朝霧市民病院の書類に、昭和60年5月〜12月の出来事が記されていた。";
    renderLogs();
    return;
  }

  // 10. 金庫の4桁番号「0630」
  if (kwId === "kw_lockbox_code") {
    if (q === "0630" || q === "6月30日" || q === "630") {
      solve("0630");
      state.dialDigits = [0, 6, 3, 0];
      unlockBoxSuccess(true);
      return;
    }
    SFX.kwWrongTone();
    if (q === "1986") {
      item.feedback = "1986では開かなかった。年ではなく閉園した「月日」の4桁かもしれない。";
    } else {
      state.lockAttempts++;
      item.feedback = state.lockAttempts >= 2
        ? "のぶよが横から「6月の、一番最後の日だったかしら……」と呟いた。"
        : "開かなかった。Wikipediaに載っていた朝霧沼保育園の閉園日を思い出してみるか。";
    }
    renderLogs();
    return;
  }

  // 11. 日誌読了後：呪禁具（総称）のひとつである赤い玉
  if (kwId === "kw_diary_jugongu") {
    if (["呪禁具", "じゅごんぐ", "赤い玉", "あかいたま", "玉", "たま"].some((k) => q.includes(k))) {
      solve(q.includes("呪禁具") || q.includes("じゅごんぐ") ? "呪禁具" : "赤い玉");
      queueStory(null, [
        { kind: "thought", text: "日誌の最後に、組み紐を外して元の玉だけの状態に戻し、日誌と一緒に金庫へ隠したと書かれていた。金庫の底に敷かれた古びた布の下を探ってみるか。" }
      ]);
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "1986年1月19日の日誌で、神主が護符の道具を総じて何と呼んでいたか見直してみるか（『赤い玉』でも可）。";
    renderLogs();
    return;
  }

  // 12. 赤い玉を持ってアルバムを見直した「黒いもや」 -> アルバム巻末で久世静子の電話番号が目に入る！
  if (kwId === "kw_album_mist") {
    if (["黒いもや", "くろいもや", "もや", "黒いモヤ", "モヤ", "闇"].some((k) => q.includes(k))) {
      solve("黒いもや");
      queueStory(
        { key: "album_shizuko_phone", cat: "phone", catLabel: "アルバム巻末", label: "久世静子の電話番号が目に入る", jump: { type: "album", page: 4 } },
        [
          { kind: "thought", text: "日誌に書かれていたことは、一行たりとも思い違いではなかったのだ。" },
          { kind: "thought", text: "私は握っていた赤い玉をそっとこたつ台の上へ置いた。そしてアルバムを閉じようとしたとき、巻末の連絡網のページがぱらりと開いた。" },
          { kind: "horror", text: "……その瞬間、連絡網のページの余白に書かれた『久世静子』の電話番号が目に入った。" },
          { kind: "effect", name: "reveal_album_shizuko" },
          { kind: "thought", text: "『0775-61-4112』――日誌には書類がないと書かれていたのに、どうしてここに番号が残っているのか。確かめるために、私は電話タブからこの番号へ掛けてみることにした。" }
        ]
      );
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "1986年1月20日の日誌のタイトルにもなっていた、輪郭のない『黒い〇〇』だ。";
    renderLogs();
    return;
  }

  // 13. 最終通話の途中：こたつの上の「赤い玉」を手に取る -> 人外ボイス→END
  if (kwId === "kw_pickup_orb") {
    if (["赤い玉", "あかいたま", "玉", "たま", "呪禁具", "じゅごんぐ", "赤い珠", "珠"].some((k) => q === k || q.includes(k))) {
      solve("赤い玉");
      pickUpAmuletDuringCall();
      return;
    }
    SFX.kwWrongTone();
    item.feedback = "さっきこたつ台の上に置いた、あの小さな『赤い玉』が視界に入っている。";
    renderLogs();
    return;
  }
};

/* ============================================================================
 * 物語アクションバー
 * ============================================================================ */
function renderStoryActionBar() {
  const bar = document.getElementById("story-action-bar");
  if (!bar) return;

  // 吹き出し待機中またはインライン入力待ち（最終通話Stage3除く）はアクションバーを隠す
  if (state.pendingLogs.length > 0) {
    bar.innerHTML = "";
    return;
  }

  if (!state.toolsUnlocked && state.nengaReady && !state.nengaSolved) {
    bar.innerHTML = `<button class="btn-story-act" onclick="openNengaStage()">こたつの「お年賀の包み」を見る →</button>`;
    return;
  }

  if (!state.toolsUnlocked && state.openingDone) {
    bar.innerHTML = `<button class="btn-story-act" onclick="unlockToolsFromOpening()">『卒園アルバム』を手に取って開く</button>`;
    return;
  }

  if (state.toolsUnlocked && state.phase === 1 && !state.albumIntroTriggered && state.mobileView === "story") {
    bar.innerHTML = `<button class="btn-secondary" style="font-size:0.84rem;" onclick="openToolFromStory('album')">卒園アルバムを見る →</button>`;
    return;
  }

  if (state.toolsUnlocked && state.phase === 1 && state.albumRestUnlocked && !state.albumSummaryPrompted && state.mobileView === "story") {
    const nextPage = !state.inspectedAlbumSpots.includes("sports") ? 2 : 3;
    bar.innerHTML = `<button class="btn-story-act" onclick="state.albumPage=${nextPage};openToolFromStory('album')">卒園アルバムの他のページを見る →</button>`;
    return;
  }

  if (state.inCallWith === "taniguchi" && state.taniguchiTopics.includes("shizuko") && state.taniguchiTopics.includes("closure") && !state.taniguchiDone) {
    bar.innerHTML = `<button class="btn-story-act" onclick="hangupCall()">お礼を言って通話を切る</button>`;
    return;
  }

  if (state.phase === 4 && !state.routeCleared) {
    bar.innerHTML = `<button class="btn-story-act" onclick="enterRouteStage()">車で滋賀県朝霧市へ向かう →</button>`;
    return;
  }

  if (state.phase === 7 && state.incomingNobuyoDone && !state.returnVideoWatched) {
    bar.innerHTML = `<button class="btn-story-act" onclick="playReturnForestVideo(false, false)">外の様子を見る →</button>`;
    return;
  }

  if (state.phase === 7 && state.incomingNobuyoDone && state.returnVideoWatched && (!state.boxUnlocked || !state.foundDisc1224)) {
    bar.innerHTML = `<button class="btn-story-act" onclick="enterHouseStage()">のぶよの家の中を調べる →</button>`;
    return;
  }

  if (state.phase === 7 && state.boxUnlocked && state.foundDisc1224 && state.discVideoReady && !state.discVideoWatched) {
    bar.innerHTML = `<button class="btn-story-act" onclick="playDisc1224Video(false, false)">▶ 「12/24」のディスク映像を再生する</button>`;
    return;
  }

  if (state.phase === 7 && state.boxUnlocked && state.foundDisc1224 && state.diaryMidSummaryDone && !state.diaryReadIndices.includes(6)) {
    bar.innerHTML = `<button class="btn-story-act" onclick="resumeDiarySecondHalf()">保育日誌の続き（1986年1月10日〜）を読む →</button>`;
    return;
  }

  if (state.phase === 7 && state.diaryCompleted && state.kwSolved.kw_diary_jugongu && !state.hasAmulet) {
    bar.innerHTML = `<button class="btn-pickup-amulet" onclick="acquireAmulet()">金庫の底の布から「赤い玉」を手に取る</button>`;
    return;
  }

  if (state.phase === 7 && state.hasAmulet && !state.viewedAlbumWithAmulet) {
    if (!state.inspectedMistAlbumPages.includes("group")) {
      bar.innerHTML = `<button class="btn-story-act" onclick="state.albumPage=1;openToolFromStory('album')">こたつの『卒園アルバム』をもう一度見返す →</button>`;
      return;
    }
    if (state.mobileView === "story") {
      const nextP = !state.inspectedMistAlbumPages.includes("sports") ? 2 : 3;
      bar.innerHTML = `<button class="btn-story-act" onclick="state.albumPage=${nextP};openToolFromStory('album')">『卒園アルバム』の他の写真も見返す →</button>`;
      return;
    }
  }

  if (state.shizukoContactNoticed && !state.finalCallStarted && !state.ended) {
    bar.innerHTML = `<button class="btn-primary" style="font-size:0.88rem;" onclick="openToolFromStory('phone')">電話タブを開く（久世静子：0775-61-4112） →</button>`;
    return;
  }

  if (state.inCallWith === "shizuko" && !state.ended) {
    if (state.finalCallStage === 1) {
      bar.innerHTML = `<button class="btn-story-act" onclick="advanceFinalCallTalk(2)">「昔、朝霧沼保育園にいた久世静子さんですか？」と尋ねる</button>`;
      return;
    }
    if (state.finalCallStage === 2) {
      bar.innerHTML = `<button class="btn-story-act" onclick="advanceFinalCallTalk(3)">「当時の遊びのことを覚えていますか？」と聞く</button>`;
      return;
    }
    if (state.finalCallStage === 3) {
      bar.innerHTML = `<button class="btn-pickup-amulet" onclick="pickUpAmuletDuringCall()">こたつの上の「赤い玉」を手に取る</button>`;
      return;
    }
  }

  bar.innerHTML = "";
}

window.unlockToolsFromOpening = function () {
  if (state.toolsUnlocked) return;
  SFX.gentleAlbumOpenSound();

  const ov = document.getElementById("unlock-overlay");
  ov.classList.add("show");

  state.toolsUnlocked = true;
  state.activeTab = "album";
  state.albumPage = 0; // 表紙から開き、ページをめくると自動で会話が展開する
  state.mobileAlbumPulse = true;

  document.body.setAttribute("data-tools", "unlocked");
  document.body.classList.add("just-unlocked");

  queueStory(
    { key: "album_group_first", cat: "album", catLabel: "アルバム 表紙", label: "卒園アルバムを手に取る", jump: { type: "album", page: 0 } },
    [
      { kind: "thought", text: "こたつの上で古い紺色の卒園アルバムを手に取った。表紙には『昭和六十年度 朝霧沼保育園 卒園アルバム すみれ組』と金文字で刻まれていた。" }
    ]
  );

  updateNavs();
  renderToolBody();
  saveGame();

  setTimeout(() => { ov.classList.remove("show"); }, 900);
  setTimeout(() => { document.body.classList.remove("just-unlocked"); }, 1400);
};

window.openToolFromStory = function (tabName) {
  state.mobileAlbumPulse = false;
  state.activeTab = tabName;
  state.mobileView = "tool";
  if (tabName === "album") {
    if (state.holdingAmulet && !state.viewedAlbumWithAmulet && !state.inspectedMistAlbumPages.includes("group")) {
      state.albumPage = 1;
    }
    handleAlbumPageOpened(state.albumPage);
  }
  updateNavs();
  renderToolBody();
  saveGame();
};

function computeStageMode() {
  if (state.nengaOpen && !state.nengaSolved) return "nenga";
  if (!state.toolsUnlocked || state.stageMinimized) return "normal";
  if (state.activeTab !== "field") return "normal";
  // モバイルで物語ビューを表示中は通常モード
  if (window.innerWidth <= 980 && state.mobileView === "story") return "normal";
  if (state.fieldMode === "asagiri" && !state.routeCleared) return "route";
  if (state.fieldMode === "nobuyo_house" && !state.diaryOpen && (!state.boxUnlocked || !state.foundDisc1224 || state.nhForceFullView)) return "house";
  return "normal";
}

window.enterRouteStage = function () {
  state.fieldMode = "asagiri";
  state.activeTab = "field";
  state.mobileView = "tool";
  state.stageMinimized = false;
  SFX.rtEngineStart();
  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

window.enterHouseStage = function () {
  state.fieldMode = "nobuyo_house";
  state.diaryOpen = false;
  state.activeTab = "field";
  state.mobileView = "tool";
  state.stageMinimized = false;
  if (state.boxUnlocked) state.nhForceFullView = true;
  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

window.exitStageToStory = function () {
  stopNhLoop();
  state.stageMinimized = true;
  state.nhForceFullView = false;
  state.mobileView = "story";
  state.mobileStoryUnread = false;
  updateNavs();
  renderToolBody();
  saveGame();
};

window.toggleStageMute = function () {
  state.stageMuted = !state.stageMuted;
  if (state.stageMuted) {
    SFX.stopRing();
    BGM.stop(true);
  } else {
    SFX.ensure(true);
    SFX.storyAdvance(Boolean(state.mainTitleRevealed));
  }
  updateNavs();
  if (state.nengaOpen && !state.nengaSolved) {
    renderNengaStage();
  } else {
    renderToolBody();
  }
  saveGame();
};

function updateNavs() {
  syncAppTitle();
  const muteBtn = document.getElementById("btn-global-mute");
  if (muteBtn) {
    muteBtn.textContent = state.stageMuted ? "🔇 音OFF" : "🔊 音ON";
  }
  const stageMode = computeStageMode();
  document.body.setAttribute("data-amulet", state.holdingAmulet ? "on" : "off");
  document.body.setAttribute("data-tools", state.toolsUnlocked ? "unlocked" : "locked");
  document.body.setAttribute("data-mobile-view", state.mobileView);
  document.body.setAttribute("data-stage-mode", stageMode);
  const fogOn = stageMode === "route" && state.routeState && state.routeState.cpIndex === 3;
  document.body.setAttribute("data-fog", fogOn ? "on" : "off");
  if (stageMode !== "house") stopNhLoop();
  BGM.sync();

  document.querySelectorAll("#tab-nav .tab-btn").forEach((btn) => {
    const t = btn.dataset.tab;
    btn.classList.toggle("active", state.activeTab === t);
    if (t === "search") btn.disabled = !state.searchUnlocked;
    if (t === "phone") btn.disabled = !state.phoneUnlocked;
    if (t === "field") btn.disabled = !state.fieldUnlocked;

    let label = {
      album: "卒園アルバム",
      search: "検索",
      phone: "電話",
      field: state.fieldMode === "nobuyo_house" ? "のぶよ家" : (!state.routeCleared ? "滋賀へ移動" : "現地視察"),
      archive: "資料アーカイブ"
    }[t];

    if (t === "archive" && state.unreadArchiveCount > 0) {
      label += `<span class="tab-badge">${state.unreadArchiveCount}</span>`;
    }
    if (t === "album" && state.hasAmulet && !state.viewedAlbumWithAmulet) {
      label += `<span class="tab-badge">!</span>`;
    }
    if (t === "phone" && state.shizukoContactNoticed && !state.ended) {
      label += `<span class="tab-badge">NEW</span>`;
    }
    btn.innerHTML = label;
  });

  document.querySelectorAll("#mobile-view-nav .mnav-btn").forEach((btn) => {
    const m = btn.dataset.mnav;
    const isStoryActive = state.mobileView === "story";
    if (m === "story") {
      btn.classList.toggle("active", isStoryActive);
      btn.classList.toggle("pulse-highlight", state.mobileStoryUnread && !isStoryActive);
      btn.innerHTML = "物語" + (state.mobileStoryUnread && !isStoryActive ? `<span class="unread-dot"></span>` : "");
    } else {
      btn.classList.toggle("active", !isStoryActive && state.activeTab === m);
      if (m === "search") btn.disabled = !state.searchUnlocked;
      if (m === "phone") btn.disabled = !state.phoneUnlocked;
      if (m === "field") btn.disabled = !state.fieldUnlocked;

      let label = {
        album: "アルバム",
        search: "検索",
        phone: "電話",
        field: state.fieldMode === "nobuyo_house" ? "のぶよ家" : (!state.routeCleared ? "移動" : "現地"),
        archive: "資料"
      }[m];

      btn.classList.toggle("pulse-highlight", m === "album" && state.mobileAlbumPulse && isStoryActive);

      if (m === "archive" && state.unreadArchiveCount > 0) {
        label += `<span class="tab-badge">${state.unreadArchiveCount}</span>`;
      }
      if (m === "album" && state.hasAmulet && !state.viewedAlbumWithAmulet) {
        label += `<span class="tab-badge">!</span>`;
      }
      if (m === "phone" && state.shizukoContactNoticed && !state.ended) {
        label += `<span class="tab-badge">NEW</span>`;
      }
      btn.innerHTML = label;
    }
  });

  renderStoryActionBar();
}

window.setMobileView = function (view) {
  state.mobileView = view;
  if (view === "story") state.mobileStoryUnread = false;
  updateNavs();
  if (view === "story") {
    const sc = document.getElementById("story-log");
    if (sc) sc.scrollTop = sc.scrollHeight;
  }
  saveGame();
};

function switchTab(tabName, alsoShowToolOnMobile = true) {
  if (state.activeTab !== tabName) {
    SFX.storyAdvance(Boolean(state.mainTitleRevealed));
  }
  state.activeTab = tabName;
  if (tabName === "field") {
    state.stageMinimized = false;
  } else {
    state.nhForceFullView = false;
  }
  if (tabName === "album") {
    state.mobileAlbumPulse = false;
    if (state.holdingAmulet && !state.viewedAlbumWithAmulet && !state.inspectedMistAlbumPages.includes("group")) {
      state.albumPage = 1;
    }
    handleAlbumPageOpened(state.albumPage);
  }
  if (tabName === "archive") state.unreadArchiveCount = 0;
  if (alsoShowToolOnMobile) state.mobileView = "tool";
  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
}

function unlockDoc(docId, notify = false) {
  if (!state.unlockedDocs.includes(docId)) {
    state.unlockedDocs.push(docId);
    if (notify) state.unreadArchiveCount++;
  }
}

/* ============================================================================
 * 右ペイン描画ルーター
 * ============================================================================ */
function renderToolBody() {
  const body = document.getElementById("tool-body");
  if (!body) return;
  if (state.activeTab === "album") {
    renderAlbumView(body);
  } else if (state.activeTab === "search") {
    renderSearchView(body);
  } else if (state.activeTab === "phone") {
    renderPhoneView(body);
  } else if (state.activeTab === "field") {
    if (state.fieldMode === "nobuyo_house") {
      renderNobuyoHouseView(body);
    } else {
      renderAsagiriView(body);
    }
  } else if (state.activeTab === "archive") {
    renderArchiveView(body);
  }
}

/* ============================================================================
 * 卒園アルバムビューア（主要ボタンは上部ヘッダー・ページボタンの左に配置）
 * ============================================================================ */
function renderAlbumView(container) {
  const pageLabels = ["表紙", "1〜2P：集合写真", "3P：運動会", "4P：お遊戯会", "5P：連絡網"];
  if (!state.albumRestUnlocked && state.albumPage >= 2) {
    state.albumPage = 1;
  }
  const mist = state.holdingAmulet;
  let contentHtml = "";
  let bannerKey = null;

  // ページボタンの左に置く主要アクションボタン
  let leftActionHtml = "";
  if (mist && !state.viewedAlbumWithAmulet) {
    const mSeen = state.inspectedMistAlbumPages;
    if (state.albumPage === 0) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(1)">ページをめくる（集合写真） →</button>`;
    } else if (state.albumPage === 1 && !mSeen.includes("sports")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(2)">次のページ（運動会）へ →</button>`;
    } else if (state.albumPage === 1 && !mSeen.includes("play")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(3)">お遊戯会のページへ →</button>`;
    } else if (state.albumPage === 2 && !mSeen.includes("play")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(3)">次のページ（お遊戯会）へ →</button>`;
    } else if (state.albumPage === 2 && !mSeen.includes("group")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(1)">集合写真のページへ →</button>`;
    } else if (state.albumPage === 3 && !mSeen.includes("sports")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(2)">前のページ（運動会）へ →</button>`;
    } else if (state.albumPage === 3 && !mSeen.includes("group")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(1)">集合写真のページへ →</button>`;
    }
  } else if (mist && state.viewedAlbumWithAmulet && !state.kwSolved.kw_album_mist) {
    leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setMobileView('story')">物語へ戻って整理する →</button>`;
  } else {
    if (state.albumPage === 0) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(1)">ページをめくる（集合写真） →</button>`;
    } else if (state.albumPage === 1 && !state.albumRestUnlocked) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setMobileView('story')">物語へ戻る →</button>`;
    } else if (state.albumPage === 1 && state.albumRestUnlocked && !state.inspectedAlbumSpots.includes("sports")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(2)">次のページ（運動会）へ →</button>`;
    } else if (state.albumPage === 2 && state.inspectedAlbumSpots.includes("sports") && !state.inspectedAlbumSpots.includes("play")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(3)">次のページ（お遊戯会）へ →</button>`;
    } else if (state.albumPage === 3 && state.inspectedAlbumSpots.includes("play") && !state.inspectedAlbumSpots.includes("sports")) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setAlbumPage(2)">前のページ（運動会）へ →</button>`;
    } else if (state.albumSummaryPrompted && !state.kwSolved.kw_album_class) {
      leftActionHtml = `<button class="btn-primary" style="font-size:0.74rem;padding:4px 11px;" onclick="setMobileView('story')">物語へ戻って整理する →</button>`;
    }
  }

  if (state.albumPage === 0) {
    bannerKey = "album_group_first";
    contentHtml = `
      <div class="album-page-paper" style="text-align:center;">
        <h3 style="margin:0 0 8px;">昭和六十年度 朝霧沼保育園 卒園アルバム（すみれ組）</h3>
        ${renderAssetImg("album_cover", "こたつの脇に置かれていた、布張りの古い卒園アルバム")}
      </div>
    `;
  } else if (state.albumPage === 1) {
    bannerKey = mist ? "album_mist_summary" : "album_group_black";
    const imgKey = mist ? "album_group_mist" : "album_group_before";

    contentHtml = `
      <div class="album-page-paper ${mist ? "amulet-tint" : ""}">
        <h4 style="margin:0 0 6px;">昭和六十年度 朝霧沼保育園 すみれ組 卒園記念</h4>
        ${renderAssetImg(
          imgKey,
          mist
            ? "黒塗りの位置そのものが、輪郭の曖昧な濃い「黒いもや」になっている。"
            : "中央付近の子ども一人だけ、油性マジックで顔が真っ黒に塗りつぶされている。"
        )}
        <p style="font-size:0.84rem;margin:8px 0 0;">
          ${mist
            ? "インクの下に人の顔はない。久世静子そのものが、輪郭の定まらない濃い闇のかたまりになって写っていた。"
            : "名簿キャプションの該当欄には<strong>『久世 静子』</strong>と印字されている。"}
        </p>
      </div>
    `;
  } else if (state.albumPage === 2) {
    bannerKey = mist ? "album_mist_summary" : "album_events_summary";
    const imgKey = mist ? "album_event_sports_mist" : "album_event_sports";
    contentHtml = `
      <div class="album-page-paper ${mist ? "amulet-tint" : ""}">
        <h4 style="margin:0 0 6px;">秋の運動会 スナップ</h4>
        ${renderAssetImg(
          imgKey,
          mist
            ? "走る園児たちの真ん中に、輪郭の曖昧な濃い「黒いもや」が混ざっている。"
            : "ここでも同じ少女の顔だけが真っ黒に塗りつぶされている。"
        )}
      </div>
    `;
  } else if (state.albumPage === 3) {
    bannerKey = mist ? "album_mist_summary" : "album_events_summary";
    const imgKey = mist ? "album_event_play_mist" : "album_event_play";
    contentHtml = `
      <div class="album-page-paper ${mist ? "amulet-tint" : ""}">
        <h4 style="margin:0 0 6px;">冬のお遊戯会 スナップ</h4>
        ${renderAssetImg(
          imgKey,
          mist
            ? "舞台に並ぶ園児たちの真ん中にも、人の形ともつかない「黒いもや」が立っている。"
            : "舞台上の集合写真。ここでも久世静子の顔だけが塗りつぶされている。"
        )}
      </div>
    `;
  } else if (state.albumPage === 4) {
    bannerKey = state.shizukoContactNoticed ? "album_shizuko_phone" : "album_contact";
    const rows = state.shizukoContactNoticed ? [...ALBUM_CONTACTS, SHIZUKO_CONTACT] : ALBUM_CONTACTS;
    contentHtml = `
      <div class="album-page-paper">
        <h4 style="margin:0 0 6px;">巻末：昭和六十年度 すみれ組 連絡網</h4>
        <p style="font-size:0.8rem;margin:0 0 8px;">園児・保護者氏名、住所、固定電話番号が一覧で印字されている。</p>
        <table class="contact-table">
          <thead>
            <tr><th>園児氏名</th><th>保護者</th><th>電話番号</th><th></th></tr>
          </thead>
          <tbody>
            ${rows.map((c) => {
              const isShizuko = c.key === "shizuko";
              const rowCls = isShizuko ? "shizuko-added-row" : (c.key === "nakagawa" || c.key === "taniguchi") ? "highlight-row" : "";
              return `
                <tr class="${rowCls}">
                  <td><strong>${c.name}</strong><br><span style="font-size:0.72rem;color:${isShizuko ? "#912a22" : "#5d574c"};">${c.address}</span></td>
                  <td>${c.parent}</td>
                  <td style="font-family:var(--font-mono);">${c.phone}</td>
                  <td>
                    <button class="btn-secondary" style="font-size:0.72rem;padding:3px 7px;" onclick="quickDialFromAlbum('${c.phone}')">電話</button>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  container.innerHTML = `
    ${mobileBackStoryButton()}
    ${bannerKey ? renderStoryLinkBanner(bannerKey) : ""}
    <div class="album-book">
      <div class="album-header">
        <div style="font-family:var(--font-serif);font-size:0.94rem;">${pageLabels[state.albumPage]}</div>
        <div class="album-header-controls">
          ${leftActionHtml}
          ${pageLabels
            .map((lbl, idx) => {
              const locked = idx >= 2 && !state.albumRestUnlocked;
              return `<button class="btn-secondary album-page-btn ${state.albumPage === idx ? "active" : ""}" style="font-size:0.72rem;padding:4px 8px;" ${locked ? 'disabled title="今はまだ開けません"' : ""} onclick="setAlbumPage(${idx})">${idx === 0 ? "表紙" : idx === 4 ? "連絡網" : "P." + idx}</button>`;
            })
            .join("")}
        </div>
      </div>
      ${contentHtml}
    </div>
  `;
}

// アルバムページを開いた瞬間に会話・考察を自動展開する
function handleAlbumPageOpened(idx) {
  if (state.holdingAmulet && !state.viewedAlbumWithAmulet && (idx === 1 || idx === 2 || idx === 3)) {
    confirmAmuletAlbumPage(idx);
    return;
  }

  if (idx === 1) {
    if (!state.albumIntroTriggered) {
      state.albumIntroTriggered = true;
      state.loggedFirstPhoto = true;
      if (!state.inspectedAlbumSpots.includes("group")) {
        state.inspectedAlbumSpots.push("group");
      }
      queueStory(
        { key: "album_group_black", cat: "album", catLabel: "アルバム P.1〜2", label: "集合写真のページ", jump: { type: "album", page: 1 } },
        [
          { kind: "thought", text: "のぶよと一緒にページをめくったら、大きな集合写真が目についた。" },
          { kind: "thought", text: "その中で、顔が真っ黒に塗りつぶされた子どもの写真が目に入ってきた。紙が毛羽立つほど何度も塗り重ねられていて、異様な雰囲気を感じた。" },
          {
            kind: "inline_kw",
            kwId: "kw_album_name",
            before: "名簿欄を見ると、その子は ",
            after: " という名前らしかった。",
            placeholder: "少女の名前",
            hint: "写真の下に印字された名簿欄に、漢字四文字の名前が載っていた。",
            solved: false,
            filledText: "",
            feedback: ""
          }
        ]
      );
    }
    return;
  }

  if ((idx === 2 || idx === 3) && state.albumRestUnlocked) {
    const spotId = idx === 2 ? "sports" : "play";
    if (!state.inspectedAlbumSpots.includes(spotId)) {
      state.inspectedAlbumSpots.push(spotId);
      // 運動会・お遊戯会の両方を一通り見終わってから、まとめて物語へ整理を出す
      if (state.inspectedAlbumSpots.includes("sports") && state.inspectedAlbumSpots.includes("play") && !state.albumSummaryPrompted) {
        state.albumSummaryPrompted = true;
        queueStory(
          { key: "album_events_summary", cat: "album", catLabel: "アルバム 整理", label: "行事写真（運動会・お遊戯会）を確認", jump: { type: "album", page: idx } },
          [
            { kind: "thought", text: "運動会やお遊戯会の写真も一通りめくって確認した。どの写真でも、久世静子だけは顔が真っ黒に塗りつぶされていた。" },
            { kind: "thought", text: "アルバム全体を通して、他の子どもは誰一人塗られていない。黒く塗りつぶしたのがのぶよならば、のぶよが久世静子に強い感情を持っていたことは間違いないだろう。" },
            {
              kind: "inline_kw",
              kwId: "kw_album_class",
              before: "アルバムから分かったことを整理すると、久世静子は ",
              after: " の園児で、他の子どもは黒く塗られていないことくらいだった。",
              placeholder: "〇〇組",
              hint: "表紙や集合写真の見出しに、ひらがな三文字＋「組」と書かれていた。",
              solved: false,
              filledText: "",
              feedback: ""
            }
          ]
        );
      }
    }
  }
}

window.setAlbumPage = function (idx) {
  if (idx >= 2 && !state.albumRestUnlocked) {
    SFX.beep(240, 0.06, 0.025, "sine");
    return;
  }
  state.albumPage = idx;
  SFX.pageTurnHeavy();
  handleAlbumPageOpened(idx);
  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

function confirmAmuletAlbumPage(idx) {
  if (state.viewedAlbumWithAmulet) return;
  const pageMap = {
    1: { id: "group" },
    2: { id: "sports" },
    3: { id: "play" }
  };
  const info = pageMap[idx];
  if (!info || state.inspectedMistAlbumPages.includes(info.id)) return;

  state.inspectedMistAlbumPages.push(info.id);
  SFX.mistRevealHit(state.inspectedMistAlbumPages.length);

  const allViewed = ["group", "sports", "play"].every((k) => state.inspectedMistAlbumPages.includes(k));
  if (allViewed) {
    state.viewedAlbumWithAmulet = true;
    queueStory(
      { key: "album_mist_summary", cat: "horror", catLabel: "アルバム再確認", label: "集合写真・運動会・お遊戯会を見直す", jump: { type: "album", page: 1 } },
      [
        { kind: "horror", text: "集合写真も、運動会も、お遊戯会も、さっきまでと見え方がまるで変わっていた。" },
        { kind: "horror", text: "最初は自分の目がおかしくなったのかと思った。けれど、アルバムを押さえていた左手の中の冷たい感触に気づき、ハッとした。ページを開いたとき、たまたまあの『赤い玉』を手に握ったままだったのだ。" },
        { kind: "horror", text: "どの写真でも、黒塗りの位置に人の顔はなかった。久世静子そのものが、輪郭の定まらない濃い闇のかたまりになってそこに居座っていた。目を合わせただけで胃の奥が重く沈むような、日誌に書かれていた通りの生理的な異物感がこみ上げてきた。" },
        {
          kind: "inline_kw",
          kwId: "kw_album_mist",
          before: "偶然手にしていた赤い玉を通して見えてしまったのは、日誌に書かれていた通りの ",
          after: " だった。",
          placeholder: "黒い〇〇",
          hint: "1986年1月20日の日誌のタイトルにもなっていた表現だ。",
          solved: false,
          filledText: "",
          feedback: ""
        }
      ]
    );
  }
  updateNavs();
  renderToolBody();
  saveGame();
}

window.quickDialFromAlbum = function (phone) {
  if (!state.phoneUnlocked) {
    queueStory(
      { key: "album_contact", cat: "album", catLabel: "アルバム P.5", label: "巻末・連絡網", jump: { type: "album", page: 4 } },
      [{ kind: "thought", text: "巻末に当時の連絡網が載っていた。まずはネットで調べられることを当たってみるか。" }]
    );
    return;
  }
  state.dialBuffer = phone;
  switchTab("phone");
};

/* ============================================================================
 * Web検索
 * ============================================================================ */
window.toggleMathExp = function (num, btn) {
  const panel = document.getElementById(`math-exp-${num}`);
  if (!panel) return;
  const opening = !panel.classList.contains("open");
  panel.classList.toggle("open", opening);
  if (btn) {
    btn.classList.toggle("open", opening);
    btn.setAttribute("aria-expanded", opening ? "true" : "false");
    btn.textContent = opening ? "解説 ▴" : "解説 ▾";
  }
  SFX.storyAdvance(Boolean(state.mainTitleRevealed));
};

function isMathPrizeQuery(q) {
  return [
    "賞品", "商品", "景品", "しょうひん", "けいひん",
    "数学", "すうがく", "math",
    "甘酒", "あまさけ", "amasake",
    "10問", "全10問",
    "デルタ関数", "留数定理", "フレドホルム", "リアプノフ",
    "ソボレフ", "ブラウン運動", "バーンサイド", "ガウス曲率", "正十二面体"
  ].some((k) => q.includes(k));
}

function getSearchResults(rawQuery) {
  const q = normalizeText(rawQuery);
  if (!q) return [];
  if (["朝霧沼保育園", "朝霧沼", "あさぎりぬま"].some((k) => q.includes(k))) {
    return ["wiki_asagiri", "news_shiga"];
  }
  if (state.phase >= 5 && ["縒児", "よじりご", "ヨジリゴ", "保育園の怪異", "保育園怪異"].some((k) => q.includes(k))) {
    return ["occult_thread"];
  }
  if (isMathPrizeQuery(q)) {
    return ["blog_math_prize"];
  }
  return [];
}

window.executeWebSearch = function (rawQuery) {
  const trimmed = String(rawQuery || "").trim();
  const q = normalizeText(trimmed);
  state.searchQuery = trimmed;
  state.activeDocId = null;

  if (!q) {
    renderToolBody();
    return;
  }
  if (!state.searchHistory.includes(trimmed)) {
    state.searchHistory.unshift(trimmed);
  }

  if (["久世静子", "くぜしずこ", "久世", "静子"].some((k) => q.includes(k))) {
    SFX.webSearchCue(false);
    state.searchedShizukoZero = true;
    updateNavs();
    renderToolBody();
    saveGame();
    return;
  }

  if (["朝霧沼保育園", "朝霧沼", "あさぎりぬま"].some((k) => q.includes(k))) {
    SFX.webSearchCue(true);
    unlockDoc("wiki_asagiri");
    unlockDoc("news_shiga");
    updateNavs();
    renderToolBody();
    saveGame();
    return;
  }

  if (state.phase >= 5 && ["縒児", "よじりご", "ヨジリゴ", "保育園の怪異", "保育園怪異"].some((k) => q.includes(k))) {
    SFX.webSearchCue(true);
    unlockDoc("occult_thread");
    if (state.phase === 5) state.phase = 6;
    updateNavs();
    renderToolBody();
    saveGame();
    return;
  }

  if (isMathPrizeQuery(q)) {
    SFX.webSearchCue(true);
    unlockDoc("blog_math_prize", false);
    updateNavs();
    renderToolBody();
    saveGame();
    return;
  }

  SFX.webSearchCue(false);
  renderToolBody();
  saveGame();
};

function renderSearchView(container) {
  if (state.activeDocId && state.activeDocSource === "search" && DOCUMENTS[state.activeDocId]) {
    renderDocumentViewer(container, state.activeDocId);
    return;
  }

  const results = getSearchResults(state.searchQuery);

  container.innerHTML = `
    ${mobileBackStoryButton()}
    <div>
      <h3 style="margin:0 0 10px;font-family:var(--font-serif);font-size:1.05rem;">Web検索</h3>
      <form class="search-bar-box" onsubmit="event.preventDefault(); executeWebSearch(document.getElementById('web-search-box').value);">
        <input id="web-search-box" class="search-input" type="text" placeholder="調べたい言葉を入力…" value="${escapeHtml(state.searchQuery)}" />
        <button class="btn-primary" type="submit" style="padding:8px 16px;font-size:0.86rem;">検索</button>
      </form>
      <div class="search-chips">
        <span>検索履歴：</span>
        ${state.searchHistory.length
          ? state.searchHistory.map((h) => `<button class="chip" onclick="executeWebSearch('${escapeHtml(h)}')">${escapeHtml(h)}</button>`).join("")
          : `<span style="color:#6d7483;">まだ履歴はありません</span>`}
      </div>
      <div>
        ${state.searchQuery
          ? results.length
            ? results
                .map((id) => {
                  const d = DOCUMENTS[id];
                  const reflected = !!state.sourceGroupMap[`doc_${id}`]
                    || ((id === "wiki_asagiri" || id === "news_shiga") && state.phase2SummaryLogged)
                    || ((id === "news_shizuoka" || id === "blog_hyogo") && state.phase5SummaryLogged);
                  const readBadge = reflected
                    ? `<span class="reflected-tag">確認済</span>`
                    : state.viewedDocs.includes(id)
                      ? `<span style="color:#67a882;font-size:0.74rem;margin-left:6px;">[閲覧済]</span>`
                      : "";
                  return `
                    <div class="search-result-card" onclick="openDocument('${id}','search')">
                      <div class="sr-url">${escapeHtml(d.url)}</div>
                      <div class="sr-title">${escapeHtml(d.title)}${readBadge}</div>
                      <p class="sr-snippet">${escapeHtml(d.snippet)}</p>
                    </div>
                  `;
                })
                .join("")
            : `
              <div class="callout-note" style="border-left-color:#c4933b;">
                <strong>「${escapeHtml(state.searchQuery)}」に一致する情報は見つかりませんでした。</strong><br />
                ${["久世静子", "くぜしずこ", "久世", "静子"].some((k) => normalizeText(state.searchQuery).includes(k))
                  ? "個人名では出てこないようだ。アルバムの表紙に載っていた保育園の名前（朝霧沼保育園）で検索してみるか。"
                  : "別の言葉（施設名や資料に出てきた語句など）で検索してみてください。"}
              </div>
            `
          : `
            <div class="callout-note">
              調べたい人名・施設名・言葉を入力して検索できます。<br />
              一度見つけた資料は「資料アーカイブ」タブからいつでも読み返せます。
            </div>
          `}
      </div>
    </div>
  `;
}

function checkPhase2DocsSummary() {
  if (state.phase2SummaryLogged) return;
  if (state.viewedDocs.includes("wiki_asagiri") && state.shigaNewsLoggedIn) {
    state.phase2SummaryLogged = true;
    state.shigaNewsReadLogged = true;
    queueStory(
      { key: "doc_phase2_summary", cat: "doc", catLabel: "資料 整理", label: "Wikipedia・滋賀新聞（1986年）", jump: { type: "doc", id: "news_shiga" } },
      [
        { kind: "thought", text: "『朝霧沼保育園』で検索して見つかったWikipediaの項目と、1986年6月24日付の『滋賀新聞』の記事を一通り読み終えた。" },
        { kind: "thought", text: "内容を整理すると、朝霧沼保育園は滋賀県朝霧市沼ノ辺町247番地にあった私立園で、昭和60年度の卒園からわずか3か月後の1986年6月30日に閉園していた。" },
        {
          kind: "inline_kw",
          kwId: "kw_shiga_cause",
          before: "そして滋賀新聞の見出しには、閉園の原因として ",
          after: " たちに問題があるように書かれていた。",
          placeholder: "見出しにあった立場",
          hint: "『朝霧沼保育園 閉園 〇〇たちに問題か』と書かれていた。",
          solved: false,
          filledText: "",
          feedback: ""
        }
      ]
    );
  }
}

function checkPhase5DocsSummary() {
  if (state.phase5SummaryLogged) return;
  if (state.viewedDocs.includes("news_shizuoka") && state.viewedDocs.includes("blog_hyogo")) {
    state.phase5SummaryLogged = true;
    queueStory(
      { key: "doc_phase5_summary", cat: "doc", catLabel: "資料 整理", label: "静岡日報・兵庫日報ブログの共通点", jump: { type: "doc", id: "blog_hyogo" } },
      [
        { kind: "thought", text: "1989年の『静岡日報』の記事と、1994年の『兵庫日報』について書かれた個人ブログを一通り読み終えた。" },
        { kind: "thought", text: "2つの事例を整理すると、静岡でも兵庫でも『途中から来た保育士だけが異常に気づき、中にいた大人たちは笑顔で「楽しかった」と庇う』『翌春から新入園児の退園が相次いで閉園する』という構図が、朝霧沼保育園の件と不気味なほど一致していた。" },
        {
          kind: "inline_kw",
          kwId: "kw_blog_term",
          before: "そしてブログの最後に書かれていた、ネットの掲示板で呼ばれているという ",
          after: " という言葉が強く引っかかった。",
          placeholder: "ブログ末尾の言葉",
          hint: "ブログの最後の段落に太字で書かれていた二文字の漢字（ひらがなでも可）だ。",
          solved: false,
          filledText: "",
          feedback: ""
        }
      ]
    );
  }
}

window.openDocument = function (docId, sourceTab = "archive") {
  state.activeDocId = docId;
  state.activeDocSource = sourceTab;
  const firstView = !state.viewedDocs.includes(docId);
  if (firstView) state.viewedDocs.push(docId);
  unlockDoc(docId);
  SFX.docOpenCue(docId);
  if (docId === "news_shiga" && !state.shigaNewsLoggedIn) {
    setTimeout(() => SFX.paywallLockCue(), 220);
  }

  if (docId === "wiki_asagiri" || docId === "news_shiga") {
    checkPhase2DocsSummary();
  }

  if (docId === "news_shizuoka" || docId === "blog_hyogo") {
    checkPhase5DocsSummary();
  }

  if (docId === "occult_thread" && firstView) {
    queueStory(
      { key: "doc_occult_thread", cat: "horror", catLabel: "掲示板 整理", label: "小さい頃に見た変な話・不思議な出来事語るスレ Part.14", jump: { type: "doc", id: "occult_thread" } },
      [
        { kind: "thought", text: "2008年の匿名掲示板のスレッドを一通り読み終えた。学校の怪談に混ざって語られていた『縒児（よじりご）』の話を整理してみた。" },
        { kind: "horror", text: "普通の子供の姿で園に紛れ込み、周囲の感覚をおかしくしていくという噂だった。しかも去ったあとも残された大人たちの歪みは元に戻らず、気づけるのは長期入院から戻った先生など『外から来た目』だけだという。" },
        {
          kind: "inline_kw",
          kwId: "kw_thread_nobuyo",
          before: "もし仮にそういうことがあったとしたら、同じ園にいた ",
          after: " も、当時の何かを引きずっているのだろうか……。",
          placeholder: "親戚の名前",
          hint: "朝霧沼保育園で働いていた80歳の親戚の名前だ。",
          solved: false,
          filledText: "",
          feedback: ""
        }
      ]
    );
  }

  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

window.closeDocument = function () {
  state.activeDocId = null;
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

function triggerShigaNewsFullReadStory() {
  checkPhase2DocsSummary();
}

window.setShigaAuthMode = function (mode) {
  state.shigaNewsAuthMode = mode === "register" ? "register" : "login";
  state.shigaAuthMsg = "";
  state.shigaAuthMsgType = "";
  SFX.beep(520, 0.04, 0.025, "triangle");
  renderToolBody();
  saveGame();
  setTimeout(() => {
    const inp = document.getElementById(state.shigaNewsAuthMode === "register" ? "shiga-reg-id" : "shiga-login-id");
    if (inp) inp.focus();
  }, 40);
};

window.submitShigaRegister = function () {
  const idEl = document.getElementById("shiga-reg-id");
  const passEl = document.getElementById("shiga-reg-pass");
  const idVal = idEl ? idEl.value.trim() : "";
  const passVal = passEl ? passEl.value.trim() : "";

  if (!idVal || !passVal) {
    SFX.beep(220, 0.08, 0.035, "sawtooth");
    state.shigaAuthMsg = "IDとパスワードの両方を入力してください。";
    state.shigaAuthMsgType = "error";
    renderToolBody();
    return;
  }

  state.shigaMemberId = idVal;
  state.shigaMemberPass = passVal;
  state.shigaNewsAuthMode = "login";
  state.shigaAuthMsg = `新規登録が完了しました（登録ID：${idVal}）。登録したIDとパスワードを入力してログインしてください。`;
  state.shigaAuthMsgType = "info";
  SFX.beep(720, 0.07, 0.035, "triangle");
  renderToolBody();
  saveGame();
  setTimeout(() => {
    const inp = document.getElementById("shiga-login-id");
    if (inp) inp.focus();
  }, 40);
};

window.submitShigaLogin = function () {
  const idEl = document.getElementById("shiga-login-id");
  const passEl = document.getElementById("shiga-login-pass");
  const idVal = idEl ? idEl.value.trim() : "";
  const passVal = passEl ? passEl.value.trim() : "";

  if (!state.shigaMemberId || !state.shigaMemberPass) {
    SFX.beep(220, 0.08, 0.035, "sawtooth");
    state.shigaAuthMsg = "会員情報が登録されていません。先に「新規登録」からIDとパスワードを登録してください。";
    state.shigaAuthMsgType = "error";
    renderToolBody();
    return;
  }

  if (!idVal || !passVal) {
    SFX.beep(220, 0.08, 0.035, "sawtooth");
    state.shigaAuthMsg = "会員IDとパスワードを入力してください。";
    state.shigaAuthMsgType = "error";
    renderToolBody();
    return;
  }

  if (idVal !== state.shigaMemberId || passVal !== state.shigaMemberPass) {
    SFX.beep(200, 0.1, 0.04, "sawtooth");
    state.shigaAuthMsg = "IDまたはパスワードが一致しません。新規登録した情報を入力してください（忘れた場合は「新規登録をやり直す」から再登録できます）。";
    state.shigaAuthMsgType = "error";
    renderToolBody();
    return;
  }

  state.shigaNewsLoggedIn = true;
  state.shigaAuthMsg = "";
  state.shigaAuthMsgType = "";
  SFX.loginSuccessCue();
  triggerShigaNewsFullReadStory();
  updateNavs();
  renderToolBody();
  saveGame();
};

function renderDocumentViewer(container, docId) {
  const doc = DOCUMENTS[docId];
  let bannerKey = `doc_${docId}`;
  if (docId === "wiki_asagiri" || docId === "news_shiga") bannerKey = "doc_phase2_summary";
  if (docId === "news_shizuoka" || docId === "blog_hyogo") bannerKey = "doc_phase5_summary";

  let guideHtml = "";
  let bottomActionHtml = "";

  if (docId === "wiki_asagiri" && !state.shigaNewsLoggedIn) {
    guideHtml = `
      <div class="doc-next-guide">
        <span>もう一方の検索結果『滋賀新聞（1986年6月24日）』も確認しよう。</span>
        <button class="btn-primary" style="font-size:0.74rem;padding:4px 10px;" onclick="openDocument('news_shiga', '${escapeHtml(state.activeDocSource)}')">滋賀新聞を開く →</button>
      </div>
    `;
  } else if (docId === "news_shiga" && state.shigaNewsLoggedIn && !state.viewedDocs.includes("wiki_asagiri")) {
    guideHtml = `
      <div class="doc-next-guide">
        <span>もう一方の検索結果『Wikipedia（朝霧沼保育園）』も確認しよう。</span>
        <button class="btn-primary" style="font-size:0.74rem;padding:4px 10px;" onclick="openDocument('wiki_asagiri', '${escapeHtml(state.activeDocSource)}')">Wikipediaを開く →</button>
      </div>
    `;
  } else if (docId === "news_shizuoka" && !state.viewedDocs.includes("blog_hyogo")) {
    guideHtml = `
      <div class="doc-next-guide">
        <span>もう一方の資料『兵庫日報についての個人ブログ』も読んでおこう。</span>
        <button class="btn-primary" style="font-size:0.74rem;padding:4px 10px;" onclick="openDocument('blog_hyogo', '${escapeHtml(state.activeDocSource)}')">個人ブログを開く →</button>
      </div>
    `;
  } else if (docId === "blog_hyogo" && !state.viewedDocs.includes("news_shizuoka")) {
    guideHtml = `
      <div class="doc-next-guide">
        <span>もう一方の資料『静岡日報（1989年）』も読んでおこう。</span>
        <button class="btn-primary" style="font-size:0.74rem;padding:4px 10px;" onclick="openDocument('news_shizuoka', '${escapeHtml(state.activeDocSource)}')">静岡日報を開く →</button>
      </div>
    `;
  } else if (docId === "occult_thread" && !state.kwSolved.kw_thread_nobuyo) {
    bottomActionHtml = `
      <div class="doc-next-guide ready" style="margin-top:12px;">
        <span>スレッドを読み終えたら、物語ページで内容を整理しよう。</span>
        <button class="btn-primary" style="font-size:0.76rem;padding:5px 12px;" onclick="setMobileView('story')">読み終えた・物語へ戻る →</button>
      </div>
    `;
  }

  const topLeftAction = (docId === "occult_thread" && !state.kwSolved.kw_thread_nobuyo)
    ? `<button class="btn-primary" style="font-size:0.74rem;padding:4px 10px;" onclick="setMobileView('story')">物語へ戻る →</button>`
    : "";

  container.innerHTML = `
    ${mobileBackStoryButton()}
    ${renderStoryLinkBanner(bannerKey)}
    ${guideHtml}
    <div class="doc-container">
      <div class="doc-topbar">
        <div class="doc-topbar-left">
          ${topLeftAction}
          <button class="btn-secondary" style="font-size:0.74rem;padding:3px 9px;" onclick="closeDocument()">← 一覧へ戻る</button>
        </div>
        <span style="font-family:var(--font-mono);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(doc.url)}</span>
      </div>
      ${doc.render()}
    </div>
    ${bottomActionHtml}
  `;
}

/* ============================================================================
 * 資料アーカイブタブ
 * ============================================================================ */
function renderArchiveView(container) {
  if (state.activeDocId && state.activeDocSource === "archive" && DOCUMENTS[state.activeDocId]) {
    renderDocumentViewer(container, state.activeDocId);
    return;
  }

  const orderedList = state.unlockedDocs.map((id) => DOCUMENTS[id]).filter(Boolean).reverse();
  const idxShizuoka = orderedList.findIndex((d) => d.id === "news_shizuoka");
  const idxBlog = orderedList.findIndex((d) => d.id === "blog_hyogo");
  if (idxShizuoka !== -1 && idxBlog !== -1 && idxBlog < idxShizuoka) {
    const tmp = orderedList[idxBlog];
    orderedList[idxBlog] = orderedList[idxShizuoka];
    orderedList[idxShizuoka] = tmp;
  }
  const extraDiscBtn = state.discVideoWatched
    ? `<div class="search-result-card" onclick="playDisc1224Video(true, false)">
         <div class="sr-url">のぶよ宅・仏壇下の引き出し（映像）</div>
         <div class="sr-title">古いディスク「12/24」（恐竜ごっこ）<span class="reflected-tag">視聴済</span></div>
         <p class="sr-snippet">盤面に油性ペンで「12/24」と書かれたディスクの映像をもう一度再生する。</p>
       </div>`
    : "";
  const extraDiaryBtn = (state.boxUnlocked && state.foundDisc1224)
    ? `<div class="search-result-card" onclick="openDiaryFromArchive()">
         <div class="sr-url">のぶよ宅・手提げ金庫</div>
         <div class="sr-title">のぶよ 保育日誌（1985年4月〜1986年6月30日）${state.diaryCompleted ? `<span class="reflected-tag">読了</span>` : ""}</div>
         <p class="sr-snippet">押入れの奥の金庫から出てきた日誌。</p>
       </div>`
    : "";
  const extraPtaBtn = state.ptaMaxStep >= 2
    ? `<div class="search-result-card" onclick="openPtaFromArchive()">
         <div class="sr-url">朝霧市・元園長宅</div>
         <div class="sr-title">朝霧沼保育園 保護者会記録（1953年・1986年1月・5月）<span class="reflected-tag">確認済</span></div>
         <p class="sr-snippet">元園長宅で見せてもらった記録簿。</p>
       </div>`
    : "";

  container.innerHTML = `
    ${mobileBackStoryButton()}
    <div>
      <h3 style="margin:0 0 10px;font-family:var(--font-serif);font-size:1.05rem;">資料アーカイブ</h3>
      ${orderedList.length || extraDiscBtn || extraDiaryBtn || extraPtaBtn
        ? `${extraDiscBtn}${extraDiaryBtn}${extraPtaBtn}${orderedList
            .map((d) => {
              const unread = d.id !== "blog_math_prize" && !state.viewedDocs.includes(d.id);
              const reflected = !!state.sourceGroupMap[`doc_${d.id}`]
                || ((d.id === "wiki_asagiri" || d.id === "news_shiga") && state.phase2SummaryLogged)
                || ((d.id === "news_shizuoka" || d.id === "blog_hyogo") && state.phase5SummaryLogged);
              return `
                <div class="search-result-card" onclick="openDocument('${d.id}','archive')">
                  <div class="sr-url">${escapeHtml(d.category)}${unread ? ` <strong style="color:#ea8879;">[未読]</strong>` : ""}</div>
                  <div class="sr-title">${escapeHtml(d.title)}${reflected ? `<span class="reflected-tag">確認済</span>` : ""}</div>
                  <p class="sr-snippet">${escapeHtml(d.snippet)}</p>
                </div>
              `;
            })
            .join("")}`
        : `<div class="callout-note">まだ保存された資料はありません。検索や調査を進めると、ここに記録されます。</div>`}
    </div>
  `;
}

window.openDiaryFromArchive = function () {
  if (!state.foundDisc1224) {
    enterHouseStage();
    return;
  }
  state.fieldMode = "nobuyo_house";
  state.diaryOpen = true;
  switchTab("field");
};

window.openPtaFromArchive = function () {
  state.fieldMode = "asagiri";
  state.ptaOpen = true;
  switchTab("field");
};

/* ============================================================================
 * 電話UI & 最終通話（最初は普通の女性の声→途中で赤い玉を手に取りWAV→END）
 * ============================================================================ */
let _taniguchiScrollTargetIdx = null;

function renderPhoneTranscriptEntries(entries) {
  if (!entries || !entries.length) return "";
  return entries.map((e, idx) => `
    <div class="pt-entry ${escapeHtml(e.style || "")}" data-pt-idx="${idx}">
      ${e.speaker ? `<div class="pt-speaker">${escapeHtml(e.speaker)}</div>` : ""}
      <div>${escapeHtml(e.text).replace(/\n/g, "<br>")}</div>
    </div>
  `).join("");
}

function renderPhoneView(container) {
  const prevTScroll = document.getElementById("taniguchi-transcript-scroll");
  const prevTScrollTop = prevTScroll ? prevTScroll.scrollTop : null;
  const inFinal = state.inCallWith === "shizuko";
  const inTaniguchi = state.inCallWith === "taniguchi";
  const displayedContacts = state.shizukoContactNoticed
    ? [...ALBUM_CONTACTS, SHIZUKO_CONTACT]
    : [...ALBUM_CONTACTS];

  let screenHtml = "";
  if (inTaniguchi) {
    const askedS = state.taniguchiTopics.includes("shizuko");
    const askedC = state.taniguchiTopics.includes("closure");
    const canHangup = askedS && askedC;
    screenHtml = `
      <div class="phone-screen-top">
        <div style="font-size:0.75rem;color:#66c28e;">通話中</div>
        <div class="phone-number-display" style="font-size:1.15rem;">谷口 達也</div>
        <div class="phone-status">0775-61-3814</div>
      </div>
      <div class="waveform calm" style="height:26px;">
        <div class="wave-bar" style="animation-delay:0.05s"></div>
        <div class="wave-bar" style="animation-delay:0.2s"></div>
        <div class="wave-bar" style="animation-delay:0.35s"></div>
        <div class="wave-bar" style="animation-delay:0.15s"></div>
      </div>
      <div class="transcript-box">
        <div style="font-size:0.68rem;color:#858d9c;margin-bottom:4px;">通話の文字起こし</div>
        <div id="taniguchi-transcript-scroll" class="phone-transcript-scroll">
          ${renderPhoneTranscriptEntries(state.taniguchiTranscript)}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;margin:12px 0;">
        <button class="btn-secondary" ${askedS ? "disabled" : ""} onclick="askTaniguchi('shizuko')">
          ${askedS ? "✓ " : ""}「久世静子のことを覚えていますか？」
        </button>
        <button class="btn-secondary" ${askedC ? "disabled" : ""} onclick="askTaniguchi('closure')">
          ${askedC ? "✓ " : ""}「閉園の理由や当時の異変について」
        </button>
      </div>
      <div class="phone-call-actions">
        <button class="btn-hangup" ${canHangup ? "" : "disabled"} onclick="hangupCall()">${canHangup ? "お礼を言って通話を切る" : "通話を切る"}</button>
      </div>
      ${canHangup ? "" : `<div style="font-size:0.72rem;color:var(--ink-sub);text-align:center;margin-top:6px;">※2つの質問を聞き終えるまで通話を切れません</div>`}
    `;
  } else if (inFinal) {
    const stg = state.finalCallStage;
    const isCalm = stg >= 1 && stg <= 3;
    const stateLabel =
      stg === 0 ? "発信中…" :
      isCalm ? "通話中（穏やかな女性の声）" :
      "通話中";
    const stateColor =
      stg === 0 ? "#e49a8d" :
      isCalm ? "#66c28e" :
      "#e06050";
    const timerText = stg === 0 ? "" : `00:${String(state.finalCallSec || 0).padStart(2, "0")}`;
    const waveClass = isCalm ? "waveform calm" : "waveform";

    let callActionHtml = "";
    if (stg === 1) {
      callActionHtml = `
        <div style="display:flex;flex-direction:column;gap:7px;margin-top:12px;">
          <button class="btn-secondary" onclick="advanceFinalCallTalk(2)">「昔、朝霧沼保育園にいた久世静子さんですか？」と尋ねる</button>
        </div>
      `;
    } else if (stg === 2) {
      callActionHtml = `
        <div style="display:flex;flex-direction:column;gap:7px;margin-top:12px;">
          <button class="btn-secondary" onclick="advanceFinalCallTalk(3)">「当時の遊びのことを覚えていますか？」と聞く</button>
        </div>
      `;
    } else if (stg === 3) {
      callActionHtml = `
        <div style="display:flex;flex-direction:column;gap:7px;margin-top:12px;">
          <button class="btn-pickup-amulet" onclick="pickUpAmuletDuringCall()">こたつの上の「赤い玉」を手に取る</button>
        </div>
      `;
    }

    screenHtml = `
      <div class="phone-screen-top">
        <div id="final-call-state" style="font-size:0.78rem;color:${stateColor};">${stateLabel}</div>
        <div class="phone-number-display" style="font-size:1.25rem;">久世 静子</div>
        <div style="font-family:var(--font-mono);font-size:0.82rem;color:var(--ink-sub);">0775-61-4112</div>
        <div class="phone-status" id="final-call-timer" style="font-family:var(--font-mono);font-size:0.98rem;color:#e5e2dc;">${timerText}</div>
      </div>
      <div class="${waveClass}" id="final-waveform">
        <div class="wave-bar" style="animation-delay:0.02s"></div>
        <div class="wave-bar" style="animation-delay:0.16s"></div>
        <div class="wave-bar" style="animation-delay:0.31s"></div>
        <div class="wave-bar" style="animation-delay:0.09s"></div>
        <div class="wave-bar" style="animation-delay:0.24s"></div>
        <div class="wave-bar" style="animation-delay:0.38s"></div>
        <div class="wave-bar" style="animation-delay:0.12s"></div>
      </div>
      <div class="transcript-box">
        <div style="font-size:0.68rem;color:#858d9c;margin-bottom:3px;">音声文字起こし</div>
        <div id="final-transcript" style="font-family:var(--font-serif);letter-spacing:0.06em;color:#e6d8d5;">${escapeHtml(state.finalTranscriptText || "……")}</div>
      </div>
      ${callActionHtml}
    `;
  } else {
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
    const hasLog = state.phoneLogEntries && state.phoneLogEntries.length > 0;
    const postTaniguchiBtn = state.taniguchiDone && !state.kwSolved.kw_field_dest
      ? `<div style="margin-top:10px;text-align:center;"><button class="btn-primary" style="width:100%;font-size:0.84rem;" onclick="setMobileView('story')">物語ページへ戻って整理する →</button></div>`
      : "";
    screenHtml = `
      <div class="phone-screen-top">
        <div class="phone-number-display">${escapeHtml(state.dialBuffer || "番号を入力")}</div>
        <div class="phone-status">${state.phoneLogStatus ? escapeHtml(state.phoneLogStatus) : "40年前の連絡網から番号を選んで発信できる"}</div>
      </div>
      ${hasLog ? `
        <div class="transcript-box" style="margin-bottom:12px;">
          <div style="font-size:0.68rem;color:#858d9c;margin-bottom:4px;">直前の発信結果：${escapeHtml(state.phoneLogTarget)}</div>
          <div class="phone-transcript-scroll" style="max-height:140px;">
            ${renderPhoneTranscriptEntries(state.phoneLogEntries)}
          </div>
          ${postTaniguchiBtn}
        </div>
      ` : ""}
      <div class="keypad">
        ${keys.map((k) => `<button class="key-btn" onclick="pressDialKey('${k}')">${k}</button>`).join("")}
      </div>
      <div class="phone-call-actions">
        <button class="btn-secondary" onclick="clearDialKey()">消去</button>
        <button class="btn-call" onclick="placeCall()">発信</button>
      </div>
    `;
  }

  container.innerHTML = `
    ${mobileBackStoryButton()}
    ${state.shizukoContactNoticed ? renderStoryLinkBanner("album_shizuko_phone") : (state.taniguchiDone ? renderStoryLinkBanner("phone_taniguchi_end") : "")}
    <div class="phone-device">${screenHtml}</div>
    <div>
      <h4 style="margin:0 0 6px;font-family:var(--font-serif);">連絡先（すみれ組 連絡網の控え）</h4>
      <table class="contact-table">
        <thead>
          <tr><th>氏名</th><th>電話番号</th><th></th></tr>
        </thead>
        <tbody>
          ${displayedContacts.map((c) => {
            const isShizuko = c.key === "shizuko";
            const digits = c.phone.replace(/[^0-9]/g, "");
            const highlight = !state.shizukoContactNoticed && (c.key === "nakagawa" || c.key === "taniguchi");
            let statusBadge = "";
            if (c.key === "taniguchi" && state.taniguchiDone) {
              statusBadge = `<span class="phone-contact-badge done">通話済</span>`;
            } else if (state.triedPhoneNumbers && state.triedPhoneNumbers.includes(digits)) {
              statusBadge = `<span class="phone-contact-badge tried">不通</span>`;
            }
            return `
              <tr class="${isShizuko ? "shizuko-added-row" : highlight ? "highlight-row" : ""}">
                <td><strong>${c.name}</strong>${statusBadge}<br><span style="font-size:0.72rem;color:${isShizuko ? "#912a22" : "#5e584d"};">${c.tag}</span></td>
                <td style="font-family:var(--font-mono);">${c.phone}</td>
                <td>
                  <button class="btn-secondary" style="font-size:0.72rem;padding:3px 7px;" ${inFinal || inTaniguchi ? "disabled" : ""} onclick="selectPhoneNumber('${c.phone}')">選択</button>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;

  // 谷口通話中の文字起こしスクロール位置：質問を押したときはその質問文の先頭に合わせる
  const tScroll = document.getElementById("taniguchi-transcript-scroll");
  if (tScroll) {
    if (_taniguchiScrollTargetIdx !== null) {
      const targetIdx = _taniguchiScrollTargetIdx;
      _taniguchiScrollTargetIdx = null;
      const alignToQuestion = () => {
        const box = document.getElementById("taniguchi-transcript-scroll");
        if (!box) return;
        const el = box.querySelector(`[data-pt-idx="${targetIdx}"]`);
        if (el) {
          const delta = el.getBoundingClientRect().top - box.getBoundingClientRect().top;
          box.scrollTop = Math.max(0, box.scrollTop + delta);
        }
      };
      alignToQuestion();
      requestAnimationFrame(alignToQuestion);
    } else if (prevTScrollTop !== null) {
      tScroll.scrollTop = prevTScrollTop;
    } else {
      tScroll.scrollTop = 0;
    }
  }
}

window.pressDialKey = function (k) {
  SFX.dtmf(k);
  if (state.dialBuffer.length < 15) {
    state.dialBuffer += k;
    renderToolBody();
  }
};
window.clearDialKey = function () {
  state.dialBuffer = "";
  renderToolBody();
};
window.selectPhoneNumber = function (num) {
  SFX.beep(600, 0.05, 0.03);
  state.dialBuffer = num;
  renderToolBody();
  saveGame();
};

window.placeCall = function () {
  const digits = state.dialBuffer.replace(/[^0-9]/g, "");
  if (!digits) {
    state.phoneLogTarget = "未入力";
    state.phoneLogStatus = "番号が入力されていません";
    state.phoneLogEntries = [
      { speaker: "案内", text: "下の連絡先から「選択」を押して発信してください。", style: "note" }
    ];
    renderToolBody();
    return;
  }

  if (digits === "0775614209") {
    SFX.phoneUnreachableTone();
    state.calledNakagawa = true;
    if (!state.triedPhoneNumbers.includes(digits)) state.triedPhoneNumbers.push(digits);
    state.phoneLogTarget = "中川 麻衣子（0775-61-4209）";
    state.phoneLogStatus = "自動音声案内（不通）";
    state.phoneLogEntries = [
      { speaker: "アナウンス", text: "「おかけになった電話番号は、現在使われておりません。番号をお確かめになって、おかけ直しください……」", style: "system" },
      { speaker: "メモ", text: "やはり40年前の番号だ。繋がらなかった。望みは薄いが、他の同級生にも掛けてみるか。", style: "note" }
    ];
    renderToolBody();
    scrollToolToTop();
    saveGame();
    return;
  }

  if (digits === "0775613814") {
    if (state.taniguchiDone) {
      SFX.phoneBusyTone();
      state.phoneLogTarget = "谷口 達也（0775-61-3814）";
      state.phoneLogStatus = "話し中";
      state.phoneLogEntries = [
        { speaker: "通話状況", text: "ツーツーという短い音が繰り返されるだけだった。回線が使用中なのか、繋がらない。", style: "system" }
      ];
      renderToolBody();
      saveGame();
      return;
    }
    SFX.phoneRingPulse();
    setTimeout(() => { if (state.inCallWith === "taniguchi") SFX.phoneConnectClick(); }, 650);
    state.calledTaniguchi = true;
    state.inCallWith = "taniguchi";
    state.phoneLogStatus = "";
    _taniguchiScrollTargetIdx = 0;
    state.taniguchiTranscript = [
      { speaker: "通話状況", text: "3回のコールのあと、ガチャリと受話器が上がる音がした。――40年前の番号に、奇跡的に繋がった。", style: "note" },
      { speaker: "谷口 達也（46歳）", text: "「はい、谷口です。……えっ、朝霧沼保育園のすみれ組？ ああ、実家をそのまま継いでるんで番号が変わってないんですよ。いやあ、懐かしいなあ！ のぶよ先生のご親戚の方ですか。先生、お元気にしてらっしゃいます？」", style: "taniguchi" }
    ];
    updateNavs();
    renderToolBody();
    scrollToolToTop();
    saveGame();
    return;
  }

  if (digits === "0775614112" && state.finalCallUnlocked && state.shizukoContactNoticed) {
    startFinalCallSequence();
    return;
  }

  SFX.phoneUnreachableTone();
  if (!state.triedPhoneNumbers.includes(digits)) state.triedPhoneNumbers.push(digits);
  const matched = ALBUM_CONTACTS.find((c) => c.phone.replace(/[^0-9]/g, "") === digits);
  state.phoneLogTarget = matched ? `${matched.name}（${matched.phone}）` : state.dialBuffer;
  state.phoneLogStatus = "自動音声案内（不通）";
  state.phoneLogEntries = [
    { speaker: "アナウンス", text: "「おかけになった電話番号は、現在使われておりません……」", style: "system" },
    { speaker: "メモ", text: "こちらも繋がらなかった。別の番号を試してみるか。", style: "note" }
  ];
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

window.askTaniguchi = function (topic) {
  if (state.taniguchiTopics.includes(topic)) return;
  state.taniguchiTopics.push(topic);
  SFX.beep(480, 0.04, 0.025, "triangle");
  // 追加する質問文の先頭インデックスへスクロールを合わせる
  _taniguchiScrollTargetIdx = state.taniguchiTranscript.length;


  if (topic === "shizuko") {
    state.taniguchiTranscript.push(
      { speaker: "私", text: "「お忙しいところすみません。当時のクラスにいた『久世静子』さんという方を覚えていますか？」", style: "self" },
      { speaker: "谷口 達也", text: "「くぜ……しずこちゃん？ うーん、顔までははっきりとは思い出せないんですけど、名前には不思議と聞き覚えがありますね。みんなでよく一緒に遊んだ記憶がありますよ。すごく盛り上げ上手な子だったような……」", style: "taniguchi" },
      { speaker: "谷口 達也", text: "「あ、そういえばお迎えの時間、親御さんを見た覚えがないんですよね。まあ五歳児の記憶ですから当てにならないですけど」", style: "taniguchi" }
    );
  } else if (topic === "closure") {
    state.taniguchiTranscript.push(
      { speaker: "私", text: "「実は、閉園当時の新聞記事に『保育士たちの異常な行動』と書いてあったのですが、何かおかしなことはありましたか？」", style: "self" },
      { speaker: "谷口 達也", text: "「えっ、そんな風に書かれてたんですか！？ いやあ、僕からしたらごく普通の、本当に楽しい保育園でしたよ。先生たちもみんな優しくて、毎日笑ってた記憶しかないです。……あ、でも」", style: "taniguchi" },
      { speaker: "谷口 達也", text: "「そういえば一度だけ、保育園でみんなでやっていた遊びを家の居間でもやったら、親がすごい顔できつくやめさせられたことがありましたね。母さんが真っ青になって怒って……あんなに怒られたのは初めてだったかも」", style: "taniguchi" },
      { speaker: "私", text: "「どんな遊びだったか、覚えていますか？」", style: "self" },
      { speaker: "谷口 達也", text: "「うーん、なんだったかなあ……木の下で何かやったり、遊戯室でごっこ遊びをしたり……細かいことは忘れちゃいましたけど、僕にとってはすごく楽しかった記憶しかないんですよね」", style: "taniguchi" }
    );
  }

  updateNavs();
  renderToolBody();
  saveGame();
};

window.hangupCall = function () {
  if (state.inCallWith === "taniguchi") {
    const askedBoth = state.taniguchiTopics.includes("shizuko") && state.taniguchiTopics.includes("closure");
    if (!askedBoth) {
      SFX.beep(240, 0.08, 0.03);
      return;
    }
    state.inCallWith = null;
    SFX.phoneHangupClick();
    state.phoneLogTarget = "谷口 達也（0775-61-3814）";
    state.phoneLogStatus = "通話終了";
    state.phoneLogEntries = [
      { speaker: "通話終了", text: "谷口達也さんにお礼を言って電話を切った。聞き出した内容を物語ページで整理しよう。", style: "note" }
    ];
    if (!state.taniguchiDone) {
      state.taniguchiDone = true;
      const introText = state.calledNakagawa
        ? "40年前の連絡網を頼りにダメ元で掛けてみたところ、中川麻衣子さんの番号はすでに使われていなかったが、実家を継いでいた谷口達也さんの自宅には奇跡的に繋がった。"
        : "40年前の連絡網を頼りにダメ元で掛けてみたところ、実家を継いでいた谷口達也さんの自宅に奇跡的に繋がった。";
      queueStory(
        { key: "phone_taniguchi_end", cat: "phone", catLabel: "通話 整理", label: "谷口達也さんとの通話内容", jump: { type: "phone" } },
        [
          { kind: "thought", text: introText },
          { kind: "thought", text: "通話の内容を整理すると、久世静子については『顔までは思い出せないがよく一緒に遊んだ、お迎えの親御さんを見た覚えがない』とのことだった。また閉園当時のことを尋ねても『本当に楽しい保育園だった』と言い切る一方で、園でやっていた遊びを家の居間で真似たときだけは母親が真っ青になってきつくやめさせたという。" },
          { kind: "thought", text: "新聞の記事と谷口さんの証言がまるで噛み合わない。" },
          {
            kind: "inline_kw",
            kwId: "kw_field_dest",
            before: "当時の記録が残っていないか、実際に朝霧沼保育園があった滋賀県の ",
            after: " へ足を運んでみることにした。",
            placeholder: "市名または町名",
            hint: "Wikipediaの所在地欄に、滋賀県の〇〇市〇〇町と載っていた。",
            solved: false,
            filledText: "",
            feedback: ""
          }
        ]
      );
    }
    updateNavs();
    renderToolBody();
    saveGame();
    return;
  }

  state.inCallWith = null;
  SFX.beep(380, 0.08, 0.04);
  updateNavs();
  renderToolBody();
  saveGame();
};

/* ============================================================================
 * 最終通話シーケンス（最初は赤い玉なしで普通の女性の声→途中で玉を手に取りWAV→END）
 * ============================================================================ */
let _finalCallTimers = [];
let _finalCallAudio = null;
let _finalCallCtxState = null;

function clearFinalCallTimers() {
  _finalCallTimers.forEach((id) => {
    clearTimeout(id);
    clearInterval(id);
  });
  _finalCallTimers = [];
}

function cancelFinalCallSequence() {
  clearFinalCallTimers();
  if (_finalCallCtxState) {
    _finalCallCtxState.cancelled = true;
    _finalCallCtxState = null;
  }
  if (_finalCallAudio) {
    try {
      _finalCallAudio.onended = null;
      _finalCallAudio.onerror = null;
      _finalCallAudio.pause();
      if (_finalCallAudio.readyState > 0) {
        _finalCallAudio.currentTime = 0;
      }
    } catch (_) {}
    _finalCallAudio = null;
  }
}

function prepareFinalVoiceAudio(ctxState) {
  const audioEl = new Audio(ASSETS.audio_final_voice.src);
  audioEl.preload = "auto";
  audioEl.loop = false;
  audioEl.defaultPlaybackRate = 1.0;
  audioEl.playbackRate = 1.0;
  audioEl.volume = 1.0;
  audioEl.setAttribute("playsinline", "");

  audioEl.muted = true;
  const unlockPromise = audioEl.play();
  if (unlockPromise && typeof unlockPromise.then === "function") {
    unlockPromise
      .then(() => {
        if (!ctxState.finalPlayPhase && !ctxState.cancelled) {
          audioEl.pause();
          if (audioEl.readyState > 0) {
            try { audioEl.currentTime = 0; } catch (_) {}
          }
          audioEl.muted = false;
        }
      })
      .catch((err) => {
        if (!ctxState.finalPlayPhase && !ctxState.cancelled) {
          audioEl.muted = false;
        }
        console.warn("WAVアンロック失敗:", ASSETS.audio_final_voice.src, err);
      });
  }
  return audioEl;
}

function startFinalCallSequence() {
  if (state.finalCallStarted) return;
  cancelFinalCallSequence();

  // 発信時は赤い玉をこたつ台の上に置いたまま（持っていない状態）
  state.holdingAmulet = false;
  state.finalCallStarted = true;
  state.inCallWith = "shizuko";
  state.finalCallStage = 0;
  state.finalCallSec = 0;
  state.finalTranscriptText = "……";
  saveGame();
  updateNavs();
  renderToolBody();

  queueStory(
    { key: "final_call", cat: "phone", catLabel: "最終通話", label: "久世 静子（0775-61-4112）へ発信", jump: { type: "phone" } },
    [
      { kind: "thought", text: "赤い玉はこたつ台の上へ置いたまま、アルバムの巻末で目に入った40年前の番号――『0775-61-4112』へ発信した。" },
      { kind: "thought", text: "使われていないはずの番号なのに、受話器の奥で呼び出し音が鳴っている。" }
    ]
  );

  const ctxState = { finalPlayPhase: false, cancelled: false };
  _finalCallCtxState = ctxState;
  const audioEl = prepareFinalVoiceAudio(ctxState);
  _finalCallAudio = audioEl;

  let rings = 0;
  const doRing = () => {
    if (!state.finalCallStarted || state.ended || _finalCallAudio !== audioEl) {
      ctxState.cancelled = true;
      return;
    }
    rings++;
    SFX.phoneRingPulse();
    const st = document.getElementById("final-call-state");
    if (st) st.textContent = `呼び出し中… (${rings})`;
    if (rings < 3) {
      _finalCallTimers.push(setTimeout(doRing, 1650));
    } else {
      _finalCallTimers.push(setTimeout(() => connectFinalCall(audioEl, ctxState), 1400));
    }
  };
  doRing();
}

function connectFinalCall(audioEl, ctxState) {
  if (!state.finalCallStarted || state.ended || _finalCallAudio !== audioEl) {
    if (ctxState) ctxState.cancelled = true;
    return;
  }

  SFX.phoneConnectClick();
  state.finalCallStage = 1;
  state.finalCallSec = 0;
  state.finalTranscriptText = "「……もしもし。はい、久世です。どちら様でしょうか？」";

  const timerInt = setInterval(() => {
    if (!state.finalCallStarted || state.ended) {
      clearInterval(timerInt);
      return;
    }
    state.finalCallSec++;
    const timerEl = document.getElementById("final-call-timer");
    if (timerEl) timerEl.textContent = `00:${String(state.finalCallSec).padStart(2, "0")}`;
  }, 1000);
  _finalCallTimers.push(timerInt);

  // 未表示の発信ログが残っていれば自然な位置へ合流させ、応答をキュー
  queueStory(null, [
    { kind: "thought", text: "カチリ、と乾いた音がして通話が繋がった。受話器の向こうから聞こえてきたのは、穏やかで優しそうな女性の声だった。" },
    { kind: "dialogue", speaker: "女性の声", text: "「……もしもし。はい、久世です。どちら様でしょうか？」", style: "taniguchi" }
  ]);

  updateNavs();
  renderToolBody();
  saveGame();
}

window.advanceFinalCallTalk = function (nextStage) {
  if (state.inCallWith !== "shizuko" || state.ended) return;
  SFX.beep(480, 0.05, 0.025, "triangle");

  // 前の吹き出しが残っていたら一気に消化してスムーズに会話へ
  while (state.pendingLogs.length > 0 && !hasUnsolvedInlineKw()) {
    revealNextBubble(true);
  }

  if (nextStage === 2 && state.finalCallStage === 1) {
    state.finalCallStage = 2;
    state.finalTranscriptText = "「当時のことは今でもよく覚えていますよ。先生方もみんな優しくて、本当に楽しい保育園でした。」";
    queueStory(null, [
      { kind: "dialogue", speaker: "私", text: "「……突然お電話して申し訳ありません。昔、滋賀の朝霧沼保育園にいらっしゃった、久世静子さん……でしょうか」", style: "default" },
      { kind: "dialogue", speaker: "久世（電話）", text: "「……まあ、懐かしいお名前ですね。ひょっとして、のぶよ先生のご親戚の方ですか？ 先生、お元気にしてらっしゃいますか？」", style: "taniguchi" },
      { kind: "dialogue", speaker: "久世（電話）", text: "「当時のことは今でもよく覚えていますよ。先生方もみんな優しくて、本当に楽しい保育園でした」", style: "taniguchi" },
      { kind: "thought", text: "……普通に会話ができている。声の調子も言葉の選び方も、拍子抜けするほど穏やかな女性だった。" }
    ]);
  } else if (nextStage === 3 && state.finalCallStage === 2) {
    state.finalCallStage = 3;
    state.finalTranscriptText = "「もしよかったら今度、お会いしませんか。ちょうど、また一緒に遊びたいと思っていたところなんです」";
    queueStory(null, [
      { kind: "dialogue", speaker: "私", text: "「……あの、当時保育園でやっていた遊びのことを、覚えていますか？」", style: "default" },
      { kind: "dialogue", speaker: "久世（電話）", text: "「ええ、もちろんです。桜の木の下で遊んだことも、遊戯室でのごっこ遊びも、みんな笑顔で楽しんでくれましたよ。……もしよかったら今度、お会いしませんか。ちょうど、また一緒に遊びたいと思っていたところなんです」", style: "taniguchi" },
      { kind: "thought", text: "優しい声のまま、何の淀みもなくそう言われた。ふと視線を落とすと、こたつ台の上に置いたままの小さな玉が薄暗い居間で鈍く光っていた。" },
      {
        kind: "inline_kw",
        kwId: "kw_pickup_orb",
        before: "もし今、こたつの上にある ",
        after: " を手に取ったら、この声はどう聞こえるのだろう。",
        placeholder: "赤い玉",
        hint: "さっきこたつ台の上へ置いた、呪禁具のひとつである『赤い玉』だ。",
        solved: false,
        filledText: "",
        feedback: ""
      }
    ]);
  }

  updateNavs();
  renderToolBody();
  saveGame();
};

window.pickUpAmuletDuringCall = function () {
  if (state.inCallWith !== "shizuko" || state.finalCallStage !== 3 || state.ended) return;

  // ボタンを押した場合も文中インライン入力を自動解決扱いにして見栄えを揃える
  const kwItem = state.logs.find((x) => x.kind === "inline_kw" && x.kwId === "kw_pickup_orb" && !x.solved);
  if (kwItem) {
    kwItem.solved = true;
    kwItem.filledText = "赤い玉";
    kwItem.feedback = "";
    state.kwSolved.kw_pickup_orb = true;
  }
  state.pendingLogs = [];

  state.finalCallStage = 4;
  state.holdingAmulet = true;
  state.finalTranscriptText = "（……声が、途切れた）";

  if (!_finalCallCtxState || _finalCallCtxState.cancelled) {
    _finalCallCtxState = { finalPlayPhase: false, cancelled: false };
  }
  const ctxState = _finalCallCtxState;
  if (!_finalCallAudio) {
    _finalCallAudio = prepareFinalVoiceAudio(ctxState);
  } else {
    try {
      _finalCallAudio.muted = true;
      const p = _finalCallAudio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (!ctxState.finalPlayPhase && !ctxState.cancelled) {
            _finalCallAudio.pause();
            if (_finalCallAudio.readyState > 0) {
              try { _finalCallAudio.currentTime = 0; } catch (_) {}
            }
            _finalCallAudio.muted = false;
          }
        }).catch(() => {});
      }
    } catch (_) {}
  }
  const audioEl = _finalCallAudio;

  SFX.amuletSnapVoid();

  // ここは演出としてテンポを崩さず即座に表示
  const gid = state.nextGroupId++;
  state.activeSourceKey = "final_call_amulet";
  state.sourceGroupMap["final_call_amulet"] = gid;
  state.logs.push(
    { kind: "source", groupId: gid, sourceKey: "final_call_amulet", cat: "horror", catLabel: "最終通話（赤い玉）", label: "通話中に赤い玉を手に取る", jump: { type: "phone" } },
    { kind: "horror", text: "こたつ台の上の赤い玉を、指先でそっと掴み上げた。" },
    { kind: "horror", text: "ひやりとした冷たさが掌へ広がった瞬間、受話器の向こうで喋っていた穏やかな女性の声が、ぷつりと途切れた。" }
  );

  renderLogs();
  updateNavs();
  renderToolBody();
  saveGame();

  const startVoiceTid = setTimeout(() => {
    if (!state.finalCallStarted || state.ended || _finalCallAudio !== audioEl) {
      ctxState.cancelled = true;
      return;
    }

    const wave = document.getElementById("final-waveform");
    if (wave) {
      wave.classList.remove("calm");
      wave.classList.add("active");
    }

    const glitchFragments = [
      "……ああああああ……",
      "……ああああああああああええええええええええ……",
      "……ああああああああああえええええええええええええうええええええええ……",
      "……ぎぃぅるぁああああああ、ぉえぇえええええええ……じﾞぇぎ……",
      "……頸ヴぁ……ああああああえええええええ、ぁﾞ……ぬ……　ﾞっ……"
    ];
    let gi = 0;
    const gInt = setInterval(() => {
      if (gi < glitchFragments.length) {
        state.finalTranscriptText = glitchFragments[gi++];
        const transEl = document.getElementById("final-transcript");
        if (transEl) transEl.textContent = state.finalTranscriptText;
      }
    }, 900);
    _finalCallTimers.push(gInt);

    state.logs.push({
      kind: "dialogue",
      speaker: "受話器の向こう",
      text: "……っ！ さっきまで穏やかに話していた声ではない。\n日本語ではない。英語でもない。\n鼓膜の内側にへばりつくような、本能が吐き気を覚えるほど異質な音――人間の喉から出る声ではなかった。",
      style: "horror"
    });
    renderLogs();
    saveGame();

    let endedOnce = false;
    const triggerEnd = () => {
      if (endedOnce) return;
      endedOnce = true;
      ctxState.cancelled = true;
      clearFinalCallTimers();
      audioEl.onended = null;
      audioEl.onerror = null;
      if (_finalCallAudio === audioEl) _finalCallAudio = null;
      const w = document.getElementById("final-waveform");
      if (w) w.classList.remove("active");
      showEndScreen();
    };

    let fallbackUsed = false;
    const runFallback = (reason) => {
      if (fallbackUsed || endedOnce) return;
      fallbackUsed = true;
      audioEl.onended = null;
      audioEl.onerror = null;
      console.error("WAV再生に失敗したため代替ボイスを使用:", ASSETS.audio_final_voice.src, reason);
      SFX.playFallbackInhumanVoice(5.0, triggerEnd);
    };

    ctxState.finalPlayPhase = true;

    if (audioEl.error) {
      runFallback(audioEl.error);
      return;
    }

    audioEl.muted = Boolean(state.stageMuted);
    audioEl.volume = 1.0;
    audioEl.playbackRate = 1.0;
    if (audioEl.readyState > 0) {
      try { audioEl.currentTime = 0; } catch (_) {}
    }
    audioEl.onended = () => {
      if (!endedOnce) {
        _finalCallTimers.push(setTimeout(triggerEnd, 350));
      }
    };
    audioEl.onerror = (e) => runFallback(e);

    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => runFallback(err));
    }
  }, 1800);
  _finalCallTimers.push(startVoiceTid);
};

let _endScreenTimers = [];

function clearEndScreenTimers() {
  _endScreenTimers.forEach((id) => clearTimeout(id));
  _endScreenTimers = [];
}

function showEndScreen(immediate = false) {
  clearEndScreenTimers();
  state.ended = true;
  saveGame();
  const endEl = document.getElementById("end-screen");
  const titleEl = document.getElementById("end-title");
  const noticeEl = document.getElementById("end-prize-notice");
  const subEl = document.getElementById("end-sub");
  const footerEl = document.getElementById("end-footer");
  if (!endEl) return;

  endEl.classList.add("open");
  if (immediate) {
    if (titleEl) titleEl.classList.add("show");
    if (noticeEl) noticeEl.classList.add("show");
    if (subEl) subEl.classList.add("show");
    if (footerEl) footerEl.classList.add("show");
    return;
  }

  SFX.endCurtainTone();
  _endScreenTimers.push(setTimeout(() => {
    if (!state.ended) return;
    if (titleEl) titleEl.classList.add("show");
  }, 1200));
  _endScreenTimers.push(setTimeout(() => {
    if (!state.ended) return;
    if (noticeEl) noticeEl.classList.add("show");
  }, 3400));
  _endScreenTimers.push(setTimeout(() => {
    if (!state.ended) return;
    if (subEl) subEl.classList.add("show");
    if (footerEl) footerEl.classList.add("show");
  }, 4600));
}

function rollbackToBeforeFinalCall(targetState) {
  cancelFinalCallSequence();
  targetState.ended = false;
  targetState.finalCallStarted = false;
  targetState.inCallWith = null;
  targetState.finalCallStage = 0;
  targetState.finalCallSec = 0;
  targetState.finalTranscriptText = "……";
  targetState.holdingAmulet = false;
  targetState.shizukoContactNoticed = true;
  targetState.finalCallUnlocked = true;
  targetState.phase = 8;
  targetState.dialBuffer = SHIZUKO_CONTACT.phone;
  targetState.phoneLogTarget = "";
  targetState.phoneLogStatus = "";
  targetState.phoneLogEntries = [];
  targetState.activeTab = "phone";
  targetState.mobileView = "tool";
  targetState.pendingLogs = [];

  if (Array.isArray(targetState.logs)) {
    const cutIdx = targetState.logs.findIndex(
      (x) => x.kind === "source" && (x.sourceKey === "final_call" || x.sourceKey === "final_call_amulet")
    );
    if (cutIdx !== -1) {
      targetState.logs = targetState.logs.slice(0, cutIdx);
    } else {
      targetState.logs = targetState.logs.filter(
        (x) => !(x.kind === "inline_kw" && x.kwId === "kw_pickup_orb")
      );
    }
  }
  if (targetState.kwSolved) {
    delete targetState.kwSolved.kw_pickup_orb;
  }
  if (targetState.sourceGroupMap) {
    delete targetState.sourceGroupMap.final_call;
    delete targetState.sourceGroupMap.final_call_amulet;
  }
  targetState.activeSourceKey = "album_shizuko_phone";
}

/* ============================================================================
 * 序盤イベント：お年賀の包み 宛先メモ復元（テスト版v2をそのまま組み込み）
 * ============================================================================ */
const NENGA_PARCELS = [
  {
    id: "p1",
    name: "包み①",
    appearance: "包み②と同じ包装紙で丁寧に包まれている。水引ゴムが掛かっている。",
    weightShort: "いちばん重い",
    weightDetail: "手に取ってみると、4つの中でいちばんずっしりと重い。硬い箱に入っているようだ。",
    tiltShort: "音はしない",
    tiltDetail: "そっと傾けてみたが、音はまったくしない。中身がぎっしり詰まっている感触だ。",
    correctNeighbor: "kobayashi",
    trueItem: "栗羊羹 2本入",
    soundWeight: "ngLiftHeavy",
    soundTilt: "ngTiltSilent",
    svg() {
      return `
        <svg width="210" height="115" viewBox="0 0 210 115" preserveAspectRatio="xMidYMid meet" role="img" aria-label="包み①">
          <ellipse cx="106" cy="96" rx="82" ry="12" fill="rgba(54,38,22,0.14)"/>
          <polygon points="18,46 158,28 192,48 52,68" fill="#faf5ec" stroke="#c9b9a3" stroke-width="1.5"/>
          <polygon points="18,46 158,28 175,38 35,57" fill="#c85346" opacity="0.88"/>
          <polygon points="18,46 52,68 52,96 18,74" fill="#e8dfd0" stroke="#c2b29c" stroke-width="1.5"/>
          <polygon points="52,68 192,48 192,76 52,96" fill="#f3ece0" stroke="#c2b29c" stroke-width="1.5"/>
          <polygon points="52,68 192,48 192,58 52,78" fill="#b8483c" opacity="0.82"/>
          <line x1="88" y1="37" x2="122" y2="58" stroke="#cca24c" stroke-width="3.2"/>
          <line x1="122" y1="58" x2="122" y2="86" stroke="#b88e3a" stroke-width="3.2"/>
          <ellipse cx="105" cy="48" rx="9" ry="5" fill="none" stroke="#c99d43" stroke-width="2.2" transform="rotate(-12 105 48)"/>
        </svg>
      `;
    }
  },
  {
    id: "p2",
    name: "包み②",
    appearance: "包み①と同じ包装紙で包まれている。4つの中では平たくて幅が広い。",
    weightShort: "大きさのわりに軽め",
    weightDetail: "抱えてみると、大きさのわりには重すぎない（中くらいの重さ）。",
    tiltShort: "カサカサ音",
    tiltDetail: "そっと傾けると、中で袋同士が「カサカサ」と軽く擦れ合う音がした。",
    correctNeighbor: "takahashi",
    trueItem: "特選 煎餅 24枚入",
    soundWeight: "ngLiftLight",
    soundTilt: "ngTiltCrinkle",
    svg() {
      return `
        <svg width="220" height="115" viewBox="0 0 220 115" preserveAspectRatio="xMidYMid meet" role="img" aria-label="包み②">
          <ellipse cx="110" cy="98" rx="88" ry="12" fill="rgba(54,38,22,0.14)"/>
          <polygon points="14,50 132,20 206,52 88,84" fill="#faf5ec" stroke="#c9b9a3" stroke-width="1.5"/>
          <polygon points="14,50 132,20 166,35 48,66" fill="#c85346" opacity="0.88"/>
          <polygon points="14,50 88,84 88,101 14,67" fill="#e8dfd0" stroke="#c2b29c" stroke-width="1.5"/>
          <polygon points="88,84 206,52 206,69 88,101" fill="#f3ece0" stroke="#c2b29c" stroke-width="1.5"/>
          <line x1="72" y1="35" x2="146" y2="68" stroke="#cca24c" stroke-width="3"/>
          <line x1="146" y1="68" x2="146" y2="85" stroke="#b88e3a" stroke-width="3"/>
          <line x1="51" y1="67" x2="169" y2="36" stroke="#cca24c" stroke-width="2.4"/>
          <circle cx="110" cy="51" r="6" fill="none" stroke="#c99d43" stroke-width="2.2"/>
        </svg>
      `;
    }
  },
  {
    id: "p3",
    name: "包み③",
    appearance: "他の包みとは違う包装紙で、細い紐が十字に掛かっている。4つの中では小ぶりだ。",
    weightShort: "ほどよい重さ",
    weightDetail: "片手でも持てるサイズで、重さはほどよい（中くらい）。",
    tiltShort: "サラサラ音",
    tiltDetail: "耳を近づけてそっと振ると、中で乾いた葉のようなものが「サラサラ……」とかすかに鳴る音がした。",
    correctNeighbor: "yamamoto",
    trueItem: "煎茶・ほうじ茶詰合せ",
    soundWeight: "ngLiftLight",
    soundTilt: "ngTiltTea",
    svg() {
      return `
        <svg width="180" height="115" viewBox="0 0 180 115" preserveAspectRatio="xMidYMid meet" role="img" aria-label="包み③">
          <ellipse cx="92" cy="95" rx="52" ry="11" fill="rgba(54,38,22,0.15)"/>
          <polygon points="44,44 108,26 140,46 76,65" fill="#4f725d" stroke="#365041" stroke-width="1.5"/>
          <polygon points="44,44 76,65 76,94 44,73" fill="#3a5746" stroke="#2c4335" stroke-width="1.5"/>
          <polygon points="76,65 140,46 140,75 76,94" fill="#456652" stroke="#2c4335" stroke-width="1.5"/>
          <line x1="76" y1="35" x2="108" y2="55" stroke="#d8c39b" stroke-width="2.6"/>
          <line x1="108" y1="55" x2="108" y2="84" stroke="#c3ab7d" stroke-width="2.6"/>
          <line x1="60" y1="54" x2="124" y2="36" stroke="#d8c39b" stroke-width="2.4"/>
          <path d="M88,45 Q96,35 102,44 Q95,52 88,45" fill="none" stroke="#e5d3b0" stroke-width="2"/>
        </svg>
      `;
    }
  },
  {
    id: "p4",
    name: "包み④",
    appearance: "他の包みとは違う包装紙で包まれている。折り返しの隅に「丸」と入った小さなシールが貼られている。",
    weightShort: "いちばん軽い",
    weightDetail: "手に取ってみると、4つの中で驚くほどいちばん軽い。",
    tiltShort: "丸い缶がコトン",
    tiltDetail: "そっと傾けると、箱の中で丸い缶のようなものがわずかに「コトン」と動く感触が伝わった。",
    correctNeighbor: "sato",
    trueItem: "焼海苔 2缶詰合せ",
    soundWeight: "ngLiftLight",
    soundTilt: "ngTiltTin",
    svg() {
      return `
        <svg width="200" height="115" viewBox="0 0 200 115" preserveAspectRatio="xMidYMid meet" role="img" aria-label="包み④">
          <ellipse cx="100" cy="98" rx="70" ry="12" fill="rgba(54,38,22,0.15)"/>
          <polygon points="28,44 126,22 172,48 74,70" fill="#3a5273" stroke="#263852" stroke-width="1.5"/>
          <polygon points="28,44 74,70 74,99 28,73" fill="#2c405c" stroke="#1f2e42" stroke-width="1.5"/>
          <polygon points="74,70 172,48 172,77 74,99" fill="#334a69" stroke="#1f2e42" stroke-width="1.5"/>
          <line x1="77" y1="33" x2="123" y2="59" stroke="#dce2ea" stroke-width="2.5" opacity="0.85"/>
          <line x1="123" y1="59" x2="123" y2="88" stroke="#c3ccd8" stroke-width="2.5" opacity="0.85"/>
          <circle cx="150" cy="67" r="9" fill="#efe6d0" stroke="#9e8e6e" stroke-width="1.2"/>
          <text x="150" y="71" text-anchor="middle" font-size="10" font-family="serif" fill="#3d3224">丸</text>
        </svg>
      `;
    }
  }
];

const NENGA_NEIGHBORS = [
  {
    id: "sato",
    label: "佐藤様",
    shortName: "佐藤さん",
    relation: "お隣・ご夫婦二人暮らし",
    nobuyoTalk: "「お隣の佐藤さんはね、ご主人が甘いものが苦手でお菓子はあまり召し上がらないのよ。それと先月、お庭の柿をいただいたお礼に『さつき園』の品を差し上げたばかりだから、今回はそれと重ならない食卓の品にしたはずなの」",
    shortNote: "お菓子は苦手。先月『さつき園』の品を差し上げたばかりなので、それ以外の食卓の品。"
  },
  {
    id: "takahashi",
    label: "高橋様",
    shortName: "高橋さん",
    relation: "お向かい・お孫さんたちが帰省中",
    nobuyoTalk: "「お向かいの高橋さんはね、毎年お正月にお孫さんたちが何人も集まるのよ。みんなで分けやすいように、いちばん数がたくさん入っている品を選んだわ」",
    shortNote: "お孫さんが大勢集まるので、みんなで分けやすいよう数のいちばん多い品。"
  },
  {
    id: "yamamoto",
    label: "山本様",
    shortName: "山本さん",
    relation: "裏のお宅・一人暮らしの年配の女性",
    nobuyoTalk: "「裏の山本さんはお一人暮らしだから、『お菓子や一度にたくさん入ったものは食べきれなくて……』っておっしゃるのよ。だから普段のくつろぎの時間に、少しずつゆっくり楽しめる品にしたわ」",
    shortNote: "一人暮らし。お菓子や数の多いものは持て余すため、少しずつゆっくり楽しめる品。"
  },
  {
    id: "kobayashi",
    label: "小林様",
    shortName: "小林さん",
    relation: "斜め向かい・秋に越してきた若いご夫婦",
    nobuyoTalk: "「斜め向かいの小林さんは、秋に引っ越してこられた若いご夫婦なのよ。ご挨拶のとき『まだ家に急須を持っていないんです』って笑ってらしてね。引っ越し祝いも兼ねて、越後屋百貨店で買った品のどちらかにしたのは覚えてるんだけど……」",
    shortNote: "急須を持っていない。越後屋百貨店で買った品のどちらか。"
  }
];

const NENGA_MEMO_OPTIONS = [
  { id: "", label: "未メモ" },
  { id: "yokan", label: "栗羊羹" },
  { id: "senbei", label: "煎餅詰合せ" },
  { id: "tea", label: "煎茶・ほうじ茶" },
  { id: "nori", label: "焼海苔" }
];

let _nengaSolveTimer = null;

function clearNengaSolveTimer() {
  if (_nengaSolveTimer) {
    clearTimeout(_nengaSolveTimer);
    _nengaSolveTimer = null;
  }
}

function ngGetNeighbor(id) {
  return NENGA_NEIGHBORS.find((n) => n.id === id) || null;
}

function ngGetAssignedParcel(neighborId) {
  const ng = state.nengaState;
  for (const p of NENGA_PARCELS) {
    if (ng.assignments[p.id] === neighborId) return p;
  }
  return null;
}

window.openNengaStage = function () {
  if (state.nengaSolved) return;
  SFX.ngPaper();
  state.nengaOpen = true;
  updateNavs();
  renderNengaStage();
  window.scrollTo(0, 0);
  saveGame();
};

window.exitNengaToStory = function () {
  SFX.ngSoftClick(420);
  state.nengaOpen = false;
  updateNavs();
  saveGame();
};

function renderNengaStage() {
  const root = document.getElementById("nenga-stage");
  if (!root) return;
  if (!state.nengaOpen || state.nengaSolved) {
    root.innerHTML = "";
    return;
  }

  const ng = state.nengaState || (state.nengaState = createInitialNengaState());
  const selP = NENGA_PARCELS.find((x) => x.id === ng.selectedParcelId) || NENGA_PARCELS[0];
  const hasWeight = Boolean(ng.inspectedWeight[selP.id]);
  const hasTilt = Boolean(ng.inspectedTilt[selP.id]);
  const assignedId = ng.assignments[selP.id];
  const count = NENGA_PARCELS.filter((p) => Boolean(ng.assignments[p.id])).length;

  const bannerText = ng.puzzleSolved
    ? "「ありがとう、助かったわあ！ ちょうどお茶も沸いたみたいだから、こたつでゆっくりしましょう」"
    : "「こたつの上の4つの包み、どれがどのお宅宛てだったか付箋を貼り直してくれないかしら。年末のレシートもそこにあるから、ゆっくり見ていいわよ」";

  const qp = ng.quickPicker;
  const parcelGridHtml = NENGA_PARCELS.map((p) => {
    const isSel = ng.selectedParcelId === p.id;
    const assignedIdHere = ng.assignments[p.id];
    const assignedNb = ngGetNeighbor(assignedIdHere);
    const memoOpt = NENGA_MEMO_OPTIONS.find((m) => m.id === ng.itemMemos[p.id]);
    const pw = Boolean(ng.inspectedWeight[p.id]);
    const pt = Boolean(ng.inspectedTilt[p.id]);
    const isStickyOpen = Boolean(qp && qp.parcelId === p.id && qp.type === "sticky");
    const isMemoOpen = Boolean(qp && qp.parcelId === p.id && qp.type === "memo");
    const obsHtml = [
      pw ? `<span class="ng-obs-pill new">重さ：${escapeHtml(p.weightShort)}</span>` : "",
      pt ? `<span class="ng-obs-pill new">傾き：${escapeHtml(p.tiltShort)}</span>` : ""
    ].filter(Boolean).join("") || `<span class="ng-obs-pill">まだ触っていない</span>`;

    let quickPickerHtml = "";
    if (isStickyOpen && !ng.puzzleSolved) {
      quickPickerHtml = `
        <div class="ng-quick-picker" onclick="event.stopPropagation();">
          <div class="ng-quick-picker-head">
            <span>貼る付箋を選ぶ</span>
            <button type="button" class="ng-quick-close" onclick="ngCloseQuickPicker()">× 閉じる</button>
          </div>
          <div class="ng-quick-options">
            ${NENGA_NEIGHBORS.map((n) => {
              const attachedHere = assignedIdHere === n.id;
              const otherParcel = ngGetAssignedParcel(n.id);
              const attachedOther = otherParcel && otherParcel.id !== p.id;
              return `
                <button
                  type="button"
                  class="ng-sticky-pick-btn ${attachedHere ? "attached-here" : attachedOther ? "attached-other" : ""}"
                  onclick="ngAssignSticky('${p.id}', '${n.id}')"
                >${escapeHtml(n.label)}${attachedHere ? "（貼付中）" : attachedOther ? "（" + otherParcel.name + "）" : ""}</button>
              `;
            }).join("")}
            ${assignedIdHere
              ? `<button type="button" class="ng-quick-unassign-btn" onclick="ngUnassignParcel('${p.id}')">付箋を外す</button>`
              : ""}
          </div>
        </div>
      `;
    } else if (isMemoOpen && !ng.puzzleSolved) {
      quickPickerHtml = `
        <div class="ng-quick-picker" onclick="event.stopPropagation();">
          <div class="ng-quick-picker-head">
            <span>中身メモを選ぶ</span>
            <button type="button" class="ng-quick-close" onclick="ngCloseQuickPicker()">× 閉じる</button>
          </div>
          <div class="ng-quick-options">
            ${NENGA_MEMO_OPTIONS.map((m) => `
              <button
                type="button"
                class="ng-memo-pick-btn ${ng.itemMemos[p.id] === m.id ? "active" : ""}"
                onclick="ngSetItemMemo('${p.id}', '${m.id}')"
              >${escapeHtml(m.label)}</button>
            `).join("")}
          </div>
        </div>
      `;
    }

    return `
      <div class="ng-parcel-card ${isSel ? "selected" : ""}" role="button" tabindex="0" onclick="ngSelectParcel('${p.id}')" onkeydown="ngHandleParcelCardKey(event, '${p.id}')">
        <div class="ng-parcel-card-top">
          <span class="ng-parcel-num">${escapeHtml(p.name)}</span>
          <button
            type="button"
            class="ng-parcel-memo-chip ${memoOpt && memoOpt.id ? "set" : ""} ${isMemoOpen ? "picker-open" : ""}"
            ${ng.puzzleSolved ? "disabled" : ""}
            onclick="event.stopPropagation(); ngToggleQuickPicker('${p.id}', 'memo')"
          >
            <span>${memoOpt && memoOpt.id ? "メモ：" + escapeHtml(memoOpt.label) : "中身：未メモ"}</span>
            <span class="ng-chip-caret">${isMemoOpen ? "▴" : "▾"}</span>
          </button>
        </div>
        <div class="ng-parcel-svg-wrap">
          ${p.svg()}
          ${assignedNb
            ? `<button type="button" class="ng-stuck-note ${isStickyOpen ? "picker-open" : ""}" ${ng.puzzleSolved ? "disabled" : ""} onclick="event.stopPropagation(); ngToggleQuickPicker('${p.id}', 'sticky')"><span>${escapeHtml(assignedNb.label)}</span><span class="ng-chip-caret">${isStickyOpen ? "▴" : "▾"}</span></button>`
            : `<button type="button" class="ng-unstuck-slot ${isStickyOpen ? "picker-open" : ""}" ${ng.puzzleSolved ? "disabled" : ""} onclick="event.stopPropagation(); ngToggleQuickPicker('${p.id}', 'sticky')"><span>付箋を貼る</span><span class="ng-chip-caret">${isStickyOpen ? "▴" : "▾"}</span></button>`}
        </div>
        ${quickPickerHtml}
        <div class="ng-parcel-obs-list">${obsHtml}</div>
      </div>
    `;
  }).join("");

  let clueBodyHtml = "";
  if (ng.activeClueTab === "talk") {
    const activeNb = ngGetNeighbor(ng.selectedNeighborTalk);
    const askedCards = ng.askedNeighbors.map((id) => ngGetNeighbor(id)).filter(Boolean);
    clueBodyHtml = `
      <div style="font-size:0.8rem;color:#6c6052;">
        ご近所さん4軒について、のぶよに話を聞けます。
      </div>
      <div class="ng-neighbor-btn-grid">
        ${NENGA_NEIGHBORS.map((n) => {
          const asked = ng.askedNeighbors.includes(n.id);
          const isAct = ng.selectedNeighborTalk === n.id;
          return `
            <button type="button" class="ng-neighbor-ask-btn ${asked ? "asked" : ""} ${isAct ? "active" : ""}" onclick="ngAskNobuyo('${n.id}')">
              <div class="ng-nb-name">
                <span>${escapeHtml(n.shortName)}</span>
                ${asked ? `<span class="ng-nb-badge">聞いた</span>` : ""}
              </div>
              <span class="ng-nb-rel">${escapeHtml(n.relation)}</span>
            </button>
          `;
        }).join("")}
      </div>
      ${activeNb ? `
        <div class="ng-nobuyo-answer-card">
          <div style="font-family:var(--font-sans);font-size:0.72rem;font-weight:700;color:#8c662e;margin-bottom:4px;">のぶよ（${escapeHtml(activeNb.shortName)}について）</div>
          <div>${escapeHtml(activeNb.nobuyoTalk)}</div>
        </div>
      ` : `
        <div class="ng-nobuyo-answer-card" style="color:#6b5c4a;">
          上の4軒から名前を選ぶと、そのお宅へどんな基準でお年賀を選んだか、のぶよが覚えていることを話してくれます。
        </div>
      `}
      ${askedCards.length ? `
        <div>
          <div style="font-size:0.75rem;font-weight:700;color:#5c4f41;margin-bottom:6px;">聞き出した内容の控え</div>
          <div class="ng-nobuyo-memo-summary">
            ${askedCards.map((n) => `
              <div class="ng-memo-summary-item">
                <strong>${escapeHtml(n.shortName)}</strong>：${escapeHtml(n.shortNote)}
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}
    `;
  } else if (ng.activeClueTab === "receipts") {
    clueBodyHtml = `
      <div style="font-size:0.8rem;color:#6c6052;">
        年末に買い物をしたときのレシートが3枚、クリップで留めてありました。
      </div>
      <div class="ng-receipt-stack">
        <div class="ng-receipt-paper">
          <div class="ng-receipt-store">越後屋百貨店 地下銘菓売場</div>
          <div class="ng-receipt-date"><span>2026/12/29 14:18</span><span>レジNo.04</span></div>
          <div class="ng-receipt-line"><span>栗羊羹 2本入</span><span>¥2,400</span></div>
          <div class="ng-receipt-line"><span>特選 煎餅 24枚入</span><span>¥2,160</span></div>
          <div class="ng-receipt-line"><span>御年賀のし包装 ×2</span><span>¥0</span></div>
          <div class="ng-receipt-total"><span>合計（税込）</span><span>¥4,560</span></div>
        </div>

        <div class="ng-receipt-paper">
          <div class="ng-receipt-store">茶舗 さつき園</div>
          <div class="ng-receipt-date"><span>2026/12/30 10:42</span><span>領収証</span></div>
          <div class="ng-receipt-line"><span>煎茶・ほうじ茶詰合せ</span><span>¥2,500</span></div>
          <div class="ng-receipt-line"><span>進物包装（御年賀）</span><span>¥0</span></div>
          <div class="ng-receipt-total"><span>合計（税込）</span><span>¥2,500</span></div>
        </div>

        <div class="ng-receipt-paper">
          <div class="ng-receipt-store">丸山海苔店</div>
          <div class="ng-receipt-date"><span>2026/12/30 11:15</span><span>領収証</span></div>
          <div class="ng-receipt-line"><span>焼海苔 2缶詰合せ</span><span>¥2,200</span></div>
          <div class="ng-receipt-line"><span>進物包装（御年賀）</span><span>¥0</span></div>
          <div class="ng-receipt-total"><span>合計（税込）</span><span>¥2,200</span></div>
        </div>
      </div>
    `;
  } else {
    clueBodyHtml = `
      <div class="ng-fallen-notes-box">
        <div style="font-size:0.78rem;font-weight:700;color:#4f4335;">こたつの隅に落ちていた4枚の付箋</div>
        <div class="ng-fallen-list">
          ${NENGA_NEIGHBORS.map((n) => {
            const p = ngGetAssignedParcel(n.id);
            return `
              <div class="ng-fallen-item ${p ? "placed" : ""}">
                <strong>${escapeHtml(n.label)}</strong>
                <span class="ng-fallen-status">${p ? "→ " + p.name + " に貼付中" : "まだ貼っていない"}</span>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <div class="ng-hand-memo-paper">
        <h4>のぶよのメモ帳（12月28日の買い物控え）</h4>
        <ul>
          <li>お年賀 4軒分（越後屋百貨店と商店街で揃える）</li>
          <li><strong>高橋さん</strong>：お孫さんが多いので数の多い品</li>
          <li><strong>佐藤さん</strong>：お菓子は避ける。先月のさつき園と重ならない品</li>
          <li><strong>小林さん</strong>：引っ越し祝いも兼ねて越後屋の品（急須なし）</li>
          <li><strong>山本さん</strong>：一人暮らし。お菓子は避けてゆっくり楽しめる品</li>
        </ul>
      </div>
    `;
  }

  root.innerHTML = `
    <div class="ng-top-bar">
      <div class="ng-top-left">
        <h2 class="ng-top-title">こたつの上のお年賀 — 宛先メモ復元</h2>
        <span class="ng-top-pill">のぶよのお手伝い</span>
      </div>
      <div class="ng-top-actions">
        <button class="btn-secondary" type="button" onclick="toggleStageMute()">${state.stageMuted ? "🔇 音声：OFF" : "🔊 音声：ON"}</button>
        <button class="btn-secondary" type="button" onclick="exitNengaToStory()">会話へ戻る</button>
      </div>
    </div>

    <div class="ng-nobuyo-banner">
      <span class="ng-nobuyo-tag">のぶよ</span>
      <span>${escapeHtml(bannerText)}</span>
    </div>

    <div class="ng-puzzle-grid">
      <section class="ng-panel">
        <div class="ng-panel-head">
          <h3 class="ng-panel-title">こたつの上のお年賀（4つの包み）</h3>
          <span class="ng-panel-sub">各包みの右上にある付箋・メモ欄をタップすると、その場で選べます</span>
        </div>

        <div class="ng-kotatsu-surface">
          <div class="ng-parcel-grid">${parcelGridHtml}</div>
        </div>

        <div class="ng-inspector-box">
          <div class="ng-inspector-head">
            <h3 class="ng-inspector-title">${escapeHtml(selP.name)} を確かめる</h3>
            <span style="font-size:0.76rem;color:#6c6052;">重さや傾けた感触を確かめて推理しよう</span>
          </div>

          <div class="ng-inspector-actions">
            <button class="ng-inspect-btn ${hasWeight ? "done" : ""}" type="button" onclick="ngInspectWeight('${selP.id}')">
              ${hasWeight ? "✓ " : ""}手に持って重さを確かめる
            </button>
            <button class="ng-inspect-btn ${hasTilt ? "done" : ""}" type="button" onclick="ngInspectTilt('${selP.id}')">
              ${hasTilt ? "✓ " : ""}そっと傾けてみる
            </button>
          </div>

          <div class="ng-inspect-findings">
            <div class="ng-finding-row">
              <span class="ng-finding-label">見た目</span>
              <span>${escapeHtml(selP.appearance)}</span>
            </div>
            ${hasWeight ? `
              <div class="ng-finding-row">
                <span class="ng-finding-label">重さ</span>
                <span>${escapeHtml(selP.weightDetail)}</span>
              </div>
            ` : ""}
            ${hasTilt ? `
              <div class="ng-finding-row">
                <span class="ng-finding-label">傾けた音</span>
                <span>${escapeHtml(selP.tiltDetail)}</span>
              </div>
            ` : ""}
          </div>

          <div class="ng-assign-block">
            <div class="ng-assign-row-label">
              <span>この包みに貼る宛先の付箋</span>
              ${assignedId
                ? `<button class="btn-secondary" style="font-size:0.7rem;padding:2px 8px;" type="button" onclick="ngUnassignParcel('${selP.id}')">付箋を外す</button>`
                : `<span style="font-weight:400;color:#6c6052;font-size:0.72rem;">どれか1枚を選んで貼ります</span>`}
            </div>
            <div class="ng-sticky-btn-row">
              ${NENGA_NEIGHBORS.map((n) => {
                const attachedHere = assignedId === n.id;
                const otherParcel = ngGetAssignedParcel(n.id);
                const attachedOther = otherParcel && otherParcel.id !== selP.id;
                return `
                  <button
                    type="button"
                    class="ng-sticky-pick-btn ${attachedHere ? "attached-here" : attachedOther ? "attached-other" : ""}"
                    onclick="ngAssignSticky('${selP.id}', '${n.id}')"
                  >
                    ${escapeHtml(n.label)}${attachedHere ? "（貼付中）" : attachedOther ? "（" + otherParcel.name + "）" : ""}
                  </button>
                `;
              }).join("")}
            </div>

            <div class="ng-assign-row-label" style="margin-top:4px;">
              <span>自分用の中身メモ（任意）</span>
              <span style="font-weight:400;color:#6c6052;font-size:0.71rem;">レシートから分かった中身を控えておけます</span>
            </div>
            <div class="ng-memo-chip-row">
              ${NENGA_MEMO_OPTIONS.map((m) => `
                <button
                  type="button"
                  class="ng-memo-pick-btn ${ng.itemMemos[selP.id] === m.id ? "active" : ""}"
                  onclick="ngSetItemMemo('${selP.id}', '${m.id}')"
                >${escapeHtml(m.label)}</button>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="ng-submit-bar">
          ${ng.feedback ? `<div class="ng-feedback-box ${ng.feedback.type === "ok" ? "ok" : ""}">${escapeHtml(ng.feedback.text)}</div>` : ""}
          <div class="ng-submit-row">
            <span class="ng-submit-progress">付箋を貼った包み：${count} / 4</span>
            <button class="btn-primary" type="button" ${count < 4 || ng.puzzleSolved ? "disabled" : ""} onclick="ngCheckAnswer()">この宛先でのぶよに見せる</button>
          </div>
        </div>
      </section>

      <section class="ng-panel">
        <div class="ng-clue-tabs" role="tablist">
          <button class="ng-clue-tab ${ng.activeClueTab === "talk" ? "active" : ""}" type="button" onclick="ngSetClueTab('talk')">のぶよに聞く</button>
          <button class="ng-clue-tab ${ng.activeClueTab === "receipts" ? "active" : ""}" type="button" onclick="ngSetClueTab('receipts')">年末のレシート</button>
          <button class="ng-clue-tab ${ng.activeClueTab === "memo" ? "active" : ""}" type="button" onclick="ngSetClueTab('memo')">付箋と走り書き</button>
        </div>
        <div class="ng-clue-body">${clueBodyHtml}</div>
      </section>
    </div>
  `;
}

window.ngHandleParcelCardKey = function (e, parcelId) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    window.ngSelectParcel(parcelId);
  }
};

window.ngToggleQuickPicker = function (parcelId, type) {
  const ng = state.nengaState;
  if (!ng || ng.puzzleSolved) return;
  SFX.ngSoftClick(type === "sticky" ? 560 : 500);
  ng.selectedParcelId = parcelId;
  if (ng.quickPicker && ng.quickPicker.parcelId === parcelId && ng.quickPicker.type === type) {
    ng.quickPicker = null;
  } else {
    ng.quickPicker = { parcelId, type };
  }
  renderNengaStage();
  saveGame();
};

window.ngCloseQuickPicker = function () {
  const ng = state.nengaState;
  if (!ng) return;
  SFX.ngSoftClick(420);
  ng.quickPicker = null;
  renderNengaStage();
  saveGame();
};

window.ngSelectParcel = function (parcelId) {
  SFX.ngSoftClick(480);
  state.nengaState.selectedParcelId = parcelId;
  state.nengaState.quickPicker = null;
  renderNengaStage();
  saveGame();
};

window.ngInspectWeight = function (parcelId) {
  const p = NENGA_PARCELS.find((x) => x.id === parcelId);
  if (!p) return;
  state.nengaState.inspectedWeight[parcelId] = true;
  SFX[p.soundWeight]();
  renderNengaStage();
  saveGame();
};

window.ngInspectTilt = function (parcelId) {
  const p = NENGA_PARCELS.find((x) => x.id === parcelId);
  if (!p) return;
  state.nengaState.inspectedTilt[parcelId] = true;
  SFX[p.soundTilt]();
  renderNengaStage();
  saveGame();
};

window.ngAssignSticky = function (parcelId, neighborId) {
  const ng = state.nengaState;
  if (ng.puzzleSolved) return;
  SFX.ngSticky();
  if (ng.assignments[parcelId] === neighborId) {
    ng.assignments[parcelId] = null;
  } else {
    for (const key of Object.keys(ng.assignments)) {
      if (ng.assignments[key] === neighborId) {
        ng.assignments[key] = null;
      }
    }
    ng.assignments[parcelId] = neighborId;
  }
  ng.feedback = null;
  ng.quickPicker = null;
  renderNengaStage();
  saveGame();
};

window.ngUnassignParcel = function (parcelId) {
  const ng = state.nengaState;
  if (ng.puzzleSolved) return;
  SFX.ngPaper();
  ng.assignments[parcelId] = null;
  ng.feedback = null;
  ng.quickPicker = null;
  renderNengaStage();
  saveGame();
};

window.ngSetItemMemo = function (parcelId, memoId) {
  SFX.ngSoftClick(520);
  state.nengaState.itemMemos[parcelId] = memoId;
  state.nengaState.quickPicker = null;
  renderNengaStage();
  saveGame();
};

window.ngSetClueTab = function (tab) {
  SFX.ngPaper();
  state.nengaState.activeClueTab = tab;
  renderNengaStage();
  saveGame();
};

window.ngAskNobuyo = function (neighborId) {
  SFX.ngSoftClick(460);
  const ng = state.nengaState;
  ng.selectedNeighborTalk = neighborId;
  if (!ng.askedNeighbors.includes(neighborId)) {
    ng.askedNeighbors.push(neighborId);
  }
  renderNengaStage();
  saveGame();
};

window.ngCheckAnswer = function () {
  const ng = state.nengaState;
  if (ng.puzzleSolved) return;
  const mismatches = NENGA_PARCELS.filter((p) => ng.assignments[p.id] !== p.correctNeighbor);

  if (mismatches.length === 0) {
    ng.puzzleSolved = true;
    ng.quickPicker = null;
    BGM.stop(true);
    SFX.ngWarmClear();
    ng.feedback = {
      type: "ok",
      text: "のぶよ「まあ、ぴったりだわ！ そうそう、そうやって選んだのを思い出したわよ」"
    };
    renderNengaStage();
    saveGame();

    clearNengaSolveTimer();
    _nengaSolveTimer = setTimeout(() => {
      _nengaSolveTimer = null;
      finishNengaAndReturnToStory();
    }, 1450);
    return;
  }

  SFX.ngGentleWrong();
  const pForSato = ngGetAssignedParcel("sato");
  const pForTaka = ngGetAssignedParcel("takahashi");
  const pForYama = ngGetAssignedParcel("yamamoto");
  const pForKoba = ngGetAssignedParcel("kobayashi");

  let hintText = "のぶよ「うーん、どれか少し入れ違っている気がするわ。レシートと包みの重さや音を、もう一回だけ見比べてみてもらえるかしら」";

  if (pForKoba && (pForKoba.id === "p3" || pForKoba.id === "p4")) {
    hintText = "のぶよ「あら、ちょっと待ってね……小林さんへは越後屋百貨店で買った品にしたはずなのよ。同じお店で買った2つは、包装紙も同じになっていると思うわ」";
  } else if (pForTaka && pForTaka.id !== "p2") {
    hintText = "のぶよ「ん？ お向かいの高橋さんはお孫さんたちが大勢集まるから、24枚入ったお煎餅にしたはずなのよ。傾けるとカサカサ音がする包みはどれだったかしら」";
  } else if (pForSato && (pForSato.id === "p1" || pForSato.id === "p2")) {
    hintText = "のぶよ「あら、お隣の佐藤さんはご主人がお菓子をあまり召し上がらないのよ。越後屋百貨店で買ったのは2つともお菓子だから、佐藤さん宛ては別のお店で買った品だったはずだわ」";
  } else if (pForSato && pForSato.id === "p3") {
    hintText = "のぶよ「そういえば佐藤さんへは、先月お礼に『さつき園』のお茶を差し上げたばかりなのよね。振ると茶葉の音がする包みとは別の品にしたはずなの」";
  } else if (pForYama && pForYama.id !== "p3") {
    hintText = "のぶよ「裏の山本さんはお一人暮らしだから、お菓子や数の多いものは避けて、お茶の時間に少しずつ楽しめる品にしたのよ」";
  }

  ng.feedback = { type: "wrong", text: hintText };
  renderNengaStage();
  saveGame();
};

function finishNengaAndReturnToStory() {
  if (state.nengaSolved) return;
  state.nengaOpen = false;
  state.nengaSolved = true;
  renderNengaStage();
  updateNavs();

  // 軽い感謝 ⇒ 通常会話に戻る ⇒ その後、他愛ない会話の中でたまたま卒園アルバムが目に入る
  queueStory(null, [
    { kind: "divider", text: "お年賀の包み4つに、宛先の付箋を貼り直した" },
    { kind: "thought", text: "レシートと包みの重さや感触を確かめながら、4つの包みに佐藤様・高橋様・山本様・小林様の付箋をそれぞれ貼り直した。" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「まあ、きれいに貼り直してくれたのね！ そうそう、佐藤さんが焼海苔で、高橋さんがお煎餅、山本さんがお茶で、小林さんが栗羊羹だったわ。こうやって並べてみるとちゃんと思い出せるものねえ」", style: "nobuyo" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「本当にありがとう。おかげで明日、ご近所さんへ安心して配れるわ。助かったわあ」", style: "nobuyo" },
    { kind: "dialogue", speaker: "私", text: "「どういたしまして。剥がれないように、端っこまでしっかり押さえておいたよ」", style: "default" },
    { kind: "thought", text: "のぶよはほっとしたように笑い、付箋を貼り終えた4つの包みを丁寧にこたつの端へ寄せた。" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「ほら、ちょうど台所のお湯も沸いたみたい。今あったかいお茶とお菓子を持ってくるから、足伸ばしてゆっくりしていてね」", style: "nobuyo" },
    { kind: "thought", text: "湯気の立つ急須を運んできたのぶよと向かい合い、みかんを剝きながら、正月ののんびりした会話の続きを楽しんだ。", sfx: "warmTeaAmbient" },
    { kind: "thought", text: "そんな他愛のない話をしながら辺りを見回していると、こたつの脇の棚に、古い紺色の卒園アルバムが置かれているのがたまたま目に入った。" },
    { kind: "thought", text: "ちょうどいい話のネタになると思い、私はその卒園アルバムを手に取って眺めてみることにした。" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「あら、それ……昔、保育園で働いていた頃のものかしらね。どこの町だったかも、どんな子たちがいたかも、もうぼんやりして思い出せないなあ」", style: "nobuyo" },
    { kind: "effect", name: "opening_ready_album" }
  ]);
}

/* ============================================================================
 * 朝霧沼への道 — ルート選択謎解き（テスト版と同一UI・SVG地図・演出を完全組み込み）
 * ============================================================================ */
const RT_CHECKPOINTS = [
  {
    id: "cp1",
    stepLabel: "CHECKPOINT 1 / 4",
    location: "上越JCT（新潟県）",
    mapNode: "joetsu",
    baseMinutes: 11 * 60 + 40,
    fuel: 78,
    title: "上越JCT — 冬の日本海側か、内陸迂回か",
    narration: "2027年1月2日、10時30分に新潟ののぶよの家を出発した。北陸自動車道を西へ走り、11時40分に上越JCTへ差し掛かった。フロントガラスを叩く雪粒が急に強くなり、前方の視界が白く霞み始めている。ここから滋賀県朝霧市へ向かうルートを決めなければならない。",
    radioTabLabel: "交通情報・ラジオ",
    clues: {
      nav: `
        <div class="rt-car-nav-screen">
          <div class="rt-car-nav-head">
            <span>CAR NAVIGATION SYSTEM</span>
            <span class="rt-nav-status-pill offline">VICS未受信（オフライン）</span>
          </div>
          <div style="font-size:0.86rem;color:#dff3f8;margin-bottom:6px;">
            推奨ルート：<strong>北陸自動車道 直進（糸魚川・富山・金沢経由）</strong>
          </div>
          <div style="font-size:0.78rem;color:#93b6c4;">
            ・目的地までの残距離：約315km<br>
            ・通常所要時間：約3時間40分（到着予想 15:20）<br>
            ・※通信モジュール未接続のため、最新の通行止め情報は反映されていません。
          </div>
        </div>
      `,
      radio: `
        <div class="rt-radio-box">
          <div class="rt-radio-freq">
            <span>📻 ハイウェイラジオ上越（1620kHz）</span>
            <span>11:35 更新</span>
          </div>
          <ul class="rt-traffic-list">
            <li><span class="rt-tag-closed">通行止</span><strong>北陸道（親不知IC〜朝日IC）</strong>：猛吹雪と集中除雪作業のため上下線通行止め。<strong>解除見込みは16:00以降</strong>。</li>
            <li><span class="rt-tag-closed">通行止</span><strong>国道8号（親不知海岸線）</strong>：高波・越波のため全面通行止め。</li>
            <li><span class="rt-tag-ok">通行可</span><strong>上信越自動車道（妙高・信濃町・長野方面）</strong>：冬タイヤ規制のみで通行可能（迂回による所要＋45分）。</li>
          </ul>
        </div>
      `,
      memo: `
        <div class="rt-paper-memo">
          <h4>手元メモ（出発前の確認）</h4>
          <p>・目的地：<strong>滋賀県朝霧市 沼ノ辺郷土資料館</strong></p>
          <p>・閉館時間：<span class="rt-paper-highlight">17:00 閉館</span>（正月特別開館中。これを超えると当時の記録を見られない）</p>
          <p>・車両状態：スタッドレスタイヤ装着済。ガソリンは出発時にほぼ満タン（現在78%）。</p>
        </div>
      `
    },
    choices: [
      {
        id: "cp1_hokuriku",
        title: "北陸自動車道をそのまま直進する（糸魚川・親不知方面）",
        sub: "カーナビ推奨の最短ルート（残3時間40分）",
        correct: false,
        blockedEdge: "joetsu_oyashirazu",
        failTitle: "通行止めで足止め（＋15分ロス）",
        failBody: "糸魚川ICの手前で電光掲示板が赤く点滅していた。『親不知IC〜朝日IC 猛吹雪のため通行止・解除16:00以降』。ここで16時まで待っていては、滋賀の資料館の閉館（17:00）には到底間に合わない。私は慌ててUターンし、上越JCTへ引き返した。"
      },
      {
        id: "cp1_r8",
        title: "国道8号へ降りて海岸沿いを西へ進む",
        sub: "高速がダメなら下の幹線道路で抜ける",
        correct: false,
        blockedEdge: "joetsu_oyashirazu",
        failTitle: "高波による全面通行止め（＋15分ロス）",
        failBody: "海岸沿いの国道8号へ降りたが、日本海から吹き付ける激しい波しぶきが路面を覆っていた。親不知の手前でバリケードが張られ『越波のため全面通行止』の標識が立っている。海沿いは完全に塞がれていた。上越JCTへ引き返すしかなかった。"
      },
      {
        id: "cp1_joshinetsu",
        title: "上信越自動車道へ入り、妙高・長野方面へ内陸迂回する",
        sub: "冬タイヤ規制のみ・通行可能（所要＋45分）",
        correct: true,
        nextDeltaMin: 115,
        logText: "上越JCT → 上信越道（長野方面へ内陸迂回）"
      }
    ]
  },

  {
    id: "cp2",
    stepLabel: "CHECKPOINT 2 / 4",
    location: "岡谷JCT・諏訪湖SA付近（長野県）",
    mapNode: "okaya",
    baseMinutes: 13 * 60 + 35,
    fuel: 35,
    title: "岡谷JCT — 正月帰省と冬山ルートの判断",
    narration: "上信越道から長野道へ入り、13時35分に岡谷JCT・諏訪湖SA付近まで南下してきた。ここで滋賀方面へ抜けるルートは3つある。燃料計の針は35%まで下がってきた。残り時間と燃料、そして1月2日という正月の道路状況を冷静に見極めなければならない。",
    radioTabLabel: "交通情報・ラジオ",
    clues: {
      nav: `
        <div class="rt-car-nav-screen">
          <div class="rt-car-nav-head">
            <span>ROUTE COMPARISON</span>
            <span class="rt-nav-status-pill offline">距離優先表示</span>
          </div>
          <div style="font-size:0.79rem;color:#cfe7ee;line-height:1.8;">
            ① <strong>国道158号（松本・安房峠・高山経由）</strong>：距離 最短（約185km）<br>
            ② <strong>国道153号（飯田・南信州の山間ルート）</strong>：距離 中間（約210km）<br>
            ③ <strong>中央道〜小牧JCT〜名神高速（関ヶ原経由）</strong>：距離 最長（約245km／SA給油可）
          </div>
        </div>
      `,
      radio: `
        <div class="rt-radio-box">
          <div class="rt-radio-freq">
            <span>📺 諏訪湖SA 道路交通情報モニター</span>
            <span>13:30 更新</span>
          </div>
          <ul class="rt-traffic-list">
            <li><span class="rt-tag-warn">大渋滞</span><strong>国道158号（安房峠付近）</strong>：大型車の雪道スタックにより片側交互通行。通過に<strong>約2時間半の渋滞</strong>が発生中。</li>
            <li><span class="rt-tag-warn">休業注意</span><strong>国道153号（南信州・山間部）</strong>：1月2日のため、沿線の個人経営ガソリンスタンドは<strong>軒並み正月休業中</strong>。</li>
            <li><span class="rt-tag-ok">通行可</span><strong>中央道〜小牧JCT〜名神（関ヶ原IC付近）</strong>：降雪により50km/h速度規制あるが通行可（所要＋25分、米原JCT到着予想15:55頃）。</li>
          </ul>
        </div>
      `,
      memo: `
        <div class="rt-paper-memo">
          <h4>車両・時間メモ</h4>
          <p>・燃料残量：<span class="rt-paper-highlight">残り35%</span>（高速のSAなら24時間営業のガソリンスタンドで給油できるが、休業中の多い冬の山道でガス欠になれば致命的だ）。</p>
          <p>・17:00の閉館まで、もう3時間半を切っている。2時間半の渋滞に捕まれば間に合わない。</p>
        </div>
      `
    },
    choices: [
      {
        id: "cp2_r158",
        title: "松本方面へ戻り、国道158号（安房峠・飛騨高山経由）で抜ける",
        sub: "距離は最も短いが、雪の峠越えルート",
        correct: false,
        blockedEdge: "okaya_matsumoto",
        failTitle: "安房峠の2時間半渋滞（＋15分ロス）",
        failBody: "松本方面へ向かいかけたところで、情報板に『安房峠 大型車スタック 通過150分』の文字が躍った。距離は短くても、ここで2時間半も足止めされれば確実に17時の閉館に間に合わない。急いで岡谷JCTへ引き返した。"
      },
      {
        id: "cp2_r153",
        title: "飯田山本ICから国道153号（南信州の山間ルート）へ入る",
        sub: "距離は中間だが、山間部の一般道が続く",
        correct: false,
        blockedEdge: "okaya_iida",
        failTitle: "給油不能・ガス欠の危険（＋15分ロス）",
        failBody: "山間部へ入ったところで給油しようとしたが、1月2日の正月休みで沿線のガソリンスタンドはどこもシャッターが閉まっていた。燃料計は30%を切っている。このまま雪の山道を進めば立ち往生しかねない。私は高速へ戻り、岡谷JCTで体制を立て直した。"
      },
      {
        id: "cp2_chuo",
        title: "SAで給油し、中央自動車道〜小牧JCT〜名神高速（関ヶ原経由）を進む",
        sub: "距離は長いが高速SAで給油でき、確実に滋賀へ入れる",
        correct: true,
        nextDeltaMin: 140,
        refuelTo: 68,
        logText: "岡谷JCT → SAで給油・中央道〜小牧JCT〜名神高速（関ヶ原経由）"
      }
    ]
  },

  {
    id: "cp3",
    stepLabel: "CHECKPOINT 3 / 4",
    location: "米原JCT（滋賀県）",
    mapNode: "maibara",
    baseMinutes: 15 * 60 + 55,
    fuel: 68,
    title: "米原JCT — 地図に載っていない「朝霧市沼ノ辺町」への降り口",
    narration: "関ヶ原の雪道を慎重に抜け、15時55分に滋賀県・米原JCTへ到達した。閉館まで残り約1時間。ところが、カーナビで『朝霧沼保育園』を検索しても閉園から40年経っているせいか該当なしと表示される。手元のWikipediaの控えと古い地元パンフレットから、正しいインターチェンジを割り出さなければならない。",
    radioTabLabel: "交通情報・ラジオ",
    clues: {
      nav: `
        <div class="rt-car-nav-screen">
          <div class="rt-car-nav-head">
            <span>DESTINATION SEARCH</span>
            <span class="rt-nav-status-pill">米原JCT 分岐 1.5km先</span>
          </div>
          <div style="font-size:0.8rem;color:#cfe7ee;line-height:1.8;">
            検索「朝霧沼保育園」→ <span style="color:#e0a458;">該当なし（1986年閉園）</span><br>
            検索「朝霧市沼ノ辺町」→ 旧市町村合併により境界が曖昧。最寄りICの自動案内不可。<br>
            分岐候補：<strong>彦根IC（南）</strong> ／ <strong>長浜IC（北）</strong> ／ <strong>木之本IC（さらに北）</strong>
          </div>
        </div>
      `,
      radio: `
        <div class="rt-radio-box">
          <div class="rt-radio-freq">
            <span>📻 滋賀県道路交通情報（AM/FM）</span>
            <span>15:50 更新</span>
          </div>
          <ul class="rt-traffic-list">
            <li><span class="rt-tag-closed">冬期閉鎖</span><strong>国道365号（木之本IC以北・栃ノ木峠方面）</strong>：積雪のため<strong>冬期通行止め（12月〜3月）</strong>。</li>
            <li><span class="rt-tag-ok">通行可</span><strong>北陸道（長浜IC）〜県道44号（東の山際方面）</strong>：除雪済・通行可能。</li>
            <li><span class="rt-tag-ok">通行可</span><strong>名神高速（彦根IC）〜琵琶湖岸道路</strong>：流れは順調。</li>
          </ul>
        </div>
      `,
      memo: `
        <div class="rt-paper-memo">
          <h4>Wikipedia控え ＆ 古い滋賀郷土パンフレット</h4>
          <p><strong>【Wikipedia】</strong>朝霧沼保育園：所在地 滋賀県朝霧市沼ノ辺町247番地。朝霧沼のほとりに位置した。</p>
          <p><strong>【地元パンフレット抜粋】</strong><br>
          「旧・沼ノ辺村（現・朝霧市東地区）は琵琶湖の北東、<span class="rt-paper-highlight">長浜から東の霧見山ふもとへ車で約20分</span>。湖岸ではなく内陸の沼のほとりに位置する。<span class="rt-paper-highlight">彦根より北、木之本より南</span>の静かな盆地である。」</p>
        </div>
      `
    },
    choices: [
      {
        id: "cp3_hikone",
        title: "名神高速をそのまま南下し、彦根ICで降りて湖岸道路へ進む",
        sub: "琵琶湖沿いを走る分かりやすいルート",
        correct: false,
        blockedEdge: "maibara_hikone",
        failTitle: "方角違い（＋15分ロス）",
        failBody: "彦根ICで降りて湖岸道路へ出たが、目の前に広がるのは琵琶湖の湖面ばかりだ。パンフレットには『湖岸ではなく内陸』『彦根より北』と書いてあった。南へ行き過ぎてしまった。私は米原JCT方面へ引き返した。"
      },
      {
        id: "cp3_kinomoto",
        title: "北陸道へ入り、木之本ICで降りて国道365号（栃ノ木峠方面）へ北上する",
        sub: "湖北のさらに北から山側へ回り込む",
        correct: false,
        blockedEdge: "maibara_kinomoto",
        failTitle: "冬期通行止めのゲート（＋15分ロス）",
        failBody: "木之本ICを降りて国道365号へ向かったが、前方に『冬期通行止』の大きな赤いゲートが降りていた。そもそもパンフレットにも『木之本より南』と記されていたはずだ。時間を無駄にしてしまった。長浜方面へ引き返した。"
      },
      {
        id: "cp3_nagahama",
        title: "北陸道へ入り、長浜ICで降りて東の山際（県道44号・旧沼ノ辺方面）へ進む",
        sub: "長浜から東へ約20分、霧見山ふもとの内陸へ",
        correct: true,
        nextDeltaMin: 30,
        logText: "米原JCT → 北陸道・長浜IC → 県道44号（東の山際・朝霧市方面）"
      }
    ]
  },

  {
    id: "cp4",
    stepLabel: "CHECKPOINT 4 / 4",
    location: "朝霧市沼ノ辺町・濃霧の三叉路",
    mapNode: "junction",
    baseMinutes: 16 * 60 + 25,
    fuel: 62,
    isFogZone: true,
    title: "濃霧の三叉路 — 異常なカーナビと実際の道路標識",
    narration: "長浜ICから東の山際へ入って約20分。朝霧市沼ノ辺町の盆地に入った途端、まるで白い壁に突っ込んだように濃い冬の霧が視界を覆った。16時25分、閉館まであと35分。三叉路の手前で停車した瞬間、沈黙していたカーナビの画面が不気味に明滅し始めた。",
    radioTabLabel: "車窓・道路標識",
    clues: {
      nav: `
        <div class="rt-car-nav-screen glitch">
          <div class="rt-car-nav-head" style="color:#ff8478;border-bottom-color:#5e1d19;">
            <span>NAV-SYS // OVERRIDE</span>
            <span class="rt-nav-status-pill error">目的地自動変更</span>
          </div>
          <div style="font-size:0.9rem;color:#ffd0ca;font-family:var(--font-serif);line-height:1.8;">
            目的地：<strong>『朝霧沼保育園』</strong><br>
            <span style="color:#ff6b5e;font-weight:700;">▶ この先 300m 左折（旧沼岸線）</span><br>
            <span style="font-size:0.82rem;color:#e8a098;">「桜の木の下でお待ちしています。みんなで遊びましょう。」</span>
          </div>
        </div>
      `,
      radio: `
        <div class="rt-sign-grid">
          <div class="rt-road-sign rust-sign">
            <div class="rt-sign-dir">← 左の道（旧沼岸線・霧が最も濃い）</div>
            錆びついた看板：<strong>『朝霧沼 堤防道 — この先 車両通行止・立入禁止』</strong><br>
            <span style="font-size:0.76rem;color:#b89c97;">霧の奥に、葉の落ちた古い桜の木のようなシルエットがぼんやりと立っている。</span>
          </div>
          <div class="rt-road-sign blue-sign">
            <div class="rt-sign-dir">↑ 直進（県道44号・本線）</div>
            はっきりとした市設標識：<strong>『↑ 朝霧市立 沼ノ辺郷土資料館 1.2km ／ 朝霧東公民館』</strong><br>
            <span style="font-size:0.76rem;color:#b9d4f0;">すぐ脇の電柱プレートには「沼ノ辺町 210」と記されている。</span>
          </div>
          <div class="rt-road-sign">
            <div class="rt-sign-dir">→ 右の道（山側へ登る細い道）</div>
            木製の案内板：<strong>『霧見山林道（冬期除雪なし・通行注意）』</strong>
          </div>
        </div>
      `,
      memo: `
        <div class="rt-paper-memo">
          <h4>いまの目的</h4>
          <p>まずは当時の閉園記録を探すため、閉館（17:00）前に<strong>『朝霧市立 沼ノ辺郷土資料館』</strong>へたどり着かなければならない。</p>
          <p>……カーナビの様子が明らかにおかしい。誰が設定したわけでもない『朝霧沼保育園』へ誘導している。画面の案内と、目の前の実際の道路標識、どちらを信じるべきか。</p>
        </div>
      `
    },
    choices: [
      {
        id: "cp4_left",
        title: "カーナビの案内通りに左折する（旧沼岸線へ）",
        sub: "『この先300m 左折 — 朝霧沼保育園』",
        correct: false,
        isHorrorFail: true,
        blockedEdge: "local_left",
        failTitle: "濃霧の行き止まり（＋10分ロス）",
        failBody: "誘われるように左へハンドルを切った。霧はさらに濃くなり、ヘッドライトの先が真っ白に塗りつぶされる。やがて錆びた『立入禁止』のフェンスが車の目の前に現れた。カーナビが壊れたように『目的地周辺です。案内を終了します。……遊びましょう』と繰り返している。背筋に冷たいものが走り、私は慌ててギアをバックに入れて三叉路まで引き返した。"
      },
      {
        id: "cp4_right",
        title: "右折して霧見山林道へ入る",
        sub: "山側へ抜ける細い道",
        correct: false,
        blockedEdge: "local_right",
        failTitle: "未除雪の雪道で行き止まり（＋10分ロス）",
        failBody: "林道へ入った途端、除雪されていない深い雪にタイヤが取られ始めた。これ以上進めばスタックしてしまう。慎重にバックして三叉路へ戻った。"
      },
      {
        id: "cp4_straight",
        title: "異常なカーナビを無視し、実際の標識通りに直進する（県道44号）",
        sub: "『↑ 朝霧市立 沼ノ辺郷土資料館 1.2km』",
        correct: true,
        nextDeltaMin: 8,
        logText: "濃霧の三叉路 → 異常なナビを無視し、県道44号を直進"
      }
    ]
  }
];

function rtFormatTime(totalMin) {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function rtFormatRemaining(totalMin) {
  const deadline = 17 * 60;
  const diff = deadline - totalMin;
  if (diff <= 0) return { text: `閉館超過（${Math.abs(diff)}分）`, danger: true };
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return {
    text: h > 0 ? `残り ${h}時間${m}分` : `残り ${m}分`,
    danger: diff <= 40
  };
}

function renderRtWideMapSvg(rs) {
  const cp = RT_CHECKPOINTS[Math.min(rs.cpIndex, 2)];
  const currentNode = cp.mapNode;
  const nodes = {
    niigata:    { x: 470, y: 42,  label: "新潟（出発）" },
    nagaoka:    { x: 430, y: 88,  label: "長岡JCT" },
    joetsu:     { x: 375, y: 120, label: "上越JCT" },
    oyashirazu: { x: 295, y: 112, label: "親不知(北陸道)" },
    toyama:     { x: 215, y: 138, label: "富山・金沢" },
    nagano:     { x: 365, y: 175, label: "更埴JCT(長野)" },
    okaya:      { x: 335, y: 235, label: "岡谷JCT" },
    matsumoto:  { x: 265, y: 205, label: "安房峠(R158)" },
    iida:       { x: 290, y: 280, label: "飯田(R153)" },
    komaki:     { x: 215, y: 290, label: "小牧JCT" },
    maibara:    { x: 145, y: 250, label: "米原JCT" },
    kinomoto:   { x: 140, y: 188, label: "木之本IC(R365)" },
    nagahama:   { x: 115, y: 222, label: "長浜IC" },
    hikone:     { x: 125, y: 295, label: "彦根IC" },
    asagiri:    { x: 65,  y: 215, label: "朝霧市・沼ノ辺町" }
  };

  const traveled = new Set(["niigata_nagaoka", "nagaoka_joetsu"]);
  if (rs.cpIndex >= 1) {
    traveled.add("joetsu_nagano");
    traveled.add("nagano_okaya");
  }
  if (rs.cpIndex >= 2) {
    traveled.add("okaya_komaki");
    traveled.add("komaki_maibara");
  }

  const edges = [
    { id: "niigata_nagaoka",   a: "niigata",    b: "nagaoka" },
    { id: "nagaoka_joetsu",    a: "nagaoka",    b: "joetsu" },
    { id: "joetsu_oyashirazu", a: "joetsu",     b: "oyashirazu" },
    { id: "oyashirazu_toyama", a: "oyashirazu", b: "toyama" },
    { id: "toyama_kinomoto",   a: "toyama",     b: "kinomoto" },
    { id: "joetsu_nagano",     a: "joetsu",     b: "nagano" },
    { id: "nagano_okaya",      a: "nagano",     b: "okaya" },
    { id: "okaya_matsumoto",   a: "okaya",      b: "matsumoto" },
    { id: "matsumoto_toyama",  a: "matsumoto",  b: "toyama" },
    { id: "okaya_iida",        a: "okaya",      b: "iida" },
    { id: "iida_komaki",       a: "iida",       b: "komaki" },
    { id: "okaya_komaki",      a: "okaya",      b: "komaki" },
    { id: "komaki_maibara",    a: "komaki",     b: "maibara" },
    { id: "maibara_hikone",    a: "maibara",    b: "hikone" },
    { id: "maibara_nagahama",  a: "maibara",    b: "nagahama" },
    { id: "maibara_kinomoto",  a: "maibara",    b: "kinomoto" },
    { id: "nagahama_asagiri",  a: "nagahama",   b: "asagiri" }
  ];

  const edgeSvg = edges.map((e) => {
    const p1 = nodes[e.a];
    const p2 = nodes[e.b];
    const isTraveled = traveled.has(e.id);
    const isBlocked = rs.blockedEdges.includes(e.id);
    const stroke = isBlocked ? "#d45142" : isTraveled ? "#5ec2d6" : "#3a4559";
    const width = isTraveled ? 4 : isBlocked ? 3.5 : 2.2;
    const dash = isBlocked ? 'stroke-dasharray="6 5"' : "";
    return `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${width}" ${dash} stroke-linecap="round" />`;
  }).join("");

  const nodeSvg = Object.entries(nodes).map(([k, n]) => {
    const isCur = k === currentNode;
    const isDest = k === "asagiri";
    const fill = isCur ? "#e0a458" : isDest ? "#b84a39" : "#222b3a";
    const stroke = isCur ? "#fff3d6" : isDest ? "#f08a7c" : "#6c7c96";
    const textAnchor = n.x < 130 ? "start" : n.x > 420 ? "end" : "middle";
    const dy = k === "oyashirazu" || k === "kinomoto" || k === "asagiri" ? -11 : 17;
    const dx = k === "asagiri" ? -10 : 0;
    return `
      <g>
        ${isCur ? `<circle cx="${n.x}" cy="${n.y}" r="9" fill="rgba(224,164,88,0.28)" class="rt-node-pulse" />` : ""}
        <circle cx="${n.x}" cy="${n.y}" r="${isCur || isDest ? 6 : 4.2}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" />
        <text x="${n.x + dx}" y="${n.y + dy}" text-anchor="${textAnchor}" fill="${isCur ? "#ffe5b8" : isDest ? "#f3b3a8" : "#aeb8c8"}" font-size="10.5" font-weight="${isCur || isDest ? "700" : "400"}">${n.label}</text>
      </g>
    `;
  }).join("");

  const car = nodes[currentNode];
  return `
    <svg width="540" height="330" viewBox="0 0 540 330" preserveAspectRatio="xMidYMid meet" role="img" aria-label="新潟から滋賀・朝霧市への広域ルートマップ">
      <path d="M 0,0 L 540,0 L 540,35 Q 430,55 340,95 Q 240,105 160,150 Q 90,170 0,165 Z" fill="#0d1724" opacity="0.75" />
      <text x="210" y="55" fill="#2c445e" font-size="13" letter-spacing="6">日本海（冬型・猛吹雪）</text>
      <ellipse cx="82" cy="268" rx="22" ry="38" transform="rotate(14 82 268)" fill="#102236" stroke="#223e5c" stroke-width="1" />
      <text x="82" y="272" text-anchor="middle" fill="#4d7399" font-size="9.5">琵琶湖</text>

      ${edgeSvg}
      ${nodeSvg}

      <g id="rt-car-marker" transform="translate(${car.x}, ${car.y})">
        <rect x="-8" y="-5" width="16" height="10" rx="3" fill="#5ec2d6" stroke="#ffffff" stroke-width="1.5" />
        <circle cx="-4" cy="0" r="1.5" fill="#0b0d10" />
        <circle cx="4" cy="0" r="1.5" fill="#0b0d10" />
      </g>
    </svg>
  `;
}

function renderRtLocalFogMapSvg(rs) {
  const arrived = rs.cpIndex >= 4;
  const carPos = arrived ? { x: 270, y: 58 } : { x: 270, y: 210 };
  const leftBlocked = rs.blockedEdges.includes("local_left");
  const rightBlocked = rs.blockedEdges.includes("local_right");

  return `
    <svg width="540" height="330" viewBox="0 0 540 330" preserveAspectRatio="xMidYMid meet" role="img" aria-label="朝霧市沼ノ辺町・濃霧の三叉路マップ">
      <defs>
        <radialGradient id="rtFogGrad" cx="30%" cy="45%" r="55%">
          <stop offset="0%" stop-color="rgba(210,218,226,0.22)" />
          <stop offset="100%" stop-color="rgba(11,14,20,0)" />
        </radialGradient>
      </defs>
      <rect width="540" height="330" fill="#0c1017" />
      <rect width="540" height="330" fill="url(#rtFogGrad)" />

      <ellipse cx="95" cy="125" rx="68" ry="44" fill="#101c28" stroke="#2c3f54" stroke-width="1.4" />
      <text x="95" y="128" text-anchor="middle" fill="#637e99" font-size="11">朝霧沼（濃霧）</text>

      <line x1="270" y1="310" x2="270" y2="210" stroke="#5ec2d6" stroke-width="6" stroke-linecap="round" />
      <line x1="270" y1="210" x2="270" y2="58" stroke="${arrived ? "#5ca67c" : "#496582"}" stroke-width="6" stroke-linecap="round" />
      <line x1="270" y1="210" x2="135" y2="185" stroke="${leftBlocked ? "#d45142" : "#783c36"}" stroke-width="5" stroke-dasharray="7 5" stroke-linecap="round" />
      <line x1="270" y1="210" x2="420" y2="185" stroke="${rightBlocked ? "#d45142" : "#3f4a5c"}" stroke-width="4" stroke-dasharray="5 5" stroke-linecap="round" />

      <circle cx="270" cy="58" r="7" fill="#5ca67c" stroke="#d8f5e5" stroke-width="1.8" />
      <text x="270" y="38" text-anchor="middle" fill="#bfe8d1" font-size="12" font-weight="700">朝霧市立 沼ノ辺郷土資料館（1.2km）</text>

      <circle cx="135" cy="185" r="6" fill="#9e2a22" stroke="#f09c95" stroke-width="1.5" />
      <text x="130" y="212" text-anchor="middle" fill="#e89a92" font-size="10.5">旧沼岸線（立入禁止／ナビ誘導先）</text>

      <circle cx="420" cy="185" r="5" fill="#465268" stroke="#9aa5b8" stroke-width="1.4" />
      <text x="425" y="210" text-anchor="middle" fill="#9aa5b8" font-size="10.5">霧見山林道（除雪なし）</text>

      <circle cx="270" cy="210" r="7" fill="#e0a458" stroke="#fff2d6" stroke-width="1.6" />
      <text x="270" y="236" text-anchor="middle" fill="#ffe4b5" font-size="11" font-weight="700">濃霧の三叉路</text>
      <text x="270" y="304" text-anchor="middle" fill="#7c8ea6" font-size="10">↑ 長浜IC・県道44号方面から進入</text>

      <g id="rt-car-marker" transform="translate(${carPos.x}, ${carPos.y})">
        <rect x="-7" y="-10" width="14" height="20" rx="3" fill="#5ec2d6" stroke="#ffffff" stroke-width="1.6" />
      </g>
    </svg>
  `;
}

function renderRouteGameView(container) {
  const rs = state.routeState || (state.routeState = createInitialRouteState());

  if (state.stageMinimized) {
    container.innerHTML = `
      ${mobileBackStoryButton()}
      <div class="stage-resume-card">
        <h3 style="margin:0;font-family:var(--font-serif);font-size:1.05rem;">朝霧沼への道（新潟 → 滋賀県朝霧市）</h3>
        <p style="margin:0;font-size:0.86rem;color:var(--ink-sub);">現在地：${rs.cpIndex >= RT_CHECKPOINTS.length ? "朝霧市立 沼ノ辺郷土資料館" : escapeHtml(RT_CHECKPOINTS[rs.cpIndex].location)} ／ ${rtFormatTime(rs.minutes)}</p>
        <button type="button" class="btn-primary" onclick="enterRouteStage()">移動画面を開く →</button>
      </div>
    `;
    return;
  }

  const arrived = rs.cpIndex >= RT_CHECKPOINTS.length;
  const cp = arrived ? null : RT_CHECKPOINTS[rs.cpIndex];
  const rem = rtFormatRemaining(rs.minutes);
  const locText = arrived ? "朝霧市立 沼ノ辺郷土資料館" : cp.location;
  const mapTitle = arrived
    ? "朝霧市沼ノ辺町 — 目的地到着"
    : cp.isFogZone
      ? "詳細マップ：朝霧市沼ノ辺町（濃霧エリア）"
      : "広域ルートマップ（新潟 → 滋賀・朝霧市）";
  const mapMeta = arrived ? "ARRIVED" : cp.stepLabel;
  const svgHtml = (arrived || cp.isFogZone) ? renderRtLocalFogMapSvg(rs) : renderRtWideMapSvg(rs);

  let narrationHtml = "";
  let clueTabsHtml = "";
  let clueBodyHtml = "";
  let choicesHtml = "";

  if (arrived) {
    const onTime = rs.minutes <= 17 * 60;
    narrationHtml = `
      <h3 class="rt-cp-heading">朝霧市立 沼ノ辺郷土資料館へ到着</h3>
      <p class="rt-narration-text">
        異常なカーナビの音声を無視して県道44号を直進すると、霧の切れ間から古びた二階建てのコンクリート建築が見えてきた。看板には『朝霧市立 沼ノ辺郷土資料館』と記されている。
      </p>
      <p class="rt-narration-text">
        エンジンを切ると、さっきまで明滅していたカーナビの画面は嘘のように静まり返った。私は車を降り、朝霧市沼ノ辺町で当時の記録を探しに向かうことにした。
      </p>
    `;
    clueTabsHtml = `
      <div class="rt-clue-tabs">
        <button class="rt-clue-tab active" type="button" disabled>到着記録</button>
      </div>
    `;
    clueBodyHtml = `
      <div class="rt-result-card">
        <div style="font-family:var(--font-serif);font-size:1.02rem;color:${onTime ? "#8ad4aa" : "#f09a8e"};font-weight:700;">
          ${onTime ? "✓ 閉館時間（17:00）前に到着した" : "⚠ 17:00を少し過ぎたが、事情を話して中へ入れてもらえた"}
        </div>
        <div class="rt-result-stats">
          <div class="rt-stat-box">
            <div class="rt-hud-label">到着時刻</div>
            <div class="rt-stat-num">${rtFormatTime(rs.minutes)}</div>
          </div>
          <div class="rt-stat-box">
            <div class="rt-hud-label">閉館まで</div>
            <div class="rt-stat-num" style="font-size:0.95rem;">${rem.text}</div>
          </div>
          <div class="rt-stat-box">
            <div class="rt-hud-label">誤ルート回数</div>
            <div class="rt-stat-num">${rs.mistakes}回</div>
          </div>
        </div>
        <div>
          <div class="rt-hud-label" style="margin-bottom:5px;">走行ルート履歴</div>
          <ul class="rt-route-history">
            ${rs.history.map((h) => `<li>・${escapeHtml(h)}</li>`).join("")}
          </ul>
        </div>
      </div>
    `;
    choicesHtml = `
      <button class="rt-btn rt-btn-primary" type="button" style="width:100%;padding:12px;font-size:0.92rem;" onclick="finishRouteGame()">
        朝霧市沼ノ辺町で調査を始める →
      </button>
    `;
  } else {
    const fbHtml = rs.feedback
      ? `
        <div class="rt-event-feedback ${rs.feedback.type === "success" ? "success" : ""}">
          <div class="rt-event-feedback-title">${escapeHtml(rs.feedback.title)}</div>
          <p class="rt-event-feedback-body">${escapeHtml(rs.feedback.body)}</p>
          ${rs.feedback.type === "fail" ? `<button class="rt-btn" type="button" onclick="rtClearFeedback()">分岐点へ戻って選び直す</button>` : ""}
        </div>
      `
      : "";

    narrationHtml = `
      <h3 class="rt-cp-heading">${escapeHtml(cp.title)}</h3>
      <p class="rt-narration-text ${cp.isFogZone ? "horror" : ""}">${escapeHtml(cp.narration)}</p>
      ${fbHtml}
    `;

    clueTabsHtml = `
      <div class="rt-clue-tabs">
        <button class="rt-clue-tab ${rs.activeTab === "nav" ? "active" : ""} ${cp.isFogZone ? "alert-tab" : ""}" type="button" onclick="rtSetClueTab('nav')">カーナビ</button>
        <button class="rt-clue-tab ${rs.activeTab === "radio" ? "active" : ""}" type="button" onclick="rtSetClueTab('radio')">${escapeHtml(cp.radioTabLabel)}</button>
        <button class="rt-clue-tab ${rs.activeTab === "memo" ? "active" : ""}" type="button" onclick="rtSetClueTab('memo')">手元メモ・古地図</button>
      </div>
    `;

    clueBodyHtml = cp.clues[rs.activeTab] || cp.clues.nav;

    choicesHtml = `
      <div class="rt-choices-label">進むルートを選択してください</div>
      ${cp.choices.map((c) => {
        const tried = rs.triedWrong.includes(c.id);
        return `
          <button class="rt-choice-btn ${tried ? "tried-wrong" : ""}" type="button" onclick="rtSelectChoice('${c.id}')">
            <div class="rt-choice-main">
              <span>${escapeHtml(c.title)}</span>
              ${tried ? `<span style="font-size:0.72rem;color:#e68a7e;">通行不可</span>` : ""}
            </div>
            <span class="rt-choice-sub">${escapeHtml(c.sub)}</span>
          </button>
        `;
      }).join("")}
    `;
  }

  container.innerHTML = `
    <div class="rt-root">
      <div class="rt-header">
        <div class="rt-header-title-wrap">
          <h1 class="rt-brand">朝霧沼への道</h1>
          <span class="rt-badge">新潟 → 滋賀県朝霧市</span>
        </div>
        <div class="rt-header-actions">
          <button class="rt-btn" type="button" onclick="toggleStageMute()">${state.stageMuted ? "🔇 音声：OFF" : "🔊 音声：ON"}</button>
          <button class="rt-btn" type="button" onclick="exitStageToStory()">物語・資料へ戻る</button>
        </div>
      </div>

      <div class="rt-radio-now-bar ${arrived || state.stageMuted ? "off" : (cp && cp.isFogZone ? "fog" : "")}" aria-label="車内ラジオ再生状態">
        <div class="rt-radio-now-left">
          <span class="rt-radio-now-pill">
            <span class="rt-radio-eq" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>♪ FM交通ラジオ</span>
          </span>
          <span style="font-size:0.74rem;color:${arrived || state.stageMuted ? "#7a8394" : (cp && cp.isFogZone ? "#d99d95" : "#9db8c7")};">
            ${arrived
              ? "車内ラジオ停止（エンジンOFF）"
              : state.stageMuted
                ? "ミュート中（音声OFF）"
                : (cp && cp.isFogZone ? "車内ラジオが勝手に切れた（無音）" : "車内ラジオ再生中 — 電波微弱・雑音あり")}
          </span>
        </div>
        <span class="rt-radio-now-status">
          <span class="rt-radio-sig-dot" aria-hidden="true"></span>
          <span>${arrived ? "OFF" : state.stageMuted ? "MUTE" : (cp && cp.isFogZone ? "OFF / 切断" : "ON AIR")}</span>
        </span>
      </div>

      <section class="rt-hud-bar" aria-label="車両ステータス">
        <div class="rt-hud-item">
          <span class="rt-hud-label">現在時刻（2027/01/02）</span>
          <span class="rt-hud-value cyan">${rtFormatTime(rs.minutes)}</span>
        </div>
        <div class="rt-hud-item">
          <span class="rt-hud-label">資料館 閉館（17:00）まで</span>
          <span class="rt-hud-value ${rem.danger ? "danger" : "amber"}">${rem.text}</span>
        </div>
        <div class="rt-hud-item">
          <span class="rt-hud-label">燃料ゲージ</span>
          <div class="rt-hud-value">
            <span>${rs.fuel}%</span>
            <div class="rt-fuel-bar-wrap">
              <div class="rt-fuel-bar-fill ${rs.fuel <= 35 ? "low" : ""}" style="width: ${rs.fuel}%;"></div>
            </div>
          </div>
        </div>
        <div class="rt-hud-item">
          <span class="rt-hud-label">現在地</span>
          <span class="rt-hud-value" style="font-family: var(--font-sans); font-size: 0.88rem;">${escapeHtml(locText)}</span>
        </div>
      </section>

      <div class="rt-workspace">
        <section class="rt-panel">
          <div class="rt-panel-head">
            <h2 class="rt-panel-title">${escapeHtml(mapTitle)}</h2>
            <span class="rt-panel-meta">${escapeHtml(mapMeta)}</span>
          </div>
          <div class="rt-map-stage">
            <div>${svgHtml}</div>
            <div class="rt-map-legend">
              <span class="rt-legend-item"><span class="rt-legend-line" style="background:#5ec2d6;"></span>走行済ルート</span>
              <span class="rt-legend-item"><span class="rt-legend-line" style="background:#465268;"></span>一般・高速道路</span>
              <span class="rt-legend-item"><span class="rt-legend-line" style="background:#d45142;"></span>通行止・危険箇所</span>
            </div>
          </div>
          <div class="rt-narration-box">${narrationHtml}</div>
        </section>

        <section class="rt-panel">
          ${clueTabsHtml}
          <div class="rt-clue-body">${clueBodyHtml}</div>
          <div class="rt-choices-area">${choicesHtml}</div>
        </section>
      </div>
    </div>
  `;
}

window.rtSetClueTab = function (tab) {
  const rs = state.routeState;
  if (!rs) return;
  rs.activeTab = tab;
  if (tab === "radio") {
    SFX.rtRadioStatic();
  } else if (tab === "memo") {
    SFX.pageTurnNotebook();
  } else if (tab === "nav" && rs.cpIndex === 3) {
    SFX.rtGlitchNav();
  } else {
    SFX.beep(520, 0.04, 0.025, "triangle");
  }
  renderToolBody();
  saveGame();
};

window.rtClearFeedback = function () {
  if (state.routeState) {
    state.routeState.feedback = null;
    renderToolBody();
    saveGame();
  }
};

window.rtSelectChoice = function (choiceId) {
  const rs = state.routeState;
  if (!rs) return;
  const cp = RT_CHECKPOINTS[rs.cpIndex];
  if (!cp) return;
  const choice = cp.choices.find((c) => c.id === choiceId);
  if (!choice) return;

  if (!choice.correct) {
    rs.mistakes++;
    if (!rs.triedWrong.includes(choice.id)) {
      rs.triedWrong.push(choice.id);
    }
    if (choice.blockedEdge && !rs.blockedEdges.includes(choice.blockedEdge)) {
      rs.blockedEdges.push(choice.blockedEdge);
    }
    rs.minutes += choice.isHorrorFail ? 10 : 15;
    rs.feedback = {
      type: "fail",
      title: choice.failTitle,
      body: choice.failBody
    };
    if (choice.isHorrorFail) {
      SFX.rtFogHorror();
    } else {
      SFX.rtWarningBeep();
    }
    updateNavs();
    renderToolBody();
    saveGame();
    return;
  }

  // 正解ルート
  rs.history.push(`${rtFormatTime(rs.minutes)} ${choice.logText}`);
  rs.minutes += choice.nextDeltaMin;
  if (typeof choice.refuelTo === "number") {
    rs.fuel = choice.refuelTo;
  } else {
    rs.fuel = Math.max(15, rs.fuel - (rs.cpIndex === 0 ? 43 : 6));
  }
  rs.cpIndex++;
  rs.triedWrong = [];
  rs.feedback = null;
  rs.activeTab = "nav";

  if (rs.cpIndex >= RT_CHECKPOINTS.length) {
    SFX.rtArrivalChime();
  } else if (RT_CHECKPOINTS[rs.cpIndex].isFogZone) {
    SFX.rtRadioCutOff();
    SFX.rtFogHorror();
  } else {
    SFX.rtNavChime();
  }
  updateNavs();
  renderToolBody();
  saveGame();
};

window.finishRouteGame = function () {
  state.routeCleared = true;
  state.stageMinimized = false;
  SFX.rtNavChime();
  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

/* ============================================================================
 * 現地視察（滋賀県朝霧市沼ノ辺町）＋ 元園長宅（園長には触れず自然に持参）＋ 保護者会記録
 * ============================================================================ */
function renderAsagiriView(container) {
  if (!state.routeCleared) {
    renderRouteGameView(container);
    return;
  }
  if (state.ptaOpen) {
    renderPtaViewer(container);
    return;
  }

  const hasArchive = state.visitedAsagiriSpots.includes("archive");
  const hasNuma = state.visitedAsagiriSpots.includes("numa");
  const hasPrincipal = state.visitedAsagiriSpots.includes("principal");

  let detailHtml = "";
  if (state.lastAsagiriView === "numa") {
    detailHtml = `
      <div class="callout-note">
        <strong>朝霧沼・跡地周辺</strong><br>
        冬の低い雲が沼の水面に張りつくように垂れ込めていて、枯れた葦の向こうはほとんど見通せない。地図の247番地を歩くと、園の跡地は錆びたブランコと小さな地域倉庫に変わっていたが、かつての園庭の隅だったのか、一本の古い桜の木だけが裸の枝を低く垂らしていた。
      </div>
    `;
  } else if (state.lastAsagiriView === "archive") {
    detailHtml = `
      <div class="callout-note">
        <strong>朝霧市立 沼ノ辺郷土資料館</strong><br>
        閉園施設のファイルをめくったところ、朝霧沼保育園の欄に当時の園長宅の住所（沼ノ辺町内）が控えられていた。当時の記録が残っていないか、直接訪ねてみるか。
      </div>
    `;
  } else if (state.lastAsagiriView === "principal") {
    detailHtml = `
      <div class="callout-note">
        <strong>元園長宅</strong><br>
        玄関で「親戚ののぶよが昔、朝霧沼保育園で働いていて、閉園当時の記録を探している」と来意を伝えると、家の方は快く応じてくれた。<br>
        <span style="color:#d6d0c4;font-family:var(--font-serif);">「ああ、のぶよ先生のご親戚の方ですか。当時の保護者会の記録ならそこにまとめてありますよ。今持ってきますね」</span><br>
        奥の部屋から一冊の古い綴じノート<strong>「保護者会記録」</strong>を持ってきて見せてくれた。
        <div style="margin-top:10px;">
          <button class="btn-primary" onclick="openPtaViewer()">保護者会記録を開く</button>
        </div>
      </div>
    `;
  } else {
    detailHtml = `
      <div class="callout-note">
        濃い霧の切れ間から朝霧市沼ノ辺町の家並みが見えてきた。車を停めて、当時の痕跡や記録が残っていないか歩いて調べてみるか。
      </div>
    `;
  }

  container.innerHTML = `
    ${mobileBackStoryButton()}
    ${state.ptaMaxStep >= 2 ? renderStoryLinkBanner("pta_summary") : ""}
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <h3 style="margin:0;font-family:var(--font-serif);font-size:1.05rem;">滋賀県朝霧市沼ノ辺町</h3>
        ${state.incomingNobuyoDone && state.returnVideoWatched ? `<button class="btn-secondary" style="font-size:0.74rem;" onclick="state.fieldMode='nobuyo_house';updateNavs();renderToolBody();scrollToolToTop();saveGame();">のぶよ家へ</button>` : ""}
      </div>
      <div class="spot-grid">
        <button class="spot-card ${hasNuma ? "visited" : ""}" onclick="visitAsagiri('numa')">
          <div class="spot-title"><span>① 朝霧沼・跡地</span><span>${hasNuma ? "済" : ""}</span></div>
          <div class="spot-sub">沼ノ辺町247番地付近を歩く</div>
        </button>
        <button class="spot-card ${hasArchive ? "visited" : ""}" onclick="visitAsagiri('archive')">
          <div class="spot-title"><span>② 沼ノ辺郷土資料館</span><span>${hasArchive ? "済" : ""}</span></div>
          <div class="spot-sub">閉園施設ファイルを確認する</div>
        </button>
        <button class="spot-card ${hasPrincipal ? "visited" : "special"}" ${hasArchive ? "" : "disabled"} onclick="visitAsagiri('principal')">
          <div class="spot-title"><span>③ 元園長宅</span><span>${hasPrincipal ? "済" : hasArchive ? "" : "未判明"}</span></div>
          <div class="spot-sub">${hasArchive ? "当時の記録を尋ねる" : "資料館で住所を確認"}</div>
        </button>
      </div>
      ${detailHtml}
    </div>
  `;
}

window.visitAsagiri = function (spot) {
  state.lastAsagiriView = spot;
  if (spot === "numa") {
    SFX.coldWindCue();
  } else if (spot === "archive") {
    SFX.pageTurnNotebook();
  } else if (spot === "principal") {
    SFX.doorChimeCue();
  } else {
    SFX.beep(420, 0.04, 0.025, "triangle");
  }
  if (!state.visitedAsagiriSpots.includes(spot)) {
    state.visitedAsagiriSpots.push(spot);
  }
  updateNavs();
  renderToolBody();
  saveGame();
};

window.openPtaViewer = function () {
  state.ptaOpen = true;
  SFX.pageTurnNotebook();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

/* 保護者会記録ビューア：主要赤いボタンをヘッダー上部・ページボタンの左に配置！ */
function renderPtaViewer(container) {
  const page = PTA_PAGES[state.ptaStep];
  const bannerKey = state.ptaMaxStep >= 2 ? "pta_summary" : null;

  let leftPrimaryBtn = "";
  let pageNavBtns = "";

  if (state.ptaMaxStep < 2) {
    if (state.ptaStep === 0) {
      leftPrimaryBtn = `<button class="btn-primary" style="font-size:0.76rem;padding:5px 12px;" onclick="stepPta(1)">最終ページ（1986年5月）を見てみる →</button>`;
    } else if (state.ptaStep === 1) {
      leftPrimaryBtn = `<button class="btn-primary" style="font-size:0.76rem;padding:5px 12px;" onclick="stepPta(2)">← 1ページ戻る（1986年1月を見る）</button>`;
    }
  } else {
    leftPrimaryBtn = !state.kwSolved.kw_pta_culprit
      ? `<button class="btn-primary" style="font-size:0.75rem;padding:4px 11px;" onclick="setMobileView('story')">物語へ戻って整理する →</button>`
      : `<button class="btn-primary" style="font-size:0.75rem;padding:4px 11px;" onclick="state.ptaOpen=false;renderToolBody();saveGame();">閉じる</button>`;
    pageNavBtns = `
      <button class="btn-secondary" style="font-size:0.72rem;padding:4px 8px;${state.ptaStep === 0 ? "border-color:#d46250;color:#fff;" : ""}" onclick="stepPta(0)">P.1</button>
      <button class="btn-secondary" style="font-size:0.72rem;padding:4px 8px;${state.ptaStep === 2 ? "border-color:#d46250;color:#fff;" : ""}" onclick="stepPta(2)">P.67 (1986.1)</button>
      <button class="btn-secondary" style="font-size:0.72rem;padding:4px 8px;${state.ptaStep === 1 ? "border-color:#d46250;color:#fff;" : ""}" onclick="stepPta(1)">P.68 (1986.5)</button>
    `;
  }

  const p1ReasonNote = state.ptaStep === 0
    ? `
      <div class="pta-jump-note">
        開園初年度（昭和28年）から33年分が綴じられた分厚い記録簿だ。最初の方は穏やかな行事の相談ばかりで特に何もなさそうなので、とりあえず閉園直前の様子が記されているはずの最終ページ（1986年5月）を見てみることにした。
        ${state.ptaMaxStep < 1 ? `<div style="margin-top:8px;"><button class="btn-primary" style="font-size:0.8rem;padding:6px 14px;" onclick="stepPta(1)">とりあえず最終ページ（1986年5月）を見てみる →</button></div>` : ""}
      </div>
    `
    : state.ptaStep === 1 && state.ptaMaxStep < 2
      ? `
        <div class="pta-jump-note">
          文中に「前年度の1月の保護者会でも保育士に対して色々問題が挙げられていた」とある。1ページ戻って、1986年1月の記録も確認してみるか。
          <div style="margin-top:8px;"><button class="btn-primary" style="font-size:0.8rem;padding:6px 14px;" onclick="stepPta(2)">← 1ページ戻って1986年1月の記録を読む</button></div>
        </div>
      `
      : "";

  container.innerHTML = `
    ${mobileBackStoryButton()}
    ${bannerKey ? renderStoryLinkBanner(bannerKey) : ""}
    <div class="album-book">
      <div class="album-header">
        <div>
          <strong style="font-family:var(--font-serif);font-size:0.96rem;">${page.title}</strong>
          <div style="font-size:0.75rem;color:var(--ink-sub);">${page.pageNum} ／ ${page.date}</div>
        </div>
        <div class="album-header-controls">
          ${leftPrimaryBtn}
          ${pageNavBtns}
        </div>
      </div>
      <div class="notebook-paper">
        <div style="font-size:0.84rem;border-bottom:1px solid #9e937d;padding-bottom:5px;margin-bottom:12px;">
          ${page.date}
        </div>
        ${page.body}
        ${p1ReasonNote}
      </div>
    </div>
  `;
}

window.stepPta = function (nextStep) {
  state.ptaStep = nextStep;
  SFX.pageTurnNotebook();

  if (nextStep === 1 && state.ptaMaxStep < 1) {
    state.ptaMaxStep = 1;
  } else if (nextStep === 2 && state.ptaMaxStep < 2) {
    state.ptaMaxStep = 2;
    const numaClause = state.visitedAsagiriSpots.includes("numa")
      ? "園の跡地に残っていた古い桜の木を見たあと、沼ノ辺郷土資料館で控えた住所を頼りに元園長宅を訪ねると、家の方が当時の『保護者会記録』を見せてくれた。"
      : "沼ノ辺郷土資料館で控えた住所を頼りに元園長宅を訪ねると、家の方が当時の『保護者会記録』を見せてくれた。";
    queueStory(
      { key: "pta_summary", cat: "horror", catLabel: "現地・記録整理", label: "朝霧市視察・保護者会記録（1986年1月・5月）", jump: { type: "pta", step: 2 } },
      [
        { kind: "thought", text: `滋賀県朝霧市沼ノ辺町で当時の記録を辿った。${numaClause}` },
        { kind: "thought", text: "開園初年度から続く分厚い記録簿だったが、最初の方は穏やかな運動会やお絵描きの話ばかりで特に何もなさそうだったので、とりあえず閉園直前の最終ページ（1986年5月）まで一気にめくって見てみることにした。" },
        { kind: "thought", text: "ところが、そこを開いた途端に記録の空気が一変していた。さらに『前年度の1月の保護者会でも問題が挙げられていた』と記されていたため、1ページ戻って1986年1月の記録も確認した。" },
        { kind: "horror", text: "1月の記録では、園児が家で『木になる！』と言って腕を引っ張った件を他の保育士たちが笑顔のまま肯定しており、余白には消しかけの走り書きで『だれも、おかしいと、おもっていない』と残されていた。そして5月の記録でも、子どもたちに“土葬ごっこ”などという異常な遊びをさせていたと保護者に追及され、最後にはのぶよ自身が『今年度でこの保育園は閉園します。わたしがさせます』と強い筆圧で宣言していた。" },
        {
          kind: "inline_kw",
          kwId: "kw_pta_culprit",
          before: "待って……おかしいのは保育士たちの方じゃなかったのか？ 1月も5月も、話の中心に出てくる ",
          after: " に何かあったのだろうか……？",
          placeholder: "子どもの名前",
          hint: "1月の記録にも5月の記録にも出ていた、昨年度の園児の名前だ。",
          solved: false,
          filledText: "",
          feedback: ""
        }
      ]
    );
  }

  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

/* ============================================================================
 * のぶよ家探索（テスト版と同一UI・1280x720リアルCanvas探索を完全組み込み）
 * ============================================================================ */
const NH_ROOMS = [
  { id: "living",   num: "①", name: "居間",         sub: "こたつ・サイドボード" },
  { id: "butsudan", num: "②", name: "仏壇・床の間", sub: "仏壇・掛け軸" },
  { id: "kitchen",  num: "③", name: "台所",         sub: "戸棚・床下収納" },
  { id: "bedroom",  num: "④", name: "寝室",         sub: "桐の整理タンス" },
  { id: "closet",   num: "⑤", name: "和室の押入れ", sub: "襖・冬用布団" }
];

const _nhRipples = [];
const _nhDustParticles = Array.from({ length: 32 }, () => ({
  x: Math.random() * 1280,
  y: Math.random() * 720,
  r: 0.8 + Math.random() * 1.6,
  vx: -0.12 + Math.random() * 0.24,
  vy: 0.08 + Math.random() * 0.18,
  a: 0.08 + Math.random() * 0.16
}));
let _nhPointer = { x: 640, y: 360, inside: false };
let _nhKitchenShadowAlpha = 0;
let _nhRafId = null;

function stopNhLoop() {
  if (_nhRafId !== null) {
    cancelAnimationFrame(_nhRafId);
    _nhRafId = null;
  }
}

function nhDrawRoundRect(c, x, y, w, h, r) {
  if (typeof c.roundRect === "function") {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    return;
  }
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

function getNhNobuyoHint() {
  const nh = state.nhState;
  if ((state.boxUnlocked || nh.boxUnlocked) && !(state.foundDisc1224 || nh.hasDisc1224)) {
    return "「開いたのね……ありがとう。あ、そういえばお仏壇の下の引き出しにも、昔何かしまい込んでいた気がするのよ。日誌を読む前に、そっちも見てきてくれるかしら」";
  }
  if (state.boxUnlocked || nh.boxUnlocked) {
    return "「開いたのね……ありがとう。それが、ずっと忘れたくなくて、忘れたいものだったのよ」";
  }
  if (nh.boxFound || state.boxFound) {
    return "「それよ……それだわ。番号、忘れないように紙に書いたはずなんだけど……梅雨の終わりの日だったかしら」";
  }
  if (nh.hasReceipt || state.foundMedicalReceipt) {
    return "「そうそう、樟脳（しょうのう）の匂いがする暗いところ……和室の押入れの、重い冬用布団の奥に入れた気がするのよ」";
  }
  if (nh.butsudanDrawerOpen) {
    return "「お線香の匂いがするところじゃないの。もっと暗くて、普段開けないところ……」";
  }
  return "「たしか、誰にも見つけられないようにしまったのよ……お客さんが来る場所には置いてないはずなんだけど」";
}

function nhAddLog(text, kind = "text", speaker = "") {
  state.nhState.logs.push({ kind, text, speaker });
}

function nhAddClue(text) {
  if (!state.nhState.clues.includes(text)) {
    state.nhState.clues.push(text);
  }
}

function getNhHotspotsForRoom(roomId) {
  const nh = state.nhState;
  if (roomId === "living") {
    const list = [
      { id: "lv_window",    label: "縁側の窓", x: 0.06, y: 0.14, w: 0.24, h: 0.50 },
      { id: "lv_album",     label: "こたつ上の卒園アルバム", x: 0.34, y: 0.62, w: 0.24, h: 0.17 },
      { id: "lv_sideboard", label: nh.livingSideboardOpen ? "サイドボード（開）" : "サイドボードの扉を開く", x: 0.68, y: 0.36, w: 0.26, h: 0.34 }
    ];
    if (nh.livingSideboardOpen && !nh.hasFlashlight) {
      list.push({ id: "lv_flashlight", label: "懐中電灯を取る", x: 0.78, y: 0.52, w: 0.12, h: 0.12 });
    }
    return list;
  }

  if (roomId === "butsudan") {
    const list = [
      { id: "bt_altar",  label: "仏壇", x: 0.18, y: 0.18, w: 0.28, h: 0.44 },
      { id: "bt_drawer", label: nh.butsudanDrawerOpen ? "仏壇下の引き出し（開）" : "仏壇下の引き出しを開く", x: 0.18, y: 0.63, w: 0.29, h: nh.butsudanDrawerOpen ? 0.18 : 0.14 },
      { id: "bt_scroll", label: "床の間の掛け軸", x: 0.64, y: 0.16, w: 0.18, h: 0.48 }
    ];
    if (nh.butsudanDrawerOpen && !nh.hasDisc1224) {
      list.push({ id: "bt_disc", label: "古いディスク（12/24）を取る", x: 0.26, y: 0.67, w: 0.12, h: 0.13 });
    }
    return list;
  }

  if (roomId === "kitchen") {
    return [
      { id: "kt_cupboard", label: nh.kitchenCupboardOpen ? "吊り戸棚（開）" : "吊り戸棚を開く", x: 0.36, y: 0.10, w: 0.48, h: 0.22 },
      { id: "kt_sink",     label: nh.kitchenSinkOpen ? "流し台下の扉（開）" : "流し台下の扉を開く", x: 0.38, y: 0.48, w: 0.44, h: 0.22 },
      { id: "kt_floor",    label: nh.kitchenFloorOpen ? "床下収納の中を調べる" : "床下収納の蓋を開く", x: 0.46, y: 0.74, w: 0.24, h: 0.18 }
    ];
  }

  if (roomId === "bedroom") {
    const list = [
      { id: "bd_futon", label: "敷かれた布団", x: 0.08, y: 0.60, w: 0.38, h: 0.28 },
      { id: "bd_top",   label: nh.bedroomDrawerTop ? "桐タンス上段（開）" : "桐タンス上段を開く", x: 0.54, y: 0.24, w: 0.36, h: 0.16 },
      { id: "bd_mid",   label: nh.bedroomDrawerMid ? "桐タンス中段（開）" : "桐タンス中段を開く", x: 0.54, y: 0.42, w: 0.36, h: 0.16 },
      { id: "bd_bot",   label: nh.bedroomDrawerBot ? (nh.bedroomKimonoLifted ? "桐タンス下段（開）" : "下段の着物をめくる") : "桐タンス下段を開く", x: 0.54, y: 0.60, w: 0.36, h: 0.18 }
    ];
    if (nh.bedroomDrawerBot && nh.bedroomKimonoLifted && !nh.hasReceipt) {
      list.push({ id: "bd_envelope", label: "色褪せた茶封筒を取る", x: 0.64, y: 0.64, w: 0.16, h: 0.11 });
    }
    return list;
  }

  if (roomId === "closet") {
    if (!nh.closetFusumaOpen) {
      return [{ id: "cl_fusuma", label: "押入れの襖を開く", x: 0.16, y: 0.14, w: 0.68, h: 0.74 }];
    }
    const list = [
      { id: "cl_upper", label: "押入れ上段", x: 0.20, y: 0.16, w: 0.60, h: 0.28 }
    ];
    if (nh.closetFutonStage < 2) {
      list.push({
        id: "cl_futon",
        label: nh.closetFutonStage === 0 ? "重い冬用布団をどかす（1枚目）" : "重い冬用布団をどかす（2枚目）",
        x: 0.22, y: 0.50, w: 0.56, h: 0.34
      });
    } else {
      list.push({
        id: "cl_lockbox",
        label: state.boxUnlocked ? "解錠済の手提げ金庫" : "緑色の手提げ金庫を調べる",
        x: 0.40, y: 0.56, w: 0.22, h: 0.24
      });
    }
    return list;
  }
  return [];
}

function handleNhHotspotClick(spotId) {
  const nh = state.nhState;

  // ① 居間
  if (spotId === "lv_window") {
    SFX.nhGlassTap();
    SFX.coldWindCue();
    nhAddLog("縁側のガラス戸の向こうに、鉛色の冬の曇り空が広がっている。外はしんとして寒い。");
  } else if (spotId === "lv_album") {
    SFX.nhPaper();
    nhAddLog("こたつの上には、さっきまで一緒に見ていた紺色の卒園アルバムが置かれたままだ。");
  } else if (spotId === "lv_sideboard") {
    SFX.nhDrawer();
    nh.livingSideboardOpen = !nh.livingSideboardOpen;
    if (nh.livingSideboardOpen) {
      nhAddLog(nh.hasFlashlight
        ? "サイドボードの扉を開けた。古い年賀状の束と茶筒が並んでいる。"
        : "サイドボードの扉を開けた。古い年賀状と茶筒の脇に、黒い『懐中電灯』が置かれている。");
    }
  } else if (spotId === "lv_flashlight") {
    SFX.nhClickLight();
    nh.hasFlashlight = true;
    nhAddLog("懐中電灯を手に入れた。暗い場所を照らせそうだ。", "item");
  }

  // ② 仏壇・床の間
  else if (spotId === "bt_altar") {
    SFX.nhButsudanBell();
    nhAddLog("仏壇の前にはほのかにお線香の匂いが漂っている。大切なものを隠す場所ではなさそうだ。");
  } else if (spotId === "bt_drawer") {
    SFX.nhDrawer();
    nh.butsudanDrawerOpen = !nh.butsudanDrawerOpen;
    if (nh.butsudanDrawerOpen) {
      if (!nh.hasDisc1224) {
        nhAddLog("仏壇の下の引き出しを開けた。古い数珠と喪中はがきの間に、油性ペンで『12/24』と書かれた古いディスクが1枚しまわれている。");
      } else {
        nhAddLog("仏壇の下の引き出しを開けた。古い数珠と喪中はがきだけがしまわれている。");
      }
      if (!state.boxUnlocked) {
        nhAddLog("「お線香の匂いがするところじゃないの。もっと暗くて、普段開けないところ……」", "nobuyo", "のぶよ（80歳）");
        nhAddClue("のぶよの記憶①：仏壇ではない。暗くて普段開けない場所。");
      }
    }
  } else if (spotId === "bt_disc") {
    SFX.nhMetalClick();
    SFX.nhPaper();
    nh.hasDisc1224 = true;
    state.foundDisc1224 = true;
    nhAddLog("仏壇下の引き出しから、油性ペンで『12/24』とだけ書かれた古いディスクを見つけた。", "item");
    nhAddLog("今探している『大切なもの』はおそらくこれではないだろう。今は見ないでおいて、ひとまず手元にしまっておこう。");
    nhAddClue("仏壇下の引き出し：『12/24』と書かれた古いディスク（今は見ないでおく）。");
    if (state.boxUnlocked) {
      nhAddLog("……よし、家の中の引き出しも一通り見回した。さっき押入れの金庫から見つけた『のぶよ 保育日誌』を読んでみよう。");
      logHouseExplorationSummaryIfReady();
    }
    syncNhDiscModal();
    openNhModal("nh-modal-disc");
  } else if (spotId === "bt_scroll") {
    SFX.nhCloth();
    nh.butsudanScrollChecked = !nh.butsudanScrollChecked;
    nhAddLog("床の間の掛け軸の裏をそっと覗いてみたが、煤けた砂壁があるだけだった。");
  }

  // ③ 台所
  else if (spotId === "kt_cupboard") {
    SFX.nhDrawer();
    nh.kitchenCupboardOpen = !nh.kitchenCupboardOpen;
    if (nh.kitchenCupboardOpen) {
      nhAddLog("吊り戸棚を開けた。埃をかぶった古い食器と空き瓶が並んでいるだけだった。");
    }
  } else if (spotId === "kt_sink") {
    SFX.nhDrawer();
    nh.kitchenSinkOpen = !nh.kitchenSinkOpen;
    if (nh.kitchenSinkOpen) {
      nhAddLog("流し台の下を覗いた。古い鍋と洗剤のボトルがある。");
    }
  } else if (spotId === "kt_floor") {
    if (!nh.kitchenFloorOpen) {
      SFX.nhDrawer();
      nh.kitchenFloorOpen = true;
      nhAddLog("軋む音を立てて床下収納の蓋を開けた。中を覗き込んでみる。");
    } else {
      if (!nh.kitchenHorrorSeen) {
        nh.kitchenHorrorSeen = true;
        SFX.nhKitchenHorror();
        _nhKitchenShadowAlpha = 1.0;
        nhAddLog("床下収納の中には、使い古した軍手と妙に几帳面に結ばれたビニールの紐が丸まっていた。ふと気配を感じて振り返ると、廊下の戸口からのぶよがぼんやりした目でこちらを覗き込んでいた。", "horror");
        nhAddLog("「……あら。お紐、きれいに結んであるのね」", "nobuyo", "のぶよ（80歳）");
      } else {
        nhAddLog("軍手と几帳面に結ばれたビニールの紐が入っているだけだ。ここには何もない。");
      }
    }
  }

  // ④ 寝室
  else if (spotId === "bd_futon") {
    SFX.nhCloth();
    nhAddLog("畳の上に丁寧に敷かれた布団。枕元にも変わったものは見当たらない。");
  } else if (spotId === "bd_top") {
    SFX.nhDrawer();
    nh.bedroomDrawerTop = !nh.bedroomDrawerTop;
    if (nh.bedroomDrawerTop) {
      nhAddLog("桐タンスの上段を開けた。古いハンカチや帯締めが几帳面に畳まれている。");
    }
  } else if (spotId === "bd_mid") {
    SFX.nhDrawer();
    nh.bedroomDrawerMid = !nh.bedroomDrawerMid;
    if (nh.bedroomDrawerMid) {
      nhAddLog("桐タンスの中段を開けた。ツンと防虫剤（樟脳）の匂いが鼻をつく。畳まれた着物が入っている。");
    }
  } else if (spotId === "bd_bot") {
    if (!nh.bedroomDrawerBot) {
      SFX.nhDrawer();
      nh.bedroomDrawerBot = true;
      nhAddLog("桐タンスの下段を開けた。厚手の着物が重ねてしまわれている。下に何か挟まっている気がする。");
    } else if (!nh.bedroomKimonoLifted) {
      SFX.nhCloth();
      nh.bedroomKimonoLifted = true;
      nhAddLog("畳まれた着物をそっとめくると、奥から色褪せた茶封筒が現れた！");
    } else {
      SFX.nhDrawer();
      nh.bedroomDrawerBot = false;
    }
  } else if (spotId === "bd_envelope") {
    SFX.nhPaper();
    nh.hasReceipt = true;
    state.foundMedicalReceipt = true;
    state.kwSolved.kw_nobuyo_hospital = true;
    unlockDoc("medical_receipt", true);
    nhAddLog("『朝霧市民病院 入院診療費領収書・退院証明書（昭和60年5月12日〜12月2日）』を見つけた。", "item");
    nhAddLog("「あら、病院の紙……？ そういえば私、昔半年くらい入院していたわね。……あ、思い出したわ。樟脳の匂いがする暗いところ……和室の押入れの、重い冬用布団の奥に入れた気がするのよ」", "nobuyo", "のぶよ（80歳）");
    nhAddClue("退院証明書：のぶよは1985年5月〜12月まで長期入院していた。");
    nhAddClue("のぶよの記憶②：和室の押入れ、重い冬用布団の奥に箱をしまった。");
    openNhModal("nh-modal-receipt");
  }

  // ⑤ 和室の押入れ
  else if (spotId === "cl_fusuma") {
    SFX.nhFusuma();
    nh.closetFusumaOpen = true;
    nhAddLog("押入れの襖を左右に開いた。樟脳の匂いが立ち込めている。下段には重い冬用布団が2枚積まれており、奥は真っ暗だ。");
  } else if (spotId === "cl_upper") {
    SFX.nhCloth();
    nhAddLog("押入れの上段には古い座布団と衣装ケースが積まれている。探しているものは下段のようだ。");
  } else if (spotId === "cl_futon") {
    SFX.nhCloth();
    nh.closetFutonStage++;
    if (nh.closetFutonStage === 1) {
      nhAddLog("重い冬用布団の1枚目をよいしょと脇へどかした。下にもう1枚布団が敷かれている。");
    } else {
      nhAddLog(nh.flashlightOn
        ? "2枚目の布団をどかすと、懐中電灯の光の中に『古い緑色のダイヤル式手提げ金庫』が浮かび上がった！"
        : "2枚目の布団をどかした。奥に何か金属の箱があるようだが、暗すぎてよく見えない。懐中電灯があれば照らせそうだ。");
      if (nh.flashlightOn) {
        nh.boxFound = true;
        state.boxFound = true;
        if (nh.hasReceipt) {
          nhAddLog("「それよ……それだわ。番号、忘れないように紙に書いたはずなんだけど……梅雨の終わりの日だったかしら」", "nobuyo", "のぶよ（80歳）");
        }
      }
    }
  } else if (spotId === "cl_lockbox") {
    if (!nh.flashlightOn && !state.boxUnlocked) {
      nhAddLog("押入れの奥は真っ暗で、ダイヤルの数字がよく見えない。所持品から『懐中電灯』をONにして照らそう。");
    } else {
      nh.boxFound = true;
      state.boxFound = true;
      if (state.boxUnlocked) {
        syncNhClearModal();
        openNhModal("nh-modal-clear");
      } else {
        openLockModal();
      }
    }
  }

  nhSyncUiInPlace();
  updateNavs();
  saveGame();
}

/* --- Canvas リアル調描画（1280x720 仮想解像度：テスト版と完全同一） --- */
function drawNhTatamiFloor(c, yStart) {
  const grad = c.createLinearGradient(0, yStart, 0, 720);
  grad.addColorStop(0, "#4c4a38");
  grad.addColorStop(1, "#2a291f");
  c.fillStyle = grad;
  c.fillRect(0, yStart, 1280, 720 - yStart);

  c.strokeStyle = "rgba(0,0,0,0.12)";
  c.lineWidth = 1;
  for (let y = yStart; y < 720; y += 5) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke();
  }
  c.strokeStyle = "#1d241c";
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(320, yStart); c.lineTo(160, 720);
  c.moveTo(960, yStart); c.lineTo(1120, 720);
  c.moveTo(0, yStart + 70); c.lineTo(1280, yStart + 70);
  c.stroke();
}

function drawNhSandWall(c, yEnd) {
  const grad = c.createLinearGradient(0, 0, 0, yEnd);
  grad.addColorStop(0, "#2f2c24");
  grad.addColorStop(0.5, "#423e33");
  grad.addColorStop(1, "#333027");
  c.fillStyle = grad;
  c.fillRect(0, 0, 1280, yEnd);

  const stain = c.createRadialGradient(840, 140, 10, 840, 140, 190);
  stain.addColorStop(0, "rgba(20, 16, 10, 0.28)");
  stain.addColorStop(1, "rgba(20, 16, 10, 0)");
  c.fillStyle = stain;
  c.fillRect(600, 0, 480, 340);

  c.fillStyle = "#2b1e14";
  c.fillRect(0, 0, 1280, 32);
  c.fillRect(0, 96, 1280, 18);
  c.fillRect(0, yEnd - 14, 1280, 14);
  [48, 420, 860, 1232].forEach((px) => {
    c.fillStyle = "#261a11";
    c.fillRect(px, 0, 26, yEnd);
    c.fillStyle = "rgba(255,255,255,0.04)";
    c.fillRect(px + 2, 0, 4, yEnd);
  });
}

function drawNhRoomLiving(c) {
  const nh = state.nhState;
  drawNhSandWall(c, 490);
  drawNhTatamiFloor(c, 490);

  c.fillStyle = "#8a99a8";
  c.fillRect(76, 108, 300, 355);
  const skyG = c.createLinearGradient(76, 108, 76, 463);
  skyG.addColorStop(0, "#758594");
  skyG.addColorStop(1, "#a7b4bf");
  c.fillStyle = skyG;
  c.fillRect(84, 116, 284, 339);
  c.strokeStyle = "#36271b";
  c.lineWidth = 6;
  c.strokeRect(78, 110, 296, 351);
  c.lineWidth = 3;
  for (let x = 152; x < 370; x += 74) {
    c.beginPath(); c.moveTo(x, 110); c.lineTo(x, 461); c.stroke();
  }
  for (let y = 198; y < 460; y += 88) {
    c.beginPath(); c.moveTo(78, y); c.lineTo(374, y); c.stroke();
  }
  const lightG = c.createLinearGradient(76, 260, 520, 620);
  lightG.addColorStop(0, "rgba(180, 200, 220, 0.14)");
  lightG.addColorStop(1, "rgba(180, 200, 220, 0)");
  c.fillStyle = lightG;
  c.beginPath();
  c.moveTo(76, 463); c.lineTo(374, 463); c.lineTo(640, 720); c.lineTo(76, 720);
  c.fill();

  c.fillStyle = "#362316";
  c.fillRect(872, 260, 334, 240);
  c.strokeStyle = "#1c120b";
  c.lineWidth = 4;
  c.strokeRect(872, 260, 334, 240);
  if (!nh.livingSideboardOpen) {
    c.fillStyle = "#452d1d";
    c.fillRect(884, 276, 152, 208);
    c.fillRect(1042, 276, 152, 208);
    c.fillStyle = "#a38352";
    c.beginPath(); c.arc(1022, 380, 6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(1056, 380, 6, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = "#17100b";
    c.fillRect(884, 276, 310, 208);
    c.fillStyle = "#2b1c12";
    c.fillRect(884, 376, 310, 10);
    c.fillStyle = "#3e5946";
    c.fillRect(910, 315, 42, 60);
    c.fillStyle = "#d9cdb8";
    c.fillRect(975, 345, 76, 30);
    if (!nh.hasFlashlight) {
      c.fillStyle = "#242a33";
      c.fillRect(1010, 418, 92, 24);
      c.fillStyle = "#6c7685";
      c.fillRect(1092, 414, 20, 32);
      c.fillStyle = "#f2d68a";
      c.fillRect(1110, 418, 5, 24);
    }
  }

  c.fillStyle = "#4f2622";
  c.beginPath();
  c.moveTo(310, 520); c.lineTo(820, 520); c.lineTo(890, 720); c.lineTo(240, 720);
  c.closePath();
  c.fill();
  c.fillStyle = "#5c3b23";
  c.fillRect(365, 452, 400, 118);
  c.strokeStyle = "#2c1b0f";
  c.lineWidth = 4;
  c.strokeRect(365, 452, 400, 118);
  c.fillStyle = "#1f2e42";
  c.fillRect(465, 474, 155, 80);
  c.strokeStyle = "#c2a25b";
  c.lineWidth = 2;
  c.strokeRect(473, 482, 139, 64);
  c.fillStyle = "#d6b972";
  c.font = "14px serif";
  c.fillText("卒園アルバム", 502, 518);
}

function drawNhRoomButsudan(c) {
  const nh = state.nhState;
  drawNhSandWall(c, 500);
  drawNhTatamiFloor(c, 500);

  c.fillStyle = "#1c1410";
  c.fillRect(230, 130, 360, 420);
  c.strokeStyle = "#544128";
  c.lineWidth = 4;
  c.strokeRect(230, 130, 360, 420);
  const goldG = c.createLinearGradient(255, 155, 565, 430);
  goldG.addColorStop(0, "#755a2b");
  goldG.addColorStop(0.5, "#9c7b3b");
  goldG.addColorStop(1, "#4f3b1b");
  c.fillStyle = goldG;
  c.fillRect(256, 156, 308, 270);
  c.fillStyle = "#14100d";
  c.fillRect(392, 230, 36, 95);
  c.fillStyle = "#4d5952";
  c.beginPath(); c.arc(410, 385, 24, 0, Math.PI); c.fill();

  if (!nh.butsudanDrawerOpen) {
    c.fillStyle = "#261a14";
    c.fillRect(244, 452, 332, 86);
    c.strokeStyle = "#59452a";
    c.strokeRect(244, 452, 332, 86);
    c.fillStyle = "#a88b52";
    c.fillRect(386, 490, 48, 10);
  } else {
    c.fillStyle = "#120d0a";
    c.fillRect(244, 452, 332, 86);
    c.fillStyle = "#2b1e16";
    c.fillRect(230, 486, 360, 86);
    c.strokeStyle = "#59452a";
    c.strokeRect(230, 486, 360, 86);
    c.strokeStyle = "#8a6845";
    c.lineWidth = 4;
    c.beginPath(); c.arc(325, 528, 22, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#dcd6c8";
    c.fillRect(454, 505, 92, 48);
    c.strokeStyle = "#333";
    c.lineWidth = 2;
    c.strokeRect(460, 511, 80, 36);
    if (!nh.hasDisc1224) {
      // 古いディスク（12/24）
      c.save();
      const discGrad = c.createRadialGradient(382, 520, 6, 392, 528, 34);
      discGrad.addColorStop(0, "#eef3f8");
      discGrad.addColorStop(0.55, "#aeb9c7");
      discGrad.addColorStop(1, "#6f7b8a");
      c.fillStyle = discGrad;
      c.beginPath();
      c.arc(392, 528, 30, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#d9e2ec";
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = "#2b1e16";
      c.beginPath();
      c.arc(392, 528, 7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#181a1f";
      c.font = "bold 11px serif";
      c.fillText("12/24", 376, 514);
      c.restore();
    }
  }

  c.fillStyle = "#28241d";
  c.fillRect(740, 114, 400, 386);
  c.fillStyle = "#3b2c1d";
  c.fillRect(740, 476, 400, 24);
  c.fillStyle = "#c9be9f";
  c.fillRect(830, 128, 220, 320);
  c.fillStyle = "#5c5342";
  c.fillRect(846, 165, 188, 236);
  c.fillStyle = "#261b12";
  c.fillRect(820, 444, 240, 12);
  if (nh.butsudanScrollChecked) {
    c.fillStyle = "#28241d";
    c.beginPath();
    c.moveTo(1050, 370); c.lineTo(1050, 448); c.lineTo(970, 448);
    c.closePath();
    c.fill();
  }
}

function drawNhRoomKitchen(c) {
  const nh = state.nhState;
  c.fillStyle = "#2a2f33";
  c.fillRect(0, 0, 1280, 510);
  c.strokeStyle = "rgba(255,255,255,0.05)";
  c.lineWidth = 1;
  for (let x = 0; x < 1280; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 510); c.stroke(); }
  for (let y = 0; y < 510; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y); c.stroke(); }

  const flG = c.createLinearGradient(0, 510, 0, 720);
  flG.addColorStop(0, "#3b2b1e");
  flG.addColorStop(1, "#1f160f");
  c.fillStyle = flG;
  c.fillRect(0, 510, 1280, 210);

  c.fillStyle = "#0a0c10";
  c.fillRect(72, 110, 210, 400);
  c.strokeStyle = "#2b1e14";
  c.lineWidth = 10;
  c.strokeRect(72, 110, 210, 400);

  if (_nhKitchenShadowAlpha > 0.01) {
    c.save();
    c.globalAlpha = _nhKitchenShadowAlpha * 0.72;
    c.fillStyle = "#262320";
    c.beginPath(); c.arc(215, 250, 34, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(220, 370, 54, 100, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  c.fillStyle = "#4d3826";
  c.fillRect(460, 72, 614, 158);
  c.strokeStyle = "#241910";
  c.lineWidth = 4;
  c.strokeRect(460, 72, 614, 158);
  if (nh.kitchenCupboardOpen) {
    c.fillStyle = "#18130e";
    c.fillRect(474, 84, 586, 134);
    c.fillStyle = "#c8c4b8";
    c.fillRect(510, 175, 70, 38);
    c.fillStyle = "#5f7a68";
    c.fillRect(630, 140, 28, 74);
    c.fillRect(670, 150, 24, 64);
  }

  c.fillStyle = "#6e767d";
  c.fillRect(470, 326, 580, 24);
  c.fillStyle = "#3e464d";
  c.fillRect(486, 350, 548, 160);
  if (nh.kitchenSinkOpen) {
    c.fillStyle = "#14181c";
    c.fillRect(504, 366, 512, 132);
    c.fillStyle = "#7a828a";
    c.fillRect(560, 430, 86, 58);
  }

  c.strokeStyle = "#1f150e";
  c.lineWidth = 4;
  if (!nh.kitchenFloorOpen) {
    c.fillStyle = "#473424";
    c.fillRect(590, 535, 300, 128);
    c.strokeRect(590, 535, 300, 128);
    c.fillStyle = "#8a7a64";
    c.fillRect(722, 592, 36, 12);
  } else {
    c.fillStyle = "#120d09";
    c.fillRect(590, 535, 300, 128);
    c.strokeRect(590, 535, 300, 128);
    c.fillStyle = "#cfc8b8";
    c.fillRect(632, 575, 68, 44);
    c.strokeStyle = "#d9c896";
    c.lineWidth = 4;
    c.beginPath();
    c.ellipse(795, 598, 42, 24, 0.2, 0, Math.PI * 2);
    c.stroke();
  }
}

function drawNhRoomBedroom(c) {
  const nh = state.nhState;
  drawNhSandWall(c, 500);
  drawNhTatamiFloor(c, 500);

  c.fillStyle = "#3a4554";
  c.fillRect(102, 442, 480, 185);
  c.fillStyle = "#d9d4c7";
  c.fillRect(124, 456, 110, 54);

  c.fillStyle = "#6b4f34";
  c.fillRect(688, 152, 466, 426);
  c.strokeStyle = "#2b1e12";
  c.lineWidth = 5;
  c.strokeRect(688, 152, 466, 426);

  const drawers = [
    { y: 174, open: nh.bedroomDrawerTop, color: "#7d5e3f", type: "top" },
    { y: 304, open: nh.bedroomDrawerMid, color: "#7d5e3f", type: "mid" },
    { y: 434, open: nh.bedroomDrawerBot, color: "#7d5e3f", type: "bot" }
  ];
  drawers.forEach((d) => {
    if (!d.open) {
      c.fillStyle = d.color;
      c.fillRect(708, d.y, 426, 112);
      c.strokeStyle = "#362516";
      c.lineWidth = 3;
      c.strokeRect(708, d.y, 426, 112);
      c.fillStyle = "#261c14";
      c.fillRect(884, d.y + 48, 74, 14);
    } else {
      c.fillStyle = "#1c140d";
      c.fillRect(708, d.y, 426, 112);
      c.fillStyle = "#876747";
      c.fillRect(692, d.y + 22, 458, 112);
      c.strokeStyle = "#2b1e12";
      c.strokeRect(692, d.y + 22, 458, 112);
      if (d.type === "top") {
        c.fillStyle = "#c9bfa8"; c.fillRect(730, d.y + 46, 95, 60);
        c.fillStyle = "#8c3b3b"; c.fillRect(860, d.y + 52, 130, 18);
      } else if (d.type === "mid") {
        c.fillStyle = "#4b3b52"; c.fillRect(730, d.y + 42, 360, 72);
      } else if (d.type === "bot") {
        if (!nh.bedroomKimonoLifted) {
          c.fillStyle = "#334742"; c.fillRect(725, d.y + 40, 385, 76);
        } else {
          c.fillStyle = "#334742"; c.fillRect(725, d.y + 40, 140, 76);
          if (!nh.hasReceipt) {
            c.fillStyle = "#b59260";
            c.fillRect(830, d.y + 44, 196, 68);
            c.strokeStyle = "#5c4628";
            c.lineWidth = 2;
            c.strokeRect(830, d.y + 44, 196, 68);
            c.fillStyle = "#362715";
            c.font = "16px serif";
            c.fillText("朝霧市民病院", 878, d.y + 84);
          }
        }
      }
    }
  });
}

function drawNhRoomCloset(c) {
  const nh = state.nhState;
  drawNhSandWall(c, 590);
  drawNhTatamiFloor(c, 590);

  c.fillStyle = "#0e0c0a";
  c.fillRect(204, 100, 872, 530);
  c.strokeStyle = "#2b1d12";
  c.lineWidth = 10;
  c.strokeRect(204, 100, 872, 530);

  if (!nh.closetFusumaOpen) {
    const fG = c.createLinearGradient(204, 100, 204, 630);
    fG.addColorStop(0, "#7d7460");
    fG.addColorStop(1, "#5c5444");
    c.fillStyle = fG;
    c.fillRect(212, 108, 426, 514);
    c.fillRect(642, 108, 426, 514);
    c.strokeStyle = "#261b12";
    c.lineWidth = 6;
    c.strokeRect(212, 108, 426, 514);
    c.strokeRect(642, 108, 426, 514);
    c.fillStyle = "#1f1914";
    c.beginPath(); c.arc(595, 370, 14, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(685, 370, 14, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = "#332418";
    c.fillRect(210, 336, 860, 22);

    c.fillStyle = "#3e3a32";
    c.fillRect(250, 210, 260, 126);
    c.fillStyle = "#4d3632";
    c.fillRect(560, 246, 220, 90);

    c.fillStyle = "#080706";
    c.fillRect(212, 358, 856, 264);

    c.fillStyle = "#264738";
    c.fillRect(515, 420, 250, 152);
    c.strokeStyle = "#14261e";
    c.lineWidth = 4;
    c.strokeRect(515, 420, 250, 152);
    c.fillStyle = "#181d1b";
    c.beginPath(); c.arc(640, 496, 24, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e6d8a3";
    c.fillRect(545, 434, 70, 42);

    if (nh.closetFutonStage < 2) {
      c.fillStyle = "#8a7f6d";
      nhDrawRoundRect(c, 270, 470, 740, 145, 36);
      c.fill();
      c.strokeStyle = "#595042";
      c.lineWidth = 4;
      c.stroke();
    }
    if (nh.closetFutonStage < 1) {
      c.fillStyle = "#7a6f5e";
      nhDrawRoundRect(c, 290, 365, 700, 130, 36);
      c.fill();
      c.strokeStyle = "#4f463a";
      c.lineWidth = 4;
      c.stroke();
    }
  }
}

function renderNhCanvasFrame() {
  const canvas = document.getElementById("nh-room-canvas");
  if (!canvas || !document.body.contains(canvas) || computeStageMode() !== "house") {
    _nhRafId = null;
    return;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    _nhRafId = null;
    return;
  }

  const nh = state.nhState;
  const w = canvas.width;
  const h = canvas.height;
  ctx.save();
  ctx.scale(w / 1280, h / 720);

  if (nh.room === "living") drawNhRoomLiving(ctx);
  else if (nh.room === "butsudan") drawNhRoomButsudan(ctx);
  else if (nh.room === "kitchen") drawNhRoomKitchen(ctx);
  else if (nh.room === "bedroom") drawNhRoomBedroom(ctx);
  else if (nh.room === "closet") drawNhRoomCloset(ctx);

  // 空気中のほこりパーティクル
  ctx.fillStyle = "rgba(235, 228, 210, 0.35)";
  _nhDustParticles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y > 720) { p.y = 0; p.x = Math.random() * 1280; }
    if (p.x < 0) p.x = 1280;
    if (p.x > 1280) p.x = 0;
    ctx.beginPath();
    ctx.globalAlpha = p.a;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // 押入れの暗がり＆懐中電灯スポットライト
  const isDarkCloset = nh.room === "closet" && nh.closetFusumaOpen;
  if (isDarkCloset && !nh.flashlightOn) {
    ctx.fillStyle = "rgba(4, 5, 8, 0.72)";
    ctx.fillRect(204, 354, 872, 276);
  }

  if (nh.flashlightOn) {
    const lx = _nhPointer.inside ? _nhPointer.x : 640;
    const ly = _nhPointer.inside ? _nhPointer.y : 460;
    const spot = ctx.createRadialGradient(lx, ly, 20, lx, ly, 240);
    spot.addColorStop(0, "rgba(255, 236, 185, 0.34)");
    spot.addColorStop(0.55, "rgba(255, 220, 150, 0.12)");
    spot.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, 1280, 720);
  }

  // 全体のビネット効果
  const vig = ctx.createRadialGradient(640, 360, 260, 640, 360, 760);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(5,6,9,0.68)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 720);

  if (_nhKitchenShadowAlpha > 0) {
    _nhKitchenShadowAlpha = Math.max(0, _nhKitchenShadowAlpha - 0.006);
  }

  for (let i = _nhRipples.length - 1; i >= 0; i--) {
    const rp = _nhRipples[i];
    rp.r += 2.6;
    rp.a -= 0.035;
    if (rp.a <= 0) { _nhRipples.splice(i, 1); continue; }
    ctx.strokeStyle = `rgba(224, 168, 108, ${rp.a})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
  _nhRafId = requestAnimationFrame(renderNhCanvasFrame);
}

function resizeNhCanvas() {
  const canvas = document.getElementById("nh-room-canvas");
  if (!canvas || !canvas.parentElement) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(640, Math.floor(rect.width * dpr));
  canvas.height = Math.max(360, Math.floor(rect.height * dpr));
}

function bindNhCanvasEvents() {
  const canvas = document.getElementById("nh-room-canvas");
  if (!canvas) return;
  resizeNhCanvas();

  const getCoords = (e) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const nx = (clientX - rect.left) / rect.width;
    const ny = (clientY - rect.top) / rect.height;
    return { nx, ny, vx: nx * 1280, vy: ny * 720, px: clientX - rect.left, py: clientY - rect.top };
  };

  const findSpot = (nx, ny) => {
    const spots = getNhHotspotsForRoom(state.nhState.room);
    for (let i = spots.length - 1; i >= 0; i--) {
      const s = spots[i];
      if (nx >= s.x && nx <= s.x + s.w && ny >= s.y && ny <= s.y + s.h) return s;
    }
    return null;
  };

  canvas.onmousemove = (e) => {
    const { nx, ny, vx, vy, px, py } = getCoords(e);
    _nhPointer = { x: vx, y: vy, inside: true };
    const spot = findSpot(nx, ny);
    canvas.style.cursor = spot ? "pointer" : "default";
    const lbl = document.getElementById("nh-hover-label");
    if (lbl) {
      if (spot) {
        lbl.textContent = spot.label;
        lbl.style.left = `${px}px`;
        lbl.style.top = `${py}px`;
        lbl.classList.add("show");
      } else {
        lbl.classList.remove("show");
      }
    }
  };

  canvas.onmouseleave = () => {
    _nhPointer.inside = false;
    const lbl = document.getElementById("nh-hover-label");
    if (lbl) lbl.classList.remove("show");
  };

  canvas.ontouchmove = (e) => {
    if (!e.touches || !e.touches.length) return;
    const { vx, vy } = getCoords(e);
    _nhPointer = { x: vx, y: vy, inside: true };
  };

  canvas.onclick = (e) => {
    const { nx, ny, vx, vy } = getCoords(e);
    _nhPointer = { x: vx, y: vy, inside: true };
    _nhRipples.push({ x: vx, y: vy, r: 6, a: 0.9 });
    const spot = findSpot(nx, ny);
    if (spot) {
      handleNhHotspotClick(spot.id);
    }
  };

  stopNhLoop();
  _nhRafId = requestAnimationFrame(renderNhCanvasFrame);
}

function renderNhLogsHtml() {
  return state.nhState.logs.map((l) => {
    if (l.kind === "nobuyo") {
      return `<div class="nh-log-entry nobuyo"><div class="nh-log-speaker">${escapeHtml(l.speaker || "のぶよ")}</div>${escapeHtml(l.text)}</div>`;
    }
    return `<div class="nh-log-entry ${escapeHtml(l.kind)}">${escapeHtml(l.text)}</div>`;
  }).join("");
}

function renderNhInventoryHtml() {
  const nh = state.nhState;
  if (nh.invTab === "clues") {
    return `<ul class="nh-clue-list">${nh.clues.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>`;
  }

  let html = `
    <div class="nh-item-card">
      <div class="nh-item-info">
        <span class="nh-item-name">調査メモ（Wikipedia控え）</span>
        <span class="nh-item-desc">朝霧沼保育園の開園・閉園日の記録</span>
      </div>
      <button class="nh-btn" type="button" onclick="openNhModal('nh-modal-wiki')">見る</button>
    </div>
  `;

  if (nh.hasFlashlight) {
    html += `
      <div class="nh-item-card ${nh.flashlightOn ? "active-light" : ""}">
        <div class="nh-item-info">
          <span class="nh-item-name">懐中電灯</span>
          <span class="nh-item-desc">${nh.flashlightOn ? "点灯中（画面を照らします）" : "消灯中（押入れの暗がりを照らせます）"}</span>
        </div>
        <button class="nh-btn ${nh.flashlightOn ? "nh-btn-gold" : ""}" type="button" onclick="nhToggleFlashlight()">${nh.flashlightOn ? "OFFにする" : "ONにする"}</button>
      </div>
    `;
  }

  if (nh.hasDisc1224) {
    html += `
      <div class="nh-item-card">
        <div class="nh-item-info">
          <span class="nh-item-name">古いディスク（12/24）</span>
          <span class="nh-item-desc">盤面に「12/24」と書かれたディスク（今は見ないでおく）</span>
        </div>
        <button class="nh-btn" type="button" onclick="syncNhDiscModal();openNhModal('nh-modal-disc')">確認</button>
      </div>
    `;
  }

  if (nh.hasReceipt) {
    html += `
      <div class="nh-item-card">
        <div class="nh-item-info">
          <span class="nh-item-name">朝霧市民病院 退院証明書</span>
          <span class="nh-item-desc">昭和60年5月12日〜12月2日の入院記録</span>
        </div>
        <button class="nh-btn" type="button" onclick="openNhModal('nh-modal-receipt')">拡大</button>
      </div>
    `;
  }

  if (state.boxUnlocked) {
    const canReadDiary = Boolean(state.foundDisc1224 || nh.hasDisc1224);
    html += `
      <div class="nh-item-card">
        <div class="nh-item-info">
          <span class="nh-item-name">のぶよ 保育日誌</span>
          <span class="nh-item-desc">${canReadDiary ? "手提げ金庫から見つかった日誌" : "読む前に、家の中に他にも何かないか探してみよう"}</span>
        </div>
        <button class="nh-btn ${canReadDiary ? "nh-btn-primary" : ""}" type="button" onclick="openDiaryFromLockbox()">${canReadDiary ? "読む" : "確認"}</button>
      </div>
    `;
  }

  return html;
}

function renderNhFloorBarHtml() {
  const nh = state.nhState;
  return NH_ROOMS.map((r) => {
    const visited = nh.visitedRooms.includes(r.id);
    const isAlert = (r.id === "closet" && nh.hasReceipt && !state.boxUnlocked) || (r.id === "butsudan" && state.boxUnlocked && !nh.hasDisc1224);
    const badgeText = isAlert ? "手がかりあり" : visited ? "訪問済" : "未確認";
    const badgeCls = isAlert ? "alert" : visited ? "visited" : "";
    return `
      <button class="nh-room-btn ${nh.room === r.id ? "active" : ""}" type="button" onclick="nhMoveRoom('${r.id}')">
        <div class="nh-room-btn-top">
          <span>${r.num} ${r.name}</span>
          <span class="nh-room-badge ${badgeCls}">${badgeText}</span>
        </div>
        <span class="nh-room-sub">${r.sub}</span>
      </button>
    `;
  }).join("");
}

// Canvasを再生成せずに右ログ・所持品・間取り・ヒントバーだけ滑らかに更新する
function nhSyncUiInPlace() {
  const nh = state.nhState;
  const curRoom = NH_ROOMS.find((r) => r.id === nh.room) || NH_ROOMS[0];
  const rn = document.getElementById("nh-header-room-name");
  if (rn) rn.textContent = `${curRoom.num} ${curRoom.name}`;
  const hb = document.getElementById("nh-nobuyo-hint-text");
  if (hb) hb.textContent = getNhNobuyoHint();

  const lightInd = document.getElementById("nh-light-indicator");
  if (lightInd) {
    if (!nh.hasFlashlight) {
      lightInd.textContent = "懐中電灯：未所持";
      lightInd.classList.remove("on");
    } else {
      lightInd.textContent = nh.flashlightOn ? "🔦 懐中電灯：ON" : "懐中電灯：OFF";
      lightInd.classList.toggle("on", nh.flashlightOn);
    }
  }

  const logBox = document.getElementById("nh-log-list");
  if (logBox) {
    logBox.innerHTML = renderNhLogsHtml();
    logBox.scrollTop = logBox.scrollHeight;
  }

  const tItems = document.getElementById("nh-tab-items");
  const tClues = document.getElementById("nh-tab-clues");
  if (tItems) tItems.classList.toggle("active", nh.invTab === "items");
  if (tClues) tClues.classList.toggle("active", nh.invTab === "clues");

  const invBody = document.getElementById("nh-inv-body");
  if (invBody) invBody.innerHTML = renderNhInventoryHtml();

  const soundBtn = document.getElementById("nh-btn-sound");
  if (soundBtn) soundBtn.textContent = state.stageMuted ? "🔇 音声：OFF" : "🔊 音声：ON";

  const floorBar = document.getElementById("nh-floor-bar");
  if (floorBar) floorBar.innerHTML = renderNhFloorBarHtml();
}

window.nhMoveRoom = function (roomId) {
  const nh = state.nhState;
  if (nh.room === roomId) return;
  SFX.nhFootstep();
  nh.room = roomId;
  if (!nh.visitedRooms.includes(roomId)) nh.visitedRooms.push(roomId);
  const lbl = document.getElementById("nh-hover-label");
  if (lbl) lbl.classList.remove("show");
  nhSyncUiInPlace();
  scrollToolToTop();
  saveGame();
};

window.nhToggleFlashlight = function () {
  const nh = state.nhState;
  if (!nh.hasFlashlight) return;
  SFX.nhClickLight();
  nh.flashlightOn = !nh.flashlightOn;
  nhSyncUiInPlace();
  saveGame();
};

window.nhSetInvTab = function (tab) {
  state.nhState.invTab = tab;
  nhSyncUiInPlace();
  saveGame();
};

window.openNhModal = function (id) {
  SFX.nhPaper();
  const el = document.getElementById(id);
  if (el) el.classList.add("open");
};

window.closeNhModal = function (id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove("open");
};

window.syncNhDiscModal = function () {
  const bodyEl = document.getElementById("nh-modal-disc-body");
  const actEl = document.getElementById("nh-modal-disc-actions");
  if (state.boxUnlocked) {
    if (bodyEl) {
      bodyEl.textContent = "今探している『大切なもの』はおそらくこれではないだろう。今は見ないでおいて、ひとまず手元にしまっておこう。……これで家の中も一通り見回した。さっき手提げ金庫から出てきた『のぶよ 保育日誌』を読んでみよう。";
    }
    if (actEl) {
      actEl.innerHTML = `
        <button class="nh-btn" type="button" onclick="closeNhModal('nh-modal-disc')">このまま部屋を見回す</button>
        <button class="nh-btn nh-btn-primary" type="button" onclick="openDiaryFromLockbox()">のぶよの保育日誌を読む →</button>
      `;
    }
  } else {
    if (bodyEl) {
      bodyEl.textContent = "今探している『大切なもの』はおそらくこれではないだろう。今は見ないでおいて、ひとまず手元にしまっておこう。";
    }
    if (actEl) {
      actEl.innerHTML = `<button class="nh-btn nh-btn-primary" type="button" onclick="closeNhModal('nh-modal-disc')">閉じる</button>`;
    }
  }
};

window.syncNhClearModal = function () {
  const bodyEl = document.getElementById("nh-modal-clear-body");
  const actEl = document.getElementById("nh-modal-clear-actions");
  if (state.foundDisc1224 || (state.nhState && state.nhState.hasDisc1224)) {
    if (bodyEl) {
      bodyEl.textContent = "『0630』――朝霧沼保育園が閉園した6月30日に合わせると、カチリと重い音を立てて金庫の蓋が開いた。中には黄ばんだ『のぶよ 保育日誌』と、その下の古びた布に包まれた小指の先ほどの『赤い玉』が収められていた。";
    }
    if (actEl) {
      actEl.innerHTML = `
        <button class="nh-btn" type="button" onclick="closeNhModal('nh-modal-clear')">このまま部屋を見回す</button>
        <button class="nh-btn nh-btn-primary" type="button" onclick="openDiaryFromLockbox()">のぶよの保育日誌を読む</button>
      `;
    }
  } else {
    if (bodyEl) {
      bodyEl.textContent = "『0630』――カチリと重い音を立てて金庫の蓋が開き、『のぶよ 保育日誌』と古びた布に包まれた『赤い玉』が現れた。……ただ、日誌の中身を見る前に、この家の中に他にも何か残っていないか、もう少しだけ探してみるか。";
    }
    if (actEl) {
      actEl.innerHTML = `<button class="nh-btn nh-btn-primary" type="button" onclick="closeNhModal('nh-modal-clear')">家の中をもう少し探す</button>`;
    }
  }
};

function logHouseExplorationSummaryIfReady() {
  if (state.lockboxStoryLogged) return;
  if (!state.boxUnlocked || !state.foundDisc1224) return;
  state.lockboxStoryLogged = true;
  const hospitalNote = state.foundMedicalReceipt
    ? "寝室の桐タンスから出てきた1985年5月〜12月の『朝霧市民病院』の退院証明書をきっかけに、のぶよは隠し場所を思い出した。"
    : "";
  queueStory(
    { key: "lockbox_unlock", cat: "diary", catLabel: "のぶよ宅 整理", label: "押入れの手提げ金庫（0630）・仏壇下の引き出し", jump: { type: "diary", index: 0 } },
    [
      { kind: "thought", text: `のぶよの家の中を隅々まで調べて回った。仏壇下の引き出しの奥から油性ペンで『12/24』とだけ書かれた古いディスクを見つけたが、今探しているのはおそらくこれではないと思い、今は見ないまま手元にしまった。${hospitalNote}そして和室の押入れの重い冬用布団の奥から緑色の手提げ金庫を見つけ出し、閉園日の『0630』で開錠すると、中から黄ばんだ『のぶよ 保育日誌（昭和六十年四月〜六十一年六月）』が出てきた。` }
    ]
  );
}

window.openDiaryFromLockbox = function () {
  if (!state.foundDisc1224 && !(state.nhState && state.nhState.hasDisc1224)) {
    closeNhModal("nh-modal-clear");
    SFX.beep(280, 0.06, 0.025, "sine");
    nhAddLog("日誌の中身を見る前に、他にも何か残っていないか家の中をもう少し探してみるか……。仏壇の下の引き出しなど、まだ見落としている場所がありそうだ。");
    if (document.getElementById("nh-room-canvas")) {
      nhSyncUiInPlace();
    } else {
      enterHouseStage();
    }
    updateNavs();
    saveGame();
    return;
  }
  closeNhModal("nh-modal-clear");
  closeNhModal("nh-modal-disc");
  logHouseExplorationSummaryIfReady();
  stopNhLoop();
  SFX.pageTurnNotebook();
  state.nhForceFullView = false;
  state.stageMinimized = false;
  state.fieldMode = "nobuyo_house";
  state.diaryOpen = true;
  state.activeTab = "field";
  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

function renderUnlockedHouseSummary(container) {
  const detailHtml = !state.hasAmulet
    ? `
      <div class="album-book" style="margin-top:12px;">
        <div class="album-header">
          <strong style="font-family:var(--font-serif);font-size:0.95rem;">開錠された手提げ金庫</strong>
          <div class="album-header-controls">
            ${state.diaryCompleted && state.kwSolved.kw_diary_jugongu
              ? `<button class="btn-primary" style="font-size:0.76rem;padding:5px 12px;" onclick="acquireAmulet()">布の奥の赤い玉を取る</button>`
              : ""}
            <button class="btn-secondary" style="font-size:0.76rem;padding:5px 10px;" onclick="state.diaryOpen=true;updateNavs();renderToolBody();saveGame();">のぶよの保育日誌を読む</button>
          </div>
        </div>
        <p style="font-size:0.84rem;margin:0;">手提げ金庫の内部には『のぶよ 保育日誌』が入っており、その下に古びた布が敷かれている。</p>
      </div>
    `
    : `
      <div class="callout-note">
        手提げ金庫から「のぶよの保育日誌」と、紐の外された「赤い玉」を見つけた。${state.holdingAmulet ? "いま赤い玉を手に持っている。" : "赤い玉は居間のこたつ台の上に置いてある。"}<br>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
          ${!state.viewedAlbumWithAmulet ? `<button class="btn-primary" onclick="state.albumPage=${!state.inspectedMistAlbumPages.includes('group') ? 1 : !state.inspectedMistAlbumPages.includes('sports') ? 2 : 3};switchTab('album');">卒園アルバムを見る</button>` : ""}
          <button class="btn-secondary" onclick="state.diaryOpen=true;updateNavs();renderToolBody();saveGame();">保育日誌を読み返す</button>
        </div>
      </div>
    `;

  container.innerHTML = `
    ${mobileBackStoryButton()}
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <h3 style="margin:0;font-family:var(--font-serif);font-size:1.05rem;">のぶよの家</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn-secondary" style="font-size:0.74rem;" onclick="enterHouseStage()">家の中を見回す</button>
          <button class="btn-secondary" style="font-size:0.74rem;" onclick="state.fieldMode='asagiri';updateNavs();renderToolBody();saveGame();">朝霧市へ</button>
        </div>
      </div>
      <div class="nobuyo-hint-box">
        <div style="font-size:0.72rem;color:#dfc089;font-family:var(--font-sans);margin-bottom:2px;">のぶよの呟き</div>
        <div>${getNhNobuyoHint()}</div>
      </div>
      ${detailHtml}
    </div>
  `;
}

function renderNobuyoHouseView(container) {
  if (state.diaryOpen) {
    stopNhLoop();
    renderDiaryViewer(container);
    return;
  }

  // 金庫解錠＆12/24ディスク発見後（通常2ペイン表示時）は赤い玉の取得・日誌読み返しカードを表示
  if (state.boxUnlocked && state.foundDisc1224 && !state.nhForceFullView) {
    stopNhLoop();
    renderUnlockedHouseSummary(container);
    return;
  }

  // 物語・資料へ一時的に戻っている場合の待機カード
  if (state.stageMinimized) {
    stopNhLoop();
    const curRoom = NH_ROOMS.find((r) => r.id === state.nhState.room) || NH_ROOMS[0];
    container.innerHTML = `
      ${mobileBackStoryButton()}
      <div class="stage-resume-card">
        <h3 style="margin:0;font-family:var(--font-serif);font-size:1.05rem;">のぶよの家（${curRoom.num} ${curRoom.name}）</h3>
        <p style="margin:0;font-size:0.86rem;color:var(--ink-sub);">${getNhNobuyoHint()}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-primary" onclick="enterHouseStage()">家の中を調べる →</button>
          <button type="button" class="btn-secondary" onclick="state.fieldMode='asagiri';state.stageMinimized=false;updateNavs();renderToolBody();saveGame();">朝霧市へ</button>
        </div>
      </div>
    `;
    return;
  }

  // すでにフルワイドのぶよの家Canvasがマウント済みなら再マウントせず中身だけ同期（ちらつき防止）
  if (document.getElementById("nh-room-canvas")) {
    nhSyncUiInPlace();
    if (_nhRafId === null) _nhRafId = requestAnimationFrame(renderNhCanvasFrame);
    return;
  }

  const nh = state.nhState;
  const curRoom = NH_ROOMS.find((r) => r.id === nh.room) || NH_ROOMS[0];

  container.innerHTML = `
    <div class="nh-root">
      <div class="nh-header">
        <div class="nh-header-left">
          <h1 class="nh-brand">のぶよの家</h1>
          <span id="nh-header-room-name" class="nh-room-pill">${curRoom.num} ${curRoom.name}</span>
        </div>
        <div class="nh-header-actions">
          <button id="nh-btn-sound" class="nh-btn" type="button" onclick="toggleStageMute()">${state.stageMuted ? "🔇 音声：OFF" : "🔊 音声：ON"}</button>
          <button class="nh-btn" type="button" onclick="exitStageToStory()">物語・資料へ戻る</button>
        </div>
      </div>

      <div class="nh-nobuyo-bar">
        <span class="nh-nobuyo-tag">のぶよの呟き</span>
        <span id="nh-nobuyo-hint-text">${getNhNobuyoHint()}</span>
      </div>

      <div class="nh-workspace">
        <section class="nh-panel">
          <div class="nh-viewport-wrap">
            <canvas id="nh-room-canvas"></canvas>
            <div id="nh-hover-label" class="nh-hover-label"></div>
          </div>
          <div class="nh-viewport-status-bar">
            <span>部屋の中の家具・建具をタップ／クリックして調べられます</span>
            <span id="nh-light-indicator" class="nh-light-indicator ${nh.flashlightOn ? "on" : ""}">${!nh.hasFlashlight ? "懐中電灯：未所持" : nh.flashlightOn ? "🔦 懐中電灯：ON" : "懐中電灯：OFF"}</span>
          </div>
        </section>

        <section class="nh-panel nh-side-pane">
          <div class="nh-log-head">
            <span>探索記録（2027年1月2日）</span>
            <span style="font-size:0.72rem;color:var(--ink-sub);font-family:var(--font-mono);">のぶよ宅</span>
          </div>
          <div id="nh-log-list" class="nh-log-list">${renderNhLogsHtml()}</div>

          <div class="nh-inv-tabs">
            <button id="nh-tab-items" class="nh-inv-tab ${nh.invTab === "items" ? "active" : ""}" type="button" onclick="nhSetInvTab('items')">所持品</button>
            <button id="nh-tab-clues" class="nh-inv-tab ${nh.invTab === "clues" ? "active" : ""}" type="button" onclick="nhSetInvTab('clues')">手がかりメモ</button>
          </div>
          <div id="nh-inv-body" class="nh-inv-body">${renderNhInventoryHtml()}</div>
        </section>
      </div>

      <section class="nh-floor-bar-wrap" aria-label="間取りマップ">
        <div id="nh-floor-bar" class="nh-floor-bar">${renderNhFloorBarHtml()}</div>
      </section>
    </div>
  `;

  bindNhCanvasEvents();
  const logBox = document.getElementById("nh-log-list");
  if (logBox) logBox.scrollTop = logBox.scrollHeight;
  scrollToolToTop();
}

/* ============================================================================
 * 4桁ダイヤル錠（正解：0630）
 * ============================================================================ */
window.openLockModal = function () {
  SFX.nhMetalClick();
  document.getElementById("lock-feedback").textContent = "";
  renderDialDigits();
  document.getElementById("lock-modal").classList.add("open");
};

function renderDialDigits() {
  const row = document.getElementById("dial-row");
  row.innerHTML = state.dialDigits
    .map(
      (d, i) => `
      <div class="dial-col">
        <button class="dial-step" onclick="stepDial(${i}, 1)">▲</button>
        <div class="dial-digit">${d}</div>
        <button class="dial-step" onclick="stepDial(${i}, -1)">▼</button>
      </div>
    `
    )
    .join("");
}

window.stepDial = function (idx, delta) {
  SFX.nhDialTick();
  state.dialDigits[idx] = (state.dialDigits[idx] + delta + 10) % 10;
  renderDialDigits();
};

function unlockBoxSuccess(fromInline = false) {
  SFX.nhUnlock();
  state.boxUnlocked = true;
  state.nhState.boxUnlocked = true;
  state.kwSolved.kw_nobuyo_hospital = true;
  state.kwSolved.kw_lockbox_code = true;
  if (!fromInline) {
    const kwItem = state.logs.find((x) => x.kind === "inline_kw" && x.kwId === "kw_lockbox_code" && !x.solved);
    if (kwItem) {
      kwItem.solved = true;
      kwItem.filledText = "0630";
      kwItem.feedback = "";
    }
  }
  document.getElementById("lock-modal").classList.remove("open");
  nhAddLog("『0630』で手提げ金庫が開錠された！ 中から『のぶよ 保育日誌』と『赤い玉』を発見した。", "item");

  if (!state.foundDisc1224 && !(state.nhState && state.nhState.hasDisc1224)) {
    nhAddLog("……ただ、日誌の中身を見る前に、この家の中に他にも何か残っていないか、もう少しだけ探してみるか。");
  } else {
    logHouseExplorationSummaryIfReady();
  }

  syncNhClearModal();

  // フル画面探索中なら解錠演出モーダル(#nh-modal-clear)を表示
  if (document.getElementById("nh-room-canvas")) {
    state.nhForceFullView = true;
    nhSyncUiInPlace();
    openNhModal("nh-modal-clear");
    updateNavs();
    saveGame();
    return;
  }

  state.fieldMode = "nobuyo_house";
  state.diaryOpen = Boolean(state.foundDisc1224);
  state.activeTab = "field";
  updateNavs();
  renderToolBody();
  saveGame();
}

function tryUnlockBox() {
  const code = state.dialDigits.join("");
  const fb = document.getElementById("lock-feedback");

  if (code === "0630") {
    unlockBoxSuccess(false);
    return;
  }

  state.lockAttempts++;
  SFX.beep(180, 0.12, 0.048, "sawtooth");
  if (code === "1986") {
    fb.textContent = "年は違うようだ。閉園した「月日」の4桁かもしれない。";
  } else if (state.lockAttempts >= 3) {
    fb.textContent = "のぶよ「6月の、一番最後の日だったかしら……」";
  } else {
    fb.textContent = "開かない。資料アーカイブのWikipediaで閉園日を確認してみるか。";
  }
  saveGame();
}

/* ============================================================================
 * のぶよの保育日誌ビューア（前のページを読むことで順次解放＋恐竜ごっこ後の途中整理）
 * ============================================================================ */
const DIARY_MID_STOP_INDEX = 5; // 1985年12月24日〜26日（恐竜ごっこと病院の診断）

function isDiaryPageUnlocked(i) {
  if (i <= 0) return true;
  if (i >= DIARY_ENTRIES.length) return false;
  if (state.diaryCompleted) return true;
  if (i > DIARY_MID_STOP_INDEX && !state.diaryMidSummaryDone) return false;
  return state.diaryReadIndices.includes(i - 1);
}

window.startDiaryMidSummary = function () {
  if (state.diaryMidSummaryDone) {
    resumeDiarySecondHalf();
    return;
  }
  if (!state.diaryMidSummaryTriggered) {
    state.diaryMidSummaryTriggered = true;
    state.mobileView = "story";
    state.mobileStoryUnread = false;
    SFX.storyAdvance(true);
    queueStory(
      { key: "diary_mid", cat: "diary", catLabel: "保育日誌 12/24", label: "日誌の日付とディスク（12/24）", jump: { type: "diary", index: DIARY_MID_STOP_INDEX } },
      [
        { kind: "thought", text: "1985年12月24日〜26日のページを読み終えたところで、思わず日誌をめくる手が止まった。" },
        { kind: "thought", text: "……待って。今読んだ『恐竜ごっこ』の日付――『12月24日』だ。" },
        { kind: "thought", text: "それって、さっき仏壇の下の引き出しで見つけた、あの古いディスクに油性ペンで書かれていた『12/24』と同じ日付じゃないか……。" },
        { kind: "thought", text: "見つけたときは『今探しているものとは関係ないだろう』と思って見ないまましまっておいたけれど、もしかしたら、この日誌に書かれている12月24日の出来事と何か関係があるのかもしれない。" },
        { kind: "thought", text: "居間のテレビの脇に古い再生機が置かれていた。私は手元にしまっていた『12/24』のディスクを取り出し、映像を再生してみることにした。" },
        { kind: "effect", name: "ready_disc_video" }
      ]
    );
  }
  focusDiaryMidSummary();
};

window.focusDiaryMidSummary = function () {
  state.mobileView = "story";
  state.mobileStoryUnread = false;
  updateNavs();
  renderToolBody();
  const gid = state.sourceGroupMap && state.sourceGroupMap["diary_mid"];
  setTimeout(() => {
    const sc = document.getElementById("story-log");
    if (sc) sc.scrollTop = sc.scrollHeight;
    if (gid) {
      const el = document.getElementById(`src-grp-${gid}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.remove("highlight-flash");
        void el.offsetWidth;
        el.classList.add("highlight-flash");
      }
    }
  }, 60);
  saveGame();
};

window.resumeDiarySecondHalf = function () {
  if (!state.diaryMidSummaryDone) return;
  state.fieldMode = "nobuyo_house";
  state.diaryOpen = true;
  state.stageMinimized = false;
  state.nhForceFullView = false;
  state.activeTab = "field";
  state.mobileView = "tool";
  const nextIdx = DIARY_MID_STOP_INDEX + 1;
  const isFirstRead = !state.diaryReadIndices.includes(nextIdx);
  state.diaryIndex = nextIdx;
  SFX.diaryPageMood(nextIdx, isFirstRead);
  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

function renderDiaryViewer(container) {
  let idx = state.diaryIndex;
  if (!isDiaryPageUnlocked(idx)) {
    idx = 0;
    state.diaryIndex = 0;
  }
  const entry = DIARY_ENTRIES[idx];
  if (!state.diaryReadIndices.includes(idx)) {
    state.diaryReadIndices.push(idx);
  }

  // 日誌を最後の日付まで読み終えたタイミングで、後半〜全体の整理を1回だけ物語へ反映する
  if (idx === DIARY_ENTRIES.length - 1 && !state.diaryCompleted) {
    state.diaryCompleted = true;
    queueStory(
      { key: "diary_end", cat: "diary", catLabel: "保育日誌 整理", label: "のぶよ 保育日誌（読了）", jump: { type: "diary", index: idx } },
      [
        { kind: "thought", text: "1986年1月から閉園の日までの後半もすべて読み終え、『のぶよ 保育日誌』を最後の一ページまで辿り終えた。紙を閉じたあとも、しばらく指先の震えと胃の奥の気持ち悪さが収まらなかった。" },
        { kind: "horror", text: "1月の保護者会でも他の先生たちは笑顔で遊びを肯定し続け、孤立したのぶよは霧見神社の神主から小さな赤い玉を授かった。それを首飾りにして出勤した日、のぶよの目と耳には、蠢く『黒いもや』と引き伸ばされた人外の声、そして画用紙に書かれた気味の悪い文字列が映るようになったのだ。" },
        { kind: "thought", text: "卒園アルバムの黒塗りも、静子が去ったあとも元に戻らない先生たちを止めるために一人で閉園を宣言したことも、すべてそこに繋がっていた。" },
        {
          kind: "inline_kw",
          kwId: "kw_diary_jugongu",
          before: "日誌の最後には、霧見神社の神主が渡した ",
          after: " のひとつである赤い玉を、組み紐を外して元の玉だけの状態に戻し、日誌と一緒に金庫へ隠したと書かれていた。",
          placeholder: "呪具の総称（または赤い玉）",
          hint: "1986年1月19日の日誌で、神主が護符の道具を総じて呼んでいた三文字の言葉（『赤い玉』でも可）だ。",
          solved: false,
          filledText: "",
          feedback: ""
        }
      ]
    );
    updateNavs();
    saveGame();
  }

  const atMidPause = idx === DIARY_MID_STOP_INDEX && !state.diaryMidSummaryDone;
  const bannerKey = state.diaryCompleted
    ? "diary_end"
    : (state.diaryMidSummaryTriggered && idx <= DIARY_MID_STOP_INDEX)
      ? "diary_mid"
      : null;

  // 主要赤いボタンをヘッダー上部・日付タブの左に配置
  let nextTopBtn = "";
  if (atMidPause) {
    nextTopBtn = !state.diaryMidSummaryTriggered
      ? `<button class="btn-primary" style="font-size:0.75rem;padding:4px 11px;" onclick="startDiaryMidSummary()">会話へ移る（12/24について） →</button>`
      : (state.discVideoReady && !state.discVideoWatched)
        ? `<button class="btn-primary" style="font-size:0.75rem;padding:4px 11px;" onclick="playDisc1224Video(false, false)">▶ 「12/24」の映像を再生する</button>`
        : `<button class="btn-primary" style="font-size:0.75rem;padding:4px 11px;" onclick="focusDiaryMidSummary()">会話へ戻って続きを確認する →</button>`;
  } else if (idx < DIARY_ENTRIES.length - 1) {
    nextTopBtn = `<button class="btn-primary" style="font-size:0.75rem;padding:4px 11px;" onclick="setDiaryIndex(${idx + 1})">次の日付へ →</button>`;
  } else if (!state.kwSolved.kw_diary_jugongu) {
    nextTopBtn = `<button class="btn-primary" style="font-size:0.75rem;padding:4px 11px;" onclick="setMobileView('story')">物語へ戻って整理する →</button>`;
  } else if (!state.hasAmulet) {
    nextTopBtn = `<button class="btn-primary" style="font-size:0.75rem;padding:4px 11px;" onclick="state.diaryOpen=false;state.nhForceFullView=false;updateNavs();renderToolBody();saveGame();">金庫の底を見る</button>`;
  } else {
    nextTopBtn = `<button class="btn-secondary" style="font-size:0.75rem;padding:4px 10px;" onclick="state.diaryOpen=false;state.nhForceFullView=false;updateNavs();renderToolBody();saveGame();">金庫へ戻る</button>`;
  }

  let midCalloutHtml = "";
  if (atMidPause) {
    midCalloutHtml = !state.diaryMidSummaryTriggered
      ? `
        <div class="diary-mid-callout">
          <div style="margin-bottom:9px;">……『12月24日』という日付に見覚えがある。続きを読み進める前に、物語（会話）ページへ移って確認しよう。</div>
          <button class="btn-primary" style="font-size:0.82rem;padding:6px 14px;" onclick="startDiaryMidSummary()">会話へ移る（12/24について） →</button>
        </div>
      `
      : (state.discVideoReady && !state.discVideoWatched)
        ? `
          <div class="diary-mid-callout">
            <div style="margin-bottom:9px;">仏壇下の引き出しで見つけた『12/24』のディスク映像を再生して確認しよう。視聴後にここまでの情報を整理すると、次のページ（1986年1月10日〜）が開けるようになります。</div>
            <button class="btn-primary" style="font-size:0.82rem;padding:6px 14px;" onclick="playDisc1224Video(false, false)">▶ 「12/24」のディスク映像を再生する</button>
          </div>
        `
        : `
          <div class="diary-mid-callout">
            <div style="margin-bottom:9px;">物語（会話）欄で12/24の確認とここまでの情報整理を最後まで進めると、次のページ（1986年1月10日〜）が開けるようになります。</div>
            <button class="btn-primary" style="font-size:0.82rem;padding:6px 14px;" onclick="focusDiaryMidSummary()">会話へ戻って続きを確認する →</button>
          </div>
        `;
  }

  const nextBottomBtn = atMidPause
    ? ""
    : idx < DIARY_ENTRIES.length - 1
      ? `<button class="btn-primary" style="font-size:0.8rem;padding:6px 14px;" onclick="setDiaryIndex(${idx + 1})">次の日付へ →</button>`
      : !state.kwSolved.kw_diary_jugongu
        ? `<button class="btn-primary" style="font-size:0.8rem;padding:6px 14px;" onclick="setMobileView('story')">物語へ戻って整理する →</button>`
        : !state.hasAmulet
          ? `<button class="btn-primary" style="font-size:0.8rem;padding:6px 14px;" onclick="state.diaryOpen=false;state.nhForceFullView=false;updateNavs();renderToolBody();saveGame();">金庫の底を見る</button>`
          : "";

  container.innerHTML = `
    ${mobileBackStoryButton()}
    ${renderStoryLinkBanner(bannerKey)}
    <div class="album-book">
      <div class="album-header">
        <div>
          <strong style="font-family:var(--font-serif);font-size:0.96rem;">のぶよ 保育日誌</strong>
          <div style="font-size:0.74rem;color:var(--ink-sub);">${idx + 1} / ${DIARY_ENTRIES.length} — ${entry.date}</div>
        </div>
        <div class="album-header-controls">
          ${nextTopBtn}
          <button class="btn-secondary" style="font-size:0.73rem;padding:4px 9px;" ${idx === 0 ? "disabled" : ""} onclick="setDiaryIndex(${idx - 1})">← 前</button>
          <button class="btn-secondary" style="font-size:0.73rem;padding:4px 9px;" onclick="state.diaryOpen=false;state.nhForceFullView=false;updateNavs();renderToolBody();saveGame();">閉じる</button>
        </div>
      </div>

      <div class="diary-nav">
        ${DIARY_ENTRIES.map((e, i) => {
          const unlocked = isDiaryPageUnlocked(i);
          const isRead = state.diaryReadIndices.includes(i);
          const isNextNew = unlocked && !isRead && idx !== i;
          const label = e.date.replace(/（.）/, "").replace("1985年", "85/").replace("1986年", "86/");
          const lockTitle = !unlocked
            ? (i > DIARY_MID_STOP_INDEX && !state.diaryMidSummaryDone && state.diaryReadIndices.includes(DIARY_MID_STOP_INDEX)
              ? "1985年12月までの内容を会話で整理すると解放されます"
              : "前のページを読むと解放されます")
            : "";
          return `
          <button
            class="diary-tab ${idx === i ? "active" : ""} ${isRead ? "read" : ""} ${isNextNew ? "next-unlock" : ""} ${!unlocked ? "locked" : ""}"
            ${unlocked ? "" : `disabled title="${lockTitle}"`}
            onclick="setDiaryIndex(${i})"
          >
            ${unlocked ? "" : "🔒 "}${label}
          </button>
        `;
        }).join("")}
      </div>

      <div class="notebook-paper">
        <div style="font-weight:700;border-bottom:1px solid #9c917b;padding-bottom:5px;margin-bottom:10px;">
          ${escapeHtml(entry.date)} — ${escapeHtml(entry.title)}
        </div>
        <div>${escapeHtml(entry.text).replace(/\n/g, "<br>")}</div>
      </div>

      ${midCalloutHtml}

      <div class="diary-footer-nav">
        <button class="btn-secondary" style="font-size:0.78rem;padding:5px 11px;" ${idx === 0 ? "disabled" : ""} onclick="setDiaryIndex(${idx - 1})">← 前の日付</button>
        ${nextBottomBtn}
      </div>
    </div>
  `;
}

window.setDiaryIndex = function (idx) {
  if (idx < 0 || idx >= DIARY_ENTRIES.length) return;
  if (!isDiaryPageUnlocked(idx)) {
    SFX.beep(240, 0.06, 0.025, "sine");
    return;
  }
  const isFirstRead = !state.diaryReadIndices.includes(idx);
  state.diaryIndex = idx;
  SFX.diaryPageMood(idx, isFirstRead);
  updateNavs();
  renderToolBody();
  scrollToolToTop();
  saveGame();
};

window.acquireAmulet = function () {
  if (state.hasAmulet) return;
  state.hasAmulet = true;
  state.holdingAmulet = true; // 無意識に手に握ったまま居間へ戻る
  state.albumPage = 1;
  state.diaryOpen = false;
  SFX.amuletChime();
  queueStory(
    { key: "amulet_get", cat: "diary", catLabel: "手提げ金庫", label: "布の奥の赤い玉", jump: { type: "house", spot: "closet" } },
    [
      { kind: "thought", text: "金庫の底に敷かれていた古びた布の奥から、小指の先ほどの赤い玉がひとつだけ転がり出てきた。日誌にあった組み紐はもう外されていて、元の玉だけの状態に戻っていた。" },
      { kind: "thought", text: "指で摘まみ上げると、表面は濡れたように鈍く艶めいていてひやりと冷たかった。金庫や日誌を片づけながら、私はその小さな玉を無意識に左手で握りしめたまま居間へ戻った。" },
      { kind: "thought", text: "ふと、こたつの上に置かれたままの『卒園アルバム』が目に入った。日誌に書かれていた黒塗りの経緯を思い出し、もう一度あの写真を見返してみることにした――そのとき、手の中にまだ赤い玉を握ったままだということには、ほとんど意識が向いていなかった。" }
    ]
  );
  updateNavs();
  renderToolBody();
  saveGame();
};

/* ============================================================================
 * 初期化・再開・リセット（タイトルへ戻る）・イベント配線
 * ============================================================================ */
function resetUiOverlays() {
  stopNhLoop();
  stopReturnForestVideo();
  clearMainTitleTimers();
  clearNengaSolveTimer();
  const ngEl = document.getElementById("nenga-stage");
  if (ngEl) ngEl.innerHTML = "";
  _mainTitleShowing = false;
  const mtOv = document.getElementById("main-title-overlay");
  if (mtOv) {
    mtOv.classList.remove("open", "visible", "fading");
    mtOv.setAttribute("aria-hidden", "true");
  }
  const mtBtn = document.getElementById("btn-main-title-continue");
  if (mtBtn) mtBtn.disabled = false;
  clearEndScreenTimers();
  document.getElementById("end-screen").classList.remove("open");
  document.getElementById("end-title").classList.remove("show");
  const endNoticeEl = document.getElementById("end-prize-notice");
  if (endNoticeEl) endNoticeEl.classList.remove("show");
  document.getElementById("end-sub").classList.remove("show");
  const endFooterEl = document.getElementById("end-footer");
  if (endFooterEl) endFooterEl.classList.remove("show");
  document.getElementById("incoming-modal").classList.remove("open");
  document.getElementById("lock-modal").classList.remove("open");
  ["nh-modal-wiki", "nh-modal-receipt", "nh-modal-clear"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  });
  document.getElementById("unlock-overlay").classList.remove("show");
  document.body.classList.remove("just-unlocked");
  document.body.setAttribute("data-stage-mode", "normal");
  document.body.setAttribute("data-fog", "off");
}

function hideResumeButton() {
  const resumeBtn = document.getElementById("btn-resume-game");
  if (resumeBtn) {
    resumeBtn.style.display = "none";
    resumeBtn.onclick = null;
  }
}

function resetToTitle() {
  SFX.stopRing();
  BGM.stop(false);
  cancelFinalCallSequence();
  clearSavedGame();
  state = createInitialState();

  resetUiOverlays();
  hideResumeButton();

  const saveEl = document.getElementById("save-status");
  if (saveEl) saveEl.textContent = "";

  renderLogs();
  updateNavs();
  renderToolBody();
  document.getElementById("title-screen").classList.remove("hidden");
}

function startNewGame() {
  SFX.ensure(true);
  SFX.stopRing();
  SFX.warmStartChime();
  cancelFinalCallSequence();
  clearSavedGame();
  state = createInitialState();
  state.started = true;

  document.getElementById("title-screen").classList.add("hidden");
  resetUiOverlays();
  hideResumeButton();

  // 冒頭：穏やかな正月会話 ⇒ のぶよの頼みごと（お年賀の包み 宛先メモ復元）
  state.logs.push({ kind: "date", text: "2027年1月2日（土）" });
  queueStory(null, [
    { kind: "thought", text: "年が明けて二日目。新年の挨拶のため、少し離れた町で暮らす親戚の『のぶよ』（80歳）の家にやって来た。" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「あら、いらっしゃい。寒い中ありがとうねえ。さあ、こたつに入って。今あったかいお茶を淹れるから」", style: "nobuyo" },
    { kind: "dialogue", speaker: "私", text: "「ありがとう、のぶよおばあちゃん。あけましておめでとう。今年もよろしくね」", style: "default" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「ええ、おめでとう。こちらこそよろしくね。……あら、私さっきもお茶淹れるって言ったかしら。いやだわ、このごろすっかり物忘れがひどくてねえ」", style: "nobuyo" },
    { kind: "dialogue", speaker: "私", text: "「大丈夫だよ、急がなくていいから。外は風が冷たかったけど、ここはあったかいね」", style: "default" },
    { kind: "thought", text: "のぶよは昔から穏やかな人だが、このところ少しボケが進んでいて、昔の話もちょっとした用事もぽろぽろと抜けてしまうことが増えていた。" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「あら、そうだわ。お湯が沸くあいだ、ひとつだけ手伝ってもらってもいいかしら」", style: "nobuyo" },
    { kind: "dialogue", speaker: "私", text: "「うん、いいよ。どうしたの？」", style: "default" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「年末にご近所さん4軒へ配るお年賀を買って包んでおいたんだけどね。誰宛てか書いて貼っておいた付箋が、こたつの上でみんな剥がれちゃって……」", style: "nobuyo" },
    { kind: "dialogue", speaker: "のぶよ（80歳）", text: "「どれがどのお宅の包みだったか、すっかりごっちゃになっちゃったのよ。年末のレシートもそこにあるから、一緒に宛先の付箋を貼り直してくれないかしら」", style: "nobuyo" },
    { kind: "thought", text: "見ると、こたつの上に4つの包みと、剥がれ落ちた黄色い付箋が並んでいた。私はお茶が沸くまでのあいだ、宛先を一緒に整理してあげることにした。" },
    { kind: "effect", name: "opening_ready_nenga" }
  ]);

  updateNavs();
  renderToolBody();
  saveGame();
}

function resumeFromState(loaded, rollbackEnd = false) {
  cancelFinalCallSequence();
  state = loaded;
  if (rollbackEnd) {
    rollbackToBeforeFinalCall(state);
  }
  document.getElementById("title-screen").classList.add("hidden");
  resetUiOverlays();

  renderLogs();
  updateNavs();
  renderToolBody();

  if (state.ended) {
    showEndScreen(true);
    return;
  }

  if (state.nengaOpen && !state.nengaSolved) {
    if (state.nengaState && state.nengaState.puzzleSolved) {
      finishNengaAndReturnToStory();
    } else {
      renderNengaStage();
    }
  }
  if (state.mainTitlePending && !state.mainTitleRevealed) {
    showMainTitleCard(true);
  }
  if (state.incomingNobuyoPending && !state.incomingNobuyoDone) {
    document.getElementById("incoming-modal").classList.add("open");
  }
  if (state.returnVideoPending && !state.returnVideoWatched) {
    playReturnForestVideo(false, true);
  }
  if (state.discVideoPending && !state.discVideoWatched) {
    playDisc1224Video(false, true);
  }
  const el = document.getElementById("save-status");
  if (el) el.textContent = "前回の続きを再開";
}

document.addEventListener("DOMContentLoaded", () => {
  const saved = loadSavedGame();
  if (saved) {
    resumeFromState(saved, false);
  }

  document.getElementById("btn-start-game").addEventListener("click", startNewGame);
  document.getElementById("btn-next-bubble").addEventListener("click", () => window.revealNextBubble(false));
  document.getElementById("btn-main-title-continue").addEventListener("click", confirmMainTitleAndResume);
  document.getElementById("btn-story-video-play").addEventListener("click", () => {
    const videoEl = document.getElementById("story-video-player");
    const tapEl = document.getElementById("story-video-tap-prompt");
    if (tapEl) tapEl.classList.remove("show");
    if (videoEl) {
      videoEl.muted = Boolean(state.stageMuted);
      videoEl.volume = 1.0;
      const p = videoEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => { if (tapEl) tapEl.classList.add("show"); });
      }
    }
  });
  document.getElementById("btn-story-video-fallback").addEventListener("click", () => {
    finishReturnForestVideo();
  });

  // 物語ログ内をクリック／タップしても次の吹き出しへ進む
  document.getElementById("story-log").addEventListener("click", (e) => {
    if (e.target.closest("button, input, form, a")) return;
    if (window.getSelection && String(window.getSelection()).length > 0) return;
    window.revealNextBubble(false);
  });

  // キーボード（Space / Enter）でも次の吹き出しへ進む（入力欄フォーカス時を除く）
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (state.ended || _mainTitleShowing || _returnVideoPlaying || (state.nengaOpen && !state.nengaSolved)) {
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "button") return;
    if (document.getElementById("title-screen") && !document.getElementById("title-screen").classList.contains("hidden")) return;
    if (state.pendingLogs.length > 0 && !hasUnsolvedInlineKw()) {
      e.preventDefault();
      window.revealNextBubble(false);
    }
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    if (confirm("保存された調査記録を消して、タイトル画面へ戻りますか？")) {
      resetToTitle();
    }
  });

  document.getElementById("btn-end-back").addEventListener("click", () => {
    SFX.ensure();
    SFX.storyAdvance(true);
    rollbackToBeforeFinalCall(state);
    resetUiOverlays();
    renderLogs();
    updateNavs();
    renderToolBody();
    scrollToolToTop();
    saveGame();
  });

  document.getElementById("tab-nav").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn || btn.disabled) return;
    if (btn.dataset.tab === "search" || btn.dataset.tab === "archive") {
      if (state.activeDocSource !== btn.dataset.tab) {
        state.activeDocId = null;
      }
    }
    switchTab(btn.dataset.tab, false);
  });

  document.getElementById("mobile-view-nav").addEventListener("click", (e) => {
    const btn = e.target.closest(".mnav-btn");
    if (!btn || btn.disabled) return;
    const m = btn.dataset.mnav;
    if (m === "story") {
      setMobileView("story");
    } else {
      if (m === "search" || m === "archive") {
        if (state.activeDocSource !== m) {
          state.activeDocId = null;
        }
      }
      switchTab(m, true);
    }
  });

  document.getElementById("btn-answer-nobuyo").addEventListener("click", () => {
    SFX.stopRing();
    SFX.phoneConnectClick();
    document.getElementById("incoming-modal").classList.remove("open");
    state.incomingNobuyoPending = false;
    state.incomingNobuyoDone = true;
    state.returnVideoPending = false;
    state.returnVideoWatched = false;
    state.phase = 7;
    state.mobileView = "story";
    preloadReturnForestVideo();
    queueStory(
      { key: "incoming_nobuyo", cat: "phone", catLabel: "着信・通話", label: "のぶよからの電話" },
      [
        { kind: "dialogue", speaker: "のぶよ（電話）", text: "「もしもし……？ ごめんなさいね、急に。あのアルバムをあなたと見返してから……なんだか、ずっと家の奥にしまっていた大切なものがあるような気がしてならないの」", style: "nobuyo" },
        { kind: "dialogue", speaker: "のぶよ（電話）", text: "「なんだったかは思い出せないのに、気になって仕方なくて……もう一度だけ、うちへ来てくれないかしら」", style: "nobuyo" },
        { kind: "thought", text: "受話器越しの声はかすかに震えていた。電話を切り、再びのぶよの家へ戻るため、私は車に乗り込んだ。", sfx: "phoneHangupClick" },
        { kind: "divider", text: "夜中の林道 — 帰路" },
        { kind: "thought", text: "「あぁ疲れた……」", sfx: "rtEngineStart" },
        { kind: "thought", text: "「のぶよから電話も来たし、とりあえずのぶよの家にもどるか……」" },
        { kind: "thought", text: "「それにしても、真っ暗で人気のない道だな……」" },
        { kind: "thought", text: "「そういえば、来た時にこのあたりでナビが変になった気がしたな……」" },
        { kind: "thought", text: "「ちょうど今、オカルトとか考えてたのもあって、やたら不気味に感じる……」" },
        { kind: "horror", text: "突然、車体の下から鈍い衝撃が響き、車が激しく揺れた。", sfx: "carHitClunk" },
        { kind: "effect", name: "play_return_video", waitClick: true }
      ]
    );
    updateNavs();
    renderToolBody();
    saveGame();
  });

  document.getElementById("btn-lock-cancel").addEventListener("click", () => {
    document.getElementById("lock-modal").classList.remove("open");
  });
  document.getElementById("btn-lock-try").addEventListener("click", tryUnlockBox);
  window.addEventListener("resize", () => {
    if (document.getElementById("nh-room-canvas")) resizeNhCanvas();
  });

  // リロード復帰時の自動再生制限対策（初回タップ／キー操作でBGMを滑らかに開始）
  const unlockStageBgm = () => BGM.resumeIfNeeded();
  document.addEventListener("pointerdown", unlockStageBgm, { passive: true });
  document.addEventListener("keydown", unlockStageBgm, { passive: true });
  document.addEventListener("visibilitychange", () => BGM.sync());
});
