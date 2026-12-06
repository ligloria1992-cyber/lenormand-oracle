/**
 * Petit Lenormand — Stargazer Parlour Edition
 * Interactive wash shuffle, symmetrical curved fan, spatial/list toggle,
 * 9-card box spread, Web Audio ambient sound, PNG share export & 36-card museum compendium.
 */
(function (global) {
  const { cards, cardMap, interpretPair } = global.LenormandData;
  const oracle = global.LenormandOracle;
  const voiceStudio = global.LenormandVoice;

  function pushGtmEvent(eventName, params) {
    try {
      const payload = params || {};
      global.dataLayer = global.dataLayer || [];
      global.dataLayer.push(Object.assign({ event: eventName }, payload));
    } catch {
      // Ignore tracking errors
    }
  }

  const SPREAD_POSITIONS = {
    1: ["今日直答重點"],
    3: ["而家情況", "中間關鍵", "最後結果"],
    5: [
      "上方・外界影響因素",
      "左側・之前背景",
      "中心・而家核心情況",
      "右側・好快出現轉變",
      "下方・最後結果與建議"
    ],
    9: [
      "過去原因",
      "眼前表面情況",
      "接下來走向",
      "暗中影響因素",
      "全盤最重要核心",
      "對方或外界態度",
      "你內心真實想法",
      "最有效做法",
      "最終結果"
    ]
  };

  const SUIT_SYMBOLS = {
    hearts: "♥",
    diamonds: "♦",
    clubs: "♣",
    spades: "♠"
  };

  const STORAGE_KEY = "lenormand_reading_history_v2";

  const state = {
    activeView: "reading",
    readingStage: "setup", // "setup" | "wash" | "draw"
    spreadCount: 3,
    displayMode: "spatial", // "spatial" | "list"
    shuffledDeck: [],
    pickedDeckIndices: [],
    drawnCards: [],
    isAutoDrawing: false,
    isWashing: false,
    washTimer: null,
    audioEnabled: false,
    audioCtx: null,
    ambientGain: null,
    searchQuery: "",
    polarityFilter: "all",
    suitFilter: "all",
    activeModalCardId: null,
    lastFocusedBeforeModal: null,
    aiReading: null,
    aiRequestSeq: 0
  };

  const els = {
    splashScreen: document.getElementById("splash-screen"),
    btnEnterOracle: document.getElementById("btn-enter-oracle"),
    btnEnterCompendium: document.getElementById("btn-enter-compendium"),
    btnBrandHome: document.getElementById("btn-brand-home"),

    navTabs: document.querySelectorAll(".nav-link"),
    viewSections: document.querySelectorAll(".view-section"),
    btnToggleAudio: document.getElementById("btn-toggle-audio"),
    ambientMusic: document.getElementById("ambient-music"),

    stageSetup: document.getElementById("stage-setup"),
    stageWash: document.getElementById("stage-wash"),
    stageDraw: document.getElementById("stage-draw"),

    questionInputShell: document.getElementById("question-input-shell"),
    questionInput: document.getElementById("reading-question"),
    btnClearQuestion: document.getElementById("btn-clear-question"),
    btnTogglePresets: document.getElementById("btn-toggle-presets"),
    questionPresetsPopover: document.getElementById("question-presets-popover"),
    presetTabs: document.querySelectorAll(".preset-tab"),
    presetItemBtns: document.querySelectorAll(".preset-item-btn"),
    spreadOptions: document.querySelectorAll(".spread-card-option"),
    btnStartRitual: document.getElementById("btn-start-ritual"),
    btnSkipToFan: document.getElementById("btn-skip-to-fan"),

    washArena: document.getElementById("wash-arena"),
    washInstruction: document.getElementById("wash-instruction"),
    btnGatherDeck: document.getElementById("btn-gather-deck"),
    btnWashBack: document.getElementById("btn-wash-back"),

    drawQuestionEcho: document.getElementById("draw-question-echo"),
    drawStatus: document.getElementById("draw-status"),
    btnModeSpatial: document.getElementById("btn-mode-spatial"),
    btnModeList: document.getElementById("btn-mode-list"),
    btnQuickDraw: document.getElementById("btn-quick-draw"),
    btnRestartReading: document.getElementById("btn-restart-reading"),

    fanContainer: document.getElementById("fan-container"),
    deckFan: document.getElementById("deck-fan"),
    spreadSpatialView: document.getElementById("spread-spatial-view"),
    spreadSlots: document.getElementById("spread-slots"),
    spreadListView: document.getElementById("spread-list-view"),
    spreadVerticalList: document.getElementById("spread-vertical-list"),

    analysisPanel: document.getElementById("reading-analysis"),
    analysisQuestionEcho: document.getElementById("analysis-question-echo"),
    aiReadingBar: document.getElementById("ai-reading-bar"),
    aiReadingStatus: document.getElementById("ai-reading-status"),
    btnRetryAi: document.getElementById("btn-retry-ai"),
    analysisBreakdown: document.getElementById("analysis-cards-breakdown"),
    analysisPairingsBox: document.getElementById("analysis-pairings"),
    analysisPairingsList: document.getElementById("analysis-pairings-list"),
    analysisVerdictPoints: document.getElementById("analysis-verdict-points"),
    analysisVerdictHeadline: document.getElementById("analysis-verdict-headline"),
    analysisVerdictBody: document.getElementById("analysis-verdict-body"),
    btnShareImage: document.getElementById("btn-share-image"),
    btnShareWhatsapp: document.getElementById("btn-share-whatsapp"),
    btnShareThreads: document.getElementById("btn-share-threads"),
    btnShareNative: document.getElementById("btn-share-native"),
    btnShareLink: document.getElementById("btn-share-link"),
    shareFeedback: document.getElementById("share-feedback"),
    btnCopyPrompt: document.getElementById("btn-copy-prompt"),
    btnSaveReading: document.getElementById("btn-save-reading"),
    btnDrawAgain: document.getElementById("btn-draw-again"),

    btnSpeakReading: document.getElementById("btn-speak-reading"),
    voiceStatus: document.getElementById("voice-status"),

    compendiumSearch: document.getElementById("compendium-search"),
    polarityChips: document.querySelectorAll(".filter-chip"),
    suitChips: document.querySelectorAll(".suit-chip"),
    compendiumCount: document.getElementById("compendium-count"),
    compendiumGrid: document.getElementById("compendium-grid"),
    compendiumEmpty: document.getElementById("compendium-empty"),
    btnResetFilters: document.getElementById("btn-reset-filters"),

    recordsCountLabel: document.getElementById("records-count-label"),
    historyList: document.getElementById("reading-history-list"),
    recordsEmpty: document.getElementById("records-empty"),
    btnGoDrawFromRecords: document.getElementById("btn-go-draw-from-records"),
    btnClearHistory: document.getElementById("btn-clear-history"),

    cardModal: document.getElementById("card-modal"),
    btnCloseCardModal: document.getElementById("btn-close-card-modal"),
    modalCardPreview: document.getElementById("modal-card-preview"),
    modalSpreadContext: document.getElementById("modal-spread-context"),
    modalCardNumberLabel: document.getElementById("modal-card-number-label"),
    modalCardSuit: document.getElementById("modal-card-suit"),
    modalCardPolarity: document.getElementById("modal-card-polarity"),
    modalCardFr: document.getElementById("modal-card-fr"),
    modalCardTitle: document.getElementById("modal-card-title"),
    modalCardTiming: document.getElementById("modal-card-timing"),
    modalKeywords: document.getElementById("modal-keywords"),
    modalQuestionBox: document.getElementById("modal-question-box"),
    modalQuestionHeading: document.getElementById("modal-question-heading"),
    modalQuestionAnswer: document.getElementById("modal-question-answer"),
    modalCore: document.getElementById("modal-core"),
    modalLove: document.getElementById("modal-love"),
    modalCareer: document.getElementById("modal-career"),
    modalAdvice: document.getElementById("modal-advice"),
    modalPairingsList: document.getElementById("modal-pairings-list"),
    btnPrevCard: document.getElementById("btn-prev-card"),
    btnNextCard: document.getElementById("btn-next-card"),

    guideModal: document.getElementById("guide-modal"),
    btnOpenGuide: document.getElementById("btn-open-guide"),
    btnCloseGuide: document.getElementById("btn-close-guide")
  };

  function padCardNumber(id) {
    return String(id).padStart(2, "0");
  }

  function isRedSuit(suit) {
    return suit === "hearts" || suit === "diamonds";
  }

  function getPolarityIcon(polarity) {
    if (polarity === "positive") return "✦";
    if (polarity === "negative") return "▲";
    return "◈";
  }

  function createPolarityBadge(card) {
    const span = document.createElement("span");
    span.className = `polarity-badge is-${card.polarity}`;
    span.textContent = `${getPolarityIcon(card.polarity)} ${card.polarityLabel}`;
    return span;
  }

  function fisherYatesShuffle(source) {
    const copy = source.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getCardImageUrl(cardId) {
    return `assets/cards/${padCardNumber(cardId)}.jpg`;
  }

  /**
   * Build the 18th-century full-bleed oil painting Lenormand card DOM node
   * with top-left stacked playing-card pip badge.
   */
  function buildCardFaceElement(card) {
    const wrapper = document.createElement("div");
    wrapper.className = "lenormand-card";

    const img = document.createElement("img");
    img.className = "card-painting";
    img.src = getCardImageUrl(card.id);
    img.alt = `${padCardNumber(card.id)} ${card.name}（${card.en}）`;
    img.loading = "lazy";
    img.decoding = "async";

    const pipBadge = document.createElement("div");
    pipBadge.className = `card-pip-badge ${isRedSuit(card.suit) ? "is-red" : "is-black"}`;
    pipBadge.setAttribute("aria-hidden", "true");

    const rankEl = document.createElement("span");
    rankEl.className = "card-pip-rank";
    rankEl.textContent = card.rank;

    const suitEl = document.createElement("span");
    suitEl.className = "card-pip-suit";
    suitEl.textContent = SUIT_SYMBOLS[card.suit];

    pipBadge.append(rankEl, suitEl);
    wrapper.append(img, pipBadge);
    return wrapper;
  }

  function buildCardCaption(card, zhClass, subClass) {
    const cap = document.createElement("div");
    cap.className = zhClass === "spread-caption-zh" ? "spread-card-caption" : "compendium-card-caption";

    const zh = document.createElement("span");
    zh.className = zhClass;
    zh.textContent = card.name;

    const sub = document.createElement("span");
    sub.className = subClass;
    sub.textContent = `${card.id}. ${card.en.replace(/^The\s+/i, "")} · ${card.fr}`;

    cap.append(zh, sub);
    return cap;
  }

  /* =========================================================
     SOFT SALON NOCTURNE MUSIC & CARD CHIME AUDIO
     ========================================================= */
  let musicFadeTimer = null;

  function fadeMusicVolume(targetVol, pauseOnZero) {
    const audio = els.ambientMusic;
    if (!audio) return;
    clearInterval(musicFadeTimer);
    musicFadeTimer = setInterval(() => {
      const diff = targetVol - audio.volume;
      if (Math.abs(diff) <= 0.025) {
        audio.volume = targetVol;
        clearInterval(musicFadeTimer);
        if (pauseOnZero && targetVol === 0) {
          audio.pause();
        }
      } else {
        audio.volume = Math.max(0, Math.min(1, audio.volume + Math.sign(diff) * 0.025));
      }
    }, 45);
  }

  function setAudioEnabled(enabled) {
    state.audioEnabled = enabled;
    els.btnToggleAudio.setAttribute("aria-pressed", String(enabled));

    const AudioContextCtor = global.AudioContext || global.webkitAudioContext;
    if (AudioContextCtor && !state.audioCtx) {
      state.audioCtx = new AudioContextCtor();
    }
    if (state.audioCtx && state.audioCtx.state === "suspended") {
      state.audioCtx.resume();
    }

    const audio = els.ambientMusic;
    if (!audio) return;

    if (enabled) {
      audio.volume = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => fadeMusicVolume(0.45, false))
          .catch(() => {
            state.audioEnabled = false;
            els.btnToggleAudio.setAttribute("aria-pressed", "false");
          });
      } else {
        fadeMusicVolume(0.45, false);
      }
    } else {
      fadeMusicVolume(0, true);
    }
  }

  function toggleAudio() {
    setAudioEnabled(!state.audioEnabled);
  }

  function playChimeNote(freq) {
    if (!state.audioEnabled || !state.audioCtx) return;
    const now = state.audioCtx.currentTime;
    const osc = state.audioCtx.createOscillator();
    const gain = state.audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(gain);
    gain.connect(state.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  /* =========================================================
     SPLASH & NAVIGATION
     ========================================================= */
  function dismissSplash(targetView) {
    document.body.classList.remove("is-splash-active");
    els.splashScreen.classList.add("is-hidden");
    if (!state.audioEnabled) {
      setAudioEnabled(true);
    }
    if (targetView) {
      switchView(targetView);
    }
  }

  function switchView(viewName) {
    state.activeView = viewName;
    els.navTabs.forEach((tab) => {
      const isMatch = tab.dataset.view === viewName;
      tab.classList.toggle("is-active", isMatch);
      tab.setAttribute("aria-selected", String(isMatch));
    });
    els.viewSections.forEach((panel) => {
      const isMatch = panel.id === `panel-${viewName}`;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });

    if (viewName === "records") {
      renderHistory();
    }
  }

  function setReadingStage(stageName) {
    if (voiceStudio) voiceStudio.stopAllVoice();
    state.readingStage = stageName;
    els.stageSetup.hidden = stageName !== "setup";
    els.stageWash.hidden = stageName !== "wash";
    els.stageDraw.hidden = stageName !== "draw";
  }

  /* =========================================================
     STAGE 2: WASH SHUFFLE
     ========================================================= */
  function startWashRitual() {
    state.shuffledDeck = fisherYatesShuffle(cards);
    state.pickedDeckIndices = [];
    state.drawnCards = [];

    setReadingStage("wash");
    els.washInstruction.textContent =
      "按住牌桌中心攪動洗牌，凝聚你嘅直覺後點擊「收牌進入抽牌」";
    renderWashCards(false);
  }

  function renderWashCards(tight) {
    els.washArena.innerHTML = "";
    const width = Math.min(els.washArena.clientWidth || 720, 760);
    const height = Math.min(els.washArena.clientHeight || 360, 380);
    const spreadX = Math.max(120, width * 0.36);
    const spreadY = Math.max(70, height * 0.3);

    const frag = document.createDocumentFragment();
    for (let i = 0; i < 36; i += 1) {
      const cardEl = document.createElement("div");
      cardEl.className = "wash-card";
      if (tight) {
        const jx = (Math.random() - 0.5) * 14;
        const jy = (Math.random() - 0.5) * 14;
        const jr = (Math.random() - 0.5) * 12;
        cardEl.style.transform = `translate(${jx}px, ${jy}px) rotate(${jr}deg)`;
      } else {
        const angle = (i / 36) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const radiusScale = 0.25 + Math.random() * 0.75;
        const x = Math.cos(angle) * spreadX * radiusScale;
        const y = Math.sin(angle) * spreadY * radiusScale;
        const rot = (Math.random() - 0.5) * 140;
        cardEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
      }
      frag.appendChild(cardEl);
    }
    els.washArena.appendChild(frag);
  }

  function swirlWashCards() {
    const washCards = els.washArena.querySelectorAll(".wash-card");
    const width = Math.min(els.washArena.clientWidth || 720, 760);
    const height = Math.min(els.washArena.clientHeight || 360, 380);
    const rx = Math.max(85, width * 0.24);
    const ry = Math.max(55, height * 0.2);

    washCards.forEach((el, idx) => {
      const a = Date.now() * 0.004 + (idx / 36) * Math.PI * 2;
      const dist = 0.3 + ((idx % 5) / 5) * 0.7;
      const x = Math.cos(a) * rx * dist;
      const y = Math.sin(a) * ry * dist;
      const rot = (a * 57.3 + idx * 17) % 360;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
    });
  }

  function beginWashing() {
    if (state.isWashing) return;
    state.isWashing = true;
    els.washArena.classList.add("is-swirling");
    els.washInstruction.textContent = "正在感應牌組能量⋯放開後即可收牌";
    playChimeNote(392);
    swirlWashCards();
    state.washTimer = setInterval(swirlWashCards, 260);
  }

  function stopWashing() {
    if (!state.isWashing) return;
    state.isWashing = false;
    clearInterval(state.washTimer);
    state.washTimer = null;
    els.washArena.classList.remove("is-swirling");
    state.shuffledDeck = fisherYatesShuffle(cards);
    els.washInstruction.textContent = "洗牌完成，點擊「收牌進入抽牌」展開弧形牌陣";
  }

  function gatherAndEnterFan() {
    stopWashing();
    const washCards = els.washArena.querySelectorAll(".wash-card");
    washCards.forEach((el, idx) => {
      const jx = ((idx % 3) - 1) * 2;
      const jy = ((idx % 4) - 1.5) * 2;
      const jr = ((idx % 5) - 2) * 1.5;
      el.style.transform = `translate(${jx}px, ${jy}px) rotate(${jr}deg)`;
    });

    const reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      enterDrawStage(false);
    }, reducedMotion ? 0 : 340);
  }

  /* =========================================================
     STAGE 3: CURVED FAN & SPATIAL SPREAD
     ========================================================= */
  function enterDrawStage(reshuffle) {
    if (reshuffle || state.shuffledDeck.length === 0) {
      state.shuffledDeck = fisherYatesShuffle(cards);
    }
    state.pickedDeckIndices = [];
    state.drawnCards = [];
    state.isAutoDrawing = false;
    setDisplayMode("spatial");
    setReadingStage("draw");

    const q = els.questionInput.value.trim();
    els.drawQuestionEcho.textContent = q ? `問題：「${q}」` : "日常靜心指引占卜";
    els.fanContainer.hidden = false;
    els.analysisPanel.hidden = true;
    els.btnSaveReading.disabled = false;
    els.btnSaveReading.textContent = "儲存至占卜紀錄";
    els.btnQuickDraw.disabled = false;

    renderDeckFan();
    renderSpreadSlots();
    renderVerticalList();
    updateDrawStatus();
  }

  function updateDrawStatus() {
    const total = state.spreadCount;
    const picked = state.drawnCards.length;

    if (picked < total) {
      els.drawStatus.textContent = `憑直覺抽出 ${total} 張（${picked}／${total}）`;
    } else {
      els.drawStatus.textContent = `已完成 ${total} 張抽牌・點擊任何牌面可細閱牌義`;
    }
  }

  function renderDeckFan() {
    els.deckFan.innerHTML = "";
    const fragment = document.createDocumentFragment();
    const total = state.shuffledDeck.length;
    const maxAngle = 36;

    state.shuffledDeck.forEach((_, idx) => {
      const li = document.createElement("li");
      li.className = "deck-back-item";
      const ratio = (idx / (total - 1)) * 2 - 1; // -1 .. +1
      const angle = ratio * maxAngle;
      const offsetY = Math.pow(Math.abs(ratio), 1.7) * 18;
      li.style.setProperty("--fan-angle", `${angle.toFixed(2)}deg`);
      li.style.setProperty("--fan-offset-y", `${offsetY.toFixed(1)}px`);
      li.style.zIndex = String(idx + 1);

      if (state.pickedDeckIndices.includes(idx)) {
        li.classList.add("is-picked");
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "deck-back-btn";
      btn.dataset.deckIndex = String(idx);
      btn.setAttribute("aria-label", `第 ${idx + 1} 張蓋起嘅牌`);
      btn.disabled =
        state.pickedDeckIndices.includes(idx) ||
        state.drawnCards.length >= state.spreadCount;

      btn.addEventListener("click", () => handlePickCard(idx));
      li.appendChild(btn);
      fragment.appendChild(li);
    });

    els.deckFan.appendChild(fragment);
  }

  function renderSpreadSlots() {
    const positions = SPREAD_POSITIONS[state.spreadCount];
    els.spreadSlots.dataset.count = String(state.spreadCount);
    els.spreadSlots.innerHTML = "";

    positions.forEach((posLabel, slotIndex) => {
      const slot = document.createElement("div");
      slot.className = "spread-slot";
      slot.dataset.slot = String(slotIndex);

      const label = document.createElement("span");
      label.className = "slot-label";
      label.textContent = `${slotIndex + 1}. ${posLabel}`;

      const scene = document.createElement("div");
      scene.className = "card-flip-scene";
      const tilt = ((slotIndex % 3) - 1) * 1.1;
      scene.style.setProperty("--card-tilt", `${tilt}deg`);

      const flipper = document.createElement("div");
      flipper.className = "card-flipper";
      flipper.id = `slot-flipper-${slotIndex}`;

      const emptyFace = document.createElement("div");
      emptyFace.className = "card-face card-face-empty";
      emptyFace.textContent = `待抽第 ${slotIndex + 1} 張`;

      const frontFace = document.createElement("div");
      frontFace.className = "card-face card-face-front";

      const drawnCard = state.drawnCards[slotIndex];
      if (drawnCard) {
        emptyFace.classList.add("is-card-backed");
        frontFace.appendChild(createInteractiveSpreadCard(drawnCard, slotIndex));
        const sheen = document.createElement("div");
        sheen.className = "card-reveal-sheen";
        sheen.setAttribute("aria-hidden", "true");
        frontFace.appendChild(sheen);
        flipper.classList.add("is-revealed");
      }

      flipper.append(emptyFace, frontFace);
      scene.appendChild(flipper);

      const captionSlot = document.createElement("div");
      captionSlot.className = "spread-card-caption";
      captionSlot.id = `slot-caption-${slotIndex}`;
      if (drawnCard) {
        const cap = buildCardCaption(drawnCard, "spread-caption-zh", "spread-caption-sub");
        captionSlot.innerHTML = cap.innerHTML;
      }

      slot.append(label, scene, captionSlot);
      els.spreadSlots.appendChild(slot);
    });
  }

  function createInteractiveSpreadCard(card, slotIndex) {
    const positions = SPREAD_POSITIONS[state.spreadCount];
    const posText = positions[slotIndex] || "";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "spread-card-btn";
    btn.setAttribute("aria-label", `第 ${slotIndex + 1} 位 ${posText}：${card.name}`);
    btn.appendChild(buildCardFaceElement(card));
    btn.addEventListener("click", () =>
      openCardModal(card.id, btn, `第 ${slotIndex + 1} 位・${posText}`, slotIndex)
    );
    return btn;
  }

  function handlePickCard(deckIndex) {
    if (
      state.drawnCards.length >= state.spreadCount ||
      state.pickedDeckIndices.includes(deckIndex)
    ) {
      return;
    }

    const slotIndex = state.drawnCards.length;
    const card = state.shuffledDeck[deckIndex];
    state.pickedDeckIndices.push(deckIndex);
    state.drawnCards.push(card);

    playChimeNote(440 + slotIndex * 45);
    if (state.audioEnabled && state.audioCtx) {
      setTimeout(() => playChimeNote(659.25 + slotIndex * 35), 140);
    }

    const deckBtn = els.deckFan.querySelector(`[data-deck-index="${deckIndex}"]`);
    if (deckBtn) {
      deckBtn.disabled = true;
      deckBtn.parentElement.classList.add("is-picked");
    }

    const reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const flipper = document.getElementById(`slot-flipper-${slotIndex}`);
    if (flipper) {
      const scene = flipper.parentElement;
      const emptyFace = flipper.querySelector(".card-face-empty");
      const frontFace = flipper.querySelector(".card-face-front");

      emptyFace.classList.add("is-card-backed");
      frontFace.innerHTML = "";
      frontFace.appendChild(createInteractiveSpreadCard(card, slotIndex));

      const sheen = document.createElement("div");
      sheen.className = "card-reveal-sheen";
      sheen.setAttribute("aria-hidden", "true");
      frontFace.appendChild(sheen);

      if (reducedMotion) {
        flipper.classList.add("is-revealed");
      } else {
        scene.classList.add("is-opening");
        flipper.classList.add("is-poised");

        setTimeout(() => {
          flipper.classList.remove("is-poised");
          flipper.classList.add("is-revealed", "is-sheen-active");
          const capSlot = document.getElementById(`slot-caption-${slotIndex}`);
          if (capSlot) {
            const cap = buildCardCaption(card, "spread-caption-zh", "spread-caption-sub");
            capSlot.innerHTML = cap.innerHTML;
          }
        }, 170);

        setTimeout(() => {
          scene.classList.remove("is-opening");
        }, 1100);
      }

      if (reducedMotion) {
        const capSlot = document.getElementById(`slot-caption-${slotIndex}`);
        if (capSlot) {
          const cap = buildCardCaption(card, "spread-caption-zh", "spread-caption-sub");
          capSlot.innerHTML = cap.innerHTML;
        }
      }
    }

    updateDrawStatus();
    renderVerticalList();

    if (state.drawnCards.length >= state.spreadCount) {
      els.deckFan.querySelectorAll(".deck-back-btn").forEach((b) => {
        b.disabled = true;
      });
      els.btnQuickDraw.disabled = true;
      setTimeout(() => {
        els.fanContainer.hidden = true;
        renderReadingAnalysis();
      }, reducedMotion ? 80 : 1050);
    }
  }

  function handleQuickDraw() {
    if (state.isAutoDrawing || state.drawnCards.length >= state.spreadCount) return;

    const remainingNeeded = state.spreadCount - state.drawnCards.length;
    const availableIndices = [];
    for (let i = 0; i < state.shuffledDeck.length; i += 1) {
      if (!state.pickedDeckIndices.includes(i)) {
        availableIndices.push(i);
      }
    }

    const chosen = fisherYatesShuffle(availableIndices).slice(0, remainingNeeded);
    const reducedMotion = global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      chosen.forEach((idx) => handlePickCard(idx));
      return;
    }

    state.isAutoDrawing = true;
    chosen.forEach((idx, step) => {
      setTimeout(() => {
        handlePickCard(idx);
        if (step === chosen.length - 1) {
          state.isAutoDrawing = false;
        }
      }, step * 420);
    });
  }

  function setDisplayMode(mode) {
    state.displayMode = mode;
    const isSpatial = mode === "spatial";
    els.btnModeSpatial.classList.toggle("is-active", isSpatial);
    els.btnModeList.classList.toggle("is-active", !isSpatial);
    els.spreadSpatialView.hidden = !isSpatial;
    els.spreadListView.hidden = isSpatial;
  }

  function renderVerticalList() {
    const positions = SPREAD_POSITIONS[state.spreadCount];
    const qCtx = oracle.parseQuestion(els.questionInput.value);
    els.spreadVerticalList.innerHTML = "";

    state.drawnCards.forEach((card, idx) => {
      const li = document.createElement("li");
      li.className = "vertical-reading-row";

      const thumbWrap = document.createElement("div");
      thumbWrap.className = "vertical-row-thumb";
      thumbWrap.appendChild(createInteractiveSpreadCard(card, idx));

      const body = document.createElement("div");
      const meta = document.createElement("div");
      meta.className = "vertical-row-meta";
      meta.textContent = `第 ${idx + 1} 位・${positions[idx]}（${card.suitLabel}）`;

      const title = document.createElement("h3");
      title.className = "vertical-row-title";
      const em = document.createElement("em");
      em.textContent = card.fr;
      title.append(em, document.createTextNode(`${padCardNumber(card.id)} ${card.name}`));

      const qAnswer = document.createElement("p");
      qAnswer.className = "breakdown-question-answer";
      const activeData = getActiveReadingData(qCtx);
      qAnswer.textContent = activeData.getCardExplanation(card, idx);

      const adv = document.createElement("p");
      adv.className = "breakdown-advice";
      adv.textContent = `行動建議：${activeData.getCardAdvice(card, idx)}`;

      body.append(meta, title, qAnswer, adv);
      li.append(thumbWrap, body);
      els.spreadVerticalList.appendChild(li);
    });
  }

  function getActiveReadingData(qCtx) {
    const ai = state.aiReading;
    if (ai && ai.headline && ai.story) {
      const cardEntries = Array.isArray(ai.cards) ? ai.cards : [];
      return {
        isGemini: true,
        verdict: {
          points: Array.isArray(ai.points) && ai.points.length > 0 ? ai.points : [ai.headline],
          headline: ai.headline,
          body: ai.story
        },
        pairInsights: Array.isArray(ai.pairings) ? ai.pairings : [],
        getCardExplanation: (card, idx) => {
          const hit = cardEntries[idx] || cardEntries.find((c) => Number(c.cardId) === card.id);
          return hit && hit.interpretation
            ? hit.interpretation
            : oracle.explainCardInQuestion(card, idx, state.spreadCount, qCtx, state.drawnCards);
        },
        getCardAdvice: (card, idx) => {
          const hit = cardEntries[idx] || cardEntries.find((c) => Number(c.cardId) === card.id);
          return hit && hit.advice ? hit.advice : oracle.getCardAdvice(card, qCtx);
        }
      };
    }

    const verdict = oracle.buildDirectVerdict(state.drawnCards, qCtx, interpretPair);
    const pairInsights = oracle.getPairInsights(state.drawnCards, interpretPair, qCtx.topic);
    return {
      isGemini: false,
      verdict,
      pairInsights,
      getCardExplanation: (card, idx) =>
        oracle.explainCardInQuestion(card, idx, state.spreadCount, qCtx, state.drawnCards),
      getCardAdvice: (card) => oracle.getCardAdvice(card, qCtx)
    };
  }

  function applyReadingToUI(qCtx) {
    const positions = SPREAD_POSITIONS[state.spreadCount];
    const activeData = getActiveReadingData(qCtx);
    const { verdict, pairInsights } = activeData;

    els.analysisVerdictPoints.innerHTML = "";
    verdict.points.forEach((pt) => {
      const li = document.createElement("li");
      li.textContent = pt;
      els.analysisVerdictPoints.appendChild(li);
    });
    els.analysisVerdictHeadline.textContent = verdict.headline;
    els.analysisVerdictBody.textContent = verdict.body;

    els.analysisBreakdown.innerHTML = "";
    state.drawnCards.forEach((card, idx) => {
      const item = document.createElement("article");
      item.className = "breakdown-card";

      const head = document.createElement("div");
      head.className = "breakdown-head";

      const posEl = document.createElement("span");
      posEl.className = "breakdown-pos";
      posEl.textContent = `第 ${idx + 1} 位・${positions[idx]}`;

      head.append(posEl, createPolarityBadge(card));

      const title = document.createElement("h3");
      title.className = "breakdown-name";
      title.textContent = `${padCardNumber(card.id)} ${card.name}（${card.fr}）`;

      const kw = document.createElement("p");
      kw.className = "breakdown-keywords";
      kw.textContent = `關鍵字：${card.keywords.join(" ・ ")}`;

      const qExplain = document.createElement("p");
      qExplain.className = "breakdown-question-answer";
      qExplain.textContent = activeData.getCardExplanation(card, idx);

      const advice = document.createElement("p");
      advice.className = "breakdown-advice";
      advice.textContent = `行動建議：${activeData.getCardAdvice(card, idx)}`;

      item.append(head, title, kw, qExplain, advice);
      els.analysisBreakdown.appendChild(item);
    });

    els.analysisPairingsList.innerHTML = "";
    if (pairInsights.length > 0) {
      els.analysisPairingsBox.hidden = false;
      pairInsights.forEach((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        els.analysisPairingsList.appendChild(li);
      });
    } else {
      els.analysisPairingsBox.hidden = true;
    }
  }

  function setAiBadge(mode, text, showRetry) {
    if (!els.aiReadingBar || !els.aiReadingStatus) return;
    els.aiReadingBar.hidden = false;
    els.aiReadingStatus.className = "ai-reading-pill";
    if (mode === "loading") els.aiReadingStatus.classList.add("is-loading");
    if (mode === "gemini") els.aiReadingStatus.classList.add("is-gemini");
    els.aiReadingStatus.textContent = text;
    if (els.btnRetryAi) {
      els.btnRetryAi.hidden = !showRetry;
    }
  }

  async function requestGeminiReading(qCtx) {
    if (state.drawnCards.length === 0) return;
    const reqId = ++state.aiRequestSeq;
    const positions = SPREAD_POSITIONS[state.spreadCount];
    setAiBadge("loading", "✦ Gemini 正在結合你的問題串聯解牌⋯", false);

    try {
      const res = await fetch("/api/interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: qCtx.raw,
          topicLabel: qCtx.topicLabel,
          spreadCount: state.spreadCount,
          cards: state.drawnCards.map((c, idx) => ({
            id: c.id,
            name: c.name,
            polarityLabel: c.polarityLabel,
            keywords: c.keywords,
            timing: c.timing,
            position: positions[idx] || `第 ${idx + 1} 位`
          }))
        })
      });

      if (reqId !== state.aiRequestSeq) return;

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (errData && errData.reason === "missing_key") {
          setAiBadge("local", "✦ 即時白話解讀（可於 Vercel 設定 GEMINI_API_KEY 啟用 Gemini 深度解牌）", false);
        } else {
          setAiBadge("local", "✦ 目前使用即時白話解讀（Gemini 暫時忙碌）", true);
        }
        return;
      }

      const data = await res.json();
      if (reqId !== state.aiRequestSeq) return;

      if (data && data.ok && data.reading) {
        state.aiReading = data.reading;
        applyReadingToUI(qCtx);
        renderVerticalList();
        setAiBadge("gemini", "✦ Gemini 專屬連貫解牌已完成", true);
        pushGtmEvent("ai_reading_loaded", {
          spread_count: state.spreadCount,
          topic: qCtx.topic,
          model: data.model || "gemini"
        });
      } else {
        setAiBadge("local", "✦ 目前使用即時白話解讀", true);
      }
    } catch {
      if (reqId !== state.aiRequestSeq) return;
      setAiBadge("local", "✦ 本機即時白話解讀模式", false);
    }
  }

  function renderReadingAnalysis() {
    const questionText = els.questionInput.value.trim();
    const qCtx = oracle.parseQuestion(questionText);

    state.aiReading = null;
    els.analysisQuestionEcho.textContent = questionText
      ? `提問：「${questionText}」（焦點領域：${qCtx.topicLabel}）`
      : "未填寫指定問題・以目前整體能量作為指引";

    applyReadingToUI(qCtx);
    els.analysisPanel.hidden = false;
    pushGtmEvent("reading_completed", {
      spread_count: state.spreadCount,
      topic: qCtx.topic,
      sub_intent: qCtx.subIntent
    });

    requestGeminiReading(qCtx);
  }

  function copyTextFallback(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function setMusicDucked(ducked) {
    const audio = els.ambientMusic;
    if (!audio || !state.audioEnabled) return;
    fadeMusicVolume(ducked ? 0.12 : 0.45, false);
  }

  function setVoiceStatusMessage(msg) {
    if (!msg) {
      els.voiceStatus.hidden = true;
      els.voiceStatus.textContent = "";
      return;
    }
    els.voiceStatus.textContent = msg;
    els.voiceStatus.hidden = false;
  }

  function handleSpeakReading() {
    if (!voiceStudio || state.drawnCards.length === 0) return;
    if (voiceStudio.isSpeaking()) {
      voiceStudio.stopAllVoice();
      els.btnSpeakReading.textContent = "▶ 語音講解（朗讀筆記）";
      setVoiceStatusMessage("已停止語音朗讀。");
      return;
    }

    const qCtx = oracle.parseQuestion(els.questionInput.value);
    const positions = SPREAD_POSITIONS[state.spreadCount];
    const activeData = getActiveReadingData(qCtx);
    const script = voiceStudio.buildSpokenScript(
      state.drawnCards,
      qCtx,
      positions,
      activeData.verdict,
      activeData.pairInsights,
      (card, idx) => activeData.getCardExplanation(card, idx)
    );

    voiceStudio.speakWithWebSpeech(script, {
      rate: 0.92,
      onDuckMusic: setMusicDucked,
      onStart: () => {
        els.btnSpeakReading.textContent = "■ 停止語音講解";
        setVoiceStatusMessage("正在以廣東話／中文語音講解今次牌陣⋯");
        pushGtmEvent("voice_narration_started", {
          spread_count: state.spreadCount,
          topic: qCtx.topic
        });
      },
      onEnd: () => {
        els.btnSpeakReading.textContent = "▶ 語音講解（朗讀筆記）";
        setVoiceStatusMessage("語音講解完成。");
      },
      onError: (errMsg) => {
        els.btnSpeakReading.textContent = "▶ 語音講解（朗讀筆記）";
        setVoiceStatusMessage(errMsg);
      }
    });
  }

  function handleCopyPrompt() {
    if (state.drawnCards.length === 0) return;
    const qCtx = oracle.parseQuestion(els.questionInput.value);
    const positions = SPREAD_POSITIONS[state.spreadCount];
    const activeData = getActiveReadingData(qCtx);
    let promptText = "";
    if (activeData.isGemini) {
      const qLine = qCtx.raw || "整體近期運勢與建議";
      const cardLines = state.drawnCards
        .map(
          (c, i) =>
            `${i + 1}. 【${positions[i] || `第 ${i + 1} 張`}】${padCardNumber(c.id)} ${c.name}（${c.fr}｜${c.polarityLabel}）`
        )
        .join("\n");
      const pointLines = activeData.verdict.points.map((pt) => `• ${pt}`).join("\n");
      const pairSection =
        activeData.pairInsights.length > 0
          ? `\n\n【白話雙牌串聯解讀】\n${activeData.pairInsights.map((p) => `• ${p}`).join("\n")}`
          : "";
      const detailLines = state.drawnCards
        .map(
          (c, i) =>
            `${i + 1}. 【${positions[i] || `第 ${i + 1} 張`}｜${c.name}】${activeData.getCardExplanation(c, i)}\n   行動建議：${activeData.getCardAdvice(c, i)}`
        )
        .join("\n\n");
      promptText = `【瑪麗・雷諾曼｜Gemini 專屬連貫解牌筆記】\n問題：${qLine}（焦點：${qCtx.topicLabel}）\n\n【抽出牌陣（${state.drawnCards.length} 張）】\n${cardLines}\n\n【重點快讀】\n${pointLines}\n\n【完整連貫解讀】\n${activeData.verdict.headline}\n${activeData.verdict.body}${pairSection}\n\n【逐張白話解讀】\n${detailLines}`;
    } else {
      promptText = oracle.buildCopyablePrompt(
        state.drawnCards,
        qCtx,
        positions,
        interpretPair
      );
    }

    const showCopied = () => {
      els.btnCopyPrompt.textContent = "已複製綜合解牌筆記！";
      pushGtmEvent("reading_notes_copied", {
        spread_count: state.spreadCount,
        topic: qCtx.topic
      });
      setTimeout(() => {
        els.btnCopyPrompt.textContent = "複製綜合解牌與 AI 提示";
      }, 2200);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(promptText)
        .then(showCopied)
        .catch(() => {
          if (copyTextFallback(promptText)) showCopied();
        });
    } else if (copyTextFallback(promptText)) {
      showCopied();
    }
  }

  /* =========================================================
     SHARE IMAGE EXPORT (CANVAS PNG WITH FULL READING NOTES)
     ========================================================= */
  function loadCardImageAsync(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    const lines = [];
    const paragraphs = String(text || "").split("\n");
    paragraphs.forEach((para) => {
      let current = "";
      for (const ch of para) {
        const test = current + ch;
        if (ctx.measureText(test).width > maxWidth && current.length > 0) {
          lines.push(current);
          current = ch;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
    });
    return lines;
  }

  async function buildReadingCanvas() {
    if (state.drawnCards.length === 0) return null;

    const loadedImages = await Promise.all(
      state.drawnCards.map((c) => loadCardImageAsync(getCardImageUrl(c.id)))
    );

    const qCtx = oracle.parseQuestion(els.questionInput.value);
    const positions = SPREAD_POSITIONS[state.spreadCount];
    const activeData = getActiveReadingData(qCtx);
    const verdict = activeData.verdict;
    const pairInsights = activeData.pairInsights;

    const count = state.drawnCards.length;
    const cols = count === 9 ? 3 : count;
    const rows = Math.ceil(count / cols);
    const cardW = count === 9 ? 160 : Math.min(180, 960 / cols - 24);
    const cardH = Math.round(cardW * 1.5);
    const gapX = 32;
    const gapY = 54;
    const startY = 160;
    const cardsBottomY = startY + rows * cardH + (rows - 1) * gapY + 54;

    // Pre-measure all reading text blocks for dynamic parchment panel height
    const measureCanvas = document.createElement("canvas");
    const mCtx = measureCanvas.getContext("2d");
    const noteInnerWidth = 940;
    const blocks = [];

    mCtx.font = '700 20px "Noto Serif TC", serif';
    blocks.push({
      type: "heading",
      lines: ["重點快讀（一眼睇明）"],
      lineHeight: 28,
      gapAfter: 8
    });

    mCtx.font = '500 18px "Noto Serif TC", serif';
    verdict.points.forEach((pt) => {
      blocks.push({
        type: "bullet",
        lines: wrapCanvasLines(mCtx, `• ${pt}`, noteInnerWidth),
        lineHeight: 27,
        gapAfter: 6
      });
    });

    mCtx.font = '700 19px "Noto Serif TC", serif';
    blocks.push({
      type: "subhead",
      lines: wrapCanvasLines(mCtx, verdict.headline, noteInnerWidth),
      lineHeight: 28,
      gapAfter: 4
    });

    mCtx.font = '400 17px "Noto Serif TC", serif';
    blocks.push({
      type: "body",
      lines: wrapCanvasLines(mCtx, verdict.body, noteInnerWidth),
      lineHeight: 26,
      gapAfter: 16
    });

    if (pairInsights.length > 0) {
      mCtx.font = '700 19px "Noto Serif TC", serif';
      blocks.push({
        type: "heading",
        lines: ["白話雙牌串聯解讀"],
        lineHeight: 28,
        gapAfter: 6
      });
      mCtx.font = '400 17px "Noto Serif TC", serif';
      pairInsights.forEach((p) => {
        blocks.push({
          type: "bullet",
          lines: wrapCanvasLines(mCtx, `• ${p}`, noteInnerWidth),
          lineHeight: 26,
          gapAfter: 5
        });
      });
      blocks[blocks.length - 1].gapAfter += 10;
    }

    mCtx.font = '700 19px "Noto Serif TC", serif';
    blocks.push({
      type: "heading",
      lines: ["逐張白話解讀"],
      lineHeight: 28,
      gapAfter: 8
    });

    state.drawnCards.forEach((card, idx) => {
      mCtx.font = '700 18px "Noto Serif TC", serif';
      blocks.push({
        type: "subhead",
        lines: wrapCanvasLines(
          mCtx,
          `${idx + 1}. 【${positions[idx] || `第 ${idx + 1} 位`}】${padCardNumber(card.id)} ${card.name}（${card.fr} · ${card.polarityLabel}）`,
          noteInnerWidth
        ),
        lineHeight: 26,
        gapAfter: 3
      });

      mCtx.font = '400 17px "Noto Serif TC", serif';
      const exp = activeData.getCardExplanation(card, idx);
      blocks.push({
        type: "body",
        lines: wrapCanvasLines(mCtx, exp, noteInnerWidth),
        lineHeight: 25,
        gapAfter: 3
      });
      blocks.push({
        type: "advice",
        lines: wrapCanvasLines(mCtx, `行動建議：${activeData.getCardAdvice(card, idx)}`, noteInnerWidth),
        lineHeight: 25,
        gapAfter: 12
      });
    });

    const notesContentHeight = blocks.reduce(
      (sum, b) => sum + b.lines.length * b.lineHeight + b.gapAfter,
      0
    );
    const notesBoxY = cardsBottomY + 20;
    const notesBoxH = 82 + notesContentHeight + 28;

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = notesBoxY + notesBoxH + 74;
    const ctx = canvas.getContext("2d");

    // Deep midnight backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#0d1522");
    grad.addColorStop(1, "#080c14");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#c8a96e";
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);
    ctx.strokeStyle = "rgba(200, 169, 110, 0.4)";
    ctx.lineWidth = 1;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = "#e0c387";
    ctx.textAlign = "center";
    ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("Petit Lenormand · 瑪麗・雷諾曼神諭室", canvas.width / 2, 82);

    const questionText = qCtx.raw || "日常靜心指引";
    ctx.fillStyle = "#f3ecda";
    ctx.font = '500 22px "Noto Serif TC", serif';
    ctx.fillText(`「${questionText}」`, canvas.width / 2, 122);

    const totalW = cols * cardW + (cols - 1) * gapX;
    const startX = (canvas.width - totalW) / 2;

    state.drawnCards.forEach((card, idx) => {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const x = startX + c * (cardW + gapX);
      const y = startY + r * (cardH + gapY);

      const img = loadedImages[idx];
      if (img) {
        ctx.drawImage(img, x, y, cardW, cardH);
      } else {
        ctx.fillStyle = "#221d16";
        ctx.fillRect(x, y, cardW, cardH);
      }
      ctx.strokeStyle = "#c8a96e";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, cardW, cardH);

      ctx.fillStyle = "rgba(246, 240, 226, 0.94)";
      ctx.fillRect(x + 8, y + 8, 26, 36);
      ctx.fillStyle = isRedSuit(card.suit) ? "#9f352e" : "#243038";
      ctx.textAlign = "center";
      ctx.font = '700 15px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(card.rank, x + 21, y + 24);
      ctx.fillText(SUIT_SYMBOLS[card.suit], x + 21, y + 39);

      ctx.fillStyle = "#f3ecda";
      ctx.font = '700 19px "Noto Serif TC", serif';
      ctx.fillText(card.name, x + cardW / 2, y + cardH + 24);
      ctx.fillStyle = "#c8a96e";
      ctx.font = 'italic 14px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(`${card.id}. ${card.fr} · ${positions[idx] || ""}`, x + cardW / 2, y + cardH + 43);
    });

    // Aged Parchment Reading Notes Panel inside exported image
    const boxX = 72;
    const boxW = canvas.width - 144;
    ctx.fillStyle = "#f2ebda";
    ctx.fillRect(boxX, notesBoxY, boxW, notesBoxH);
    ctx.strokeStyle = "#bfa167";
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, notesBoxY, boxW, notesBoxH);
    ctx.strokeStyle = "rgba(176, 140, 74, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 10, notesBoxY + 10, boxW - 20, notesBoxH - 20);

    ctx.fillStyle = "#25221e";
    ctx.textAlign = "center";
    ctx.font = '700 24px "Noto Serif TC", serif';
    ctx.fillText("綜合解牌筆記", canvas.width / 2, notesBoxY + 52);

    ctx.textAlign = "left";
    let cursorY = notesBoxY + 90;
    const textX = boxX + 38;

    blocks.forEach((b) => {
      if (b.type === "heading") {
        ctx.fillStyle = "#7a581d";
        ctx.font = '700 20px "Noto Serif TC", serif';
      } else if (b.type === "subhead") {
        ctx.fillStyle = "#5b3e11";
        ctx.font = '700 18px "Noto Serif TC", serif';
      } else if (b.type === "bullet") {
        ctx.fillStyle = "#25221e";
        ctx.font = '500 18px "Noto Serif TC", serif';
      } else if (b.type === "advice") {
        ctx.fillStyle = "#6b4e1e";
        ctx.font = '600 17px "Noto Serif TC", serif';
      } else {
        ctx.fillStyle = "#2b2419";
        ctx.font = '400 17px "Noto Serif TC", serif';
      }

      b.lines.forEach((line) => {
        ctx.fillText(line, textX, cursorY);
        cursorY += b.lineHeight;
      });
      cursorY += b.gapAfter;
    });

    ctx.fillStyle = "#c6bea9";
    ctx.textAlign = "center";
    ctx.font = '400 15px "Noto Serif TC", serif';
    ctx.fillText("© Petit Lenormand · 傳統 36 張小雷諾曼牌占卜筆記", canvas.width / 2, canvas.height - 42);

    return { canvas, qCtx };
  }

  async function exportReadingImage() {
    const built = await buildReadingCanvas();
    if (!built) return;
    const { canvas, qCtx } = built;

    const link = document.createElement("a");
    link.download = `lenormand-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    pushGtmEvent("share_image_downloaded", {
      spread_count: state.spreadCount,
      topic: qCtx.topic
    });
  }

  /* =========================================================
     SOCIAL SHARING (WHATSAPP, THREADS, NATIVE IMAGE, URL LINK)
     ========================================================= */
  let shareFeedbackTimer = null;

  function showShareFeedback(msg) {
    if (!els.shareFeedback) return;
    els.shareFeedback.textContent = msg;
    els.shareFeedback.hidden = false;
    if (shareFeedbackTimer) clearTimeout(shareFeedbackTimer);
    shareFeedbackTimer = setTimeout(() => {
      if (els.shareFeedback) els.shareFeedback.hidden = true;
    }, 4500);
  }

  function buildShareUrl() {
    const base =
      global.location && global.location.origin && global.location.origin.startsWith("http")
        ? `${global.location.origin}${global.location.pathname}`
        : "https://lenormand-oracle-three.vercel.app/";
    const params = new URLSearchParams();
    params.set("view", "reading");
    params.set("cards", state.drawnCards.map((c) => c.id).join(","));
    const q = els.questionInput.value.trim();
    if (q) params.set("q", q.slice(0, 120));
    return `${base}?${params.toString()}`;
  }

  function buildShareText(platform) {
    const qCtx = oracle.parseQuestion(els.questionInput.value);
    const activeData = getActiveReadingData(qCtx);
    const cardsLine = state.drawnCards
      .map((c) => `${padCardNumber(c.id)} ${c.name}`)
      .join(" → ");
    const shortHeadline = (activeData.verdict.headline || "").replace(/^直白結論：|^直白回答：/, "");
    const shareUrl = buildShareUrl();

    const lines = ["✨ Petit Lenormand 瑪麗・雷諾曼占卜"];
    if (qCtx.raw) {
      lines.push(`問題：「${qCtx.raw}」`);
    }
    lines.push(`抽出牌面：${cardsLine}`);
    if (shortHeadline) {
      lines.push(`解牌結論：${shortHeadline}`);
    }
    lines.push(`👉 睇完整牌面／免費試抽：${shareUrl}`);
    if (platform === "threads") {
      lines.push("#雷諾曼占卜 #小雷諾曼 #心靈療癒");
    }
    return lines.join("\n");
  }

  function writeClipboardText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard
        .writeText(text)
        .then(() => true)
        .catch(() => copyTextFallback(text));
    }
    return Promise.resolve(copyTextFallback(text));
  }

  function handleShareWhatsApp() {
    if (state.drawnCards.length === 0) return;
    const qCtx = oracle.parseQuestion(els.questionInput.value);
    const text = buildShareText("whatsapp");
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    global.open(waUrl, "_blank", "noopener,noreferrer");
    showShareFeedback("已開啟 WhatsApp 分享視窗！");
    pushGtmEvent("reading_shared", {
      channel: "whatsapp",
      spread_count: state.spreadCount,
      topic: qCtx.topic
    });
  }

  function handleShareThreads() {
    if (state.drawnCards.length === 0) return;
    const qCtx = oracle.parseQuestion(els.questionInput.value);
    const text = buildShareText("threads");
    const threadsUrl = `https://www.threads.net/intent/post?text=${encodeURIComponent(text)}`;
    global.open(threadsUrl, "_blank", "noopener,noreferrer");
    showShareFeedback("已開啟 Threads 發文視窗！");
    pushGtmEvent("reading_shared", {
      channel: "threads",
      spread_count: state.spreadCount,
      topic: qCtx.topic
    });
  }

  async function handleShareNativeImage() {
    if (state.drawnCards.length === 0) return;
    const built = await buildReadingCanvas();
    if (!built) return;
    const { canvas, qCtx } = built;
    const text = buildShareText("whatsapp");

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (blob && typeof File === "function") {
      const file = new File([blob], `lenormand-${Date.now()}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: "Petit Lenormand 瑪麗・雷諾曼占卜牌面",
            text,
            files: [file]
          });
          showShareFeedback("已開啟系統分享，可直接傳送牌面圖卡！");
          pushGtmEvent("reading_shared", {
            channel: "native_image",
            spread_count: state.spreadCount,
            topic: qCtx.topic
          });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
    }

    // Desktop fallback: download PNG image + copy caption & share link
    const link = document.createElement("a");
    link.download = `lenormand-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    await writeClipboardText(text);
    showShareFeedback("已下載牌面圖卡並複製分享文字，可直接貼上 WhatsApp / Threads / IG！");
    pushGtmEvent("reading_shared", {
      channel: "image_fallback",
      spread_count: state.spreadCount,
      topic: qCtx.topic
    });
  }

  async function handleCopyShareLink() {
    if (state.drawnCards.length === 0) return;
    const qCtx = oracle.parseQuestion(els.questionInput.value);
    const shareUrl = buildShareUrl();
    const ok = await writeClipboardText(shareUrl);
    showShareFeedback(
      ok
        ? "已複製專屬牌面連結！朋友點開就會見到你抽到嘅牌陣。"
        : "複製失敗，請手動複製網址列連結。"
    );
    if (ok) {
      pushGtmEvent("reading_shared", {
        channel: "copy_link",
        spread_count: state.spreadCount,
        topic: qCtx.topic
      });
    }
  }

  /* =========================================================
     HISTORY MANAGEMENT
     ========================================================= */
  function loadHistory() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveHistory(records) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore quota errors
    }
  }

  function handleSaveReading() {
    if (state.drawnCards.length !== state.spreadCount) return;

    const history = loadHistory();
    const record = {
      id: Date.now(),
      date: new Date().toLocaleString("zh-HK", {
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      question: els.questionInput.value.trim() || "日常靜心指引",
      spreadCount: state.spreadCount,
      cardIds: state.drawnCards.map((c) => c.id)
    };

    const next = [record, ...history].slice(0, 30);
    saveHistory(next);

    els.btnSaveReading.textContent = "已儲存至紀錄";
    els.btnSaveReading.disabled = true;
    const qCtx = oracle.parseQuestion(els.questionInput.value);
    pushGtmEvent("reading_saved", {
      spread_count: state.spreadCount,
      topic: qCtx.topic
    });
  }

  function renderHistory() {
    const records = loadHistory();
    els.historyList.innerHTML = "";
    els.recordsCountLabel.textContent = `（目前共 ${records.length} / 30 筆）`;

    if (records.length === 0) {
      els.recordsEmpty.hidden = false;
      els.btnClearHistory.hidden = true;
      return;
    }

    els.recordsEmpty.hidden = true;
    els.btnClearHistory.hidden = false;

    records.forEach((rec) => {
      const li = document.createElement("li");
      li.className = "history-item";

      const info = document.createElement("div");
      const title = document.createElement("span");
      title.className = "history-item-title";
      title.textContent = rec.question;

      const cardsLine = document.createElement("span");
      cardsLine.className = "history-cards-inline";
      cardsLine.textContent = rec.cardIds
        .map((id) => (cardMap[id] ? `${padCardNumber(id)} ${cardMap[id].name}` : ""))
        .filter(Boolean)
        .join(" → ");

      const dateSpan = document.createElement("span");
      dateSpan.className = "history-date";
      dateSpan.textContent = `${rec.date}・${rec.spreadCount} 張牌陣`;

      info.append(title, cardsLine, dateSpan);

      const actions = document.createElement("div");
      actions.className = "history-actions";

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn-dark-outline btn-sm";
      viewBtn.textContent = "重溫牌陣";
      viewBtn.addEventListener("click", () => restoreRecordToReading(rec));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-dark-outline btn-sm";
      delBtn.textContent = "刪除";
      delBtn.addEventListener("click", () => {
        const filtered = loadHistory().filter((r) => r.id !== rec.id);
        saveHistory(filtered);
        renderHistory();
      });

      actions.append(viewBtn, delBtn);
      li.append(info, actions);
      els.historyList.appendChild(li);
    });
  }

  function restoreRecordToReading(rec) {
    state.spreadCount = SPREAD_POSITIONS[rec.spreadCount] ? rec.spreadCount : 3;
    els.spreadOptions.forEach((opt) => {
      const match = Number(opt.dataset.spread) === state.spreadCount;
      opt.classList.toggle("is-selected", match);
      opt.setAttribute("aria-checked", String(match));
    });

    els.questionInput.value = rec.question === "日常靜心指引" ? "" : rec.question;
    state.shuffledDeck = fisherYatesShuffle(cards);
    state.drawnCards = rec.cardIds.map((id) => cardMap[id]).filter(Boolean);

    switchView("reading");
    setReadingStage("draw");
    setDisplayMode("spatial");
    els.drawQuestionEcho.textContent = `重溫紀錄：「${rec.question}」`;
    els.fanContainer.hidden = true;
    els.btnQuickDraw.disabled = true;

    renderSpreadSlots();
    renderVerticalList();
    updateDrawStatus();
    renderReadingAnalysis();
    els.btnSaveReading.textContent = "已存於紀錄";
    els.btnSaveReading.disabled = true;
  }

  /* =========================================================
     36-CARD COMPENDIUM
     ========================================================= */
  function getFilteredCards() {
    const q = state.searchQuery.trim().toLowerCase();

    return cards.filter((card) => {
      if (state.polarityFilter !== "all" && card.polarity !== state.polarityFilter) {
        return false;
      }
      if (state.suitFilter !== "all" && card.suit !== state.suitFilter) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        String(card.id),
        padCardNumber(card.id),
        card.name,
        card.fr,
        card.en,
        card.suitLabel,
        card.rank,
        ...card.keywords
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }

  function renderCompendium() {
    const filtered = getFilteredCards();
    els.compendiumGrid.innerHTML = "";

    els.compendiumCount.textContent =
      filtered.length === cards.length
        ? "顯示全部 36 張牌（點擊任何一張細閱銅版牌義與雙牌聯想）"
        : `搵到 ${filtered.length} 張符合條件嘅牌`;

    if (filtered.length === 0) {
      els.compendiumGrid.hidden = true;
      els.compendiumEmpty.hidden = false;
      return;
    }

    els.compendiumGrid.hidden = false;
    els.compendiumEmpty.hidden = true;

    const fragment = document.createDocumentFragment();
    filtered.forEach((card) => {
      const li = document.createElement("li");
      li.className = "compendium-item";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "compendium-card-btn";
      btn.setAttribute("aria-label", `${padCardNumber(card.id)} ${card.name}，點擊查看牌義`);
      btn.appendChild(buildCardFaceElement(card));
      btn.addEventListener("click", () => openCardModal(card.id, btn));

      const caption = buildCardCaption(card, "compendium-caption-zh", "compendium-caption-sub");

      const meta = document.createElement("div");
      meta.className = "compendium-card-meta";

      const kw = document.createElement("span");
      kw.className = "compendium-card-kw";
      kw.textContent = card.keywords.slice(0, 2).join("・");

      meta.append(kw, createPolarityBadge(card));
      li.append(btn, caption, meta);
      fragment.appendChild(li);
    });

    els.compendiumGrid.appendChild(fragment);
  }

  /* =========================================================
     LIGHTBOX CARD MODAL
     ========================================================= */
  function openCardModal(cardId, triggerEl, spreadContextText, slotIndex) {
    const card = cardMap[cardId];
    if (!card) return;

    state.activeModalCardId = cardId;
    if (triggerEl) {
      state.lastFocusedBeforeModal = triggerEl;
    }

    if (spreadContextText) {
      els.modalSpreadContext.textContent = spreadContextText;
      els.modalSpreadContext.hidden = false;

      const qCtx = oracle.parseQuestion(els.questionInput.value);
      els.modalQuestionHeading.textContent = qCtx.raw
        ? `對應你問「${qCtx.raw}」嘅牌義`
        : "喺呢個牌陣位置嘅專屬解讀";
      els.modalQuestionAnswer.textContent = oracle.explainCardInQuestion(
        card,
        typeof slotIndex === "number" ? slotIndex : 0,
        state.spreadCount,
        qCtx,
        state.drawnCards
      );
      els.modalQuestionBox.hidden = false;
    } else if (!els.cardModal.open) {
      els.modalSpreadContext.hidden = true;
      els.modalQuestionBox.hidden = true;
    }

    els.modalCardPreview.innerHTML = "";
    els.modalCardPreview.appendChild(buildCardFaceElement(card));

    els.modalCardNumberLabel.textContent = `No. ${padCardNumber(card.id)}`;
    els.modalCardSuit.textContent = card.suitLabel;
    els.modalCardPolarity.className = `polarity-badge is-${card.polarity}`;
    els.modalCardPolarity.textContent = `${getPolarityIcon(card.polarity)} ${card.polarityLabel}`;

    els.modalCardFr.textContent = `${card.fr} · ${card.en}`;
    els.modalCardTitle.textContent = card.name;
    els.modalCardTiming.textContent = `時間節奏：${card.timing}`;

    els.modalKeywords.innerHTML = "";
    card.keywords.forEach((kw) => {
      const span = document.createElement("span");
      span.className = "keyword-tag";
      span.textContent = kw;
      els.modalKeywords.appendChild(span);
    });

    els.modalCore.textContent = card.core;
    els.modalLove.textContent = card.love;
    els.modalCareer.textContent = card.career;
    els.modalAdvice.textContent = card.advice;

    els.modalPairingsList.innerHTML = "";
    card.pairings.forEach((pair) => {
      const targetCard = cardMap[pair.target];
      if (!targetCard) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pairing-jump-btn";

      const targetLabel = document.createElement("span");
      targetLabel.className = "pairing-jump-target";
      targetLabel.textContent = `${card.name} ＋ ${padCardNumber(targetCard.id)} ${targetCard.name}：`;

      btn.append(targetLabel, document.createTextNode(pair.meaning));
      btn.addEventListener("click", () => {
        els.modalSpreadContext.hidden = true;
        els.modalQuestionBox.hidden = true;
        openCardModal(targetCard.id);
      });
      els.modalPairingsList.appendChild(btn);
    });

    if (!els.cardModal.open) {
      els.cardModal.showModal();
    }
    els.btnCloseCardModal.focus();
  }

  function closeCardModal() {
    if (els.cardModal.open) {
      els.cardModal.close();
    }
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === "function") {
      state.lastFocusedBeforeModal.focus();
    }
  }

  function stepModalCard(delta) {
    if (!state.activeModalCardId) return;
    let nextId = state.activeModalCardId + delta;
    if (nextId < 1) nextId = 36;
    if (nextId > 36) nextId = 1;
    els.modalSpreadContext.hidden = true;
    els.modalQuestionBox.hidden = true;
    openCardModal(nextId);
  }

  /* =========================================================
     EVENT WIRING & INIT
     ========================================================= */
  function bindEvents() {
    els.btnEnterOracle.addEventListener("click", () => {
      dismissSplash("reading");
      els.questionInput.focus();
    });

    els.btnEnterCompendium.addEventListener("click", () => {
      dismissSplash("compendium");
    });

    els.btnBrandHome.addEventListener("click", () => {
      document.body.classList.add("is-splash-active");
      els.splashScreen.classList.remove("is-hidden");
    });

    els.navTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    els.btnToggleAudio.addEventListener("click", toggleAudio);

    els.spreadOptions.forEach((opt) => {
      opt.addEventListener("click", () => {
        const nextCount = Number(opt.dataset.spread);
        state.spreadCount = nextCount;
        els.spreadOptions.forEach((o) => {
          const match = Number(o.dataset.spread) === nextCount;
          o.classList.toggle("is-selected", match);
          o.setAttribute("aria-checked", String(match));
        });
      });
    });

    els.btnStartRitual.addEventListener("click", startWashRitual);
    els.btnSkipToFan.addEventListener("click", () => enterDrawStage(true));

    const syncClearQuestionVisibility = () => {
      if (!els.btnClearQuestion) return;
      els.btnClearQuestion.hidden = els.questionInput.value.trim().length === 0;
    };

    const setPresetsPopoverOpen = (isOpen) => {
      if (!els.questionPresetsPopover || !els.btnTogglePresets) return;
      els.questionPresetsPopover.hidden = !isOpen;
      els.btnTogglePresets.setAttribute("aria-expanded", String(isOpen));
    };

    els.questionInput.addEventListener("input", syncClearQuestionVisibility);
    syncClearQuestionVisibility();

    if (els.btnClearQuestion) {
      els.btnClearQuestion.addEventListener("click", () => {
        els.questionInput.value = "";
        syncClearQuestionVisibility();
        els.questionInput.focus();
      });
    }

    if (els.btnTogglePresets && els.questionPresetsPopover) {
      els.btnTogglePresets.addEventListener("click", () => {
        const nextOpen = els.questionPresetsPopover.hidden;
        setPresetsPopoverOpen(nextOpen);
      });

      els.presetTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          const cat = tab.dataset.presetCat || "all";
          els.presetTabs.forEach((t) => {
            const active = t === tab;
            t.classList.toggle("is-active", active);
            t.setAttribute("aria-selected", String(active));
          });
          els.presetItemBtns.forEach((btn) => {
            const li = btn.closest("li");
            if (!li) return;
            li.hidden = cat !== "all" && btn.dataset.cat !== cat;
          });
        });
      });

      els.presetItemBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = (btn.dataset.q || "").trim();
          if (!chosen) return;
          els.questionInput.value = chosen;
          syncClearQuestionVisibility();
          setPresetsPopoverOpen(false);
          els.questionInput.focus();
        });
      });

      document.addEventListener("click", (e) => {
        if (
          !els.questionPresetsPopover.hidden &&
          els.questionInputShell &&
          !els.questionInputShell.contains(e.target)
        ) {
          setPresetsPopoverOpen(false);
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !els.questionPresetsPopover.hidden) {
          setPresetsPopoverOpen(false);
          els.btnTogglePresets.focus();
        }
      });
    }

    els.washArena.addEventListener("pointerdown", beginWashing);
    global.addEventListener("pointerup", stopWashing);
    els.washArena.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        swirlWashCards();
        state.shuffledDeck = fisherYatesShuffle(cards);
        els.washInstruction.textContent = "已洗牌！點擊「收牌進入抽牌」展開弧形牌陣";
      }
    });

    els.btnGatherDeck.addEventListener("click", gatherAndEnterFan);
    els.btnWashBack.addEventListener("click", () => {
      stopWashing();
      setReadingStage("setup");
    });

    els.btnModeSpatial.addEventListener("click", () => setDisplayMode("spatial"));
    els.btnModeList.addEventListener("click", () => setDisplayMode("list"));
    els.btnQuickDraw.addEventListener("click", handleQuickDraw);
    els.btnRestartReading.addEventListener("click", () => setReadingStage("setup"));
    els.btnDrawAgain.addEventListener("click", () => setReadingStage("setup"));
    els.btnSaveReading.addEventListener("click", handleSaveReading);
    if (els.btnCopyPrompt) els.btnCopyPrompt.addEventListener("click", handleCopyPrompt);
    if (els.btnShareImage) els.btnShareImage.addEventListener("click", exportReadingImage);
    if (els.btnShareWhatsapp) els.btnShareWhatsapp.addEventListener("click", handleShareWhatsApp);
    if (els.btnShareThreads) els.btnShareThreads.addEventListener("click", handleShareThreads);
    if (els.btnShareNative) els.btnShareNative.addEventListener("click", handleShareNativeImage);
    if (els.btnShareLink) els.btnShareLink.addEventListener("click", handleCopyShareLink);

    els.btnSpeakReading.addEventListener("click", handleSpeakReading);
    if (els.btnRetryAi) {
      els.btnRetryAi.addEventListener("click", () => {
        const qCtx = oracle.parseQuestion(els.questionInput.value);
        requestGeminiReading(qCtx);
      });
    }

    els.btnGoDrawFromRecords.addEventListener("click", () => {
      switchView("reading");
      setReadingStage("setup");
    });

    els.btnClearHistory.addEventListener("click", () => {
      saveHistory([]);
      renderHistory();
    });

    els.compendiumSearch.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderCompendium();
    });

    els.polarityChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.polarityFilter = chip.dataset.polarity;
        els.polarityChips.forEach((c) => c.classList.toggle("is-active", c === chip));
        renderCompendium();
      });
    });

    els.suitChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        state.suitFilter = chip.dataset.suit;
        els.suitChips.forEach((c) => c.classList.toggle("is-active", c === chip));
        renderCompendium();
      });
    });

    els.btnResetFilters.addEventListener("click", () => {
      state.searchQuery = "";
      state.polarityFilter = "all";
      state.suitFilter = "all";
      els.compendiumSearch.value = "";
      els.polarityChips.forEach((c) =>
        c.classList.toggle("is-active", c.dataset.polarity === "all")
      );
      els.suitChips.forEach((c) =>
        c.classList.toggle("is-active", c.dataset.suit === "all")
      );
      renderCompendium();
    });

    els.btnCloseCardModal.addEventListener("click", closeCardModal);
    els.btnPrevCard.addEventListener("click", () => stepModalCard(-1));
    els.btnNextCard.addEventListener("click", () => stepModalCard(1));

    els.cardModal.addEventListener("click", (e) => {
      if (e.target === els.cardModal) {
        closeCardModal();
      }
    });

    els.btnOpenGuide.addEventListener("click", () => {
      els.guideModal.showModal();
      els.btnCloseGuide.focus();
    });

    els.btnCloseGuide.addEventListener("click", () => {
      els.guideModal.close();
      els.btnOpenGuide.focus();
    });

    els.guideModal.addEventListener("click", (e) => {
      if (e.target === els.guideModal) {
        els.guideModal.close();
        els.btnOpenGuide.focus();
      }
    });

    document.querySelectorAll(".seo-card-jump").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.cardId);
        if (id) openCardModal(id, btn);
      });
    });
  }

  function init() {
    bindEvents();
    setReadingStage("setup");
    renderCompendium();
    renderHistory();

    const params = new URLSearchParams(global.location.search);
    const sharedCardsParam = params.get("cards");
    if (sharedCardsParam) {
      const parsedIds = sharedCardsParam
        .split(",")
        .map((n) => Number(n.trim()))
        .filter((id, i, arr) => Number.isInteger(id) && cardMap[id] && arr.indexOf(id) === i);
      if ([1, 3, 5, 9].includes(parsedIds.length)) {
        const sharedQuestion = (params.get("q") || "").trim().slice(0, 120);
        dismissSplash("reading");
        restoreRecordToReading({
          spreadCount: parsedIds.length,
          cardIds: parsedIds,
          question: sharedQuestion || "日常靜心指引"
        });
        els.drawQuestionEcho.textContent = sharedQuestion
          ? `朋友分享嘅牌陣：「${sharedQuestion}」`
          : "朋友分享嘅雷諾曼牌陣";
        return;
      }
    }

    const initialView = params.get("view");
    if (initialView && ["reading", "compendium", "records"].includes(initialView)) {
      dismissSplash(initialView);
    }
  }

  init();
})(window);
