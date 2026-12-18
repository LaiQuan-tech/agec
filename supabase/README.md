# Supabase 資料庫變更

專案 ref：`amwiaanlvxupzfzaruwr`

## 怎麼執行

這個專案**沒有裝 Supabase CLI**（需要 Docker，且本機磁碟吃緊），所以 migration 是**人工貼進 Supabase Dashboard 的 SQL Editor** 執行。

因為沒有 CLI 就沒有 `schema_migrations` 表，執行紀錄只能靠下面這張表人工維護。**跑完一支就回來勾記。**

檔名慣例沿用 Supabase CLI 的 `YYYYMMDDHHMMSS_描述.sql`，這樣日後想接 CLI 可以直接用。

**每一支 SQL 都寫成可重複執行**（`create ... if not exists`、`drop policy if exists` 後才 `create`），重跑不會炸。

## 執行順序與紀錄

依檔名順序執行。`admin_allowlist` 必須早於 `rls_policies` 與 `storage_buckets`（後兩者依賴 `is_admin()`）。

| # | 檔案 | 內容 | 已執行 |
|---|---|---|---|
| 0 | `checks/00_preflight.sql` | 唯讀。列出既有 policy | ✅ 2026-08-09 |
| 1 | `migrations/20260814090000_posts_table.sql` | 建 `posts` 表、constraints、indexes、`updated_at` trigger | ✅ 2026-08-09 |
| 2 | `migrations/20260814090100_admin_allowlist.sql` | 建 `admin_users` 白名單表與 `is_admin()` 函式 | ✅ 2026-08-09 |
| 3 | **人工步驟** | 在 Dashboard 建系辦帳號後，執行檔案末尾註解裡的 `insert into admin_users` | ✅ 2026-08-12 |
| 4 | `migrations/20260814090200_rls_policies.sql` | 六張表的讀寫 policy | ✅ 2026-08-09 |
| 5 | `migrations/20260814090300_storage_buckets.sql` | `blog` bucket、四個 bucket 的大小與 mime 限制、objects policy | ✅ 2026-08-09 |
| 6 | `checks/verify_rls.sql` | 驗收（唯讀），逐段對照 FAIL 判準 | ✅ 2026-08-09 全數 PASS |
| 7 | `migrations/20260814090400_faculty_extend.sql` | `faculty` 加 `name_en`、`experience` 兩欄（另有一行防禦性的 `email` if not exists）；註解記錄 7 種 category 對應的卡片版型 | ✅ 2026-08-14 |
| 8 | `migrations/20260814090500_faculty_seed_2026.sql` | 師資頁 37 筆人員資料（22 主卡 + 客座 1 + 名譽 5 + 退休 6 + 行政 3）。以姓名為自然鍵 upsert，不刪任何資料 | ✅ 2026-08-14 |
| 10 | `migrations/20260901120000_alumni_events.sql` | 建 `alumni_events` / `alumni_event_registrations` 兩張表、RLS、`register_for_alumni_event()` 與 `cancel_alumni_registration()` 兩支函式 | ✅ 2026-09-01 |
| 11 | `migrations/20260902100000_admin_user_management.sql` | 後台兩層權限（`admin_users.role`、`admin_role()`、`is_manager()`）、`created_by`、保底 trigger、操作日誌 `admin_audit_log` 與通用稽核 trigger | ✅ 2026-09-02 |
| 12 | `migrations/20260908100000_faculty_extension.sql` | `faculty` 加 `extension`（分機）一欄。🔴 **必須在推程式碼之前跑** —— `FACULTY_COLUMNS` 是逐一列欄位的，欄位不存在會讓 /faculty 整頁空白 | ✅ 2026-09-08 |
| 13 | `migrations/20260908110000_capabilities.sql` | 建 `capabilities` 表（/admissions §3 的核心能力膠囊）、RLS、明寫 grant/revoke、稽核 trigger，並種入原本硬編的 8 筆。沒有部署順序限制：表不存在時前台會退回 `lib/i18n/admissions.ts` 的備援 | ✅ 2026-09-08 |
| 14 | `migrations/20260908120000_drop_posts_and_blog.sql` | 刪除部落格殘留的 `public.posts` 資料表。🔴 blog 儲存桶**不能用 SQL 刪**（Supabase 擋住直接 delete storage.buckets，而 Management API 是單一交易，會把同一批的 drop table 一起回滾）—— 桶子另走 Storage API | ✅ 2026-09-08 |
| 14 | `migrations/20260908120000_course_forms.sql` | 建 `course_forms` 表（/courses §3 的系上專屬表單下載卡）、RLS、明寫 grant/revoke、稽核 trigger。沒有種子資料，也沒有部署順序限制：表不存在時 `getCourseForms()` 回空陣列，前台整區不印，§3 維持原樣 | ✅ 2026-09-08 |
| 15 | `migrations/20260908130000_programs_admission_url.sql` | `programs` 加 `admission_url` 一欄（/admissions §1 學制卡「查看招生資訊」各自的去處）。🔴 **必須在推程式碼之前跑** —— `PROGRAM_COLUMNS` 是逐一列欄位的，欄位不存在會讓學制卡、首頁招生卡與 /courses 的學制籤同時空掉 | ✅ 2026-09-08 |
| 16 | `migrations/20260908140000_links_program.sql` | `links` 加 `program` 一欄（/admissions §4 的學制標記，null = 共通）。🔴 **必須在推程式碼之前跑** —— `LINK_COLUMNS` 是逐一列欄位的，欄位不存在會讓 /students、/courses、/admissions 三頁的 `.resource-row` 同時退回硬編備援 | ✅ 2026-09-08 |
| 17 | `migrations/20260908150000_documents.sql` | `course_forms` 改名為 `documents` 並加 `section` 欄（courses / admissions），讓檔案下載從課程資訊放大到全站。🔴 **必須在推程式碼之前跑** —— 表名與 `DOCUMENT_COLUMNS` 都變了 | ✅ 2026-09-08 |
| 18 | `migrations/20260908160000_faculty_homepage.sql` | `faculty` 加 `homepage_url` 一欄（老師的個人／實驗室網頁，四種卡片版型都會印）。🔴 **必須在推程式碼之前跑** —— `FACULTY_COLUMNS` 是逐一列欄位的，欄位不存在會讓 /faculty 整頁空白 | ✅ 2026-09-08 |
| 19 | `migrations/20260908170000_faculty_bio.sql` | `faculty` 加 `bio_html` / `bio_html_en` / `bio_json` / `bio_json_en` 四欄（站內個人頁的內文，形狀照 news 的內文）。🔴 **必須在推程式碼之前跑** —— `FACULTY_COLUMNS` 是逐一列欄位的 | ✅ 2026-09-08 |
| 20 | `migrations/20260908180000_news_expires_at.sql` | `news` 加 `expires_at`（結束日期，含當天）與 `expires_effective`（generated，null 折成 infinity）＋索引。🔴 **必須在推程式碼之前跑** —— 前台九支查詢都會加上 `expires_effective >= 今天` | ✅ 2026-09-08 |
| 21 | `migrations/20260911100000_program_requirements.sql` | `programs` 加 `requirements_html` / `_html_en` / `_json` / `_json_en` 四欄（各學制修業規定頁 /courses/[program] 的內文），並種入四個學制的中文原文。🔴 **必須在推程式碼之前跑** —— `PROGRAM_COLUMNS` 是逐一列欄位的 | ✅ 2026-09-11 |
| 22 | `migrations/20260914100000_documents_category_program.sql` | `documents` 加 `category` / `category_en`（前台依分類分組、各組一個小標）與 `program`（標了學制的檔案出現在該學制的修業規定頁底下；招生檔案依它分學制篩選）三欄，都可為 null。🔴 **必須在推程式碼之前跑** —— `DOCUMENT_COLUMNS` 是逐一列欄位的，欄位不存在會讓 /courses 與 /admissions 的檔案區整個消失 | ✅ 2026-09-14 |
| 23 | `migrations/20260914110000_page_copy_students.sql` | 建 `page_copy` 表（固定格位的頁面文案，第一頁是學生專區：4 步驟、校園生活、會長＋5 部門共 24 格）、RLS、明寫 grant/revoke、稽核 trigger，種入字典裡現在的字；並把四條教務處表格連結從 `links.section='courses'` 搬到 `'students'`。🔴 **必須在推程式碼之前跑** —— 新程式只讀 `links.section='students'` | ✅ 2026-09-14 |
| 24 | `migrations/20260915100000_news_program.sql` | `news` 加 `program`（學制標記，值同 programs.name），並把 156 則招生消息依舊站四頁的清單一次標好（大學部 33／碩士班 20／博士班 33／碩士在職專班 54／國際專班 16）；刪掉 links 三張指向舊站的簡章／書面資料／考古題卡（改成程式裡的學制入口卡）。🔴 **必須在推程式碼之前跑** —— `NEWS_COLUMNS` 是逐一列欄位的，欄位不存在會讓首頁與 /news 整個空掉 | ✅ 2026-09-15 |
| 25 | `migrations/20260916100000_page_copy_about.sql` | 只有種子，不建表、不改欄位：往第 23 步建好的 `page_copy` 表種入本系簡介（page=`about`）42 個格位 —— 頁首導言、系史沿革（標題／說明／照片說明＋5 個里程碑的年份／標題／內文）、使命與願景（標題／引言＋4 張卡）、系所榮譽（標題＋4 個徽章字／說明）、環境與設備（標題＋3 個圖說）。值由 `scripts/page-copy-seed.ts about` 從 `lib/page-copy/about.ts` 的 `ABOUT_COPY_DEFAULTS` 產生，語言中立的 9 格（年份、徽章字）zh = en。`on conflict do nothing`，可重跑。沒有部署順序限制：沒跑時前台退回字典、後台第一次儲存會自己 upsert 出這 42 列 | ✅ 2026-09-16 |
| — | （無 migration）`page_copy` 第三頁 **giving**（匯款帳號資訊，/alumni/giving，後台 /admin/giving） | **不種子**：銀行、帳號、戶名只有系辦知道，程式裡沒有可信的預設值可以種（`lib/page-copy/giving.ts` 的 `GIVING_COPY_DEFAULTS` 全是空字串）。八列由系辦在 /admin/giving 第一次儲存時 upsert；沒填帳號之前前台印「整理中」、/alumni 的按鈕不出現。不建表、不改欄位，沒有部署順序限制 | 2026-09-22 |
| 26 | `migrations/20260917100000_events_audience.sql` | `alumni_events` 加 `audience`（`alumni`／`general`，not null，預設 `alumni`）＋ CHECK ＋ `(audience, starts_at)` 索引。**表名與兩支 RPC 的名字不改**：一般活動也住在 `alumni_events` 裡，由 `audience` 決定它出現在 /alumni 還是 /news 的活動報名區、活動頁前綴是 `/alumni/events/` 還是 `/news/events/`，以及報名表收不收畢業年度／學制。既有的 1 筆維持 alumni。🔴 **必須在推程式碼之前跑** —— `ALUMNI_EVENT_COLUMNS`／`EVENT_COLUMNS` 是逐一列欄位的，欄位不存在會讓 /alumni 的活動區、所有活動頁與後台活動列表同時空掉 | ✅ 2026-09-17 |
| 27 | `migrations/20260919100000_news_public_read_published.sql` | `news` 的 "public read news" policy 從 `using (true)` 改成 `using (status = 'published')`：草稿不再能被公開的 anon key 直接打 PostgREST 讀走（上線前安全測試 security-2）。後台走 `admin write news`（for all，含 select）不受影響；前台走 service_role 也不受影響，所以沒有部署順序限制。本機 PostgreSQL 18 連跑兩次驗過：anon／非管理者只看得到 published，管理者仍看得到草稿 | ✅ 2026-09-19（正式 DB 上另有一條 Dashboard 手建、repo 沒有的舊 policy「public read」using (true)，policy 之間是 OR，已一併刪除；faculty／courses／links／programs 也各有一條同名舊 policy，那四張表本來整表公開，留著無害） |
| 9 | **人工步驟** | 清掉 `faculty` 原本的 8 筆佔位假資料。語句在第 8 支檔案末尾的註解區塊，**先跑 select 版本確認清單再改成 delete** | ✅ 2026-08-14 |

第 7、8 支必須照順序跑（seed 依賴 extend 新增的兩個欄位）。兩支都在本機
PostgreSQL 18 上連跑兩次驗證過：第二次不會產生重複列，欄位值與參考站
`faculty.html` 逐欄比對 37/37 相符，23 個 `photo_url` 全部對得到
`public/images/faculty/` 的實體檔案。

第 9 步為什麼不寫進 migration：第 8 支是以姓名比對做 upsert，只會覆蓋名字
對得上的佔位資料，對不上的會留在表上（實測 8 筆裡有 7 筆會留下），讓師資頁
多出幾張沒照片、分類也對不上篩選標籤的卡片。刪除不可逆，且系辦若已自行在
後台新增過真的師資也會被同一條 `where` 掃到，所以交給人工確認。

## 2026-09-17 資料匯入（不是 migration）

`scripts/import-exams.py --write`：舊站「考古題專區」`/zh_tw/link/link5` 97 個檔案
連檔案 → `documents`（section=admissions、category=考古題），依 program 分
碩士班 36（招生 8 個年度＋甄試 6 個年度）／博士班 18（6 個年度）／碩士在職專班 43
（19 個年度），檔案在 Storage `attachments/exams/`。`description` 存舊站年度標題
原文（例如「111碩士班招生考題」），是前台依年度分組、科目並排顯示的鍵。碩士在職
專班那組 43 筆裡有 21 筆的舊站 `title` 屬性其實是原始檔名，腳本清出真正科目名後
「管理與經營實務」出現 4 種寫法（字序相反／多「含統計應用」／多一個「學」字）——
舊站本身逐年命名不一致，如實保留、不強行合併，這 14 筆的 `label_en` 是 null。
`sort_order` = 分組序（頁面順序 0–3）×1000 ＋ (150−民國年)×10 ＋ 組內科目序（該
年度標題底下第幾個科目，從 1 算），理論最大值 3549，在後台表單 0–9999 的驗證
範圍內。已執行：上傳 97、寫列 97，重跑一次驗過冪等（0 新增）。⚠️ 同 2026-09-15
表單匯入，這批也走 service role、不進稽核日誌。

## 2026-09-15 執行紀錄（第 24 步）

`20260915100000_news_program.sql` 經 Management API 執行，**在推程式碼之前**，連跑兩次驗過
可重複執行。驗收：`news.program` 分布 碩士在職專班 54／大學部 33／博士班 33／碩士班 20／
國際專班 16、招生消息 null 0、非招生消息全部 null；`links` section=admissions 只剩「聯絡系辦」。

## 2026-09-15 資料匯入（不是 migration）

`scripts/import-forms.py --write`：舊站常用表格 39 份 → `documents`（section=courses，
分類 其他 8／國際碩士專班 9／碩博相關 11／招生相關 9／課程相關 2），檔案在
Storage `attachments/forms/`。⚠️ 用 service role 直接寫，`log_admin_change` 對
`auth.uid()` 為 null 的寫入不記錄，所以操作日誌裡看不到這 39 筆（同 2026-08-31 的
消息搬運）。系辦之後在後台改這些列時會正常記錄。

## 2026-09-14 執行紀錄（第 23 步）

`20260914110000_page_copy_students.sql` 經 Management API 執行，**在推程式碼之前**，
連跑兩次驗過可重複執行。驗收：`page_copy` 24 列；`links` section=students 8 列、
courses 0 列，教務處四條（id 19–22）排 1–4、原本四條排 5–8；policy
`public read page_copy` / `admin write page_copy`；trigger `log_admin_change`；
anon 只有 SELECT、authenticated 有 DELETE/INSERT/SELECT/UPDATE。
本機以新程式渲染 /students 與 /en/students，與正式站改動前的文字逐行比對 0 差異。

## 2026-09-14 執行紀錄（第 22 步）

`20260914100000_documents_category_program.sql` 經 Management API 執行，**在推程式碼之前**。
驗收：`category | YES | text`、`category_en | YES | text`、`program | YES | text`；
既有 2 列的三欄全部是 null（前台行為不變：沒有分組小標、學制頁沒有檔案）。

## 2026-09-08 執行紀錄（第 20 步）

`20260908180000_news_expires_at.sql` 經 Management API 執行，**在推程式碼之前**。
驗收：`expires_at | YES | date`；585 列的 `expires_at` 全部是 null，
`expires_effective` 相應全部是 `infinity`（行為完全不變）。

用兩則消息實測過整條路徑（驗完已清空）：結束日期設在昨天的那一則從 /news、
首頁、分類頁、年份頁與搜尋結果全部消失，它自己的頁面回 404，靜態產生的頁數
也從 1578 掉到 1574；結束日期設在 30 天後的那一則照常顯示。後台兩則都還看得到、
也改得回來。

## 2026-09-08 執行紀錄（第 19 步）

`20260908170000_faculty_bio.sql` 經 Management API 執行，**在推程式碼之前**。
驗收：四欄都在（html 是 text、json 是 jsonb、全部 nullable）；37 列的
`bio_html` 都是 null，所以還沒有任何一位老師有站內個人頁。

`bio_html` 是不是 null 決定三件事，而且只有一個判斷點（`getFacultyById`
直接回 null）：卡片的連結指向站內還是站外、`generateStaticParams` 產生哪些頁、
以及 /faculty/[id] 對其他 id 回 404。

## 2026-09-08 執行紀錄（第 18 步）

`20260908160000_faculty_homepage.sql` 經 Management API 執行，**在推程式碼之前**
（FACULTY_COLUMNS 逐一列欄位，欄位不存在 /faculty 會整頁空白 —— 第 12 步當時
實測過那個症狀）。驗收：`homepage_url | YES | text`；37 列全部是 null，
所以前台維持原本的樣子，系辦在 /admin/faculty 填一個就多一行。

## 2026-09-08 執行紀錄（第 17 步）

`20260908150000_documents.sql` 經 Management API 執行，**在推程式碼之前**。
改名前這張表是空的、也還沒有任何稽核紀錄，所以是最便宜的改名時機。五項驗收：

| 驗收 | 結果 |
|---|---|
| 表名 | `course_forms` = null、`documents` 存在 |
| `section` 欄 | `NO`（not null）、預設 `'courses'::text`、CHECK 限 courses / admissions |
| RLS policy | `public read documents`、`admin write documents`（舊的兩條帶著舊表名，已一併換掉） |
| 稽核 trigger | `log_admin_change` 仍在（rename 吃 OID，不受影響） |
| 表層權限 | anon 只有 SELECT；authenticated 有 DELETE/INSERT/SELECT/UPDATE |

### 為什麼要改名

`course_forms` 綁著「課程」，但現在也放招生的檔案（招生簡章、書面資料格式、
考古題）。那三樣目前在舊系網 www.agec.ntu.edu.tw 上，是系上自己的內容，
要逐步搬進新站 —— 詳見 2026-09-08 的外連稽核：全站 32 條外連裡只有那 3 條
指向舊系網，其餘 8 條是教務處、計中、學務處等**別的單位**維護的系統，
留在外連才正確，抄進來只會做出一份會過期的複本。

## 2026-09-08 執行紀錄（第 16 步）

`20260908140000_links_program.sql` 經 Management API 執行，**在推程式碼之前**。
驗收：欄位 `program | YES | text`；現有 18 列（admissions 4、alumni 2、
courses 4、journal 4、students 4）的 `program` 全部是 null。

全部 null 表示前台維持原本的行為：/admissions §4 的學制篩選籤**不會出現**，
四張卡照舊。系辦在 /admin/links 把招生簡章拆成四筆、各標一個學制之後，那一排
籤才會長出來。

## 2026-09-08 執行紀錄（第 15 步）

`20260908130000_programs_admission_url.sql` 經 Supabase Management API 執行，
**在推程式碼之前**（這一支有部署順序限制）。驗收：

    select column_name, is_nullable, data_type from information_schema.columns
     where table_schema='public' and table_name='programs' and column_name='admission_url';
    -- admission_url | YES | text

    select name, admission_url from public.programs order by sort_order;
    -- 四列，admission_url 全為 null

四列都是 null，所以前台維持原本的行為（四張學制卡都連到
/news/category/admissions）。系辦到 /admin/programs 逐一填上各學制的招生頁之後
才會分流。

## 2026-09-08 執行紀錄（第 14 步）

`20260908120000_course_forms.sql` 經 Supabase Management API
（`/v1/projects/{ref}/database/query`）執行，與第 12–13 步同一個管道。
四項驗收全數通過：

| 驗收 | 結果 |
|---|---|
| 表建立且為空 | `count(*)` = 0 |
| 表層權限 | anon 只有 `SELECT`；authenticated 有 `SELECT/INSERT/UPDATE/DELETE`（寫入仍受 RLS 的 `is_admin()` 把關） |
| 稽核 trigger | `log_admin_change` 已掛上 |
| RLS policy | `public read course_forms` (SELECT)、`admin write course_forms` (ALL) |

整支再跑一次確認可重複執行：HTTP 201、無錯誤、`count(*)` 仍為 0。

表是空的，所以前台的「系上表單」區塊還不會出現 —— 系辦到
`/admin/forms` 新增第一筆並上傳檔案之後才會顯示。

## 2026-09-08 執行紀錄（第 14 步：刪 posts 與 blog）

刪之前查過：`public.posts` 0 列、blog 桶 0 個物件、沒有 view 相依於 posts、
沒有外鍵指向 posts。

🔴 **`public.set_updated_at()` 沒有一起刪，而且不能刪。** 它定義在部落格那一支
migration（20260814090000_posts_table.sql）裡，但現在被 `alumni_events` 與
`alumni_event_registrations` 兩張表的 trigger 使用。本機拋棄式 PostgreSQL 驗過：
drop table 之後函式還在、兩個系友活動的 trigger 還掛著、實際 insert/update 正常。

🔴 **桶子不能用 SQL 刪。** 第一次把兩件事寫在同一支 migration 裡送進 Management
API，回的是：

    ERROR: 42501: Direct deletion from storage tables is not allowed.
           Use the Storage API instead.

而 `/database/query` 是整批放在一個交易裡跑的，所以那一行 `drop table` **也被
一起回滾了** —— 查完發現 posts 表原封不動還在。分成兩步之後才成功：SQL 只做
資料表，桶子走 `DELETE /storage/v1/bucket/blog`（回 `Successfully deleted`）。

刪完複查：posts 表為 null、blog 桶 0 個、剩下 attachments／journal／photos／
posters 四個桶、`set_updated_at()` 仍在且兩個系友活動的 trigger 完好。

程式碼端同步清掉：`lib/admin/action-result.ts` 的 `CONSTRAINT_MESSAGES` 原本
五條全是 posts_*，已換成對正式站 pg_constraint 清查後真正存在、而且後台碰得到
的那幾條；兩處指向已刪除目錄 `admin/posts/` 的註解也修正了。

## 2026-09-08 執行紀錄（第 12–13 步）

兩支都經 Supabase Management API（`/v1/projects/{ref}/database/query`）執行。
第 11 支的稽核 trigger 掛載迴圈同時被改成「跳過還不存在的表」
（`continue when to_regclass(...) is null`）—— 沒有這一行的話，把
`capabilities` 加進表名陣列會讓第 11 支反過來相依於第 13 支，在還沒跑第 13 支
的資料庫上重跑它會整支失敗，而那一支的賣點就是可以重複執行。

兩支在本機 PostgreSQL 18 上以拋棄式資料庫逐角色驗過（`auth.uid()` 替身 +
anon / authenticated / 白名單三種身分）：

- `anon` 讀得到 `capabilities`、三種寫入**都在表層權限就被擋**
  （`permission denied for table`，不是靠 RLS）—— 明寫 `revoke` 有意義
- 非白名單的登入者被 RLS 擋（`new row violates row-level security policy`）
- 白名單使用者 insert / update / delete 都成功，且三筆都寫進 `admin_audit_log`，
  `label` 欄不是 null（欄名取 `label` 就是為了讓稽核 trigger 的
  `coalesce(title, name, label, slug, code, email)` 找得到）
- 整支重跑：`capabilities` 仍是 8 筆，沒有重複列

跑完在正式站驗過：`faculty.extension` 存在且 37 人全為 null、`capabilities`
匿名讀得到 8 筆、匿名 insert 回 401 / 42501。

⚠️ 驗證期間曾暫時給 5 個人（每種卡片版型各一個）填測試分機、並新增第 9 筆
測試標籤，確認四種版型與中英兩個語系都印得出來之後**已全部清除**。
清除後複查：`capabilities` 8 筆、有分機者 0 人、有信箱者 36 人（未受影響）。

## 2026-08-14 執行紀錄（第 7–9 步）

三步都經 Supabase Management API（`/v1/projects/{ref}/database/query`）執行，
不是貼進 Dashboard。**注意 API 有 Cloudflare 擋 User-Agent** —— python
`urllib` 直打會回 403 error code 1010，看起來像 token 無效其實不是；用
`curl` 或自帶合理 UA 就正常。

第 8 支跑完統計是 45 筆＝新的 37 筆＋原本 8 筆佔位（與上面預期的一致，
upsert 沒有覆蓋到它們）。第 9 步照檔尾指示先跑 select 版本，列出的 8 筆
全部是 `教師姓名 1`～`教師姓名 8`、照片都指向同一張 `portrait.png`，確認
無誤後才執行 delete。刪除前已備份到 `/tmp/faculty-placeholder-backup.json`。

刪除後統計：專任 12／兼任 9／退休 6／名譽 5／行政 3／合聘 1／客座 1，
合計 **37 筆**，有照片 23、有 email 36 —— 與 seed 檔自己寫的驗收預期逐項相符。

## 2026-08-09 執行紀錄

preflight 發現五張表都有一條名為 `auth write` 的 policy：

```
cmd=ALL   using = (auth.role() = 'authenticated')
```

配上當時開著的 `disable_signup`，代表任何人註冊一個帳號就能對 news /
faculty / courses / programs / links 任意增刪改。這是實際可利用的，不是
理論風險。`rls_policies` 的 DO block 已將這五條移除。

移除後以「模擬 authenticated 身分」實測（未建立任何帳號，用
`set_config('role','authenticated')` 加隨機 uuid claims）：寫入 news /
posts、更新 faculty、刪除 links、讀取或竄改 `admin_users` 全部被擋，
公開讀取不受影響。資料筆數在測試前後一致（10/8/6/5/7）。

## 2026-09-08 Auth 設定變更（忘記密碼 ＋ 密碼強度）

經 Management API（`/v1/projects/{ref}/config/auth`）改的四項：

| 設定 | 之前 | 之後 | 為什麼 |
|---|---|---|---|
| `site_url` | `http://localhost:3000` | `https://agec-theta.vercel.app` | 🔴 重設密碼的信會用它組連結。不改的話系辦收到的信會指向 localhost |
| `uri_allow_list` | （空） | 正式站 ＋ `localhost:3000` / `:3100` | `redirectTo` 不在清單裡會被 Supabase 忽略，退回 Site URL |
| `password_min_length` | 6 | **8** | 臺大計中資安要求 |
| `password_required_characters` | （無） | 英文字母 ＋ 數字兩組 | 同上，「英數字混合」 |

密碼政策是**專案層級**的，不論從哪一條路設密碼都擋得住：後台的新增人員、
重設密碼、忘記密碼的重設頁，以及 Supabase Dashboard。直接打 auth API 驗過：

    abc123    → Password should be at least 8 characters.
    abcdefgh  → should contain at least one character of each: …, 0123456789.
    12345678  → 同上
    abcd1234  → 通過密碼檢查

⚠️ 兩件與這次有關、但**還沒處理**的事：

1. **自訂 SMTP**：2026-09-19 起寄信改走 Resend（萊乾資訊的帳號，寄件網域
   `laiquan.co` 已驗證；系上自己的網域要請計中加 DNS 紀錄才能用）。兩條路：
   - 站內程式寄的信（活動報名確認信）走 `lib/email.ts` 的 Resend HTTP API，
     Vercel 要設 `RESEND_API_KEY`（沒設就不寄，報名仍成立）。
   - Supabase Auth 的信（忘記密碼）要在 Dashboard → Project Settings → Auth →
     SMTP Settings 設：host `smtp.resend.com`、port `465`、user `resend`、
     password ＝同一把 Resend API key、sender `noreply@laiquan.co`、名稱
     「國立臺灣大學農業經濟學系」；順便把 rate limit 從每小時 2 封調高。
     Management API 的 `PATCH /config/auth` 也能設（欄位 `smtp_host` …
     `smtp_pass`），但這是寫入金鑰庫，我的自動模式會擋，所以交人手動。
     沒設之前忘記密碼仍走 Supabase 內建信箱（每小時 2 封、易進垃圾郵件）。

2. **開放註冊還是開著的**（`disable_signup: false`）。下面那一段第 1 點從
   2026-08 就記著要關，至今未關。白名單擋住了寫入權，但沒有理由留著。

## 備份（2026-09-08 查核）

需求：資料庫備份至少保留 7 天內的備份檔。

> **2026-12-18 更新：專案已轉到 Free 組織 `lqtech-free`，以下「資料庫：符合」
> 一節描述的 Pro 每日備份已不存在。** 改由維護者電腦上的每日自動備份滿足需求：
> 每天匯出資料庫（結構＋全部資料＋Auth 使用者）**與 Storage 全部檔案**，保留
> 14 份，超過 36 小時沒成功會跳通知；還原已在本機 Postgres 實測，筆數 0 差異。
> 位置與還原步驟在維護者電腦的 `~/SupabaseBackups/README.md`（含個資，不放進
> 這個公開 repo）。代價：備份依賴那台電腦開機；Free 方案一週無人使用會暫停專案。
> 轉移當下核對：49 個頁面狀態碼與轉移前相同、13 張表筆數相同、Storage 檔案可讀、
> 寄信（Resend SMTP）設定仍在。下面 Storage 一節提到的缺口，也由這份備份補上。

### 資料庫：符合

組織方案是 **Pro**，`walg_enabled: true`，每天自動做一次實體備份、保留 7 份。
查核當下（`GET /v1/projects/{ref}/database/backups`）確實有連續七天、狀態
全部 COMPLETED：

    2026-09-01 ~ 2026-09-07，每天 19:33–19:36 UTC（台北時間隔日凌晨 03:33 前後）

⚠️ 這個 7 天是**方案給的**，不是專案設定的。降回 Free 方案就會完全沒有備份，
所以「不要降方案」本身就是這條需求的一部分。

`pitr_enabled: false` —— 時間點還原（PITR）沒有開。那是 Pro 之上的付費加購，
能還原到任意一秒；沒有它的話，還原的粒度是「每天那一份」，最多可能損失 24
小時的異動。以這個站的更新頻率（系辦一天發幾則消息）通常可以接受，但要不要
加購是成本決定，留給系上。

### 🔴 Storage 不在那份備份裡

Supabase 的每日備份是 **Postgres 資料庫**的備份。上傳的檔案存在 Storage，
**不包含在內**。查核當下：

| Bucket | 檔案數 | 容量 | 內容 |
|---|---|---|---|
| `posters` | 462 | 235 MB | 演講公告的海報 |
| `attachments` | 216 | 138 MB | 消息附件、系上表單、招生檔案 |
| `photos` | 3 | 4.4 MB | 師資照片 |
| `journal` | 1 | 897 kB | 期刊（已停用的區塊） |
| **合計** | **682** | **約 378 MB** | |

對照：資料庫本身只有 **14 MB**。也就是說**以容量計，96% 的內容沒有備份**。

失效的樣子很具體：有人誤刪一個 bucket 或一批檔案之後，把資料庫還原回昨天，
`news.attachments` 那些列會完好無缺 —— 每一列都指向一個已經不存在的檔案。
資料看起來是好的，下載連結全部是死的。

要補這個缺口有幾種做法（都還沒做，等系上決定）：

1. **排程把 Storage 同步到別處**（GitHub Actions 每日跑一支腳本，用
   service-role key 列出 objects 再下載，丟到 S3／Google Drive／系上的檔案
   伺服器，保留 7 份以上）。378 MB 的量每天全量抄也還好，之後可以改成增量。
2. **Supabase 的 Storage 沒有內建版本控制**，所以「保留 7 天」只能靠外部
   副本，不能靠 bucket 設定。
3. 短期最低限度：**至少把 posters 與 attachments 這兩個 bucket 定期手動下載
   一份**，它們佔了 99% 的容量，也是系辦真正無法重建的內容。

## Dashboard 上要手動做的事（SQL 做不到）

1. **Authentication → Sign In / Providers → 關閉「Allow new users to sign up」**
   目前是開著的，任何人拿公開的 anon key 都能自行註冊成 `authenticated`。`admin_users` 白名單已經讓這件事不足以取得寫入權，但沒有理由留著。
2. **Authentication → Users → Add user**，建 2–3 個系辦帳號，**勾選 Auto Confirm User**。
   建完把 email 填進步驟 3 的 insert 語句。

   2026-08-12 已用 Admin API（service role）建好第一個帳號並加進白名單：

   | email | user_id | 備註 |
   |---|---|---|
   | `armand7951@gmail.com` | `1b60935c-5cff-4f24-83e4-3f5b685f1234` | 系辦/開發者，`email_confirm` 已設 |

   密碼是暫用的弱密碼，交付系辦前務必在 Dashboard 改掉。系辦自己的帳號請照同一步驟再建：
   建完 auth 使用者 → `insert into public.admin_users`（語句在 migration 檔尾）。

## 為什麼寫入權限用白名單而不是 `to authenticated`

`design_handoff_agec/DEPLOYMENT.md` 原本規劃的是 `auth.role() = 'authenticated'`。在這個專案那等於把寫入權開給全世界 —— 因為開放註冊是開著的，任何人註冊完就是 `authenticated`。

`admin_users` 白名單把「登入者」與「系辦人員」拆開。即使日後有人不小心把註冊打開，資料表仍然安全。

## schema 變更規則

app 端**不執行 DDL**。任何 schema 變更都要在這個目錄新增一支 migration，跑完回來勾記。
