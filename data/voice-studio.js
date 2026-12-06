/**
 * Voice Narration & Optional Google AI Studio (Gemini) Deep Reading + TTS Engine.
 * - Zero-config mode: uses browser Web Speech API (prioritizing zh-HK / zh-TW) with chunked queue
 *   so long readings never cut off, plus automatic background music ducking.
 * - Google AI Studio mode: uses user-supplied Gemini API key (stored strictly in browser localStorage)
 *   to generate a bespoke Cantonese reading via gemini-2.5-flash and natural voice audio via
 *   gemini-2.5-flash-preview-tts (with automatic PCM->WAV wrapping & Web Speech fallback).
 */
(function (global) {
  const API_KEY_STORAGE = "lenormand_gemini_api_key_v1";
  const VOICE_PREF_STORAGE = "lenormand_gemini_voice_v1";

  let currentAudio = null;
  let currentAudioUrl = null;
  let isWebSpeechActive = false;
  let webSpeechQueue = [];
  let webSpeechCanceled = false;
  let activeDuckCallback = null;

  function getSavedApiKey() {
    try {
      return global.localStorage.getItem(API_KEY_STORAGE) || "";
    } catch {
      return "";
    }
  }

  function saveApiKey(key) {
    try {
      const trimmed = (key || "").trim();
      if (trimmed) {
        global.localStorage.setItem(API_KEY_STORAGE, trimmed);
      } else {
        global.localStorage.removeItem(API_KEY_STORAGE);
      }
    } catch {
      // Ignore storage errors
    }
  }

  function getSavedVoice() {
    try {
      return global.localStorage.getItem(VOICE_PREF_STORAGE) || "Aoede";
    } catch {
      return "Aoede";
    }
  }

  function saveVoice(voiceName) {
    try {
      global.localStorage.setItem(VOICE_PREF_STORAGE, voiceName || "Aoede");
    } catch {
      // Ignore storage errors
    }
  }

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

    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }

    if (currentAudioUrl) {
      URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = null;
    }

    setDucking(false);
  }

  /**
   * Build a warm, natural spoken script from the local reading analysis.
   */
  function buildSpokenScript(drawn, qCtx, positions, verdict, pairInsights, explainFn) {
    const parts = [];
    if (qCtx && qCtx.raw) {
      parts.push(`你今次想問嘅問題係：${qCtx.raw}。`);
    } else {
      parts.push("今次為你進行整體能量指引解牌。");
    }

    const cardNames = drawn.map((c, idx) => `第${idx + 1}張${c.name}`).join("、");
    parts.push(`抽出嘅牌分別係：${cardNames}。`);

    if (verdict && verdict.headline) {
      parts.push(verdict.headline.replace(/[「」]/g, ""));
    }
    if (verdict && verdict.body) {
      parts.push(verdict.body.replace(/[「」]/g, ""));
    }

    if (pairInsights && pairInsights.length > 0) {
      parts.push("牌與牌之間嘅組合互動係：");
      pairInsights.forEach((p) => {
        parts.push(p.replace(/[【】「」＋]/g, " "));
      });
    }

    drawn.forEach((card, idx) => {
      const posName = positions[idx] || `第${idx + 1}位`;
      const exp = explainFn(card, idx, drawn.length, qCtx, drawn);
      parts.push(`關於${posName}嘅${card.name}：${exp.replace(/[【】「」]/g, "")} 建議：${card.advice}`);
    });

    parts.push("以上就係今次雷諾曼牌陣嘅語音講解，希望幫到你搵到清晰方向。");
    return parts.join("\n");
  }

  function pickBestChineseVoice() {
    if (!global.speechSynthesis) return null;
    const voices = global.speechSynthesis.getVoices() || [];
    const priorities = ["zh-hk", "yue", "zh-tw", "zh-cn", "zh"];
    for (const tag of priorities) {
      const found = voices.find((v) => (v.lang || "").toLowerCase().includes(tag));
      if (found) return found;
    }
    return null;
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
      if ((buffer + s).length > 90 && buffer.length > 0) {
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

    const voice = pickBestChineseVoice();
    const rate = opts.rate || 0.96;

    const speakNext = () => {
      if (webSpeechCanceled || webSpeechQueue.length === 0) {
        isWebSpeechActive = false;
        setDucking(false);
        if (!webSpeechCanceled && opts.onEnd) opts.onEnd();
        return;
      }

      const nextText = webSpeechQueue.shift();
      const utter = new SpeechSynthesisUtterance(nextText);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = "zh-HK";
      }
      utter.rate = rate;
      utter.pitch = 1.0;

      utter.onend = () => {
        if (!webSpeechCanceled) speakNext();
      };
      utter.onerror = () => {
        if (!webSpeechCanceled) speakNext();
      };

      global.speechSynthesis.speak(utter);
    };

    speakNext();
  }

  /**
   * Wrap raw 16-bit PCM bytes (returned by Gemini TTS audio/L16) into a playable WAV Blob.
   */
  function wrapPcmAsWav(pcmBytes, sampleRate) {
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
    const blockAlign = (numChannels * bitsPerSample) / 8;
    const dataSize = pcmBytes.length;

    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    function writeAscii(offset, str) {
      for (let i = 0; i < str.length; i += 1) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeAscii(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeAscii(8, "WAVE");
    writeAscii(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    writeAscii(36, "data");
    view.setUint32(40, dataSize, true);

    new Uint8Array(buffer, 44).set(pcmBytes);
    return new Blob([buffer], { type: "audio/wav" });
  }

  function decodeBase64ToUint8(base64) {
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  async function generateGeminiTextReading(apiKey, drawn, qCtx, positions) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const qLine = qCtx && qCtx.raw ? qCtx.raw : "目前整體生活與近期能量指引";
    const cardsSummary = drawn
      .map(
        (c, i) =>
          `${i + 1}. 【${positions[i] || `位置${i + 1}`}】${String(c.id).padStart(2, "0")} ${c.name}（${c.fr}｜${c.suitLabel}｜${c.polarityLabel}｜關鍵字：${c.keywords.join("、")}）`
      )
      .join("\n");

    const prompt = `你是一位溫柔、務實、擅長傳統小雷諾曼（Petit Lenormand）雙牌串聯讀法嘅香港占卜師。
請用自然親切嘅香港繁體中文／廣東話書面語，直接針對問卜者嘅問題作詳盡而有條理嘅解答（唔好空泛套話，唔好講「正逆位」因為雷諾曼無逆位）。

【問卜者問題】
${qLine}

【抽出牌陣（${drawn.length} 張）】
${cardsSummary}

請按以下結構回答（總字數約 280–420 字，方便直接朗讀聆聽）：
1. 重點快讀（3 點 Point Form，先直答結論同吉凶傾向）
2. 牌陣串聯講解（逐張對應佢個問題，講清前後牌點樣互動）
3. 最實用嘅下一步行動建議`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7 }
      })
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Gemini API 錯誤 (${res.status})`);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Google AI Studio 未有返回解牌文字。");
    return text.trim();
  }

  async function generateGeminiSpeechBlob(apiKey, textToSpeak, voiceName) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const spokenPrompt = `請以溫柔平靜、似深夜電台說書人一樣自然流暢嘅語氣朗讀以下內容：\n\n${textToSpeak}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: spokenPrompt }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voiceName || "Aoede"
              }
            }
          }
        }
      })
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Gemini TTS 錯誤 (${res.status})`);
    }

    const data = await res.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const audioPart = parts.find((p) => p.inlineData && p.inlineData.data);
    if (!audioPart) {
      throw new Error("Gemini TTS 未返回音訊資料。");
    }

    const mime = (audioPart.inlineData.mimeType || "audio/L16;rate=24000").toLowerCase();
    const bytes = decodeBase64ToUint8(audioPart.inlineData.data);

    if (mime.includes("l16") || mime.includes("pcm")) {
      const rateMatch = mime.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      return wrapPcmAsWav(bytes, sampleRate);
    }

    return new Blob([bytes], { type: mime });
  }

  async function runGeminiReadingAndVoice(options) {
    const {
      apiKey,
      voiceName,
      drawn,
      qCtx,
      positions,
      rate,
      onStatus,
      onTextReady,
      onAudioStart,
      onAudioEnd,
      onDuckMusic,
      onError
    } = options;

    stopAllVoice();
    activeDuckCallback = onDuckMusic || null;

    try {
      if (onStatus) onStatus("正在連線 Google AI Studio 生成專屬解牌...");
      const aiText = await generateGeminiTextReading(apiKey, drawn, qCtx, positions);
      if (onTextReady) onTextReady(aiText);

      if (onStatus) onStatus("正在以 Google AI Studio 合成溫柔語音...");
      try {
        const audioBlob = await generateGeminiSpeechBlob(apiKey, aiText, voiceName);
        currentAudioUrl = URL.createObjectURL(audioBlob);
        currentAudio = new Audio(currentAudioUrl);
        setDucking(true);
        if (onAudioStart) onAudioStart("gemini-tts");

        currentAudio.onended = () => {
          setDucking(false);
          if (onAudioEnd) onAudioEnd();
        };
        currentAudio.onerror = () => {
          setDucking(false);
          if (onAudioEnd) onAudioEnd();
        };

        await currentAudio.play();
        if (onStatus) onStatus("正在播放 Google AI Studio 專屬語音講解");
      } catch (ttsErr) {
        // Fallback gracefully to browser Web Speech API if TTS model isn't enabled on key
        if (onStatus) {
          onStatus(`AI 語音暫不可用（${ttsErr.message}），改用瀏覽器語音朗讀 AI 解牌內容`);
        }
        speakWithWebSpeech(aiText, {
          rate: rate || 0.96,
          onDuckMusic,
          onStart: () => {
            if (onAudioStart) onAudioStart("web-speech");
          },
          onEnd: onAudioEnd,
          onError
        });
      }
    } catch (err) {
      setDucking(false);
      if (onError) onError(err.message || "Google AI Studio 請求失敗");
    }
  }

  global.LenormandVoice = {
    getSavedApiKey,
    saveApiKey,
    getSavedVoice,
    saveVoice,
    buildSpokenScript,
    speakWithWebSpeech,
    runGeminiReadingAndVoice,
    stopAllVoice,
    isSpeaking: () => isWebSpeechActive || Boolean(currentAudio && !currentAudio.paused)
  };
})(window);
