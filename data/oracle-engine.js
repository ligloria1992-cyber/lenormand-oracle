/**
 * Contextual Lenormand Question-Answering Engine.
 * Parses the user's specific question (Cantonese / Traditional Chinese / English),
 * synthesizes an explicit direct verdict, and explains every drawn card in direct response
 * to the question and spread position.
 */
(function (global) {
  function parseQuestion(rawQuestion) {
    const raw = (rawQuestion || "").trim();
    const lower = raw.toLowerCase();

    let topic = "general";
    let subIntent = "open";
    let topicLabel = "整體局勢與指引";

    const isLove =
      /愛|情|戀|拍拖|復合|曖昧|分手|婚姻|結婚|老公|老婆|男友|女友|對象|鍾意|鐘意|喜歡|桃花|佢點睇|佢點諗|前任|伴侶|心意|暗戀|追|有冇意思|對我有冇|有冇發展|進一步|我同佢|我哋|一齊/.test(
        lower
      );
    const isCareer =
      /工|轉工|辭職|面試|見工|升職|事業|公司|老闆|上司|同事|職場|創業|offer|job|career|考試|讀書|學業|失業|合約|離職|做唔做到|入唔入到/.test(
        lower
      );
    const isWealth =
      /錢|財|投資|股票|加薪|人工|買樓|賣樓|生意|收入|偏財|財運|回本|賺|蝕|借錢|資金|發達/.test(lower);
    const isHealth = /健康|身體|病|康復|手術|睡眠|壓力|情緒|休養/.test(lower);
    const isTiming = /幾時|幾耐|何時|邊個月|幾日|快唔快/.test(lower);
    const isChoice = /定係|定唔|二選一|揀邊|邊個好|應該.*定/.test(lower);
    const isYesNo =
      /會唔會|好唔好|可唔可以|成唔成|得唔得|應唔應該|是否|能否|有冇|鐘唔鐘意|鍾唔鍾意|賺唔賺|過唔過/.test(
        lower
      );

    if (isLove) {
      topic = "love";
      topicLabel = "感情與關係";
      if (/復合|回頭|搵返|重修|前任|散咗/.test(lower)) {
        subIntent = "reconcile";
      } else if (/點睇|點諗|有冇意思|對我有冇|鍾意|鐘意|喜歡|心意|暗戀|愛唔愛|進一步/.test(lower)) {
        subIntent = "feelings";
      } else if (/結婚|婚姻|求婚|長久|拉埋天窗/.test(lower)) {
        subIntent = "marriage";
      } else {
        subIntent = "love_general";
      }
    } else if (isCareer) {
      topic = "career";
      topicLabel = "工作、事業與學業";
      if (/轉工|辭職|離職|跳槽|新公司|留低|轉唔轉/.test(lower)) {
        subIntent = "job_change";
      } else if (/搵工|面試|見工|offer|錄取|考試|pass|考唔考/.test(lower)) {
        subIntent = "job_hunt";
      } else {
        subIntent = "career_general";
      }
    } else if (isWealth) {
      topic = "wealth";
      topicLabel = "財務、生意與回報";
      subIntent = "wealth_gain";
    } else if (isHealth) {
      topic = "health";
      topicLabel = "身心健康狀態";
      subIntent = "health_general";
    } else if (isChoice) {
      topic = "decision";
      topicLabel = "抉擇與方向比較";
      subIntent = "choice";
    } else if (isTiming) {
      topic = "timing";
      topicLabel = "時間節奏推估";
      subIntent = "timing";
    } else if (isYesNo) {
      topic = "decision";
      topicLabel = "可行性與結果預測";
      subIntent = "yes_no";
    }

    return {
      raw,
      topic,
      subIntent,
      topicLabel,
      isYesNo,
      isTiming,
      isChoice
    };
  }

  function hasCard(drawn, ids) {
    return drawn.some((c) => ids.includes(c.id));
  }

  function listNames(cardsSubset) {
    return cardsSubset.map((c) => `「${c.name}」`).join("、");
  }

  function getRoleTag(slotIndex, spreadCount) {
    if (spreadCount === 1) return "核心直答";
    if (spreadCount === 3) {
      return ["現況源頭", "中間轉折與關鍵", "最終結果走向"][slotIndex] || `位置 ${slotIndex + 1}`;
    }
    if (spreadCount === 5) {
      return (
        ["外在環境與助力", "過去背景", "事情最核心現況", "即將出現嘅變化", "最終落點與建議"][
          slotIndex
        ] || `位置 ${slotIndex + 1}`
      );
    }
    if (spreadCount === 9) {
      return (
        [
          "過去起因",
          "表面現狀",
          "未來走向",
          "潛在影響",
          "全盤核心主軸",
          "外在顯化",
          "內在根基",
          "關鍵行動",
          "最終結果"
        ][slotIndex] || `位置 ${slotIndex + 1}`
      );
    }
    return `位置 ${slotIndex + 1}`;
  }

  /**
   * Produce a clear, direct, question-answering verdict at the top of the reading.
   */
  function buildDirectVerdict(drawn, qCtx, interpretPairFn) {
    if (!drawn || drawn.length === 0) return { headline: "", body: "" };

    const posCards = drawn.filter((c) => c.polarity === "positive");
    const negCards = drawn.filter((c) => c.polarity === "negative");
    const first = drawn[0];
    const last = drawn[drawn.length - 1];
    const center = drawn.length === 9 ? drawn[4] : drawn.length === 5 ? drawn[2] : drawn[Math.floor(drawn.length / 2)];

    let headline = "";
    let verdictDetail = "";

    // 1. Specialized verdict per question intent
    if (qCtx.subIntent === "feelings") {
      const warm = hasCard(drawn, [24, 9, 31, 2, 18, 32, 25]);
      const guarded = hasCard(drawn, [6, 7, 19, 21, 26, 14]);
      const action = hasCard(drawn, [1, 27, 12]);

      if (warm && !guarded) {
        headline = "直答結論：對方心底對你明顯有好感同關注，態度真誠友善。";
      } else if (warm && guarded) {
        headline = "直答結論：對方唔係冇感覺，但心入面有顧慮或有所保留，仲喺度試探觀察。";
      } else if (guarded && !warm) {
        headline = "直答結論：對方目前較有防備心、距離感或心思未明朗，暫時未見主動投入。";
      } else {
        headline = "直答結論：關係處於熟悉互動或觀望階段，對方需要多啲實際接觸先會表態。";
      }

      verdictDetail = action
        ? `牌組入面出現咗訊號牌，代表近期好有機會透過對話或訊息睇清對方態度；焦點落喺「${last.name}」，意味最終關係氣氛會朝「${last.nounPhrase}」發展。`
        : `整體由「${first.name}」反映目前距離，最後落喺「${last.name}」— ${last.advice}`;
    } else if (qCtx.subIntent === "reconcile") {
      const contact = hasCard(drawn, [1, 27, 12, 18, 24, 25, 33]);
      const closure = hasCard(drawn, [8, 10, 21]);
      if (contact && last.polarity !== "negative") {
        headline = "直答結論：有機會重新聯絡甚至修補關係，轉機多數由主動破冰開始。";
      } else if (closure && last.polarity === "negative") {
        headline = "直答結論：舊有相處模式好難直接返轉頭，勉強重來只會重覆同一道關卡。";
      } else {
        headline = "直答結論：未必即刻全面復合，較似先回復聯絡、試探彼此係咪真係有改變。";
      }
      verdictDetail = `起點「${first.name}」點出目前心結所在，關鍵轉折喺「${center.name}」，而結局牌「${last.name}」提醒你：${last.advice}`;
    } else if (qCtx.subIntent === "job_change") {
      const moveGood = hasCard(drawn, [1, 3, 17, 31, 33, 34, 2]);
      const stayOrDelay = hasCard(drawn, [35, 4, 21, 6, 14, 23]);
      if (last.polarity === "positive" && moveGood) {
        headline = "直答結論：整體偏向適合轉變／向外發展，新方向會帶嚟更好發揮空間。";
      } else if (last.polarity === "negative" || (stayOrDelay && !moveGood)) {
        headline = "直答結論：暫時唔建議急住裸辭或盲目轉工，眼前資訊未夠清晰或新環境暗藏磨合壓力。";
      } else {
        headline = "直答結論：可以準備同比較新機會，但要等條件講清楚先好拍板落實。";
      }
      verdictDetail = `目前處境由「${first.name}」反映，核心考驗或關鍵喺「${center.name}」，如果最後走向「${last.name}」— ${last.career}`;
    } else if (qCtx.subIntent === "job_hunt") {
      if (last.polarity === "positive" || hasCard(drawn, [1, 27, 31, 33, 25])) {
        headline = "直答結論：成數偏向樂觀！好快會有消息通知、面試進展或合適機會出現。";
      } else if (negCards.length > posCards.length) {
        headline = "直答結論：過程會比預期反覆或要等耐少少，唔好淨係等單一機會。";
      } else {
        headline = "直答結論：有機會但需要你主動跟進同把握細節，條款／準備工夫係勝負關鍵。";
      }
      verdictDetail = `從「${first.name}」走向「${last.name}」，時間節奏大約係「${last.timing}」，最重要係：${last.advice}`;
    } else if (qCtx.subIntent === "wealth_gain") {
      const rich = hasCard(drawn, [34, 15, 31, 2, 33]);
      const leak = hasCard(drawn, [23, 10, 8, 6, 14]);
      if (rich && !leak) {
        headline = "直答結論：財運與資源流動順暢，有正財收益或回報增長空間。";
      } else if (leak && last.polarity === "negative") {
        headline = "直答結論：今次較容易出現暗中損耗或預期外開支，保守守財比冒進更穩陣。";
      } else {
        headline = "直答結論：有賺取回報嘅機會，但必須睇緊細節同止損位，避免盲目加碼。";
      }
      verdictDetail = `開首「${first.name}」反映目前財務狀態，而「${last.name}」指出最終結果：${last.career}`;
    } else {
      // General / Decision / Yes-No / Timing
      if (qCtx.isTiming) {
        headline = `直答時間節奏：整件事由「${first.name}」推動至「${last.name}」，預期節奏為「${last.timing}」。`;
      } else if (posCards.length > negCards.length && last.polarity !== "negative") {
        headline = qCtx.isYesNo
          ? "直答結論：整體能量偏向肯定同順遂（吉兆佔優），件事可行性高，值得推進。"
          : "直答結論：事情整體朝住正面、有轉機同有成果嘅方向發展。";
      } else if (negCards.length > posCards.length && last.polarity !== "positive") {
        headline = qCtx.isYesNo
          ? "直答結論：現階段阻力同變數偏多，暫時唔建議硬推，先拆解問題再決定。"
          : "直答結論：目前處於需要謹慎應對、先排雷再行動嘅階段。";
      } else {
        headline = "直答結論：局勢處於好壞參半嘅關鍵轉折點，成敗好視乎你點樣選擇同處理細節。";
      }

      if (drawn.length === 1) {
        verdictDetail = `單牌「${first.name}」直接給出答案：${
          qCtx.topic === "love" ? first.love : qCtx.topic === "career" || qCtx.topic === "wealth" ? first.career : first.core
        } 建議做法：${first.advice}`;
      } else {
        const bridge = interpretPairFn ? interpretPairFn(first, last) : "";
        verdictDetail = `牌陣由「${first.name}（${first.nounPhrase}）」開始，經過中間變化，最終落喺「${last.name}（${last.nounPhrase}）」。${
          posCards.length ? `助緣牌喺${listNames(posCards.slice(0, 2))}；` : ""
        }${negCards.length ? `要小心嘅位喺${listNames(negCards.slice(0, 2))}。` : ""}${bridge ? `（頭尾呼應：${bridge}）` : ""}`;
      }
    }

    // Build super-clear Point-Form overview bullets
    const points = [];
    const shortVerdict = headline.replace(/^直答結論：|^直答時間節奏：/, "");
    points.push(`整體回答：${shortVerdict}`);

    if (drawn.length === 1) {
      points.push(`核心焦點：「${first.name}」指向「${first.nounPhrase}」`);
    } else if (drawn.length === 9) {
      points.push(`牌陣脈絡：由「${first.name}」引發 → 中心「${center.name}」主導 → 收束於「${last.name}」`);
    } else {
      const flowNames = drawn.map((c) => `「${c.name}」`).join(" → ");
      points.push(`牌陣脈絡：${flowNames}（由${first.nounPhrase}走向${last.nounPhrase}）`);
    }

    const helpNote = posCards.length ? `助力喺${listNames(posCards.slice(0, 2))}` : "靠自身穩步推進";
    const warnNote = negCards.length ? `，留意${listNames(negCards.slice(0, 2))}嘅變數` : "，整體阻礙較少";
    points.push(`關鍵平衡：${helpNote}${warnNote}`);
    points.push(`最實用行動：${last.advice}（節奏：${last.timing}）`);

    return { headline, body: verdictDetail, points };
  }

  function getPairInsights(drawn, interpretPairFn) {
    if (!drawn || drawn.length <= 1 || !interpretPairFn) return [];
    const pairInsights = [];
    if (drawn.length === 9) {
      pairInsights.push(`【中間時間軸】${interpretPairFn(drawn[3], drawn[4])}`);
      pairInsights.push(`【中間走向】${interpretPairFn(drawn[4], drawn[5])}`);
      pairInsights.push(`【中心縱軸】${interpretPairFn(drawn[1], drawn[4])}`);
      pairInsights.push(`【核心落實】${interpretPairFn(drawn[4], drawn[7])}`);
      pairInsights.push(`【四角總結】${interpretPairFn(drawn[0], drawn[8])}`);
    } else {
      for (let i = 0; i < drawn.length - 1; i += 1) {
        pairInsights.push(interpretPairFn(drawn[i], drawn[i + 1]));
      }
    }
    return pairInsights;
  }

  /**
   * Explain a specific card as a direct answer to the user's question & slot position.
   */
  function explainCardInQuestion(card, slotIndex, spreadCount, qCtx, drawn) {
    const roleTag = getRoleTag(slotIndex, spreadCount);
    const hasQ = Boolean(qCtx && qCtx.raw);
    const nextCard = drawn && slotIndex < drawn.length - 1 ? drawn[slotIndex + 1] : null;
    const prevCard = drawn && slotIndex > 0 ? drawn[slotIndex - 1] : null;

    let specificMeaning = card.core;
    if (qCtx.topic === "love") {
      specificMeaning = card.love;
    } else if (qCtx.topic === "career" || qCtx.topic === "wealth") {
      specificMeaning = card.career;
    }

    let intentAngle = "";
    if (qCtx.subIntent === "feelings") {
      if (slotIndex === 0) {
        intentAngle = `反映對方目前心態或兩人表面相處模式：${card.love}`;
      } else if (slotIndex === spreadCount - 1) {
        intentAngle = `顯示對方之後對你會採取咩態度或呢段曖昧嘅去向：${card.love}`;
      } else {
        intentAngle = `點出佢心入面真正顧慮或者推動關係嘅力量：${card.love}`;
      }
    } else if (qCtx.subIntent === "reconcile") {
      intentAngle =
        card.polarity === "positive"
          ? `對復合屬於正面信號（${card.nounPhrase}）：${card.love}`
          : card.polarity === "negative"
            ? `提醒復合路上會遇到嘅心結或現實阻礙（${card.nounPhrase}）：${card.love}`
            : `屬於轉折互動訊號：${card.love}`;
    } else if (qCtx.subIntent === "job_change") {
      if (slotIndex === 0) {
        intentAngle = `代表你目前份工嘅真實處境同想轉工嘅原因：${card.career}`;
      } else if (slotIndex === spreadCount - 1) {
        intentAngle = `預示如果作出轉變或落實決定後嘅結果：${card.career}`;
      } else {
        intentAngle = `提醒你喺「留定走」之間要衡量嘅關鍵因素：${card.career}`;
      }
    } else if (qCtx.subIntent === "job_hunt") {
      intentAngle = `對應搵工／面試進度：${card.career}（節奏：${card.timing}）`;
    } else if (qCtx.subIntent === "wealth_gain") {
      intentAngle = `對應錢財、回報與風險控制：${card.career}`;
    } else {
      intentAngle = specificMeaning;
    }

    let relationCue = "";
    if (nextCard) {
      relationCue = ` 跟住佢後面係「${nextCard.name}」，令呢份能量${nextCard.modifierPhrase}。`;
    } else if (prevCard) {
      relationCue = ` 承接前面「${prevCard.name}」，將事情帶入「${card.nounPhrase}」嘅狀態。`;
    }

    if (!hasQ) {
      return `喺【${roleTag}】抽出「${card.name}」：${intentAngle}${relationCue}`;
    }

    return `對應你問嘅「${qCtx.raw}」，喺【${roleTag}】見到「${card.name}」：${intentAngle}${relationCue}`;
  }

  /**
   * Build complete reading notes + copyable AI follow-up prompt.
   */
  function buildCopyablePrompt(drawn, qCtx, positions, interpretPairFn) {
    const qLine = qCtx.raw || "整體近期運勢與建議";
    const verdict = buildDirectVerdict(drawn, qCtx, interpretPairFn);
    const pairInsights = getPairInsights(drawn, interpretPairFn);

    const cardLines = drawn
      .map(
        (c, i) =>
          `${i + 1}. 【${positions[i] || `位置${i + 1}`}】${String(c.id).padStart(2, "0")} ${c.name}（${c.fr}｜${c.suitLabel}｜${c.polarityLabel}）`
      )
      .join("\n");

    const pointLines = verdict.points.map((pt) => `• ${pt}`).join("\n");

    const detailLines = drawn
      .map((c, i) => {
        const exp = explainCardInQuestion(c, i, drawn.length, qCtx, drawn);
        return `${i + 1}. 【${positions[i] || `位置${i + 1}`}】${String(c.id).padStart(2, "0")} ${c.name}\n   解讀：${exp}\n   行動建議：${c.advice}`;
      })
      .join("\n\n");

    const pairSection =
      pairInsights.length > 0
        ? `\n\n【雙牌組合聯想】\n${pairInsights.map((p) => `• ${p}`).join("\n")}`
        : "";

    return `【瑪麗・雷諾曼｜綜合解牌筆記】
問題：${qLine}（焦點：${qCtx.topicLabel}）

【抽出牌陣（${drawn.length} 張）】
${cardLines}

【重點快讀（Point Form）】
${pointLines}

【詳細結論】
${verdict.headline}
${verdict.body}${pairSection}

【逐張對應解讀】
${detailLines}

---
（如想貼畀 AI 進一步追問）請根據以上雷諾曼牌陣同綜合解牌筆記，結合我嘅問題「${qLine}」再作更深入分析同具體下一步建議。`;
  }

  global.LenormandOracle = {
    parseQuestion,
    buildDirectVerdict,
    getPairInsights,
    explainCardInQuestion,
    buildCopyablePrompt
  };
})(window);
