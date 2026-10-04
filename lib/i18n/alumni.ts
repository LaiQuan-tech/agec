import type { Dict } from "@/lib/i18n";

/**
 * Every string on 系友專區 (/alumni) — the one interior page with no DB reads
 * at all, so the whole page is in here.
 *
 * 2026-09-28：客戶要求中文頁不得出現任何英文，含區塊小標。移植時這裡曾刻意
 * 讓幾組大寫拉丁字串在兩種語言間保持一致 —— `PUBLIC LEADERSHIP`、兩個
 * `.story-grid` 小標（ALUMNI GATHERING / STAY CONNECTED）、五個
 * `.alumni-sectors` 標籤 —— 現在全部改成雙語：中文站顯示中文，英文站的原字串
 * 不變。`SectionTitle` 的 `eyebrow`（見 lib/i18n/eyebrows.ts）與 `SUPPORT AGEC`
 * 在這次異動之前就已經雙語化，不受影響。真正還維持兩語言相同的只剩非文字
 * 內容：日期（如 `2026.07.06`）、編號與錨點。
 *
 * Headings that the reference site breaks across two lines are stored as two
 * `Msg`s rather than one string with a marker in it: the `<br />` is a layout
 * decision that has to survive translation, and English rarely breaks where
 * Chinese does.
 *
 * Arrows (`↗`, `→`) are part of the string rather than a separate node: React
 * would otherwise emit two text nodes and the browser shapes the run in two
 * pieces, which measurably shifts the glyph — the same trap documented on
 * InteriorHero's route number.
 */

export const ALUMNI = {
  /**
   * The hero shows both languages at once (title + the other language as its
   * kicker), so this pair is read off the raw `Msg` — `ALUMNI.title.zh` /
   * `ALUMNI.title.en` — not off the translated tree. English matches
   * lib/site-routes.ts so the <h1> and the <title> agree.
   */
  title: { zh: "系友專區", en: "Alumni" },
  hero: {
    lead: {
      zh: "連結跨世代農經人，分享專業歷程、保存共同記憶，並以回饋延續下一代的學習與研究。",
      en: "Connecting AGEC alumni across generations to share professional journeys, preserve a common memory and, through giving back, sustain the learning and research of those who follow.",
    },
    imageAlt: {
      zh: "臺大椰林大道與騎乘腳踏車的學生",
      en: "Students cycling along Royal Palm Boulevard at NTU",
    },
  },
  nav: {
    label: { zh: "系友專區", en: "Alumni" },
    items: [
      {
        href: "#section-1",
        label: { zh: "傑出系友", en: "Distinguished alumni" },
      },
      { href: "#section-2", label: { zh: "系友動態", en: "Alumni news" } },
      /* 系友回娘家。id 是 `#section-events` 而不是接續的 `#section-3`：
         參考站的四個區塊已經佔掉 1–4，改號會動到既有的錨點，而這一區是這次
         新增的功能區塊，不是原設計的第五段。 */
      { href: "#section-events", label: { zh: "系友回娘家", en: "Homecoming" } },
      { href: "#section-3", label: { zh: "支持農經", en: "Support AGEC" } },
      {
        href: "#section-4",
        label: { zh: "李登輝系友專區", en: "Lee Teng-hui Archive" },
      },
      /* 校友服務。id 用 `#section-services` 而不是 `#section-5`，理由與
         `#section-events` 相同：參考站的四個區塊佔掉 1–4，用語意化的 id 才不會
         讓人以為它是原設計的第五段。 */
      {
        href: "#section-services",
        label: { zh: "校友服務", en: "Alumni services" },
      },
    ],
  },
  section1: {
    /** Two lines, broken by a `<br />`. See the note at the top of the file. */
    heading: {
      line1: { zh: "農經人的影響力", en: "AGEC alumni make their mark across" },
      line2: {
        zh: "遍及產官學研",
        en: "government, academia, industry and research",
      },
    },
    description: {
      zh: "從公共政策、學術研究到金融與農企業，系友以專業回應社會需求，也成為下一代的典範。",
      en: "From public policy and academic research to finance and agribusiness, alumni answer society's needs with their expertise — and set the example for the generation behind them.",
    },
    /** `.alumni-feature` — the .85fr/1.15fr text-and-photo split. */
    feature: {
      /**
       * `<span>` kicker above the heading. 2026-09-28 之前中文頁也印英文大寫
       * "PUBLIC LEADERSHIP"（與 en 共用同一個字串）；客戶要求中文站不得出現
       * 英文，改成雙語。
       */
      kicker: { zh: "公共領導", en: "PUBLIC LEADERSHIP" },
      heading: {
        line1: {
          zh: "以農經訓練理解土地、",
          en: "Agricultural economics as a way to read",
        },
        line2: {
          zh: "產業與人的關係。",
          en: "land, industry and the people between them.",
        },
      },
      body: {
        zh: "傑出系友專區將以人物故事呈現專業歷程與社會影響，建立可持續累積的系友知識典藏。",
        en: "This section will present alumni through their own stories — the careers they built and the difference they made — as an archive that keeps growing.",
      },
      /** Placeholder anchor, as on the reference site. */
      // Arrow lives on MaybeLink, not here — see students.ts section2.cta.
      cta: { zh: "探索系友故事", en: "Explore alumni stories" },
      imageAlt: {
        zh: "臺大農業綜合館",
        en: "The Agriculture Complex Building at NTU",
      },
    },
    /**
     * `.alumni-sectors` — 5 tags; `grid-template-columns:repeat(5,1fr)`.
     *
     * 2026-09-28 之前這五個是寫死在 components/site/Alumni.tsx 的大寫拉丁
     * 字串（`SECTORS` 常數），兩種語言共用同一組字，理由是「產業類別的標籤雲，
     * 五格固定寬，翻成中文會撐壞版面」。客戶要求中文站不得出現英文，所以搬進
     * 字典、改成雙語 —— 中文站印中文詞，英文站的五個大寫英文字串不變。
     */
    sectors: [
      { zh: "政府部門", en: "GOVERNMENT" },
      { zh: "學術研究", en: "ACADEMIA" },
      { zh: "金融產業", en: "FINANCE" },
      { zh: "農企業", en: "AGRIBUSINESS" },
      { zh: "國際組織", en: "INTERNATIONAL" },
    ],
  },
  section2: {
    heading: { zh: "持續發生的系友情誼", en: "Alumni ties, still being made" },
    /**
     * `.story-grid` — exactly 3 cards, and not one homogeneous list: the first
     * is a dated news item, the other two are calls to action. Cards 2–3's
     * eyebrows were Latin labels kept identical in both languages until
     * 2026-09-28; the client then asked for zero English on the Chinese site,
     * so their zh values are now translated ("系友聚會" / "保持聯繫") while en
     * keeps the original ALUMNI GATHERING / STAY CONNECTED strings.
     *
     * `url` sits beside the copy the same way `section4.resourcesFallback`
     * carries one, and "#" means the same thing to MaybeLink as an empty
     * value: no destination, so no link and no arrow. Only the third card has
     * somewhere to go — `footer#contact` is rendered on every page by
     * SiteShell, so the anchor stays on /alumni rather than routing home.
     */
    stories: [
      {
        eyebrow: {
          zh: "2026.07.06 · 系友榮耀",
          en: "2026.07.06 · ALUMNI HONORS",
        },
        title: {
          zh: "四位系友榮獲第 8 屆百大青年農民",
          en: "Four alumni selected for the 8th Hundred Outstanding Young Farmers program",
        },
        action: { zh: "閱讀消息", en: "Read the news" },
        // The 百大青年農民 item is not in `news` and has no source URL.
        url: "#",
      },
      {
        eyebrow: { zh: "系友聚會", en: "ALUMNI GATHERING" },
        title: {
          zh: "跨世代交流，讓經驗成為共同資產",
          en: "Exchange across generations turns experience into shared ground",
        },
        action: { zh: "近期活動", en: "Upcoming events" },
        // 同一頁下方的系友回娘家區塊（alumni_events，audience = alumni）。
        url: "#section-events",
      },
      {
        eyebrow: { zh: "保持聯繫", en: "STAY CONNECTED" },
        title: {
          zh: "更新系友資料，與母系保持聯繫",
          en: "Update your alumni record and stay in touch with the department",
        },
        action: { zh: "聯絡我們", en: "Contact us" },
        url: "#contact",
      },
    ],
  },
  /** `.donation-grid` — the one section with no `header.inner-section-title`. */
  section3: {
    heading: {
      line1: { zh: "讓一份支持，", en: "Let your support become" },
      line2: { zh: "成為下一代的機會。", en: "the next generation's opportunity." },
    },
    body: {
      zh: "系友捐贈支持獎助學金、國際交流、研究設備與學生活動，讓農經教育持續回應新時代的挑戰。",
      en: "Alumni giving funds scholarships, international exchange, research equipment and student activities, keeping an AGEC education equal to the challenges of a new era.",
    },
    // Arrow lives on MaybeLink, not here — see students.ts section2.cta.
    // 連到系上匯款帳號的內頁 /alumni/giving（不再是臺大捐款平台）。頁尾同一
    // 條連結用同一組字（lib/i18n/giving.ts 的 GIVING.linkLabel 引用這裡）。
    cta: { zh: "前往支持農經", en: "Support AGEC" },
  },
  section4: {
    heading: { zh: "李登輝系友專區", en: "The Lee Teng-hui Alumni Archive" },
    description: {
      zh: "彙整求學紀事、珍貴照片、著作、捐贈書目與紀念活動，保存系友與母系之間的歷史連結。",
      en: "Study records, rare photographs, publications, donated books and commemorative events, gathered to preserve the historical bond between alumni and their department.",
    },
    /**
     * `.archive-grid` — exactly 3 cards; `article:first-child{border-left}`
     * paints the grid's left edge, so a 4th would wrap with no left border.
     */
    items: [
      {
        no: "01",
        title: { zh: "求學紀事", en: "Student years" },
        body: {
          zh: "從農經學習到公共服務的生命軌跡",
          en: "A life that ran from agricultural economics to public service",
        },
      },
      {
        no: "02",
        title: { zh: "捐贈書目", en: "Donated books" },
        body: {
          zh: "中文、英文、日文著作與期刊典藏",
          en: "Chinese, English and Japanese works and journals in the collection",
        },
      },
      {
        no: "03",
        title: { zh: "影像史料", en: "Photographic records" },
        body: {
          zh: "珍貴照片與重要紀念活動紀錄",
          en: "Rare photographs and records of major commemorative events",
        },
      },
    ],
  },

  /**
   * `#section-services` —— 臺大校友中心與校級的校友服務。
   *
   * 系友專區原本只講系上的事（傑出系友、系友動態、回娘家、捐贈、李登輝專區），
   * 但系友真正常用的幾件事 —— 校友證、尋找校友、成績單與學位證明 —— 都在
   * **校級**單位手上。少了這一段，系友得先猜到要去臺大首頁再往下找。
   *
   * 四條不是版型限制：2026-10-05 起 `.resource-row` 由 site-extensions.css
   * 覆寫成細線分隔的直向清單（`display:block`，蓋掉 site.css 的四欄格線），
   * 列數沒有上限，第五條就是第五列 —— 要再加一條直接加，不必湊成四的倍數。
   *
   * ⚠️ 硬編而不是走 `getLinks("alumni")`，與 /courses §3 的臺大課程資源同一個
   * 判斷：這些是校級單位維護的固定入口，不是系辦會逐季調整的內容。真的要交給
   * 後台維護的話，`links` 表已經有 section='alumni'，但那裡目前躺著兩列沒有
   * 網址的殘留資料（系友捐贈、系友動態），要先清掉，否則會多印兩張點不下去的卡。
   *
   * 網址 2026-09-08 全部實測 200。
   */
  section5: {
    heading: { zh: "臺大校友中心", en: "The NTU Alumni Center" },
    description: {
      zh: "校友證、尋找校友、成績單與學位證明申請等校級服務，由臺大校友中心提供。",
      en: "Alumni cards, the alumni directory, transcripts and degree certificates — university-level services run by the NTU Alumni Center.",
    },
    links: [
      {
        label: { zh: "臺大校友中心", en: "NTU Alumni Center" },
        url: "https://www.alumni.ntu.edu.tw/",
      },
      {
        label: { zh: "電子校友證", en: "Digital alumni card" },
        url: "https://www.alumni.ntu.edu.tw/AlumniServe/AlumniCardInfo",
      },
      {
        label: { zh: "尋找校友", en: "Find an alum" },
        url: "https://www.alumni.ntu.edu.tw/AlumniServe/FindAlumni",
      },
      {
        label: { zh: "成績單與學位證明", en: "Transcripts and certificates" },
        url: "https://www.aca.ntu.edu.tw/w/aca/FolksonomyAlumni",
      },
    ],
  },
} satisfies Dict;
