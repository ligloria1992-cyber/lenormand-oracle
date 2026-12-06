/**
 * Natural Browser Voice Narration Engine.
 * Prioritizes neural / natural Cantonese (zh-HK) and Traditional Chinese (zh-TW) voices,
 * splits speech into natural phrasing chunks, and gently ducks background music while speaking.
 */
(function (global) {
  let isWebSpeechActive = false;
  let webSpeechQueue = [];
  let webSpeechCanceled = false;
  let activeDuckCallback = null;

  function setDucking(ducked) {
    if (typeof activeDuckCallback === "function") {
      activeDuckCallback(ducked);
    }
  }

  function stopAllVoice() {
    webSpeechCanceled = true;
    webSpeechQueue = [];
    isWebSpeechActive = false;

    if (global.speechSynthesis) {
      global.speechSynthesis.cancel();
    }
    setDucking(false);
  }

  /**
   * Build a warm, conversational Cantonese spoken script with gentle pacing pauses.
   */
  function buildSpokenScript(drawn, qCtx, positions, verdict, pairInsights, explainFn) {
    const parts = [];
    if (qCtx && qCtx.raw) {
      parts.push(`你今次想問嘅問題係：${qCtx.raw}。`);
    } else {
      parts.push("今次為你進行整體能量指引解牌。");
    }

    const cardNames = drawn.map((c, idx) => `第${idx + 1}張，${c.name}`).join("、");
    parts.push(`我哋抽出嘅牌分別係：${cardNames}。`);

    if (verdict && verdict.headline) {
      parts.push(verdict.headline.replace(/[「」]/g, ""));
    }
    if (verdict && verdict.body) {
      parts.push(verdict.body.replace(/[「」]/g, ""));
    }

    if (pairInsights && pairInsights.length > 0) {
      parts.push("至於牌與牌之間嘅互動：");
      pairInsights.forEach((p) => {
        parts.push(p.replace(/[【】「」＋]/g, " "));
      });
    }

    drawn.forEach((card, idx) => {
      const posName = positions[idx] || `第${idx + 1}張`;
      const rawExp = explainFn(card, idx, drawn.length, qCtx, drawn);
      const cleanExp = rawExp.replace(/^【[^】]+】/, "").replace(/[【】「」]/g, "");
      const adv =
        global.LenormandOracle && typeof global.LenormandOracle.getCardAdvice === "function"
          ? global.LenormandOracle.getCardAdvice(card, qCtx)
          : card.advice;
      parts.push(`喺${posName}嘅${card.name}，${cleanExp} 建議你：${adv}`);
    });

    parts.push("以上就係今次雷諾曼牌陣嘅講解，希望幫到你搵到心安同清晰方向。");
    return parts.join("\n");
  }

  function scoreChineseVoice(v) {
    const lang = (v.lang || "").toLowerCase();
    const name = (v.name || "").toLowerCase();

    if (name.includes("danny") || name.includes("daniel")) return -1;

    let score = 0;
    if (lang.includes("zh-hk") || lang.includes("yue")) score += 100;
    else if (lang.includes("zh-tw")) score += 70;
    else if (lang.includes("zh")) score += 40;
    else return -1;

    if (name.includes("tracy")) score += 80;
    if (name.includes("natural") || name.includes("neural") || name.includes("online")) score += 50;
    if (name.includes("hiumaan") || name.includes("hiugaai")) score += 30;
    if (name.includes("google")) score += 25;
    return score;
  }

  function getChineseVoices() {
    if (!global.speechSynthesis) return [];
    const ranked = (global.speechSynthesis.getVoices() || [])
      .map((v) => ({ voice: v, score: scoreChineseVoice(v) }))
      .filter((item) => item.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.voice);

    const tracyOnly = ranked.filter((v) => (v.name || "").toLowerCase().includes("tracy"));
    return tracyOnly.length > 0 ? tracyOnly : ranked;
  }

  function splitSpeechChunks(text) {
    const cleaned = String(text || "")
      .replace(/[#*`•【】]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const rawSegments = cleaned.split(/(?<=[。？！；\n])/);
    const chunks = [];
    let buffer = "";

    rawSegments.forEach((seg) => {
      const s = seg.trim();
      if (!s) return;
      if ((buffer + s).length > 85 && buffer.length > 0) {
        chunks.push(buffer);
        buffer = s;
      } else {
        buffer += (buffer ? " " : "") + s;
      }
    });
    if (buffer) chunks.push(buffer);
    return chunks;
  }

  function speakWithWebSpeech(text, options) {
    const opts = options || {};
    stopAllVoice();

    if (!global.speechSynthesis) {
      if (opts.onError) opts.onError("此瀏覽器暫不支援內建語音朗讀功能。");
      return;
    }

    activeDuckCallback = opts.onDuckMusic || null;
    const chunks = splitSpeechChunks(text);
    if (chunks.length === 0) return;

    webSpeechCanceled = false;
    isWebSpeechActive = true;
    webSpeechQueue = chunks.slice();
    setDucking(true);
    if (opts.onStart) opts.onStart();

    const voices = getChineseVoices();
    const chosenVoice =
      (opts.voiceURI && voices.find((v) => v.voiceURI === opts.voiceURI)) || voices[0] || null;
    const rate = opts.rate || 0.92;

    const speakNext = () => {
      if (webSpeechCanceled || webSpeechQueue.length === 0) {
        isWebSpeechActive = false;
        setDucking(false);
        if (!webSpeechCanceled && opts.onEnd) opts.onEnd();
        return;
      }

      const nextText = webSpeechQueue.shift();
      const utter = new SpeechSynthesisUtterance(nextText);
      if (chosenVoice) {
        utter.voice = chosenVoice;
        utter.lang = chosenVoice.lang;
      } else {
        utter.lang = "zh-HK";
      }
      utter.rate = rate;
      utter.pitch = 0.98;

      utter.onend = () => {
        if (!webSpeechCanceled) {
          setTimeout(speakNext, 120);
        }
      };
      utter.onerror = () => {
        if (!webSpeechCanceled) speakNext();
      };

      global.speechSynthesis.speak(utter);
    };

    speakNext();
  }

  global.LenormandVoice = {
    getChineseVoices,
    buildSpokenScript,
    speakWithWebSpeech,
    stopAllVoice,
    isSpeaking: () => isWebSpeechActive
  };
})(window);
