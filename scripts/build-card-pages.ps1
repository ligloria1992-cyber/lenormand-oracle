# Generates all 36 static Petit Lenormand card detail pages in cards/XX-slug.html
# Usage: powershell -ExecutionPolicy Bypass -File scripts/build-card-pages.ps1

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$cardsJsPath = Join-Path $repoRoot "data\cards.js"
$outDir = Join-Path $repoRoot "cards"
$baseUrl = "https://lenormand-oracle-three.vercel.app"
$today = "2026-12-14"

if (-not (Test-Path $outDir)) {
  New-Item -ItemType Directory -Path $outDir | Out-Null
}

# Exact slug map (01-rider .. 36-cross)
$slugMap = @{
  1  = "01-rider"
  2  = "02-clover"
  3  = "03-ship"
  4  = "04-house"
  5  = "05-tree"
  6  = "06-clouds"
  7  = "07-snake"
  8  = "08-coffin"
  9  = "09-bouquet"
  10 = "10-scythe"
  11 = "11-whip"
  12 = "12-birds"
  13 = "13-child"
  14 = "14-fox"
  15 = "15-bear"
  16 = "16-stars"
  17 = "17-stork"
  18 = "18-dog"
  19 = "19-tower"
  20 = "20-garden"
  21 = "21-mountain"
  22 = "22-crossroads"
  23 = "23-mice"
  24 = "24-heart"
  25 = "25-ring"
  26 = "26-book"
  27 = "27-letter"
  28 = "28-gentleman"
  29 = "29-lady"
  30 = "30-lilies"
  31 = "31-sun"
  32 = "32-moon"
  33 = "33-key"
  34 = "34-fish"
  35 = "35-anchor"
  36 = "36-cross"
}

# TW + HK standard aliases for SEO coverage
$aliasMap = @{
  2  = "幸運草／三葉草"
  5  = "樹木"
  12 = "鳥兒"
  13 = "孩童／孩子"
  17 = "鸛鳥／送子鳥"
  19 = "塔"
  20 = "庭園"
  22 = "道路"
  24 = "心"
  26 = "書本"
  27 = "信"
  28 = "紳士"
  29 = "淑女"
  30 = "百合花"
}

# Parse CARDS array from data/cards.js cleanly without external dependencies
$jsContent = Get-Content -Path $cardsJsPath -Raw -Encoding UTF8
$match = [regex]::Match($jsContent, '(?s)const CARDS = (\[.*?\]);\s*const FRENCH_TITLES')
if (-not $match.Success) {
  throw "Could not locate CARDS array in data/cards.js"
}
$cardsBlock = $match.Groups[1].Value
# Quote unquoted JS object keys (id, name, en, ..., target, meaning)
$jsonText = [regex]::Replace($cardsBlock, '(?m)(^|\{\s*|,\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:', '$1"$2":')
$cards = $jsonText | ConvertFrom-Json

$cardById = @{}
foreach ($c in $cards) {
  $cardById[[int]$c.id] = $c
}

function Escape-Html([string]$s) {
  if ($null -eq $s) { return "" }
  return $s.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;").Replace('"', "&quot;")
}

function Get-YesNoLabel([object]$card) {
  switch ($card.polarity) {
    "positive" { return "偏「是（YES）」— 正面推動、順勢發展" }
    "negative" { return "偏「否（NO）」或暫緩 — 存在阻力、建議先觀察或調整" }
    default    { return "「中性／視情況（MAYBE）」— 需配合相鄰牌與當事人行動判斷" }
  }
}

function Get-ReconcileHint([object]$card) {
  $id = [int]$card.id
  if ($id -in @(1, 12, 27)) {
    return "喺前任復合或斷聯占卜中，「$($card.name)」係強烈嘅動態聯絡訊號，代表短期內好有機會出現訊息、電話或主動破冰契機；配合正面情感牌（如愛心、花束、太陽）氣氛會更明朗。"
  }
  if ($id -in @(2, 9, 17, 24, 25, 31, 33)) {
    return "問斷聯或復合抽到「$($card.name)」，屬於相當正面嘅轉機牌：顯示對方心底仍存善意、好感或願意重新打開溝通大門，適合順住溫和節奏慢慢拉近距離。"
  }
  if ($id -in @(6, 7, 8, 10, 11, 14, 19, 21, 23, 36)) {
    return "問前任復合抽到「$($card.name)」，代表目前仍存在距離感、心結、防備或未消化嘅舊情緒，短期內唔建議心急逼迫對方表態；若後面連住太陽、鑰匙或騎士，則代表捱過冷靜期後仍有機會破冰。"
  }
  return "喺復合或曖昧占卜中，「$($card.name)」屬中性或視背景而定嘅牌，重點要睇旁邊相鄰兩張牌係偏向主動聯絡（騎士、信件）定係保持距離（山、高塔），先可以判斷關係係回暖定停滯。"
}

# Build fallback pairing pool for cards that need extra pairings to reach 6-8
$anchorPartners = @(24, 1, 31, 6, 21, 33, 34, 35, 25, 27, 8, 14)

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$generatedCount = 0

foreach ($card in $cards) {
  $id = [int]$card.id
  $idPad = $id.ToString("00")
  $slug = $slugMap[$id]
  $fileName = "$slug.html"
  $canonicalUrl = "$baseUrl/cards/$fileName"

  $alias = $aliasMap[$id]
  $displayNameWithAlias = if ($alias) { "$($card.name)（$alias）" } else { $card.name }
  $keywordsJoined = ($card.keywords -join "、")
  $yesNoText = Get-YesNoLabel $card
  $reconcileText = Get-ReconcileHint $card

  $polarityClass = switch ($card.polarity) {
    "positive" { "is-positive" }
    "negative" { "is-negative" }
    default    { "is-neutral" }
  }

  # Collect 6-8 unique pairings (direct + reverse + synthesized)
  $pairList = New-Object System.Collections.Generic.List[object]
  $seenTargets = New-Object System.Collections.Generic.HashSet[int]
  [void]$seenTargets.Add($id)

  # 1. Direct pairings from card.pairings
  foreach ($p in $card.pairings) {
    $tid = [int]$p.target
    if (-not $seenTargets.Contains($tid) -and $cardById.ContainsKey($tid)) {
      [void]$seenTargets.Add($tid)
      $pairList.Add([pscustomobject]@{
        targetId = $tid
        meaning  = $p.meaning
      })
    }
  }

  # 2. Reverse pairings where another card references this card
  foreach ($other in $cards) {
    if ($pairList.Count -ge 8) { break }
    $oid = [int]$other.id
    if ($seenTargets.Contains($oid)) { continue }
    foreach ($op in $other.pairings) {
      if ([int]$op.target -eq $id) {
        [void]$seenTargets.Add($oid)
        $pairList.Add([pscustomobject]@{
          targetId = $oid
          meaning  = $op.meaning
        })
        break
      }
    }
  }

  # 3. Synthesize additional pairings using nounPhrase/modifierPhrase up to 7 pairings
  foreach ($partnerId in $anchorPartners) {
    if ($pairList.Count -ge 7) { break }
    if ($seenTargets.Contains($partnerId) -or -not $cardById.ContainsKey($partnerId)) { continue }
    [void]$seenTargets.Add($partnerId)
    $partner = $cardById[$partnerId]
    $synMeaning = if ($card.polarity -eq "positive" -and $partner.polarity -eq "negative") {
      "原本偏向「$($card.nounPhrase)」，但要留神後續可能出現「$($partner.nounPhrase)」，建議及早釐清溝通。"
    } elseif ($card.polarity -eq "negative" -and $partner.polarity -eq "positive") {
      "雖然眼前經歷「$($card.nounPhrase)」，但接下來會慢慢轉向「$($partner.nounPhrase)」，屬於先難後易嘅轉機。"
    } elseif ($card.polarity -eq "positive" -and $partner.polarity -eq "positive") {
      "「$($card.nounPhrase)」順勢帶動「$($partner.nounPhrase)」，雙重吉兆加持，整體方向相當順暢。"
    } elseif ($card.polarity -eq "negative" -and $partner.polarity -eq "negative") {
      "「$($card.nounPhrase)」加上「$($partner.nounPhrase)」，代表阻力與心理壓力偏高，宜先停一停睇清局勢再決定。"
    } else {
      "圍繞「$($card.nounPhrase)」並連繫到「$($partner.nounPhrase)」，最終走向視乎雙方實際回應與行動節奏。"
    }
    $pairList.Add([pscustomobject]@{
      targetId = $partnerId
      meaning  = $synMeaning
    })
  }

  # Build pairings HTML
  $pairingsHtmlLines = New-Object System.Collections.Generic.List[string]
  foreach ($item in $pairList) {
    $tCard = $cardById[$item.targetId]
    $tPad = $item.targetId.ToString("00")
    $tSlug = $slugMap[$item.targetId]
    $pairingsHtmlLines.Add("        <li class=""card-pairing-item""><a href=""$tSlug.html""><strong>$idPad $($card.name) ＋ $tPad $($tCard.name)</strong></a>：$(Escape-Html $item.meaning)</li>")
  }
  $pairingsHtml = $pairingsHtmlLines -join "`n"

  # Prev / Next card links
  $prevId = if ($id -eq 1) { 36 } else { $id - 1 }
  $nextId = if ($id -eq 36) { 1 } else { $id + 1 }
  $prevCard = $cardById[$prevId]
  $nextCard = $cardById[$nextId]
  $prevSlug = $slugMap[$prevId]
  $nextSlug = $slugMap[$nextId]
  $prevPad = $prevId.ToString("00")
  $nextPad = $nextId.ToString("00")

  # Verbatim FAQs for both HTML and JSON-LD
  $faq1Q = "雷諾曼抽到「$idPad $($card.name)」代表愛情定復合好唔好？"
  $faq1A = "$($card.love) $reconcileText"
  $faq2Q = "「$idPad $($card.name)」喺雷諾曼是非題（Yes/No）同時間上點解讀？"
  $faq2A = "喺是非題占卜中，$idPad $($card.name)（$($card.suitLabel)）屬於「$($card.polarityLabel)」屬性，$yesNoText。時間節奏方面：$($card.timing)"

  $pageTitle = "雷諾曼 $idPad $displayNameWithAlias 牌義解析｜愛情・復合・事業與雙牌組合｜瑪麗神諭室"
  $metaDesc = "小雷諾曼第 $idPad 張「$displayNameWithAlias（$($card.en)）」完整牌義百科：$($card.suitLabel)、$($card.polarityLabel)屬性、關鍵字（$keywordsJoined）、愛情復合與事業財運解讀，附 $($pairList.Count) 組常見雙牌組合速查。"
  $h1Text = "雷諾曼 $idPad $displayNameWithAlias（$($card.en)）牌義與雙牌組合"

  # Build JSON-LD object cleanly via ConvertTo-Json
  $jsonLdObj = [ordered]@{
    "@context" = "https://schema.org"
    "@graph"   = @(
      [ordered]@{
        "@type"         = "Article"
        "@id"           = "$canonicalUrl#article"
        "headline"      = $h1Text
        "description"   = $metaDesc
        "image"         = @(
          "$baseUrl/assets/cards/$idPad.jpg",
          "$baseUrl/assets/og-cover.jpg"
        )
        "inLanguage"    = @("zh-HK", "zh-Hant", "en")
        "datePublished" = $today
        "dateModified"  = $today
        "author"        = [ordered]@{
          "@type" = "Organization"
          "name"  = "Petit Lenormand 瑪麗・雷諾曼神諭室"
          "url"   = "$baseUrl/"
        }
        "publisher"     = [ordered]@{
          "@type" = "Organization"
          "name"  = "Petit Lenormand 瑪麗・雷諾曼神諭室"
          "url"   = "$baseUrl/"
          "logo"  = [ordered]@{
            "@type" = "ImageObject"
            "url"   = "$baseUrl/assets/logo-192.png"
          }
        }
        "mainEntityOfPage" = $canonicalUrl
      },
      [ordered]@{
        "@type"           = "BreadcrumbList"
        "@id"             = "$canonicalUrl#breadcrumb"
        "itemListElement" = @(
          [ordered]@{
            "@type"    = "ListItem"
            "position" = 1
            "name"     = "免費雷諾曼占卜"
            "item"     = "$baseUrl/"
          },
          [ordered]@{
            "@type"    = "ListItem"
            "position" = 2
            "name"     = "36 張牌義完整百科"
            "item"     = "$baseUrl/cards-guide.html"
          },
          [ordered]@{
            "@type"    = "ListItem"
            "position" = 3
            "name"     = "$idPad $($card.name)（$($card.en)）"
            "item"     = $canonicalUrl
          }
        )
      },
      [ordered]@{
        "@type"      = "FAQPage"
        "@id"        = "$canonicalUrl#faq"
        "inLanguage" = @("zh-HK", "zh-Hant")
        "mainEntity" = @(
          [ordered]@{
            "@type"          = "Question"
            "name"           = $faq1Q
            "acceptedAnswer" = [ordered]@{
              "@type" = "Answer"
              "text"  = $faq1A
            }
          },
          [ordered]@{
            "@type"          = "Question"
            "name"           = $faq2Q
            "acceptedAnswer" = [ordered]@{
              "@type" = "Answer"
              "text"  = $faq2A
            }
          }
        )
      }
    )
  }

  $jsonLdString = $jsonLdObj | ConvertTo-Json -Depth 10

  $html = @"
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MF8T78XB"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>$(Escape-Html $pageTitle)</title>
  <meta name="description" content="$(Escape-Html $metaDesc)" />
  <meta name="robots" content="index, follow" />
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml" />
  <link rel="canonical" href="$canonicalUrl" />
  <link rel="alternate" hreflang="zh-HK" href="$canonicalUrl" />
  <link rel="alternate" hreflang="zh-Hant" href="$canonicalUrl" />
  <link rel="alternate" hreflang="x-default" href="$canonicalUrl" />
  <link rel="alternate" type="text/plain" title="LLMs Full 36-Card Reference" href="$baseUrl/llms-full.txt" />
  <meta property="og:type" content="article" />
  <meta property="og:locale" content="zh_HK" />
  <meta property="og:url" content="$canonicalUrl" />
  <meta property="og:title" content="$(Escape-Html $pageTitle)" />
  <meta property="og:description" content="$(Escape-Html $metaDesc)" />
  <meta property="og:image" content="$baseUrl/assets/og-cover.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="$(Escape-Html $pageTitle)" />
  <meta name="twitter:description" content="$(Escape-Html $metaDesc)" />
  <meta name="twitter:image" content="$baseUrl/assets/og-cover.jpg" />
  <script type="application/ld+json">
$jsonLdString
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Noto+Serif+TC:wght@500;700&display=swap" onload="this.onload=null;this.rel='stylesheet'" />
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Noto+Serif+TC:wght@500;700&display=swap" /></noscript>
  <link rel="stylesheet" href="../styles/main.css" />
  <style>
    .breadcrumb-nav { font-size: 0.86rem; color: #6a5638; margin-bottom: 1rem; display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
    .breadcrumb-nav a { color: #7a5820; text-decoration: none; border-bottom: 1px dotted rgba(122, 88, 32, 0.45); }
    .breadcrumb-nav a:hover { color: #3c2a0d; }
    .card-hero-layout { display: grid; grid-template-columns: 200px 1fr; gap: 1.5rem; align-items: start; margin: 1.25rem 0 1.75rem; padding: 1.25rem; border-radius: 10px; background: rgba(154, 116, 48, 0.08); border: 1px solid rgba(154, 116, 48, 0.28); }
    .card-hero-figure { margin: 0; text-align: center; }
    .card-hero-figure img { width: 100%; max-width: 200px; height: auto; border-radius: 8px; box-shadow: 0 12px 26px rgba(18, 13, 6, 0.28); display: block; margin: 0 auto; }
    .card-meta-badges { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; margin-bottom: 0.85rem; }
    .card-meta-pill { display: inline-flex; align-items: center; padding: 0.2rem 0.65rem; border-radius: 999px; font-size: 0.82rem; font-weight: 600; background: #221c14; color: #f6e7c8; }
    .card-kw-chips { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 0.65rem 0 0.9rem; padding: 0; list-style: none; }
    .card-kw-chips li { padding: 0.22rem 0.65rem; border-radius: 6px; font-size: 0.84rem; background: rgba(140, 101, 35, 0.14); color: #543a11; font-weight: 600; }
    .card-pairing-list { list-style: none; padding: 0; margin: 0.75rem 0 1.25rem; display: grid; gap: 0.65rem; }
    .card-pairing-item { padding: 0.75rem 0.95rem; border-radius: 8px; background: rgba(255, 252, 245, 0.72); border: 1px solid rgba(154, 116, 48, 0.24); line-height: 1.65; }
    .card-pairing-item a { color: #7a5214; text-decoration: underline; text-underline-offset: 3px; }
    .card-prev-next { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; margin-top: 2rem; padding-top: 1.25rem; border-top: 1px solid rgba(154, 116, 48, 0.3); }
    .card-prev-next a { color: #6e4c14; font-weight: 600; text-decoration: none; padding: 0.45rem 0.85rem; border-radius: 8px; border: 1px solid rgba(154, 116, 48, 0.35); background: rgba(255, 252, 245, 0.65); }
    .card-prev-next a:hover { background: rgba(186, 143, 66, 0.2); }
    @media (max-width: 640px) { .card-hero-layout { grid-template-columns: 1fr; } .card-hero-figure img { max-width: 170px; } }
  </style>
</head>
<body>
  <div class="tapestry-backdrop" aria-hidden="true"></div>
  <div class="tapestry-scrim" aria-hidden="true"></div>

  <header class="masthead">
    <div class="masthead-inner">
      <a class="brand-btn" href="../">
        <span class="brand-emblem" aria-hidden="true">✦</span>
        <span class="brand-copy">
          <span class="brand-title-fr">Petit Lenormand</span>
          <span class="brand-title-zh">瑪麗・雷諾曼神諭室</span>
        </span>
      </a>
      <nav class="primary-nav" aria-label="指南導覽">
        <div class="nav-links">
          <a class="nav-link" href="../">免費占卜</a>
          <a class="nav-link is-active" href="../cards-guide.html">36 張百科</a>
          <a class="nav-link" href="../pairings-guide.html">雙牌速查</a>
          <a class="nav-link" href="../love-reading.html">愛情復合</a>
          <a class="nav-link" href="../yes-no-reading.html">是非占卜</a>
          <a class="nav-link" href="../lenormand-vs-tarot.html">新手教學</a>
        </div>
      </nav>
    </div>
  </header>

  <main class="article-page-main">
    <article class="parchment-sheet article-shell">
      <nav class="breadcrumb-nav" aria-label="麵包屑導覽">
        <a href="../">免費雷諾曼占卜</a>
        <span aria-hidden="true">/</span>
        <a href="../cards-guide.html">36 張牌義百科</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">$idPad $($card.name)（$($card.en)）</span>
      </nav>

      <p class="sheet-eyebrow-fr">Carte No. $idPad · $($card.en)</p>
      <h1>$(Escape-Html $h1Text)</h1>

      <div class="card-hero-layout">
        <figure class="card-hero-figure">
          <img src="../assets/cards/$idPad.jpg" alt="雷諾曼 $idPad $(Escape-Html $displayNameWithAlias)（$($card.en)）｜$($card.suitLabel)｜$($card.polarityLabel)" width="268" height="405" />
        </figure>
        <div>
          <div class="card-meta-badges">
            <span class="card-meta-pill">No. $idPad</span>
            <span class="card-meta-pill">撲克對應：$($card.suitLabel)</span>
            <span class="polarity-badge $polarityClass">$($card.polarityLabel)</span>
          </div>
          <p><strong>核心關鍵字：</strong></p>
          <ul class="card-kw-chips">
$( ($card.keywords | ForEach-Object { "            <li>$(Escape-Html $_)</li>" }) -join "`n" )
          </ul>
          <p><strong>是非題（Yes / No）傾向：</strong>$(Escape-Html $yesNoText)</p>
          <p><strong>時間節奏：</strong>$(Escape-Html $card.timing)</p>
        </div>
      </div>

      <div class="article-cta-bar">
        <a class="btn-gold-pill" href="../">免費線上抽牌</a>
        <a class="btn-dark-outline" href="../yes-no-reading.html">試玩雷諾曼是非題占卜</a>
      </div>

      <h2>一、核心牌義與象徵</h2>
      <p>$(Escape-Html $card.core)</p>
      <p>喺串聯讀牌時，如果「<strong>$idPad $($card.name)</strong>」排喺第一張（主語），通常代表「<strong>$(Escape-Html $card.nounPhrase)</strong>」；排喺第二張（修飾／結果）時，則意味住事件會走向「<strong>$(Escape-Html $card.modifierPhrase)</strong>」。</p>

      <h2>二、愛情、曖昧與前任復合解讀</h2>
      <p><strong>感情與人際：</strong>$(Escape-Html $card.love)</p>
      <p><strong>斷聯與復合提示：</strong>$(Escape-Html $reconcileText)</p>
      <p>想進一步了解點樣用 3 張牌或九宮格測對方心意同破冰機會？可參考 <a href="../love-reading.html">雷諾曼愛情占卜攻略</a> 及 <a href="../reconcile-reading.html">前任復合占卜全攻略</a>。</p>

      <h2>三、事業、轉工與財運解析</h2>
      <p>$(Escape-Html $card.career)</p>
      <p>如果你正評估轉工、面試 Offer 或職場方向，可配搭閱讀 <a href="../career-reading.html">雷諾曼事業財運占卜指南</a>。</p>

      <h2>四、行動建議與時間節奏</h2>
      <p><strong>實用行動建議：</strong>$(Escape-Html $card.advice)</p>
      <p><strong>應驗時間參考：</strong>$(Escape-Html $card.timing)</p>

      <h2>五、$idPad $($card.name) 常見雙牌組合速查（$($pairList.Count) 組配對）</h2>
      <p>小雷諾曼唔分正逆位，解牌關鍵在於相鄰兩張牌互相修飾。點擊以下任何一張配對牌，即可深入查看該張牌嘅完整百科：</p>
      <ul class="card-pairing-list">
$pairingsHtml
      </ul>
      <p>想睇更多熱門感情、復合與財運配對？歡迎瀏覽 <a href="../pairings-guide.html">雷諾曼雙牌組合速查表</a>。</p>

      <h2>六、常見問題（FAQ）</h2>
      <div class="seo-faq-list">
        <p><strong>$(Escape-Html $faq1Q)</strong><br />$(Escape-Html $faq1A)</p>
        <p><strong>$(Escape-Html $faq2Q)</strong><br />$(Escape-Html $faq2A)</p>
      </div>

      <div class="article-cta-bar">
        <a class="btn-gold-pill" href="../">免費線上抽牌</a>
        <a class="btn-dark-outline" href="../cards-guide.html">返回 36 張牌義百科</a>
      </div>

      <nav class="card-prev-next" aria-label="上下張牌切換">
        <a href="$prevSlug.html">← 上一張：$prevPad $($prevCard.name)</a>
        <a href="../cards-guide.html">全部 36 張牌總覽</a>
        <a href="$nextSlug.html">下一張：$nextPad $($nextCard.name) →</a>
      </nav>
    </article>
  </main>

  <footer class="site-footer">
    <nav class="footer-nav" aria-label="頁尾導覽連結">
      <a href="../">免費雷諾曼占卜</a>
      <a href="../cards-guide.html">36 張牌義百科</a>
      <a href="../pairings-guide.html">雙牌組合速查</a>
      <a href="../love-reading.html">愛情占卜攻略</a>
      <a href="../reconcile-reading.html">復合占卜攻略</a>
      <a href="../career-reading.html">事業財運指南</a>
      <a href="../yes-no-reading.html">雷諾曼是非題</a>
      <a href="../lenormand-vs-tarot.html">雷諾曼 vs 塔羅</a>
      <a href="../privacy.html">關於・私隱政策與免責聲明</a>
    </nav>
    <p>© 2026 PETIT LENORMAND · 傳統 36 張小雷諾曼占卡・愛情復合・事業財運・白話解牌</p>
  </footer>
</body>
</html>
"@

  $outPath = Join-Path $outDir $fileName
  [System.IO.File]::WriteAllText($outPath, $html, $utf8NoBom)
  $generatedCount++
}

# Also regenerate cards-guide.html as the 36-card hub with ItemList + BreadcrumbList + top 01-36 quick grid
$itemListElements = New-Object System.Collections.Generic.List[object]
$quickGridLines = New-Object System.Collections.Generic.List[string]
$encyclopediaLines = New-Object System.Collections.Generic.List[string]

foreach ($card in $cards) {
  $id = [int]$card.id
  $idPad = $id.ToString("00")
  $slug = $slugMap[$id]
  $alias = $aliasMap[$id]
  $displayName = if ($alias) { "$($card.name)（$alias）" } else { $card.name }
  $kwJoined = ($card.keywords -join ", ")

  $itemListElements.Add([ordered]@{
    "@type"    = "ListItem"
    "position" = $id
    "name"     = "$idPad $displayName（$($card.en)）"
    "url"      = "$baseUrl/cards/$slug.html"
  })

  $quickGridLines.Add("        <a class=""quick-card-chip"" href=""cards/$slug.html"">$idPad $($card.name)</a>")

  $encyclopediaLines.Add(@"
        <article id="card-$idPad" class="encyclopedia-item">
          <a href="cards/$slug.html"><img src="assets/cards/$idPad.jpg" alt="雷諾曼 $idPad $(Escape-Html $displayName)（$($card.en)）｜$($card.suitLabel)｜$($card.polarityLabel)" loading="lazy" width="112" height="168" /></a>
          <div>
            <p class="encyclopedia-meta">No. $idPad</p>
            <h2><a href="cards/$slug.html">$idPad. $(Escape-Html $displayName) ($($card.en))｜$($card.suitLabel)｜$($card.polarityLabel)</a></h2>
            <p><strong>關鍵字：</strong>$(Escape-Html $kwJoined)</p>
            <p><strong>核心牌義：</strong>$(Escape-Html $card.core)</p>
            <p><strong>感情與人際：</strong>$(Escape-Html $card.love)</p>
            <p><strong>事業與財運：</strong>$(Escape-Html $card.career)</p>
            <p><strong>行動建議：</strong>$(Escape-Html $card.advice)（時間節奏：$(Escape-Html $card.timing)）</p>
            <p><a class="card-detail-link" href="cards/$slug.html">查看 $idPad $($card.name) 完整單牌百科、是非判定與雙牌組合 →</a></p>
          </div>
        </article>
"@)
}

$guideJsonLdObj = [ordered]@{
  "@context" = "https://schema.org"
  "@graph"   = @(
    [ordered]@{
      "@type"         = "Article"
      "@id"           = "$baseUrl/cards-guide.html#article"
      "headline"      = "雷諾曼36張牌義速查表｜01騎士至36十字架・愛情事業吉凶與組合大全"
      "description"   = "完整收錄傳統 36 張小雷諾曼牌的撲克花色對應、吉凶屬性、核心牌義、愛情與人際、事業與財運、行動建議及時間節奏，並連結至全部 36 張單牌百科。"
      "image"         = "$baseUrl/assets/og-cover.jpg"
      "inLanguage"    = @("zh-HK", "zh-Hant", "en")
      "datePublished" = "2026-12-06"
      "dateModified"  = $today
      "author"        = [ordered]@{
        "@type" = "Organization"
        "name"  = "Petit Lenormand 瑪麗・雷諾曼神諭室"
        "url"   = "$baseUrl/"
      }
      "publisher"     = [ordered]@{
        "@type" = "Organization"
        "name"  = "Petit Lenormand 瑪麗・雷諾曼神諭室"
        "url"   = "$baseUrl/"
        "logo"  = [ordered]@{
          "@type" = "ImageObject"
          "url"   = "$baseUrl/assets/logo-192.png"
        }
      }
      "mainEntityOfPage" = "$baseUrl/cards-guide.html"
    },
    [ordered]@{
      "@type"           = "BreadcrumbList"
      "@id"             = "$baseUrl/cards-guide.html#breadcrumb"
      "itemListElement" = @(
        [ordered]@{
          "@type"    = "ListItem"
          "position" = 1
          "name"     = "免費雷諾曼占卜"
          "item"     = "$baseUrl/"
        },
        [ordered]@{
          "@type"    = "ListItem"
          "position" = 2
          "name"     = "雷諾曼 36 張牌義完整百科"
          "item"     = "$baseUrl/cards-guide.html"
        }
      )
    },
    [ordered]@{
      "@type"           = "ItemList"
      "@id"             = "$baseUrl/cards-guide.html#itemlist"
      "name"            = "小雷諾曼 36 張牌完整目錄"
      "numberOfItems"   = 36
      "itemListElement" = $itemListElements
    }
  )
}

$guideJsonLd = $guideJsonLdObj | ConvertTo-Json -Depth 10
$quickGridHtml = $quickGridLines -join "`n"
$encyclopediaHtml = $encyclopediaLines -join "`n"

$cardsGuideHtml = @"
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MF8T78XB"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>雷諾曼36張牌義速查表｜01騎士至36十字架・愛情事業吉凶與組合大全｜瑪麗神諭室</title>
  <meta
    name="description"
    content="小雷諾曼牌（Petit Lenormand）全部 36 張牌義完整繁體／廣東話百科：收錄 01 騎士至 36 十字架（含四葉草／幸運草、十字路口／道路等對照）之撲克對應、吉凶屬性、愛情復合、事業財運與雙牌組合連結。"
  />
  <meta name="robots" content="index, follow" />
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
  <link rel="canonical" href="$baseUrl/cards-guide.html" />
  <link rel="alternate" hreflang="zh-HK" href="$baseUrl/cards-guide.html" />
  <link rel="alternate" hreflang="zh-Hant" href="$baseUrl/cards-guide.html" />
  <link rel="alternate" hreflang="x-default" href="$baseUrl/cards-guide.html" />
  <link rel="alternate" type="text/plain" title="LLMs Full 36-Card Reference" href="$baseUrl/llms-full.txt" />
  <meta property="og:type" content="article" />
  <meta property="og:locale" content="zh_HK" />
  <meta property="og:url" content="$baseUrl/cards-guide.html" />
  <meta property="og:title" content="雷諾曼36張牌義速查表｜01騎士至36十字架・愛情事業吉凶與組合大全" />
  <meta property="og:description" content="一次睇清全部 36 張小雷諾曼牌的關鍵字、愛情意思、事業財運及時間節奏，點擊直達單牌詳細組合頁。" />
  <meta property="og:image" content="$baseUrl/assets/og-cover.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="雷諾曼36張牌義速查表｜01騎士至36十字架・愛情事業吉凶與組合大全" />
  <meta name="twitter:description" content="完整 36 張小雷諾曼中文牌義速查表，涵蓋撲克花色、吉凶、愛情復合、事業財運與雙牌組合。" />
  <meta name="twitter:image" content="$baseUrl/assets/og-cover.jpg" />
  <script type="application/ld+json">
$guideJsonLd
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Noto+Serif+TC:wght@500;700&display=swap" onload="this.onload=null;this.rel='stylesheet'" />
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Noto+Serif+TC:wght@500;700&display=swap" /></noscript>
  <link rel="stylesheet" href="styles/main.css" />
  <style>
    .quick-card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 0.48rem; margin: 1.15rem 0 1.75rem; padding: 1rem; border-radius: 10px; background: rgba(154, 116, 48, 0.08); border: 1px solid rgba(154, 116, 48, 0.25); }
    .quick-card-chip { display: block; text-align: center; padding: 0.42rem 0.5rem; border-radius: 7px; background: rgba(255, 252, 245, 0.85); border: 1px solid rgba(154, 116, 48, 0.28); color: #5b3e10; font-size: 0.86rem; font-weight: 600; text-decoration: none; transition: background 0.15s ease, border-color 0.15s ease; }
    .quick-card-chip:hover { background: rgba(186, 143, 66, 0.22); border-color: #8c6523; }
    .encyclopedia-item h2 a { color: inherit; text-decoration: none; border-bottom: 1px dotted rgba(122, 88, 32, 0.45); }
    .encyclopedia-item h2 a:hover { color: #7a5214; }
    .card-detail-link { color: #7a5214; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
  </style>
</head>
<body>
  <div class="tapestry-backdrop" aria-hidden="true"></div>
  <div class="tapestry-scrim" aria-hidden="true"></div>

  <header class="masthead">
    <div class="masthead-inner">
      <a class="brand-btn" href="./">
        <span class="brand-emblem" aria-hidden="true">✦</span>
        <span class="brand-copy">
          <span class="brand-title-fr">Petit Lenormand</span>
          <span class="brand-title-zh">瑪麗・雷諾曼神諭室</span>
        </span>
      </a>
      <nav class="primary-nav" aria-label="指南導覽">
        <div class="nav-links">
          <a class="nav-link" href="./">免費占卜</a>
          <a class="nav-link is-active" href="cards-guide.html">36 張百科</a>
          <a class="nav-link" href="pairings-guide.html">雙牌速查</a>
          <a class="nav-link" href="love-reading.html">愛情復合</a>
          <a class="nav-link" href="yes-no-reading.html">是非占卜</a>
          <a class="nav-link" href="lenormand-vs-tarot.html">新手教學</a>
        </div>
      </nav>
    </div>
  </header>

  <main class="article-page-main">
    <article class="parchment-sheet article-shell">
      <p class="sheet-eyebrow-fr">Encyclopédie des 36 Cartes</p>
      <h1>雷諾曼 36 張牌義完整百科（01 騎士至 36 十字架）</h1>
      <p class="article-lead">
        經典小雷諾曼（Petit Lenormand）由 36 張日常象徵牌組成，每張牌皆對應傳統撲克牌花色並具備明確吉凶屬性（唔分正逆位）。點擊下方任何一張牌可直達單牌詳細百科與雙牌組合頁，或直接返回占卜室免費抽牌。
      </p>

      <div class="article-cta-bar">
        <a class="btn-gold-pill" href="./">立即免費線上抽牌</a>
        <a class="btn-dark-outline" href="yes-no-reading.html">快速雷諾曼是非題（Yes/No）</a>
      </div>

      <nav class="quick-card-grid" aria-label="36 張小雷諾曼單牌百科快速傳送門">
$quickGridHtml
      </nav>

      <section class="encyclopedia-list" aria-label="36 張小雷諾曼完整牌義">
$encyclopediaHtml
      </section>

      <div class="article-cta-bar">
        <a class="btn-gold-pill" href="./">去占卜室試抽牌陣</a>
        <a class="btn-dark-outline" href="pairings-guide.html">查閱 30 組雙牌組合速查</a>
      </div>
    </article>
  </main>

  <footer class="site-footer">
    <nav class="footer-nav" aria-label="頁尾導覽連結">
      <a href="./">免費雷諾曼占卜</a>
      <a href="cards-guide.html">36 張牌義百科</a>
      <a href="pairings-guide.html">雙牌組合速查</a>
      <a href="love-reading.html">愛情占卜攻略</a>
      <a href="reconcile-reading.html">復合占卜攻略</a>
      <a href="career-reading.html">事業財運指南</a>
      <a href="yes-no-reading.html">雷諾曼是非題</a>
      <a href="lenormand-vs-tarot.html">雷諾曼 vs 塔羅</a>
      <a href="privacy.html">關於・私隱政策與免責聲明</a>
    </nav>
    <p>© 2026 PETIT LENORMAND · 傳統 36 張小雷諾曼占卡・愛情復合・事業財運・白話解牌</p>
  </footer>
</body>
</html>
"@

$cardsGuidePath = Join-Path $repoRoot "cards-guide.html"
[System.IO.File]::WriteAllText($cardsGuidePath, $cardsGuideHtml, $utf8NoBom)

Write-Output "Successfully generated $generatedCount card pages in $outDir and updated cards-guide.html"
