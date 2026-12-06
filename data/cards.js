/**
 * Complete 36 Petit Lenormand deck dataset & pair combination engine.
 * Traditional playing-card pips follow the classic 19th-century European standard.
 */
(function (global) {
  const CARDS = [
    {
      id: 1,
      name: "騎士",
      en: "The Rider",
      rank: "9",
      suit: "hearts",
      suitLabel: "♥ 紅心9",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["消息", "訪客", "快速行動", "新機會", "奔馳"],
      nounPhrase: "新消息或即將展開嘅行動",
      modifierPhrase: "快速到來、帶動進展",
      core: "騎士代表好快就會嚟到你身邊嘅消息、訪客或者新動向。事情唔會再原地踏步，能量係向前衝、充滿活力同即時性。",
      love: "有新桃花出現、對方主動聯絡你，或者曖昧關係迎來突破性約會；已經有伴侶嘅話，代表兩人會有新鮮計劃或短途出遊。",
      career: "工作上會有新項目通知、面試好消息或者需要即刻處理嘅任務，適合主動出擊，把握先機。",
      advice: "唔好猶豫太耐，收到訊號就即刻回應同配合節奏。",
      timing: "極快，通常指幾日內或好短期內。",
      pairings: [
        { target: 2, meaning: "好運嘅消息好快送到，會有意外驚喜。" },
        { target: 24, meaning: "心儀對象主動示好，或者令人心動嘅消息。" },
        { target: 27, meaning: "正式文件、電郵或書面通知即將抵達。" }
      ]
    },
    {
      id: 2,
      name: "四葉草",
      en: "The Clover",
      rank: "6",
      suit: "diamonds",
      suitLabel: "♦ 方塊6",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["小確幸", "意外好運", "短暫機會", "輕鬆", "轉機"],
      nounPhrase: "一份意外嘅小好運同轉機",
      modifierPhrase: "輕鬆化解、帶嚟驚喜好運",
      core: "四葉草象徵突如其來嘅幸運、短暫但開心嘅時刻，或者令原本緊張嘅局面突然鬆綁。佢唔係大富大貴，而係啱啱好幫到你一把嘅好彩數。",
      love: "輕鬆愉快嘅約會、互相試探中嘅小甜蜜，或者誤會突然化解，氣氛回暖。",
      career: "臨時出現嘅好機會、抽獎或偏財運、貴人順手幫忙，令工作比預期順利。",
      advice: "保持樂觀同彈性，見到好機會要即刻伸手接住，因為四葉草嘅運氣有時效性。",
      timing: "2 日至 2 星期內，短暫而即時。",
      pairings: [
        { target: 34, meaning: "意外小財、獎金或者順順利利嘅收入。" },
        { target: 21, meaning: "阻礙終於見到鬆動同突破嘅機會。" },
        { target: 31, meaning: "雙倍好運加持，事半功倍、滿載而歸。" }
      ]
    },
    {
      id: 3,
      name: "船",
      en: "The Ship",
      rank: "10",
      suit: "spades",
      suitLabel: "♠ 黑桃10",
      polarity: "neutral",
      polarityLabel: "中性",
      keywords: ["遠行", "海外", "貿易", "探索", "距離"],
      nounPhrase: "一段遠行、跨界或長線探索",
      modifierPhrase: "走向更遠地方、需要耐性航行",
      core: "船代表離開熟悉環境、跨國或跨地域聯繫、商業貿易，亦象徵心入面想望向遠方、追求更大世界嘅渴望。",
      love: "異地戀、旅行結識緣分，或者關係正處於需要拉開少少距離去睇清方向嘅階段。",
      career: "適合拓展海外市場、跨部門合作、出差或者轉向全新跑道發展。",
      advice: "唔好被眼前小框框困住，放大格局，容許事情用時間慢慢航行到彼岸。",
      timing: "數星期至數月，視乎航程長短。",
      pairings: [
        { target: 4, meaning: "搬屋、移民，或者從遠方返屋企。" },
        { target: 34, meaning: "跨境貿易、海外業務帶來豐厚回報。" },
        { target: 35, meaning: "長途旅程平安抵達，終於安定落嚟。" }
      ]
    },
    {
      id: 4,
      name: "房子",
      en: "The House",
      rank: "K",
      suit: "hearts",
      suitLabel: "♥ 紅心K",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["家庭", "居所", "安全感", "根基", "私人空間"],
      nounPhrase: "家庭、居所或內心安全感",
      modifierPhrase: "安穩落地、圍繞屋企同根基",
      core: "房子象徵屋企、家人、房地產，以及令你覺得安心、受保護嘅生活根基。所有同私人生活、家居同歸屬感有關嘅事都歸佢管。",
      love: "關係走向穩定同居或見家長，彼此相處像家人一樣溫暖踏實。",
      career: "適合居家辦公、家族生意、地產相關事務，或者喺現有公司建立穩固位置。",
      advice: "先安頓好自己嘅生活空間同屋企人關係，穩固根基自然行得更遠。",
      timing: "長期、穩定，通常數月以上。",
      pairings: [
        { target: 17, meaning: "搬屋、裝修或者家庭成員有新變動。" },
        { target: 30, meaning: "和諧安寧嘅家庭生活，長輩帶來祝福。" },
        { target: 25, meaning: "買樓簽約、成家立室或長期承諾。" }
      ]
    },
    {
      id: 5,
      name: "樹",
      en: "The Tree",
      rank: "7",
      suit: "hearts",
      suitLabel: "♥ 紅心7",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["健康", "成長", "耐心", "根源", "生命力"],
      nounPhrase: "健康狀況或需要慢慢培養嘅根基",
      modifierPhrase: "緩慢但穩健生長、長遠發展",
      core: "樹代表身體健康、生命能量、家族淵源，以及需要時間慢慢扎根成長嘅事。佢提醒你唔好急於一時，真正有生命力嘅嘢係急唔嚟。",
      love: "細水長流嘅感情、靈魂層面嘅連結，或者一段需要耐心經營同包容嘅關係。",
      career: "長期事業佈局、醫療保健或自然相關行業，適合深耕專業，慢慢累積成績。",
      advice: "留意身體休息同作息節奏，用長遠眼光去種植你想要嘅未來。",
      timing: "緩慢，約 9 個月至 1 年以上。",
      pairings: [
        { target: 23, meaning: "體力消耗或慢性疲勞，要多注意睡眠同壓力。" },
        { target: 31, meaning: "精力充沛、康復順利，充滿生命力。" },
        { target: 24, meaning: "深厚長久、紮根心底嘅真誠感情。" }
      ]
    },
    {
      id: 6,
      name: "雲",
      en: "The Clouds",
      rank: "K",
      suit: "clubs",
      suitLabel: "♣ 梅花K",
      polarity: "negative",
      polarityLabel: "警示",
      keywords: ["困惑", "迷茫", "誤會", "不確定", "暫時陰霾"],
      nounPhrase: "眼前嘅迷霧、疑慮同未明朗局勢",
      modifierPhrase: "帶嚟混亂、睇唔清真相",
      core: "雲象徵一時睇唔清方向嘅困惑、溝通誤會、心情煩躁或者隱藏嘅疑慮。不過雲總會散，重點係唔好喺大霧之中亂作決定。",
      love: "猜疑、忽冷忽熱、或者對方有嘢未講清楚，令你心煩意亂。",
      career: "指示唔清晰、政策隨時變動，或者資訊唔完整，暫時唔適合貿然簽約。",
      advice: "等迷霧散開先行動，主動核實資料，唔好自己腦補最壞情況。",
      timing: "短暫過渡期，陰霾通常會慢慢消散。",
      pairings: [
        { target: 31, meaning: "雲開見日，誤會澄清、答案終於明朗。" },
        { target: 26, meaning: "隱瞞得更深嘅秘密，或者仲未公開嘅資訊。" },
        { target: 22, meaning: "心情猶豫不決，睇唔清邊條路先啱。" }
      ]
    },
    {
      id: 7,
      name: "蛇",
      en: "The Snake",
      rank: "Q",
      suit: "clubs",
      suitLabel: "♣ 梅花Q",
      polarity: "negative",
      polarityLabel: "警示",
      keywords: ["迂迴", "誘惑", "嫉妒", "複雜", "警覺智慧"],
      nounPhrase: "曲折嘅路、潛在算計或複雜人物",
      modifierPhrase: "兜大圈、暗藏心機或需要防備",
      core: "蛇提醒你事情唔會直線進行，可能有人背後有小動作、嫉妒或者表面一套背後一套；同時蛇亦代表高度直覺同懂得自我保護嘅智慧。",
      love: "出現第三者或曖昧試探、妒忌心作祟，又或者雙方都有所保留，唔夠坦白。",
      career: "辦公室政治、競爭對手暗中搶客、合約條文有細節陷阱，需要逐行睇清楚。",
      advice: "保持冷靜同敏銳觀察，唔好輕易將底牌全盤托出，行多步睇清真假。",
      timing: "反覆迂迴，進度比預期慢。",
      pairings: [
        { target: 14, meaning: "雙重警號，提防有人刻意欺騙或設局。" },
        { target: 25, meaning: "複雜或拉鋸嘅合作關係，條款要格外小心。" },
        { target: 33, meaning: "憑智慧拆解難題，識破表面假象。" }
      ]
    },
    {
      id: 8,
      name: "棺材",
      en: "The Coffin",
      rank: "9",
      suit: "diamonds",
      suitLabel: "♦ 方塊9",
      polarity: "negative",
      polarityLabel: "轉折",
      keywords: ["結束", "告別", "停滯", "轉化", "重生"],
      nounPhrase: "一個階段嘅正式結束與徹底轉化",
      modifierPhrase: "畫上句號、令舊模式停止",
      core: "棺材雖然望落嚴肅，但核心意思係「徹底結束一個舊階段」。有時係失落或疲憊，但亦係清理空間、準備迎接下一章嘅必經過程。",
      love: "一段消耗關係走到盡頭，或者舊有相處模式必須結束，先可以重新開始。",
      career: "項目完結、離職轉行，或者舊方法已經行唔通，需要果斷放手。",
      advice: "唔好再挽留已經失去生命力嘅嘢，畀自己時間哀悼同休息，然後翻開新一頁。",
      timing: "停滯期或終點，之後會有新週期。",
      pairings: [
        { target: 13, meaning: "舊事徹底結束後，迎來全新開始。" },
        { target: 31, meaning: "黑暗過去，否極泰來，重拾力量。" },
        { target: 34, meaning: "財務損失或某個收入來源終止，要重新規劃。" }
      ]
    },
    {
      id: 9,
      name: "花束",
      en: "The Bouquet",
      rank: "Q",
      suit: "spades",
      suitLabel: "♠ 黑桃Q",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["禮物", "讚美", "魅力", "幸福", "社交邀請"],
      nounPhrase: "一份禮物、讚賞或美好邀請",
      modifierPhrase: "令人欣喜、充滿美感同善意",
      core: "花束係三十六張牌入面最令人開心嘅祝福牌之一，象徵收到禮物、被人欣賞、受邀出席聚會，或者事情發展得比想像中優雅愉快。",
      love: "浪漫告白、收到花或貼心禮物、外貌吸引力大增，相處充滿甜言蜜語。",
      career: "工作表現獲得公開讚賞、收到好 Offer、創意設計類工作特別順利。",
      advice: "大方接受別人嘅善意同讚美，亦可以用微笑同禮貌為自己打開好人緣。",
      timing: "好快出現，氣氛明朗愉快。",
      pairings: [
        { target: 27, meaning: "喜帖、邀請函、或者充滿好消息嘅祝賀信。" },
        { target: 24, meaning: "熱烈追求、充滿儀式感嘅浪漫愛意。" },
        { target: 20, meaning: "精彩開心嘅派對、婚禮或社交場合。" }
      ]
    },
    {
      id: 10,
      name: "鐮刀",
      en: "The Scythe",
      rank: "J",
      suit: "diamonds",
      suitLabel: "♦ 方塊J",
      polarity: "negative",
      polarityLabel: "警示",
      keywords: ["突變", "決斷", "切割", "收割", "警覺"],
      nounPhrase: "一個果斷切割或突發轉折",
      modifierPhrase: "突然斬斷、快刀斬亂麻",
      core: "鐮刀代表突然發生嘅轉折、毫不含糊嘅決定，或者收割過去付出嘅成果。佢有危險同割捨嘅一面，但同時亦係幫你斬斷拖泥帶水嘅利器。",
      love: "突然爭吵分手，或者你終於下定決心斬斷唔健康嘅糾纏。",
      career: "突如其來嘅裁員或變動，亦可以代表迅速落實決定、完成收尾並收割成績。",
      advice: "保持警覺，面對已經腐壞或者阻住你前進嘅事，要學會果斷說不。",
      timing: "突然、即時發生。",
      pairings: [
        { target: 34, meaning: "突發開支要留意，或者迅速收割一筆收益。" },
        { target: 25, meaning: "合約解除、取消協議，或者一刀切斷承諾。" },
        { target: 21, meaning: "一舉擊破阻礙，果斷跨過難關。" }
      ]
    },
    {
      id: 11,
      name: "鞭子",
      en: "The Whip",
      rank: "J",
      suit: "clubs",
      suitLabel: "♣ 梅花J",
      polarity: "negative",
      polarityLabel: "警示",
      keywords: ["爭執", "反覆", "衝突", "熱情", "鍛鍊"],
      nounPhrase: "反覆摩擦、爭論或高強度驅動",
      modifierPhrase: "反覆發生、帶火藥味或強烈張力",
      core: "鞭子代表口角爭執、內心反覆自責，或者一件事重複出現令你覺得疲累。不過喺身體或感情層面，佢亦可以象徵強烈吸引力、運動鍛鍊同自律訓練。",
      love: "為咗同一件事不斷拗撬、溝通充滿火藥味；同時亦代表強烈身體吸引力同激情。",
      career: "工作節奏極急、不斷修改重複做、團隊意見不合，需要做好情緒管理。",
      advice: "避免喺情緒上頭時講出傷人嘅說話，將多餘精力轉化為運動或專注打磨技能。",
      timing: "重複出現、緊湊。",
      pairings: [
        { target: 12, meaning: "連珠炮發嘅爭吵、唇槍舌劍或流言是非。" },
        { target: 24, meaning: "愛恨交織、充滿激情但又容易有摩擦嘅感情。" },
        { target: 14, meaning: "職場上嘅嚴苛審查或者與人針鋒相對。" }
      ]
    },
    {
      id: 12,
      name: "鳥",
      en: "The Birds",
      rank: "7",
      suit: "diamonds",
      suitLabel: "♦ 方塊7",
      polarity: "neutral",
      polarityLabel: "中性",
      keywords: ["溝通", "對話", "八卦", "輕微焦慮", "成雙"],
      nounPhrase: "頻繁對話、傾談與交流訊息",
      modifierPhrase: "嘰嘰喳喳、引起討論或小緊張",
      core: "鳥代表日常傾偈、電話聯絡、會議、八卦消息，以及心頭上少少忐忑不安。因為一對鳥成雙成對，佢亦常常意味住「兩個人傾緊嘢」或「一對」。",
      love: "頻繁傳訊息煲電話粥、曖昧聊天，或者情侶間需要坐低好好傾一傾。",
      career: "密集開會、面試對話、社交媒體討論度高，要留意職場閒言閒語。",
      advice: "講多過聽容易失焦，重要決定前唔好淨係聽八卦，要自己求證。",
      timing: "幾日內，節奏輕快。",
      pairings: [
        { target: 27, meaning: "一來一回嘅短訊、電郵或頻繁溝通。" },
        { target: 18, meaning: "同好朋友徹夜長談，傾訴心事。" },
        { target: 30, meaning: "年長伴侶或平靜溫和嘅雙人對話。" }
      ]
    },
    {
      id: 13,
      name: "小孩",
      en: "The Child",
      rank: "J",
      suit: "spades",
      suitLabel: "♠ 黑桃J",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["新開始", "純真", "好奇", "小規模", "年輕"],
      nounPhrase: "一個全新開始或單純無邪嘅萌芽",
      modifierPhrase: "細小、新鮮、充滿好奇同潛力",
      core: "小孩代表全新起點、小規模嘗試、真誠純樸嘅態度，或者同小朋友、年輕人有關嘅事務。佢係一張充滿希望但仲未成熟嘅牌。",
      love: "新戀情萌芽、相處天真可愛、唔計較太多，亦可以指生育或子女話題。",
      career: "新企劃起步、初創嘗試、做新手學習新技能，由細做起最安全。",
      advice: "用初心同好奇心去試新事物，唔好一開始就求完美或背負太大壓力。",
      timing: "起步初期，一切剛剛開始。",
      pairings: [
        { target: 17, meaning: "懷孕消息，或者迎來全新生活階段。" },
        { target: 26, meaning: "學習新知識、入學進修或者新課程。" },
        { target: 2, meaning: "無心插柳嘅小幸運，單純就開心。" }
      ]
    },
    {
      id: 14,
      name: "狐狸",
      en: "The Fox",
      rank: "9",
      suit: "clubs",
      suitLabel: "♣ 梅花9",
      polarity: "negative",
      polarityLabel: "警示",
      keywords: ["精明", "職場", "防備", "欺瞞", "謀生"],
      nounPhrase: "職場角力、精打細算或潛在誤導",
      modifierPhrase: "充滿心計、需要醒目應對",
      core: "狐狸係傳統上代表「工作與謀生」，同時亦警示你要提防欺騙、假承諾或過度算計。面對複雜環境，你需要比平時更醒目、唔好太天真。",
      love: "對方可能未完全講真話、別有用心，或者大家互相試探計較得失。",
      career: "極度典型嘅工作牌：你要靠專業策略同靈活手腕去爭取利益，但小心同事搶功。",
      advice: "害人之心不可有，防人之心不可無；睇清楚條件同動機再答應。",
      timing: "需要觀察一陣，切忌心急輕信。",
      pairings: [
        { target: 18, meaning: "表面扮朋友，實際可能另有企圖，小心分辨真假。" },
        { target: 27, meaning: "條文有漏洞嘅文件或帶有誤導性嘅訊息。" },
        { target: 35, meaning: "穩定但競爭激烈嘅工作崗位，靠醒目站穩陣腳。" }
      ]
    },
    {
      id: 15,
      name: "熊",
      en: "The Bear",
      rank: "10",
      suit: "clubs",
      suitLabel: "♣ 梅花10",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["力量", "財富", "上司", "保護", "主導權"],
      nounPhrase: "強大力量、財務實力或有權威嘅人",
      modifierPhrase: "強勢主導、厚實穩重",
      core: "熊象徵力量、金錢管理、資源雄厚嘅靠山、母親或上司老闆。佢代表你有足夠底氣保護自己，但亦要留意會唔會太強勢或控制欲過高。",
      love: "強大但保護欲強嘅伴侶，要注意彼此空間，唔好變成過度控制。",
      career: "大老闆、高層支持、資金調度、投資理財，適合展現領導力同談判籌碼。",
      advice: "善用你手中嘅資源同底氣，穩住陣腳，但對身邊人保持柔軟。",
      timing: "紮實穩健，由實力推動。",
      pairings: [
        { target: 34, meaning: "雄厚財力、大筆資金流動或財務大幅增長。" },
        { target: 19, meaning: "大機構、銀行、政府高層或強大權威機構。" },
        { target: 24, meaning: "熱烈又充滿佔有欲與保護感嘅愛情。" }
      ]
    },
    {
      id: 16,
      name: "星星",
      en: "The Stars",
      rank: "6",
      suit: "hearts",
      suitLabel: "♥ 紅心6",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["希望", "靈感", "指引", "理想", "名聲"],
      nounPhrase: "清晰指引、希望光芒與理想願景",
      modifierPhrase: "充滿靈感、走向光明方向",
      core: "星星係黑夜中指引旅人嘅北極星，象徵希望、創意靈感、精神寄託，以及網路、占星、大眾知名度。當你迷惘時見到星星，代表方向無錯。",
      love: "夢想中嘅戀愛感覺、精神共鳴極高，彼此對未來有共同憧憬。",
      career: "適合藝術創作、科技網路、品牌推廣，容易得到好口碑同明確規劃。",
      advice: "相信你心入面嘅理想同直覺，按部就班規劃步驟，願望正喺路上。",
      timing: "需要夜間或靜心沉澱後逐步顯現。",
      pairings: [
        { target: 32, meaning: "絕佳直覺同藝術靈感，浪漫又受歡迎。" },
        { target: 33, meaning: "你搵到真正令夢想成真嘅關鍵方法。" },
        { target: 3, meaning: "目標明確嘅長遠航程，滿懷希望出發。" }
      ]
    },
    {
      id: 17,
      name: "鸛",
      en: "The Stork",
      rank: "Q",
      suit: "hearts",
      suitLabel: "♥ 紅心Q",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["改變", "搬遷", "升級", "進步", "新階段"],
      nounPhrase: "一場正向嘅改變、遷移或狀態升級",
      modifierPhrase: "帶嚟改善、向前推進轉變",
      core: "鸛鳥隨著季節遷徙，象徵生活即將出現良性轉變——可能係搬屋、轉工、關係升級，或者整個氣場由停滯變返流動。",
      love: "關係步入下一階段（拍拖、同居、結婚或生兒育女），氣氛明顯改善。",
      career: "升職、轉去更好環境、改變工作流程後效率大增。",
      advice: "唔好抗拒變化，主動整理好行李同心態，迎接更好嘅位置。",
      timing: "季節更替或數星期至數月內。",
      pairings: [
        { target: 4, meaning: "搬新屋、裝修翻新或者家庭環境變好。" },
        { target: 13, meaning: "好典型嘅懷孕徵兆，或全新生活章節。" },
        { target: 3, meaning: "去外地生活、出國發展或跨城調職。" }
      ]
    },
    {
      id: 18,
      name: "狗",
      en: "The Dog",
      rank: "10",
      suit: "hearts",
      suitLabel: "♥ 紅心10",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["忠誠", "朋友", "信任", "陪伴", "義氣"],
      nounPhrase: "值得信賴嘅朋友與忠誠支持",
      modifierPhrase: "忠心可靠、真誠相伴",
      core: "狗代表真朋友、忠誠嘅夥伴、無條件嘅支持同長期信任。無論愛情定事業，有呢張牌喺度，就代表你身邊有可以依靠嘅人。",
      love: "由朋友昇華成戀人，或者伴侶之間好似知己一樣坦誠可靠、不離不棄。",
      career: "值得信賴嘅拍檔、熟客長期支持，或者透過朋友介紹搵到好機會。",
      advice: "遇到困難唔使一個人死頂，主動搵信任嘅朋友幫手或者傾訴。",
      timing: "持久穩定，長久陪伴。",
      pairings: [
        { target: 24, meaning: "建立喺深厚友誼與信任之上嘅真愛。" },
        { target: 25, meaning: "長期忠誠嘅合作關係或可靠承諾。" },
        { target: 1, meaning: "老朋友突然聯絡你或者前來探訪。" }
      ]
    },
    {
      id: 19,
      name: "高塔",
      en: "The Tower",
      rank: "6",
      suit: "spades",
      suitLabel: "♠ 黑桃6",
      polarity: "neutral",
      polarityLabel: "中性",
      keywords: ["機構", "邊界", "獨立", "長遠", "官方"],
      nounPhrase: "大型機構、界線感或獨立立場",
      modifierPhrase: "正式嚴謹、高瞻遠矚或保持距離",
      core: "同塔羅牌嘅「高塔崩塌」完全唔同！雷諾曼嘅高塔代表穩固嘅建築、政府機構、大企業、學校醫院，亦代表個人邊界、孤獨思考同長遠視野。",
      love: "彼此保持距離或各自獨立，需要打開心牆先可以真正親近。",
      career: "大公司、公營機構、法律或教育部門、獨立顧問，或者制定長遠職涯規劃。",
      advice: "企高一級睇清大局，建立健康界線，但唔好將自己關喺象牙塔入面。",
      timing: "長期、制度化，需要按規矩辦事。",
      pairings: [
        { target: 27, meaning: "官方正式信件、政府批文或公司文件。" },
        { target: 20, meaning: "大型公共場所、展覽館、學校或公開活動。" },
        { target: 35, meaning: "喺大機構長期穩定任職，根基穩固。" }
      ]
    },
    {
      id: 20,
      name: "花園",
      en: "The Garden",
      rank: "8",
      suit: "spades",
      suitLabel: "♠ 黑桃8",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["社交", "公眾", "聚會", "人脈", "公開"],
      nounPhrase: "社交場合、公眾舞台與人脈網絡",
      modifierPhrase: "公開呈現、人多熱鬧、拓展人脈",
      core: "花園象徵聚會、派對、社區、社群媒體同公開場合。佢提醒你唔好收埋自己，走出去同世界接觸，答案同機會就喺人群之中。",
      love: "喺聚會認識新對象、公開戀情，或者兩人一齊融入彼此朋友圈。",
      career: "公關活動、展覽、網路推廣、人脈拓展，非常適合發表作品或見客。",
      advice: "多參與社交同交流，保持開放友善嘅形象，好機會往往來自人與人嘅連結。",
      timing: "近期社交活動或公開日程。",
      pairings: [
        { target: 9, meaning: "極受歡迎嘅社交盛會、派對或慶祝活動。" },
        { target: 25, meaning: "公開婚禮、正式簽約儀式或公開合作。" },
        { target: 16, meaning: "喺大眾或網上獲得好名聲同廣泛關注。" }
      ]
    },
    {
      id: 21,
      name: "山",
      en: "The Mountain",
      rank: "8",
      suit: "clubs",
      suitLabel: "♣ 梅花8",
      polarity: "negative",
      polarityLabel: "挑戰",
      keywords: ["阻礙", "延遲", "考驗", "冷漠", "攀登"],
      nounPhrase: "眼前一座巨大阻礙或延遲關口",
      modifierPhrase: "受阻停頓、需要巨大耐力跨過",
      core: "山係明確嘅阻力與延遲：前面有塊大石頭擋住去路，唔係完全無得行，而係要你停落嚟諗清楚繞路定硬爬。佢亦可以象徵冷淡、難以打破嘅隔閡。",
      love: "冷戰、溝通壁壘、現實距離或對方態度強硬，感覺好難行近。",
      career: "批核延誤、勁敵擋路、項目遇到瓶頸，短期內唔會即刻見效。",
      advice: "唔好同座山硬碰硬，檢視係咪可以繞道而行、拆細目標，或者先養精蓄銳。",
      timing: "明顯延遲，需要較長時間。",
      pairings: [
        { target: 1, meaning: "原本期待嘅消息或行動暫時受阻延後。" },
        { target: 33, meaning: "雖然困難重重，但你最終會搵到破解方法。" },
        { target: 31, meaning: "辛苦攀登之後終於見到山頂嘅陽光。" }
      ]
    },
    {
      id: 22,
      name: "十字路口",
      en: "The Crossroads",
      rank: "Q",
      suit: "diamonds",
      suitLabel: "♦ 方塊Q",
      polarity: "neutral",
      polarityLabel: "中性",
      keywords: ["選擇", "分岔路", "決定", "自由", "多重可能"],
      nounPhrase: "一個關鍵分岔口與選擇時刻",
      modifierPhrase: "出現多個選項、需要你親自拍板",
      core: "十字路口代表你正站喺人生或事件嘅選擇題前面，唔止一條路可以行。你可以自由揀選方向，但只要你仲未決定，能量就會分散。",
      love: "面臨兩個對象之間嘅選擇，或者決定呢段關係應該繼續行落去定各自轉彎。",
      career: "同時有兩個 Offer、雙線發展、轉工定留低，需要比較長遠價值。",
      advice: "列出每個選項嘅真實代價同好處，揀一條你願意承擔後果嘅路，唔好一直停喺路口。",
      timing: "取決於你幾時做決定。",
      pairings: [
        { target: 33, meaning: "你將會作出最關鍵、最正確嘅決定。" },
        { target: 24, meaning: "感情上嘅重要抉擇，或者跟隨內心去揀。" },
        { target: 10, meaning: "果斷二選一，切斷另一條後路。" }
      ]
    },
    {
      id: 23,
      name: "老鼠",
      en: "The Mice",
      rank: "7",
      suit: "clubs",
      suitLabel: "♣ 梅花7",
      polarity: "negative",
      polarityLabel: "警示",
      keywords: ["損耗", "焦慮", "流失", "細節問題", "壓力"],
      nounPhrase: "慢慢被咬蝕嘅資源、精力或安全感",
      modifierPhrase: "悄悄損耗、引起心神不寧",
      core: "老鼠唔係一刀斬落嚟嘅大災難，而係「唔覺意慢慢流失」——例如時間被瑣事食晒、金錢悄悄漏財、關係被小怨氣磨蝕，或者心理上長期緊張焦慮。",
      love: "小問題累積成疲憊、胡思亂想、安全感流失，或者彼此越來越少耐心。",
      career: "工作瑣事消耗精力、預算超支、小細節出錯或者成果被一點一點蠶食。",
      advice: "即刻檢查漏洞喺邊，止損、簡化日常安排，唔好畀無謂嘅焦慮啃食你嘅能量。",
      timing: "逐漸發生，越早處理損失越細。",
      pairings: [
        { target: 34, meaning: "漏財、不必要開支或財務慢慢減少，要睇緊數。" },
        { target: 24, meaning: "感情入面有煩惱、擔心或慢慢消耗緊愛意。" },
        { target: 8, meaning: "令人疲憊嘅損耗終於去到盡頭，可以停止。" }
      ]
    },
    {
      id: 24,
      name: "愛心",
      en: "The Heart",
      rank: "J",
      suit: "hearts",
      suitLabel: "♥ 紅心J",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["愛情", "熱情", "真誠", "喜愛", "心意"],
      nounPhrase: "真摯愛意、熱情與全心投入",
      modifierPhrase: "充滿愛意、出於真心與熱情",
      core: "愛心代表戀愛、溫柔、慷慨同全心全意嘅熱愛。佢唔單止講男女之情，亦代表你對某件事或者某份工作係咪出於真心喜愛。",
      love: "熱戀、告白成功、甜蜜體貼，感情處於真誠而溫暖嘅狀態。",
      career: "做自己真正熱愛嘅事、團隊氣氛融洽、服務受客人喜愛。",
      advice: "跟隨真心去行動，唔好怕表達善意同愛意，真誠本身就係最強力量。",
      timing: "心動即現，充滿暖意。",
      pairings: [
        { target: 25, meaning: "訂婚、結婚、認定彼此嘅深情承諾。" },
        { target: 31, meaning: "陽光般燦爛幸福、毫無陰霾嘅熱戀。" },
        { target: 33, meaning: "打開心扉，或者搵到愛情入面最關鍵嘅契合。" }
      ]
    },
    {
      id: 25,
      name: "戒指",
      en: "The Ring",
      rank: "A",
      suit: "clubs",
      suitLabel: "♣ 梅花A",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["承諾", "合約", "婚姻", "合作", "循環"],
      nounPhrase: "正式承諾、合約協議或長久循環",
      modifierPhrase: "鎖定約定、形成正式連結",
      core: "戒指象徵一切有約束力嘅承諾：婚姻、正式拍拖、商業合約、長期合作夥伴。另一方面，圓環亦代表重複循環嘅模式，要留意係良性循環定兜圈。",
      love: "確認關係、求婚、結婚，或者雙方講好要共同遵守嘅承諾。",
      career: "簽訂正式合約、續約、達成長期合作協議或穩定客戶合作。",
      advice: "既然要落實承諾，就要睇清雙方權責；一旦應承就要認真履行。",
      timing: "正式簽約或週期循環之際。",
      pairings: [
        { target: 27, meaning: "白紙黑字嘅正式合約書或書面協議。" },
        { target: 35, meaning: "長長久久、非常穩固嘅婚姻或長期合約。" },
        { target: 19, meaning: "同大公司或官方機構簽訂正式協議。" }
      ]
    },
    {
      id: 26,
      name: "書",
      en: "The Book",
      rank: "10",
      suit: "diamonds",
      suitLabel: "♦ 方塊10",
      polarity: "neutral",
      polarityLabel: "中性",
      keywords: ["秘密", "知識", "學習", "未知", "研究"],
      nounPhrase: "尚未揭開嘅秘密、知識或深層研究",
      modifierPhrase: "仲未公開、需要深入學習同發掘",
      core: "書本既代表學問、專業研究、考試進修，亦代表合埋咗未打開嘅秘密、幕後資料或者尚未揭曉嘅結果。",
      love: "對方仲有秘密或未講出口嘅心事，或者一段仲喺地下、未公開嘅戀情。",
      career: "進修讀書、研究報告、保密項目、出版寫作，或者仲有內幕資料未公布。",
      advice: "唔好急住下定論，多做功課、保持低調，真相會喺適當時候揭開。",
      timing: "資訊公開之前，仲要等揭曉。",
      pairings: [
        { target: 31, meaning: "真相大白，或者考試研究取得極佳成績。" },
        { target: 27, meaning: "秘密文件、日記，或者隱藏資料曝光。" },
        { target: 19, meaning: "大學、圖書館、研究所或深奧專業領域。" }
      ]
    },
    {
      id: 27,
      name: "信件",
      en: "The Letter",
      rank: "7",
      suit: "spades",
      suitLabel: "♠ 黑桃7",
      polarity: "neutral",
      polarityLabel: "中性",
      keywords: ["文件", "訊息", "電郵", "通知", "書面"],
      nounPhrase: "一封書面訊息、文件或正式通知",
      modifierPhrase: "以文字傳遞、有憑有據",
      core: "信件代表所有文字形式嘅傳訊：Email、WhatsApp 短訊、合約文件、證書、帳單、成績單或者申請結果。重點要睇佢旁邊張牌決定內容係好定壞。",
      love: "收到對方長訊或情信、網上交友聯絡，用文字表達比口講更容易。",
      career: "正式錄取通知、報價單、履歷表、合同條文或重要公文往來。",
      advice: "重要事情留低文字紀錄，覆訊息之前亦睇清楚字裏行間嘅意思。",
      timing: "極快，幾天內收到消息。",
      pairings: [
        { target: 31, meaning: "令人興奮嘅好消息、錄取通知或成績捷報。" },
        { target: 34, meaning: "支票、發票、匯款通知或財務報表。" },
        { target: 24, meaning: "甜言蜜語嘅情書或暖心短訊。" }
      ]
    },
    {
      id: 28,
      name: "男人",
      en: "The Gentleman",
      rank: "A",
      suit: "hearts",
      suitLabel: "♥ 紅心A",
      polarity: "neutral",
      polarityLabel: "人物",
      keywords: ["男性問卜者", "重要男性", "主動", "理性", "執行"],
      nounPhrase: "問卜者本人（如為男性）或關鍵男性角色",
      modifierPhrase: "聚焦於某位男性、帶主動行動力",
      core: "男人係主要人物牌之一，通常代表男性問卜者本人、你問緊嘅男性對象或重要男士；顯示事態好大程度取決於男方嘅態度同行動力。",
      love: "代表關係入面嘅男方本人，反映佢而家真實投入度同實際行動。",
      career: "重要男性客戶、上司或合作夥伴，或者需要主動採取行動。",
      advice: "直接觀察對方實際做咗啲咩、講咗啲咩，行動比任何猜測都準。",
      timing: "視乎佢面前行緊去邊張牌。",
      pairings: [
        { target: 29, meaning: "男女雙方正式相遇、互相配合或成雙成對。" },
        { target: 24, meaning: "深情投入、心入面裝滿愛意嘅男性。" },
        { target: 33, meaning: "一位掌握事情關鍵嘅重要男士。" }
      ]
    },
    {
      id: 29,
      name: "女人",
      en: "The Lady",
      rank: "A",
      suit: "spades",
      suitLabel: "♠ 黑桃A",
      polarity: "neutral",
      polarityLabel: "人物",
      keywords: ["女性問卜者", "重要女性", "直覺", "感受", "承接"],
      nounPhrase: "問卜者本人（如為女性）或關鍵女性角色",
      modifierPhrase: "聚焦於某位女性、重視直覺與感受",
      core: "女人係另一張主要人物牌，代表女性問卜者本人、你心目中嘅女性對象或重要女士；提醒你照顧內心感受同人際互動。",
      love: "代表關係入面嘅女方本人，反映佢而家真正感受同相處態度。",
      career: "重要女性決策者、女同事或女性客戶群，亦適合運用同理心同觀察判斷。",
      advice: "誠實問返自己心底真正想要咩相處感覺，唔好為迎合人而委屈自己。",
      timing: "視乎佢周邊牌陣嘅流動方向。",
      pairings: [
        { target: 28, meaning: "兩位主角連成一線，關係互動緊密。" },
        { target: 9, meaning: "充滿魅力、受人喜愛同欣賞嘅女性。" },
        { target: 16, meaning: "很有靈感、直覺準確或充滿希望嘅女士。" }
      ]
    },
    {
      id: 30,
      name: "百合",
      en: "The Lilies",
      rank: "K",
      suit: "spades",
      suitLabel: "♠ 黑桃K",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["和諧", "成熟", "智慧", "平靜", "長輩"],
      nounPhrase: "成熟智慧、平靜和諧與長遠累積",
      modifierPhrase: "從容優雅、帶來長久平靜",
      core: "百合象徵平靜、道德修養、成熟處事、長輩導師，以及經過歲月沉澱後嘅和諧滿足。喺感情中，佢亦可以代表成熟嘅親密關係同白頭偕老。",
      love: "平靜舒服、成熟穩定嘅愛，亦可能代表年長成熟嘅對象，或者修成正果。",
      career: "退休規劃、資深顧問、歷史悠久嘅企業、靠經驗同好品格贏得尊重。",
      advice: "唔好被焦躁牽住行，用成熟、包容同優雅嘅態度處理問題，時間站喺你嗰邊。",
      timing: "偏慢或冬季，長遠而持久。",
      pairings: [
        { target: 4, meaning: "安寧幸福嘅家庭生活，充滿長輩關愛。" },
        { target: 35, meaning: "極度平穩、安享成果嘅長期狀態。" },
        { target: 5, meaning: "修養身心、長壽健康同平和心境。" }
      ]
    },
    {
      id: 31,
      name: "太陽",
      en: "The Sun",
      rank: "A",
      suit: "diamonds",
      suitLabel: "♦ 方塊A",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["成功", "光明", "活力", "勝利", "清晰"],
      nounPhrase: "耀眼成功、正能量與徹底明朗",
      modifierPhrase: "大放異彩、幾乎消融所有陰霾",
      core: "太陽係全副雷諾曼牌入面最燦爛強大嘅吉牌！佢代表肯定嘅成功、自信、活力充沛、真理大白，甚至可以大幅減弱旁邊負面牌嘅壓力。",
      love: "充滿陽光與快樂嘅愛情、毫無疑問嘅互相喜歡、重燃熱情。",
      career: "大獲成功、升職加薪、表現備受矚目、難題迎刃而解。",
      advice: "大膽展現你嘅才華同自信，事情正朝住最好、最清晰嘅方向發展。",
      timing: "好快見效，或夏天陽光充沛之時。",
      pairings: [
        { target: 33, meaning: "必定成功！你搵到萬無一失嘅致勝鑰匙。" },
        { target: 34, meaning: "事業財運大旺，收穫極之豐厚。" },
        { target: 6, meaning: "烏雲散去，一切疑問即刻變得一清二楚。" }
      ]
    },
    {
      id: 32,
      name: "月亮",
      en: "The Moon",
      rank: "8",
      suit: "hearts",
      suitLabel: "♥ 紅心8",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["直覺", "名望", "浪漫", "情緒", "夢境"],
      nounPhrase: "深層情緒、浪漫魅力與外界名聲",
      modifierPhrase: "富情感張力、吸引目光或憑直覺感應",
      core: "月亮喺雷諾曼入面唔單止代表情緒、浪漫、夢境同夜間靈感，仲有一個重要含義：公眾認可、名譽同被人看見嘅魅力。",
      love: "極度浪漫迷人、夜晚深談、強烈心靈感應，但都要留意情緒起伏。",
      career: "創作靈感爆棚、獲得業界名聲同認可、藝術或心理輔導工作特別出色。",
      advice: "多留意夜晚嘅靈感同第六感，同時分清「真實發生」同「情緒放大」。",
      timing: "傍晚至夜晚，或以農曆月週期計算。",
      pairings: [
        { target: 24, meaning: "如詩如畫嘅深情浪漫，互相深深吸引。" },
        { target: 31, meaning: "日月同輝，名利雙收，靈感與現實兼得。" },
        { target: 26, meaning: "神秘學問、寫作創作或者潛意識裡嘅秘密。" }
      ]
    },
    {
      id: 33,
      name: "鑰匙",
      en: "The Key",
      rank: "8",
      suit: "diamonds",
      suitLabel: "♦ 方塊8",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["解決方案", "關鍵", "必然", "突破", "開鎖"],
      nounPhrase: "解開難題嘅關鍵答案與必然突破",
      modifierPhrase: "正好解鎖、成為事情成敗關鍵",
      core: "鑰匙代表「門終於打開咗」：問題有解、掌握到核心關鍵、安全保障，或者一件幾乎命中注定會發生嘅重要突破。佢亦會強調旁邊張牌嘅重要性。",
      love: "打開對方心門、搵到改善關係嘅關鍵方法，或者確認彼此係對嘅人。",
      career: "搵到痛點解決方案、掌握核心技能、通過關鍵考核或拿到密碼權限。",
      advice: "答案已經喺你手，唔好再繞外圍，直接對準核心鎖孔行一步。",
      timing: "突破時刻就喺眼前。",
      pairings: [
        { target: 26, meaning: "秘密終於被解鎖，掌握最重要嘅真相。" },
        { target: 4, meaning: "買樓拿鎖匙、入伙，或者解決家居大事。" },
        { target: 24, meaning: "真正走入對方心底，獲得信任與愛。" }
      ]
    },
    {
      id: 34,
      name: "魚",
      en: "The Fish",
      rank: "K",
      suit: "diamonds",
      suitLabel: "♦ 方塊K",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["財富", "流動", "生意", "豐富", "自由"],
      nounPhrase: "金錢流動、商業收益與豐盛資源",
      modifierPhrase: "源源不絕、與財務商業相關",
      core: "魚係最核心嘅「金錢、商業同豐盛」牌。魚群游動象徵現金流暢順、生意多客、資源豐富，亦代表唔受拘束、自由自在嘅獨立工作狀態。",
      love: "感情自由自在、資源互相滋養，但小心太流於物質或者不夠固定。",
      career: "生意興隆、自僱接單多、佣金花紅、財務投資回報理想。",
      advice: "保持資金同資源健康流動，唔好死守單一水池，大膽拓展多元收入。",
      timing: "流動暢順，有進有出。",
      pairings: [
        { target: 35, meaning: "穩定可靠嘅長期收入、銀行存款安全。" },
        { target: 15, meaning: "巨額資金、投資回報或者大老闆注資。" },
        { target: 23, meaning: "睇緊荷包，防止唔覺意漏財或壞帳。" }
      ]
    },
    {
      id: 35,
      name: "錨",
      en: "The Anchor",
      rank: "9",
      suit: "spades",
      suitLabel: "♠ 黑桃9",
      polarity: "positive",
      polarityLabel: "吉兆",
      keywords: ["穩定", "堅持", "工作", "安全", "長久"],
      nounPhrase: "長久穩定、靠岸安心與堅持到底",
      modifierPhrase: "牢牢紮根、長久不變",
      core: "錨象徵船隻終於靠岸：穩定、安全、長遠工作、堅持到底而迎來嘅安穩。無論經歷過幾多風浪，見到錨代表可以定落嚟，但亦小心太過固執唔肯郁。",
      love: "非常穩定踏實、唔易動搖嘅伴侶關係，互相成為彼此避風港。",
      career: "傳統職場牌之一，代表穩陣嘅長期工作、核心職位或者做到好有安全感。",
      advice: "保持耐性同穩定節奏，堅持落去會有成果；同時留意唔好因為太安逸而停步。",
      timing: "長久，數月至數年。",
      pairings: [
        { target: 4, meaning: "非常穩固嘅家園，安居樂業。" },
        { target: 25, meaning: "長長久久嘅承諾、穩如磐石嘅婚姻或合約。" },
        { target: 3, meaning: "遠航結束靠岸，或者遠距離事務終於穩定。" }
      ]
    },
    {
      id: 36,
      name: "十字架",
      en: "The Cross",
      rank: "6",
      suit: "clubs",
      suitLabel: "♣ 梅花6",
      polarity: "negative",
      polarityLabel: "考驗",
      keywords: ["考驗", "責任", "宿命", "信念", "承擔"],
      nounPhrase: "沉重責任、命運考驗與靈魂信念",
      modifierPhrase: "帶來壓力考驗、卻具深遠意義",
      core: "作為最後一張牌，十字架代表必須承擔嘅責任、難以避開嘅考驗、心理重擔或深層信念。佢提醒你辛苦背後其實有宿命與成長意義，亦往往預示考驗已經去到尾聲。",
      love: "一段背負現實壓力或者需要互相犧牲包容嘅關係，考驗雙方信念。",
      career: "責任重大、壓力唔細，但亦係你展現擔當、完成使命嘅關鍵關頭。",
      advice: "唔好單靠蠻力硬撐，分清楚邊啲責任真係屬於你，信任你嘅信念撐過最後一哩路。",
      timing: "沉重但接近週期終點。",
      pairings: [
        { target: 31, meaning: "苦盡甘來，捱過艱難考驗後迎來光明勝利。" },
        { target: 24, meaning: "刻骨銘心但帶住考驗或承諾責任嘅愛情。" },
        { target: 33, meaning: "你背負嘅難題其實有必定出現嘅解答。" }
      ]
    }
  ];

  const FRENCH_TITLES = {
    1: "Le Cavalier",
    2: "Le Trèfle",
    3: "Le Vaisseau",
    4: "La Maison",
    5: "L'Arbre",
    6: "Les Nuages",
    7: "Le Serpent",
    8: "Le Cercueil",
    9: "Le Bouquet",
    10: "La Faux",
    11: "Les Verges",
    12: "Les Oiseaux",
    13: "L'Enfant",
    14: "Le Renard",
    15: "L'Ours",
    16: "L'Étoile",
    17: "La Cigogne",
    18: "Le Chien",
    19: "La Tour",
    20: "Le Jardin",
    21: "La Montagne",
    22: "Les Chemins",
    23: "Les Souris",
    24: "Le Cœur",
    25: "L'Anneau",
    26: "Le Livre",
    27: "La Lettre",
    28: "Le Monsieur",
    29: "La Dame",
    30: "Les Lys",
    31: "Le Soleil",
    32: "La Lune",
    33: "La Clé",
    34: "Les Poissons",
    35: "L'Ancre",
    36: "La Croix"
  };

  CARDS.forEach((card) => {
    card.fr = FRENCH_TITLES[card.id] || card.en;
  });

  const CARD_MAP = Object.fromEntries(CARDS.map((card) => [card.id, card]));

  const PLAIN_CUES = {
    1: { plain: "好快有新消息或行動", love: "對方主動聯絡或約會", career: "新項目或面試好消息" },
    2: { plain: "意外小好運同轉機", love: "相處輕鬆有小甜蜜", career: "臨時順手嘅好機會" },
    3: { plain: "有距離或需要時間推進", love: "異地距離或拉開少少觀察", career: "跨界拓展或長線發展" },
    4: { plain: "穩定安心嘅生活根基", love: "相處似屋企咁安穩踏實", career: "穩陣環境或固定班底" },
    5: { plain: "慢慢紮根同長遠成長", love: "細水長流、需要耐心培養", career: "長期累積專業實力" },
    6: { plain: "暫時未明朗、仲有疑慮", love: "猜疑忽冷忽熱、睇唔透對方", career: "方向未清、資訊仲係模糊" },
    7: { plain: "要留神曲折位或暗湧", love: "關係複雜、有心計或第三者風險", career: "職場是非或隱藏陷阱" },
    8: { plain: "舊階段正式結束再重來", love: "拖拉關係停落嚟或需要放下", career: "舊項目／舊做法正式結束" },
    9: { plain: "開心邀請或滿意收穫", love: "互相有好感、甜言蜜語或約會", career: "受讚賞、得獎或好消息" },
    10: { plain: "突然轉折或果斷切割", love: "突然冷淡鬧交或決定斬斷", career: "要果斷決定、切走多餘嘢" },
    11: { plain: "反覆拗撬同高壓磨擦", love: "為同一件事不斷拗、情緒拉扯", career: "反覆修改、工作壓力大" },
    12: { plain: "密集溝通同傾談交換意見", love: "多傾計傳訊、靠溝通試探", career: "開會傾合作、消息流通" },
    13: { plain: "全新開始、仲喺起步階段", love: "新萌芽好感、單純唔計較", career: "新試點、由零開始學" },
    14: { plain: "要醒目提防、咪輕易盡信", love: "對方有所保留、試探計較得失", career: "職場小心機、合約要睇清" },
    15: { plain: "強勢主導力或背後支援", love: "保護欲強但小心變控制", career: "有老闆貴人撐腰或大資金" },
    16: { plain: "睇清理想方向、充滿希望", love: "對未來有憧憬、彼此有共鳴", career: "目標清晰、有靈感方向" },
    17: { plain: "迎來正面改變或更進一步", love: "關係升溫、準備行下一步", career: "轉變職位、迎來新氣象" },
    18: { plain: "可靠朋友同真誠支持", love: "似朋友咁真誠陪住你", career: "信得過嘅拍檔或團隊幫手" },
    19: { plain: "拉開距離、冷靜設好界線", love: "對方築起心牆、保持距離感", career: "大公司制度或獨立單打獨鬥" },
    20: { plain: "社交聚會同公開互動場合", love: "聚會識新朋友或公開關係", career: "擴闊人脈、公開曝光推廣" },
    21: { plain: "遇到阻滯、暫時行唔近", love: "冷戰隔膜、現實阻礙難突破", career: "項目卡住、要搵方法繞過難關" },
    22: { plain: "企喺十字路口要作出選擇", love: "猶豫去定留、或者有兩個選擇", career: "要喺兩條跑道之間揀一條" },
    23: { plain: "慢慢消耗精力同安全感", love: "胡思亂想、信心被小事磨蝕", career: "瑣碎損耗多、小心精力透支" },
    24: { plain: "真心投入同熱情喜愛", love: "真心鍾意、互相吸引想親近", career: "做到真心鍾意、有熱情嘅事" },
    25: { plain: "正式承諾、合作或約定", love: "確認關係、許下認真承諾", career: "簽訂合約、長遠合作落實" },
    26: { plain: "仲有未公開嘅秘密或內情", love: "對方收埋心事、關係未公開", career: "仲要多做功課、細節未攤開" },
    27: { plain: "書面訊息、電郵或正式回覆", love: "文字訊息表態、靠傳訊溝通", career: "Offer、文件或書面確認" },
    28: { plain: "關鍵男性當事人嘅想法", love: "男方此刻心意同實際態度", career: "男性主角或重要男同事" },
    29: { plain: "關鍵女性當事人嘅想法", love: "女方此刻心意同實際態度", career: "女性主角或重要女同事" },
    30: { plain: "成熟平和、講求舒適穩定", love: "平靜舒服、細水長流嘅陪伴", career: "靠多年經驗、穩重處理" },
    31: { plain: "徹底明朗、順利開心有成果", love: "心意明朗、相處開心有熱度", career: "成績亮眼、順利過關" },
    32: { plain: "情感細膩、浪漫但易多諗", love: "浪漫心動但情緒跟住起伏", career: "靠創意、名氣同靈感發揮" },
    33: { plain: "搵到關鍵答案同突破方法", love: "打開心門、搵到改善關係關鍵", career: "掌握核心鑰匙、問題有解" },
    34: { plain: "金錢資源流動、選擇多", love: "相處自由隨性、唔想受綁住", career: "收入增加、生意資金流動" },
    35: { plain: "定落嚟、安穩可靠唔動搖", love: "穩定踏實、唔會輕易改變心意", career: "工作穩陣、長期位置坐得住" },
    36: { plain: "承擔壓力、需要耐心過關", love: "背負現實壓力或情緒考驗", career: "責任重壓力大、撐過就見功" }
  };

  const LOVE_ADVICE = {
    3: "畀少少空間同耐性，唔好急住逼出結果，距離有時反而幫你睇清。",
    4: "營造舒服安心嘅相處感覺，好似朋友或屋企人咁自然傾計最易拉近。",
    5: "慢慢培養唔好心急，用耐心同實際關心去累積信任。",
    6: "有唔明或者覺得忽冷忽熱，直接輕鬆傾清楚，唔好自己估嚟估去。",
    7: "留神對方有冇隱瞞或者同時曖昧多人，睇清楚先好放感情落去。",
    10: "遇到明顯消耗自己或者冇誠意嘅拉扯，要夠果斷保護自己。",
    12: "多靠對話同互動了解對方真實想法，唔好只憑表面客套估心意。",
    14: "保持少少清醒，唔好只聽甜言蜜語，要睇對方實際為你做過啲咩。",
    15: "畀對方關心同時都要留返私人空間畀大家，相處唔好變成互相控制。",
    19: "對方可能比較慢熱或有防備心，唔好硬衝，先做舒服自然嘅互動。",
    21: "遇到冷戰或阻隔唔好硬碰，各自冷靜完再搵一個輕鬆話題破冰。",
    23: "唔好為小細節胡思亂想消耗自己，直接講出你在意嘅位先會安心。",
    25: "如果想要認真關係，要溫柔但清楚咁傾大家對未來嘅共識。",
    26: "對方仲有部分諗法未講出口，多畀時間觀察相處，唔好急住下結論。",
    28: "多睇關係入面男方實際表現同回應，用現實行動準過自己估。",
    29: "問返自己喺呢段關係開唔開心，跟住舒服自在嘅感覺去決定。",
    32: "享受心動同時分清楚邊啲係對方真心、邊啲係自己情緒放大。",
    33: "唔好再兜圈猜心，揀個輕鬆時機直接表態或問清楚就知答案。",
    34: "保持相處輕鬆自然，唔好太快用承諾綁死對方，順住發展最易升溫。",
    35: "穩定咁慢慢經營落去，但唔好因為熟咗就少咗表達關心。"
  };

  function getCardAdvice(card, topic) {
    if (!card) return "";
    if (topic === "love" && LOVE_ADVICE[card.id]) {
      return LOVE_ADVICE[card.id];
    }
    return card.advice;
  }

  function getPlainCue(card, topic) {
    if (!card) return "";
    const entry = PLAIN_CUES[card.id];
    if (!entry) return card.keywords ? card.keywords.slice(0, 2).join("、") : card.name;
    if (topic === "love") return entry.love;
    if (topic === "career" || topic === "wealth") return entry.career;
    return entry.plain;
  }

  /**
   * Build a curated or dynamically synthesized Lenormand pair interpretation
   * in plain, conversational Hong Kong Cantonese.
   */
  function interpretPair(cardA, cardB, topic) {
    if (!cardA || !cardB) return "";

    const loveWords = /愛|情|戀|伴侶|感情|結婚|婚姻|桃花|心動|好感|約會|對方|關係|冷戰|承諾|第三者|曖昧|分手/;
    const directHit = (cardA.pairings || []).find((p) => p.target === cardB.id);
    if (directHit && (topic !== "love" || loveWords.test(directHit.meaning))) {
      return `${cardA.name} ＋ ${cardB.name}：${directHit.meaning}`;
    }

    const reverseHit = (cardB.pairings || []).find((p) => p.target === cardA.id);
    if (reverseHit && (topic !== "love" || loveWords.test(reverseHit.meaning))) {
      return `${cardA.name} ＋ ${cardB.name}：${reverseHit.meaning}`;
    }

    const cueA = getPlainCue(cardA, topic);
    const cueB = getPlainCue(cardB, topic);

    let sentence = "";
    if (cardA.polarity === "positive" && cardB.polarity === "negative") {
      sentence = `一開始有「${cueA}」，但要留意之後容易變成「${cueB}」，記得早啲溝通唔好拖。`;
    } else if (cardA.polarity === "negative" && cardB.polarity === "positive") {
      sentence = `雖然前面係「${cueA}」，但接下來會慢慢轉向「${cueB}」，事情有好轉空間。`;
    } else if (cardA.polarity === "positive" && cardB.polarity === "positive") {
      sentence = `由「${cueA}」順住帶出「${cueB}」，兩張加埋方向相當正面順利。`;
    } else if (cardA.polarity === "negative" && cardB.polarity === "negative") {
      sentence = `「${cueA}」加上「${cueB}」，代表呢段時間阻滯同壓力偏高，先解決眼前問題唔好硬衝。`;
    } else {
      sentence = `由「${cueA}」慢慢帶出「${cueB}」，接下來點發展要睇雙方實際點回應。`;
    }

    return `${cardA.name} ＋ ${cardB.name}：${sentence}`;
  }

  global.LenormandData = {
    cards: CARDS,
    cardMap: CARD_MAP,
    getPlainCue,
    getCardAdvice,
    interpretPair
  };
})(window);
