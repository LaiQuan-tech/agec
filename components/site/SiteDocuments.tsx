import { Fragment } from "react";
import type { SiteDocument } from "@/lib/data";
import { translate, type Lang } from "@/lib/i18n";
import { SHARED } from "@/lib/i18n/shared";
import { MaybeLink } from "./MaybeLink";
import { badgeFor } from "./document-badge";

/**
 * 檔案下載卡 —— 目前有兩個落點：/courses §3「常用表格」底下的系上表單，
 * 與 /admissions §4「申請協助」底下的招生檔案。
 *
 * ## 為什麼是新的一區，而不是塞進既有那排連結
 *
 * §3 原本只有一排 `.resource-row`，四條裡有三條指向臺大教務處
 * （aca.ntu.edu.tw）——那是**校方**的表格。系上自己的表單（申請書、計畫變更、
 * 實習同意…）在站上沒有任何位置，系辦也無從自己維護。把它們混進同一排會讓
 * 讀者分不出哪些是系上的、哪些要跳到學校的系統。
 *
 * ## 為什麼是條列而不是卡片
 *
 * 2026-10-05 客戶要求把這一區從卡片改成條列式：39 份系上表單排成 4 欄卡片、
 * 每張卡最低 280px，桌機這一區要 3,486px、手機要捲 11,554px。現在跟
 * `.resource-row` 一樣是細線分隔的列：左邊一個副檔名徽章、檔名、說明，
 * 右邊一句「下載 ↗︎」。樣式沿用 `.exam-papers` 那一套（site-extensions.css
 * 的 `.document-list`），顏色全部沿用既有 token，沒有新增任何顏色。
 *
 * 列數沒有上限 —— `.document-list` 是一路往下長的 `<ul>`，不像卡片網格有
 * 「第五張換行」的問題，不需要另外處理。
 *
 * ## 為什麼檔名不再是 `<h3>`
 *
 * 群組標題已經是 `<h4 className="document-group">`，h3 包在 h4 底下本來就是
 * 顛倒的大綱結構；改成 `<ul>` 之後讀屏會先唸「清單，共 N 項」，39 個 h3
 * 對讀屏只是噪音而不是額外資訊，所以檔名改成 `<span className=
 * "document-label">`。
 *
 * ## 空的時候不印任何東西
 *
 * 包含小標。表還沒建、或系辦還沒上傳任何檔案時，那一區就跟原本一模一樣 ——
 * 所以 migration 與程式碼誰先上線都可以（見 lib/data.ts 的 getDocuments）。
 * 這也是為什麼呼叫端不需要自己判斷，直接把陣列丟進來就好。
 *
 * ## 文案由呼叫端給
 *
 * 小標與說明是每一頁自己的字（課程資訊講「系上表單」、招生資訊講「招生檔案」），
 * 所以從 props 進來而不是在這裡挑字典 —— 這個元件只負責版型與空狀態。
 * 唯一自己讀字典的是「下載」與推不出副檔名時的備援徽章，那兩個字每一頁都一樣。
 *
 * ## 依分類分組
 *
 * 舊站的常用表格是五組各一個小標（其他／國際碩士專班／碩博相關／招生相關／
 * 課程相關），系辦習慣這樣管。這裡照做：`category` 相同的卡片排成一組、
 * 組前一行 `.document-group` 小標；沒有分類的卡片全部放在最前面、不加小標。
 *
 * 組的順序不另外設定 —— 跟著每一組第一張卡片的 sort_order 走。系辦要把
 * 「招生相關」排到「課程相關」前面，就把它第一張卡的順序數字改小，與其他
 * 列表頁同一種操作，不必多學一個「分類排序」。
 *
 * ⚠️ 分組用 `category_zh`（中文原值）而不是翻譯後的 `category`：英文頁的
 *    分類英文可能只翻了一半，用翻譯後的字分組會讓同一組拆成兩組。
 */

type Group = { key: string | null; heading: string | null; items: SiteDocument[] };

function groupByCategory(documents: SiteDocument[]): Group[] {
  const groups = new Map<string | null, Group>();
  for (const doc of documents) {
    const key = doc.category_zh;
    let group = groups.get(key);
    if (!group) {
      group = { key, heading: doc.category, items: [] };
      groups.set(key, group);
    }
    group.items.push(doc);
  }
  const ordered = [...groups.values()];
  // 沒分類的那一組永遠在最前面，其餘維持首次出現的順序（Map 保序）。
  const loose = ordered.filter((g) => g.key === null);
  const named = ordered.filter((g) => g.key !== null);
  return [...loose, ...named];
}

export function SiteDocuments({
  lang,
  documents,
  heading,
  description,
}: {
  lang: Lang;
  /** 已依 sort_order 排好 —— lib/data.ts 的 getDocuments。 */
  documents: SiteDocument[];
  /** 這一區的小標，例如「系上表單」「招生檔案」。 */
  heading: string;
  /** 小標下面那一行說明。 */
  description: string;
}) {
  if (documents.length === 0) return null;

  const t = translate(SHARED, lang);
  const groups = groupByCategory(documents);

  return (
    <>
      <div className="forms-subhead">
        <h3>{heading}</h3>
        <p>{description}</p>
      </div>

      {groups.map((group) => (
        <Fragment key={group.key ?? "__loose__"}>
          {group.heading ? (
            <h4 className="document-group">{group.heading}</h4>
          ) : null}
          <ul className="document-list">
            {group.items.map((form) => (
              <li key={form.id}>
                <MaybeLink
                  href={form.file_url}
                  // `.document-list i` 是最右欄那句金色的行動呼籲。交給
                  // MaybeLink 的 `arrow`，所以只有真的有檔案時才會出現 ——
                  // 一條還沒上傳檔案的列不會承諾一個點不到的下載。
                  arrow={<i>{t.download} ↗︎</i>}
                >
                  {/* `.document-list` 底下 a/span 的直接子元素：金色徽章與
                      檔名。徽章文字由 document-badge.ts 從檔名推導（與
                      ExamPapers 共用）。檔名刻意不用 h3 —— 原因見檔頭。 */}
                  <span className="document-badge">{badgeFor(form, t.fileBadge)}</span>
                  <span className="document-label">{form.label}</span>
                  {form.description ? <p>{form.description}</p> : null}
                </MaybeLink>
              </li>
            ))}
          </ul>
        </Fragment>
      ))}
    </>
  );
}
