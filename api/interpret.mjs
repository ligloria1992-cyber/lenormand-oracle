/**
 * Vercel Node.js Function: /api/interpret
 * Uses Google Gemini (default: gemini-3.5-flash-lite) to synthesize a coherent,
 * deeply contextual, plain Hong Kong Cantonese Petit Lenormand reading.
 *
 * Environment Variables (configure in Vercel Dashboard -> Settings -> Environment Variables):
 * - GEMINI_API_KEY (required)
 * - GEMINI_MODEL   (optional, default: "gemini-3.5-flash-lite")
 */

const DEFAULT_MODEL = "gemini-3.5-flash-lite";

const SYSTEM_INSTRUCTION = `你係「瑪麗・雷諾曼神諭室」嘅資深小雷諾曼（Petit Lenormand）解牌師，亦係一位溫暖、細心、講嘢好有條理同好貼地嘅香港朋友。

【核心解牌原則——必須嚴格遵守】
1. 緊扣用戶原問題：每段分析、每張牌、每句建議都必須直接回應「用戶問緊嗰件事」，唔可以背牌義百科或者講空泛套話。
2. 牌與牌之間必須連貫成一個故事：
   - 傳統小雷諾曼【無正逆位】，重點係將相鄰牌連成句子（前一張係主題／起因，後一張係修飾／發展／結果）。
   - 1 張牌：直截了當回答核心關鍵與即時做法。
   - 3 張牌：將第 1 → 2 → 3 張串成一條連貫故事線（點開始 → 點轉折 → 最後點收尾），並交代頭尾牌點樣呼應。
   - 5 張十字陣：第 3 張（中心）係核心現實，第 2 → 3 → 4 張係時間脈絡，第 1 張（上方）係外在／想法影響，第 5 張（下方）係根基同最實際落腳點。
   - 9 張九宮格（3×3）：第 5 張（正中）係核心，中間橫排（4-5-6）係主線進展，中間直排（2-5-8）係表象去到實際行動，四角（1-3-7-9）交代整體氣氛，全部融合成一個完整故事。
3. 鎖定問題領域：
   - 如果用戶問愛情／曖昧／復合／另一半：就算抽到「魚」「熊」「狐狸」「錨」「高塔」，都要完全由感情相處、心意、互動自由度、安全感角度解讀，絕對唔可以無端端講理財、股票或轉工。
   - 如果用戶問事業／轉工／財運／人生方向／心靈療癒，亦全部緊貼該情境解讀。
4. 人物牌（28 男人 / 29 女人）：必須直接結合佢前後相鄰嘅牌，具體講出當事人嘅心態同行動，絕對唔可以講「要睇佢隔離張牌」呢類廢話。
5. 人性化香港廣東話白話：
   - 用自然、真誠、溫柔而實在嘅香港繁體廣東話口語書寫（例如「佢其實唔係冇感覺，只係⋯⋯」「呢個位唔使急住逼對方表態」）。
   - 嚴禁生硬術語或空泛詞彙（例如「能量疊加」「宇宙顯化」「頭尾呼應模板」「深層根基」「中心縱軸」）。
   - 語氣尊重、有同理心、唔嚇人、唔宿命論，就算有警示牌都要講清楚點樣避坑同保護自己。`;

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    points: {
      type: "ARRAY",
      description: "4 點簡潔易明嘅重點快讀（廣東話白話）：1.一句話直接回答問題 2.成副牌連貫走勢 3.順暢位與要留意嘅位 4.最實用下一步建議同時間感",
      items: { type: "STRING" }
    },
    headline: {
      type: "STRING",
      description: "以「直白結論：」開頭嘅一句最清晰核心回答，直接回應問題。"
    },
    story: {
      type: "STRING",
      description: "一段約 130 至 240 字嘅連貫白話故事解讀，將所有抽出嘅牌自然串聯起來，直接回應問題嘅來龍去脈、對方／局勢心態及實際建議。"
    },
    pairings: {
      type: "ARRAY",
      description: "相鄰牌之間針對今次問題嘅連貫互動解讀（每條格式：牌A ＋ 牌B：白話解釋；1張牌可回傳空陣列）。",
      items: { type: "STRING" }
    },
    cards: {
      type: "ARRAY",
      description: "逐張牌對應問題與前後牌脈絡嘅解讀，順序與數量必須與輸入嘅牌完全一致。",
      items: {
        type: "OBJECT",
        properties: {
          cardId: { type: "INTEGER" },
          interpretation: {
            type: "STRING",
            description: "2 至 3 句連貫白話，說明呢張牌喺呢個位置點直接回應問題，並自然承接前後牌。"
          },
          advice: {
            type: "STRING",
            description: "1 句完全貼合呢條問題嘅具體實際建議。"
          }
        },
        required: ["cardId", "interpretation", "advice"]
      }
    }
  },
  required: ["points", "headline", "story", "pairings", "cards"]
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export async function GET() {
  const configured = Boolean((process.env.GEMINI_API_KEY || "").trim());
  return jsonResponse({
    ok: true,
    configured,
    model: (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim()
  });
}

export async function POST(request) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return jsonResponse(
      { ok: false, reason: "missing_key", error: "GEMINI_API_KEY is not configured on Vercel." },
      503
    );
  }

  let body;
  try {
    body = await request.json();
  } catch (err) {
    console.error("[/api/interpret] Invalid JSON body:", err);
    return jsonResponse({ ok: false, reason: "bad_request", error: "Invalid JSON payload." }, 400);
  }

  const rawQuestion = String(body?.question || "").trim().slice(0, 200);
  const topicLabel = String(body?.topicLabel || "整體方向與指引").trim().slice(0, 40);
  const spreadCount = Number(body?.spreadCount) || 0;
  const drawn = Array.isArray(body?.cards) ? body.cards.slice(0, 9) : [];

  if (drawn.length === 0 || ![1, 3, 5, 9].includes(drawn.length)) {
    return jsonResponse(
      { ok: false, reason: "bad_request", error: "Expected 1, 3, 5, or 9 drawn cards." },
      400
    );
  }

  const spreadNameMap = {
    1: "每日一牌（1 張）",
    3: "三牌故事線（3 張：1→2→3 連貫發展）",
    5: "五牌十字陣（5 張：1上方外在影響、2左過去、3中心核心、4右即將發展、5下方根基建議）",
    9: "九宮格全景（9 張 3×3：中心第5張為核心，橫排4-5-6為主線，直排2-5-8為表象至行動，四角1-3-7-9為大局氣氛）"
  };

  const cardLines = drawn
    .map((c, idx) => {
      const pos = String(c.position || `第 ${idx + 1} 位`).slice(0, 30);
      const id = Number(c.id) || idx + 1;
      const name = String(c.name || "").slice(0, 20);
      const polarity = String(c.polarityLabel || "").slice(0, 12);
      const keywords = Array.isArray(c.keywords) ? c.keywords.slice(0, 5).join("、") : "";
      const timing = String(c.timing || "").slice(0, 40);
      return `${idx + 1}. 位置【${pos}】｜編號 ${String(id).padStart(2, "0")} ${name}（${polarity}｜關鍵字：${keywords}｜時間節奏參考：${timing}）`;
    })
    .join("\n");

  const userPrompt = `【問卜者問題】
${rawQuestion ? `「${rawQuestion}」` : "（未指定具體問題，請針對近期整體方向、心靈療癒與生活重點作連貫指引）"}

【問題焦點領域】
${topicLabel}

【使用牌陣】
${spreadNameMap[spreadCount] || `${drawn.length} 張牌陣`}

【抽出牌組（依順序）】
${cardLines}

請嚴格按照小雷諾曼相鄰串聯法則，用自然、溫暖、完全貼地嘅香港廣東話白話，直接回答問卜者上面條問題。確保牌與牌之間故事連貫，唔好當獨立單張硬砌，並嚴格按 JSON 格式輸出。`;

  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }]
          }
        ],
        generationConfig: {
          temperature: 0.72,
          topP: 0.9,
          maxOutputTokens: 2048,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA
        }
      }),
      signal: AbortSignal.timeout(25000)
    });

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => "");
      console.error(`[/api/interpret] Gemini HTTP ${upstream.status}:`, errText.slice(0, 500));
      return jsonResponse(
        { ok: false, reason: "upstream_error", error: `Gemini API returned HTTP ${upstream.status}` },
        502
      );
    }

    const data = await upstream.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      console.error("[/api/interpret] Empty Gemini candidate:", JSON.stringify(data).slice(0, 500));
      return jsonResponse({ ok: false, reason: "empty_response", error: "Empty model response." }, 502);
    }

    const parsed = JSON.parse(rawText);
    if (!parsed || !parsed.headline || !parsed.story || !Array.isArray(parsed.cards)) {
      console.error("[/api/interpret] Incomplete structured JSON:", rawText.slice(0, 500));
      return jsonResponse({ ok: false, reason: "invalid_schema", error: "Incomplete JSON fields." }, 502);
    }

    return jsonResponse({
      ok: true,
      model,
      reading: parsed
    });
  } catch (err) {
    console.error("[/api/interpret] Request failed:", err);
    return jsonResponse(
      { ok: false, reason: "network_error", error: "Failed to contact Gemini API." },
      504
    );
  }
}
