/**
 * Plain-Language Contextual Lenormand Question-Answering Engine.
 * Turns card spreads into clear, direct, everyday Hong Kong Cantonese guidance
 * without abstract jargon—especially tailored for love, career, and life choices.
 */
(function (global) {
  function parseQuestion(rawQuestion) {
    const raw = (rawQuestion || "").trim();
    const lower = raw.toLowerCase();

    let topic = "general";
    let subIntent = "open";
    let topicLabel = "整體方向與提醒";

    const isLove =
      /愛|爰情|情|戀|拍拖|復合|曖昧|分手|婚姻|結婚|老公|老婆|男友|女友|另一半|對象|鍾意|鐘意|喜歡|桃花|姻緣|脫單|單身|佢點睇|佢點諗|前任|伴侶|心意|暗戀|追|有冇意思|對我有冇|有冇發展|有冇緣|進一步|我同佢|我哋|一齊|冷戰|鬧交|第三者|適唔適合/.test(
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
      /會唔會|好唔好|可唔可以|成唔成|得唔得|應唔應該|是否|能否|有冇|鐘唔鐘意|鍾唔鍾意|賺唔賺|過唔過|適唔適合/.test(
        lower
      );

    if (isLove) {
      topic = "love";
      topicLabel = "愛情與關係";
      if (/復合|回頭|搵返|重修|前任|散咗/.test(lower)) {
        subIntent = "reconcile";
      } else if (/單身|脫單|桃花|姻緣|新戀情|有冇對象|幾時拍拖|遇到另一半/.test(lower)) {
        subIntent = "singles_romance";
      } else if (/點睇|點諗|有冇意思|對我有冇|鍾意|鐘意|喜歡|心意|暗戀|愛唔愛|進一步/.test(lower)) {
        subIntent = "feelings";
      } else if (/結婚|婚姻|求婚|長久|拉埋天窗|有冇結果|行落去/.test(lower)) {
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
      topicLabel = "財務與收入";
      subIntent = "wealth_gain";
    } else if (isHealth) {
      topic = "health";
      topicLabel = "身心健康";
      subIntent = "health_general";
    } else if (isChoice) {
      topic = "decision";
      topicLabel = "選擇比較";
      subIntent = "choice";
    } else if (isTiming) {
      topic = "timing";
      topicLabel = "時間節奏";
      subIntent = "timing";
    } else if (isYesNo) {
      topic = "decision";
      topicLabel = "可行性與結果";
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

  function getCue(card, topic) {
    if (!card) return "";
    if (global.LenormandData && typeof global.LenormandData.getPlainCue === "function") {
      return global.LenormandData.getPlainCue(card, topic);
    }
    return card.keywords ? card.keywords.slice(0, 2).join("、") : card.name;
  }

  function getCardAdvice(card, qCtx) {
    if (!card) return "";
    const topic = qCtx && qCtx.topic ? qCtx.topic : "general";
    if (global.LenormandData && typeof global.LenormandData.getCardAdvice === "function") {
      return global.LenormandData.getCardAdvice(card, topic);
    }
    return card.advice;
  }

  function getRoleTag(slotIndex, spreadCount) {
    if (spreadCount === 1) return "今日直答重點";
    if (spreadCount === 3) {
      return ["而家情況", "中間關鍵", "最後結果"][slotIndex] || `第 ${slotIndex + 1} 張`;
    }
    if (spreadCount === 5) {
      return (
        ["外界影響因素", "之前背景", "而家最核心情況", "好快會發生嘅轉變", "最終結果與建議"][
          slotIndex
        ] || `第 ${slotIndex + 1} 張`
      );
    }
    if (spreadCount === 9) {
      return (
        [
          "過去原因",
          "眼前表面情況",
          "接下來走向",
          "暗中影響因素",
          "全盤最重要核心",
          "對方或外界態度",
          "你內心真實想法",
          "最有效做法",
          "最終結果"
        ][slotIndex] || `第 ${slotIndex + 1} 張`
      );
    }
    return `第 ${slotIndex + 1} 張`;
  }

  /**
   * Produce a clear, plain-spoken verdict at the top of the reading.
   */
  function buildDirectVerdict(drawn, qCtx, interpretPairFn) {
    if (!drawn || drawn.length === 0) return { headline: "", body: "", points: [] };

    const posCards = drawn.filter((c) => c.polarity === "positive");
    const negCards = drawn.filter((c) => c.polarity === "negative");
    const first = drawn[0];
    const last = drawn[drawn.length - 1];
    const center =
      drawn.length === 9
        ? drawn[4]
        : drawn.length === 5
          ? drawn[2]
          : drawn[Math.floor(drawn.length / 2)];

    const firstCue = getCue(first, qCtx.topic);
    const centerCue = getCue(center, qCtx.topic);
    const lastCue = getCue(last, qCtx.topic);
    const finalAdvice = getCardAdvice(last, qCtx);

    let headline = "";
    let verdictDetail = "";

    if (qCtx.subIntent === "feelings") {
      const warm = hasCard(drawn, [24, 9, 31, 2, 18, 32, 25]);
      const guarded = hasCard(drawn, [6, 7, 19, 21, 26, 14]);
      const action = hasCard(drawn, [1, 27, 12]);

      if (warm && !guarded) {
        headline = "直白結論：對方心底對你有好感，態度算真誠同想親近。";
      } else if (warm && guarded) {
        headline = "直白結論：對方對你有感覺，但仲有啲猶豫或顧慮，喺度觀察你。";
      } else if (guarded && !warm) {
        headline = "直白結論：對方暫時仲有防備或者未睇透自己心意，未見主動行前。";
      } else {
        headline = "直白結論：對方仲處於認識同磨合階段，需要多啲相處傾計先會更確定。";
      }

      if (drawn.length === 1) {
        verdictDetail = `單牌「${first.name}」講得好直接：${first.love} 下一步建議：${finalAdvice}`;
      } else {
        verdictDetail = action
          ? `牌組入面有聯絡訊號，近期好有機會靠傾計或傳訊睇清對方想法。由「${first.name}（${firstCue}）」走到最後「${last.name}（${lastCue}）」，建議你：${finalAdvice}`
          : `而家相處重點喺「${firstCue}」，最後「${last.name}」顯示氣氛會走向「${lastCue}」。建議：${finalAdvice}`;
      }
    } else if (qCtx.subIntent === "reconcile") {
      const contact = hasCard(drawn, [1, 27, 12, 18, 24, 25, 33]);
      const closure = hasCard(drawn, [8, 10, 21]);
      if (contact && last.polarity !== "negative") {
        headline = "直白結論：有機會重新聯絡甚至修補關係，通常由主動破冰開始。";
      } else if (closure && last.polarity === "negative") {
        headline = "直白結論：舊模式比較難直接返轉頭，勉強重來只會再遇到同一個問題。";
      } else {
        headline = "直白結論：未必即刻完全復合，比較似先恢復聯絡、試探大家係咪真係有改變。";
      }
      verdictDetail =
        drawn.length === 1
          ? `「${first.name}」指向：${first.love} 建議：${finalAdvice}`
          : `起點係「${firstCue}」，中間關鍵喺「${centerCue}」，最後落喺「${last.name}（${lastCue}）」。做法上：${finalAdvice}`;
    } else if (qCtx.subIntent === "singles_romance") {
      const incoming = hasCard(drawn, [1, 2, 9, 13, 17, 20, 24, 31]);
      if (incoming && last.polarity !== "negative") {
        headline = "直白結論：桃花機會正在走近，保持開放社交好快有機會遇到心動對象。";
      } else if (negCards.length > posCards.length) {
        headline = "直白結論：新緣分未算好急，反而要先放下舊心結或者睇清邊啲人唔適合自己。";
      } else {
        headline = "直白結論：有機會透過朋友聚會或日常互動識到新朋友，先由自然相處開始。";
      }
      verdictDetail =
        drawn.length === 1
          ? `「${first.name}」提醒你：${first.love} 建議：${finalAdvice}`
          : `開頭狀態係「${firstCue}」，最後走向「${last.name}（${lastCue}）」，預計時間感約「${last.timing}」。最重要係：${finalAdvice}`;
    } else if (qCtx.subIntent === "marriage" || qCtx.subIntent === "love_general") {
      if (posCards.length > negCards.length && last.polarity !== "negative") {
        headline =
          qCtx.subIntent === "marriage"
            ? "直白結論：段感情底氣幾穩，只要保持誠實溝通，有機會慢慢走向長遠承諾。"
            : "直白結論：段感情整體走向正面，順住自然互動就有機會拉近距離。";
      } else if (negCards.length > posCards.length && last.polarity !== "positive") {
        headline = "直白結論：段感情而家阻力或心結比較多，唔好急住推進，要先處理好相處問題。";
      } else {
        headline = "直白結論：感情好壞參半，對方心意或相處仲有磨合位，結果好睇你哋點溝通。";
      }

      if (drawn.length === 1) {
        verdictDetail = `抽到「${first.name}」：${first.love} 建議你：${finalAdvice}`;
      } else {
        const helpPart = posCards.length ? `順暢位喺${listNames(posCards.slice(0, 2))}` : "";
        const warnPart = negCards.length ? `要留意${listNames(negCards.slice(0, 2))}帶來嘅磨擦或誤會` : "";
        const middleNote = [helpPart, warnPart].filter(Boolean).join("；");
        verdictDetail = `由目前嘅「${firstCue}」開始，最後走向「${last.name}（${lastCue}）」。${
          middleNote ? `${middleNote}。` : ""
        }建議做法：${finalAdvice}`;
      }
    } else if (qCtx.subIntent === "job_change") {
      const moveGood = hasCard(drawn, [1, 3, 17, 31, 33, 34, 2]);
      const stayOrDelay = hasCard(drawn, [35, 4, 21, 6, 14, 23]);
      if (last.polarity === "positive" && moveGood) {
        headline = "直白結論：整體偏向適合轉工或向外試新機會，新方向會有更好發揮。";
      } else if (last.polarity === "negative" || (stayOrDelay && !moveGood)) {
        headline = "直白結論：暫時唔建議急住裸辭或盲目轉工，眼前條件未夠清楚，穩住先再揀。";
      } else {
        headline = "直白結論：可以睇住新機會同比較條件，等 offer 同細節落實晒先決定。";
      }
      verdictDetail = `眼前情況係「${firstCue}」，中間要衡量「${centerCue}」，最後走向「${last.name}（${lastCue}）」。建議：${finalAdvice}`;
    } else if (qCtx.subIntent === "job_hunt") {
      if (last.polarity === "positive" || hasCard(drawn, [1, 27, 31, 33, 25])) {
        headline = "直白結論：機會幾樂觀！好快會有消息通知、面試進展或合適 offer。";
      } else if (negCards.length > posCards.length) {
        headline = "直白結論：過程可能會比預期耐少少或有反覆，記得多投幾份唔好淨係等一個機會。";
      } else {
        headline = "直白結論：有機會成事，但要靠你主動跟進同準備充足，細節會影響結果。";
      }
      verdictDetail = `由「${firstCue}」走到「${last.name}（${lastCue}）」，時間大約係「${last.timing}」。最重要：${finalAdvice}`;
    } else if (qCtx.subIntent === "wealth_gain") {
      const rich = hasCard(drawn, [34, 15, 31, 2, 33]);
      const leak = hasCard(drawn, [23, 10, 8, 6, 14]);
      if (rich && !leak) {
        headline = "直白結論：財運整體順暢，有正財收益或合理回報空間。";
      } else if (leak && last.polarity === "negative") {
        headline = "直白結論：今次較容易有額外使費或判斷誤差，守財同保守啲會穩陣好多。";
      } else {
        headline = "直白結論：有賺錢機會，但要睇清楚風險同止蝕位，唔好貪快加碼。";
      }
      verdictDetail = `目前財務重點係「${firstCue}」，最後去到「${last.name}（${lastCue}）」。建議：${finalAdvice}`;
    } else {
      if (qCtx.isTiming) {
        headline = `直白回答：事情由「${firstCue}」推進到「${lastCue}」，時間大約係「${last.timing}」。`;
      } else if (posCards.length > negCards.length && last.polarity !== "negative") {
        headline = qCtx.isYesNo
          ? "直白結論：整體偏向順利同可行，值得照住計劃行前一步。"
          : "直白結論：事情整體向緊正面、有轉機同有成果嘅方向發展。";
      } else if (negCards.length > posCards.length && last.polarity !== "positive") {
        headline = qCtx.isYesNo
          ? "直白結論：而家阻力同變數較多，暫時唔好硬推，先處理問題再決定。"
          : "直白結論：呢段時間需要先放慢睇清楚阻礙，拆掂問題先再行動。";
      } else {
        headline = "直白結論：情況好壞參半，最後成唔成事好視乎你點處理眼前細節。";
      }

      if (drawn.length === 1) {
        verdictDetail = `單牌「${first.name}」講明：${
          qCtx.topic === "love"
            ? first.love
            : qCtx.topic === "career" || qCtx.topic === "wealth"
              ? first.career
              : first.core
        } 建議做法：${finalAdvice}`;
      } else {
        const helpPart = posCards.length ? `幫到你嘅牌有${listNames(posCards.slice(0, 2))}` : "";
        const warnPart = negCards.length ? `要注意${listNames(negCards.slice(0, 2))}帶來嘅變數` : "";
        const balanceLine = [helpPart, warnPart].filter(Boolean).join("；");
        verdictDetail = `整件事由「${firstCue}」開始，最後落喺「${last.name}（${lastCue}）」。${
          balanceLine ? `${balanceLine}。` : ""
        }實用建議：${finalAdvice}`;
      }
    }

    const points = [];
    const shortVerdict = headline.replace(/^直白結論：|^直白回答：/, "");
    points.push(`一句話結論：${shortVerdict}`);

    if (drawn.length === 1) {
      points.push(`牌面重點：「${first.name}」代表「${firstCue}」`);
    } else if (drawn.length === 9) {
      points.push(`事情走勢：由「${firstCue}」開始 → 核心係「${centerCue}」 → 最後走到「${lastCue}」`);
    } else {
      const flowCues = drawn.map((c) => `「${c.name}（${getCue(c, qCtx.topic)}）」`).join(" → ");
      points.push(`事情走勢：${flowCues}`);
    }

    const helpNote = posCards.length
      ? `順暢加分喺${listNames(posCards.slice(0, 2))}`
      : "靠你自己穩住節奏最穩陣";
    const warnNote = negCards.length
      ? `；要避開／留意${listNames(negCards.slice(0, 2))}`
      : "；整體阻力唔大";
    points.push(`重點提醒：${helpNote}${warnNote}`);
    points.push(`建議做法：${finalAdvice}（時間感：${last.timing}）`);

    return { headline, body: verdictDetail, points };
  }

  function getPairInsights(drawn, interpretPairFn, topic) {
    if (!drawn || drawn.length <= 1 || !interpretPairFn) return [];
    const pairInsights = [];
    if (drawn.length === 9) {
      pairInsights.push(`【過去點影響而家】${interpretPairFn(drawn[3], drawn[4], topic)}`);
      pairInsights.push(`【核心點走向結果】${interpretPairFn(drawn[4], drawn[5], topic)}`);
      pairInsights.push(`【表面同核心關聯】${interpretPairFn(drawn[1], drawn[4], topic)}`);
      pairInsights.push(`【行動點帶出結果】${interpretPairFn(drawn[4], drawn[7], topic)}`);
      pairInsights.push(`【由頭到尾總結】${interpretPairFn(drawn[0], drawn[8], topic)}`);
    } else {
      for (let i = 0; i < drawn.length - 1; i += 1) {
        pairInsights.push(interpretPairFn(drawn[i], drawn[i + 1], topic));
      }
    }
    return pairInsights;
  }

  /**
   * Explain one drawn card in short, plain Cantonese tailored to the slot & question.
   */
  function explainCardInQuestion(card, slotIndex, spreadCount, qCtx, drawn) {
    const roleTag = getRoleTag(slotIndex, spreadCount);

    if ((card.id === 28 || card.id === 29) && Array.isArray(drawn) && drawn.length > 1) {
      const prevCard = slotIndex > 0 ? drawn[slotIndex - 1] : null;
      const nextCard = slotIndex < drawn.length - 1 ? drawn[slotIndex + 1] : null;
      const neighborCue = [prevCard, nextCard]
        .filter(Boolean)
        .map((c) => `「${c.name}（${getCue(c, qCtx.topic)}）」`)
        .join("同");
      const personRole = card.id === 28 ? "男方" : "女方";
      if (qCtx.topic === "love") {
        return `【${roleTag}｜${card.name}】代表關係入面${personRole}此刻心態同表現；連住旁邊嘅${neighborCue}去睇，佢而家最重要嘅感受正正圍繞呢兩樣嘢。`;
      }
      return `【${roleTag}｜${card.name}】代表關鍵${personRole}人物，旁邊連住${neighborCue}，顯示佢此刻想法同做法正受呢件事帶動。`;
    }

    let specificMeaning = card.core;
    if (qCtx.topic === "love") {
      specificMeaning = card.love;
    } else if (qCtx.topic === "career" || qCtx.topic === "wealth") {
      specificMeaning = card.career;
    }

    let opener = "";
    if (qCtx.subIntent === "feelings") {
      if (slotIndex === 0) {
        opener = `【${roleTag}｜${card.name}】顯示對方而家表面態度或距離感：${card.love}`;
      } else if (slotIndex === spreadCount - 1) {
        opener = `【${roleTag}｜${card.name}】顯示呢段感情接下來點發展：${card.love}`;
      } else {
        opener = `【${roleTag}｜${card.name}】講出對方心入面真正顧慮或者推進關鍵：${card.love}`;
      }
    } else if (qCtx.subIntent === "reconcile") {
      opener =
        card.polarity === "positive"
          ? `【${roleTag}｜${card.name}】對修補關係算好消息：${card.love}`
          : card.polarity === "negative"
            ? `【${roleTag}｜${card.name}】提醒復合前要留意呢個關卡：${card.love}`
            : `【${roleTag}｜${card.name}】反映之後大家點重新聯絡同互動：${card.love}`;
    } else if (qCtx.subIntent === "singles_romance") {
      opener = `【${roleTag}｜${card.name}】講緊你新緣分同遇見對象機會：${card.love}`;
    } else if (qCtx.topic === "love") {
      opener = `【${roleTag}｜${card.name}】喺感情上指：${card.love}`;
    } else if (qCtx.subIntent === "job_change") {
      if (slotIndex === 0) {
        opener = `【${roleTag}｜${card.name}】反映你而家份工嘅處境：${card.career}`;
      } else if (slotIndex === spreadCount - 1) {
        opener = `【${roleTag}｜${card.name}】顯示轉工或決定之後嘅結果：${card.career}`;
      } else {
        opener = `【${roleTag}｜${card.name}】提醒「留定走」要睇緊呢一點：${card.career}`;
      }
    } else if (qCtx.subIntent === "job_hunt") {
      opener = `【${roleTag}｜${card.name}】對應搵工／面試進度：${card.career}`;
    } else if (qCtx.subIntent === "wealth_gain") {
      opener = `【${roleTag}｜${card.name}】對應收入與財務狀況：${card.career}`;
    } else {
      opener = `【${roleTag}｜${card.name}】呢個位重點係：${specificMeaning}`;
    }

    let polarityTail = "";
    if (card.polarity === "positive") {
      polarityTail = "（加分順暢位，可以放心把握。）";
    } else if (card.polarity === "negative") {
      polarityTail = "（提醒位：留意避開或者先傾清楚，唔好硬撞。）";
    }

    return `${opener}${polarityTail}`;
  }

  /**
   * Build complete plain-language reading notes + copyable AI follow-up prompt.
   */
  function buildCopyablePrompt(drawn, qCtx, positions, interpretPairFn) {
    const qLine = qCtx.raw || "整體近期運勢與建議";
    const verdict = buildDirectVerdict(drawn, qCtx, interpretPairFn);
    const pairInsights = getPairInsights(drawn, interpretPairFn, qCtx.topic);

    const cardLines = drawn
      .map(
        (c, i) =>
          `${i + 1}. 【${positions[i] || `第 ${i + 1} 張`}】${String(c.id).padStart(2, "0")} ${c.name}（${c.fr}｜${c.polarityLabel}）`
      )
      .join("\n");

    const pointLines = verdict.points.map((pt) => `• ${pt}`).join("\n");

    const detailLines = drawn
      .map((c, i) => {
        const exp = explainCardInQuestion(c, i, drawn.length, qCtx, drawn);
        return `${i + 1}. ${exp}\n   行動建議：${getCardAdvice(c, qCtx)}`;
      })
      .join("\n\n");

    const pairSection =
      pairInsights.length > 0
        ? `\n\n【白話雙牌串聯解讀】\n${pairInsights.map((p) => `• ${p}`).join("\n")}`
        : "";

    return `【瑪麗・雷諾曼｜白話解牌筆記】
問題：${qLine}（焦點：${qCtx.topicLabel}）

【抽出牌陣（${drawn.length} 張）】
${cardLines}

【重點快讀（一眼睇明）】
${pointLines}

【詳細直答】
${verdict.headline}
${verdict.body}${pairSection}

【逐張白話解讀】
${detailLines}

---
（如想貼畀 AI 進一步追問）請用簡單易明嘅廣東話白話，結合上面牌陣同我嘅問題「${qLine}」，再講清楚對方想法／事情發展同具體下一步建議。`;
  }

  global.LenormandOracle = {
    parseQuestion,
    getCardAdvice,
    buildDirectVerdict,
    getPairInsights,
    explainCardInQuestion,
    buildCopyablePrompt
  };
})(window);
