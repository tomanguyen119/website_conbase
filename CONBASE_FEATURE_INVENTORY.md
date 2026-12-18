# CONBASE FEATURE INVENTORY

Bảng kiểm kê chức năng ConBase Construction ERP, lập **trước** khi viết nội dung website, bằng cách rà soát trực tiếp mã nguồn
`tomanguyen119/conbase` (API `src/Conbase.Api/Controllers`, giao diện `web/src`, migrations V001–V080, tài liệu `docs/`).
Website chỉ quảng bá những gì có trong bảng này; trạng thái trên website (`Đã triển khai` / `Triển khai một phần` / `Lộ trình phát triển`)
được suy ra từ cột **Trạng thái**.

Ngày rà soát: 18/12/2026.

## Quy ước trạng thái

| Trạng thái | Ý nghĩa | Trên website |
|---|---|---|
| Production Ready | Đã triển khai production cho khách hàng | **Không dùng** – tài liệu ERP ghi các giai đoạn cuối "chưa triển khai production"; chưa có bằng chứng triển khai thực tế |
| Completed | Có API + màn hình, có kiểm thử tự động | "Đã triển khai" (live) |
| Completed (needs key / rule-based / data prep only…) | Có nhưng có điều kiện – ghi rõ trong Mô tả | live kèm ghi chú phạm vi |
| In Progress (một phần) | Có nhưng chưa đầy đủ | "Triển khai một phần" (partial) |
| Planned | Chỉ có bảng dữ liệu, chưa có API/UI | Không quảng bá như chức năng có sẵn / "Lộ trình" |
| Not available / Not claimed / Unverified | Không có trong mã nguồn, hoặc không xác minh được | Không quảng bá |

## Số liệu chung (đã xác minh)

- 349 bảng dữ liệu (README ghi 204 là số cũ), 80 migration có kịch bản rollback.
- Kiểm thử: backend xUnit 894/894 trên SQL Server thật, Vitest 552/552, Playwright E2E 62/62 (docs/19 §17.5) → website ghi "1.500+ kiểm thử tự động".
- Giao diện ERP chỉ có tiếng Việt → ảnh chụp sản phẩm là tiếng Việt trên cả hai phiên bản website (chú thích ảnh được dịch).
- Công nghệ: ASP.NET Core 8 + Dapper, SQL Server 2019+, React 18 + TypeScript + Tailwind.

## Ảnh chụp màn hình

Tất cả ảnh trong cột Screenshot được chụp bằng Playwright từ ConBase ERP chạy thật (API + SQL Server) với bộ dữ liệu demo của chính repo
(`database/demo/seed-demo-data.sql`, tên hư cấu) và một bộ dự toán demo tạo qua API (`web/scripts/demo-data/seed-estimate-demo.mjs`).
Script chụp: `web/scripts/capture-screenshots.cjs` – 1440×900 @2x, xuất WebP 1600px (+ bản 800px), di động 390×844 → 780px.
Không có ảnh minh họa, ảnh mua, hay ảnh dựng cho chức năng chưa có. Chức năng không có ảnh ghi "—".

## 1. Business & Bidding (Kinh doanh & Đấu thầu)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Business & Bidding (Kinh doanh & Đấu thầu) | Quản lý chủ đầu tư / khách hàng / đối tác <br><sub>Customer / investor / partner management</sub> | One partner master for investors, suppliers, subcontractors <sub>Nguồn: `api/partners` (CRUD, contacts, bank accounts, export); `pages/partners/*`; menu Kinh doanh → "Chủ đầu tư & đối tác"</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Cơ hội kinh doanh (CRM pipeline) <br><sub>Sales opportunities / CRM pipeline</sub> | Stages LEAD→QUALIFIED→PROPOSAL→TENDERING→NEGOTIATION→WON/LOST/CANCELLED; win probability, expected revenue; convert to project <sub>Nguồn: `api/crm/opportunities`, `/pipeline`, `/stage`; `pages/crm/CrmPages.tsx`, `OpportunityKanban.tsx`</sub> | Completed | `public/images/product/bidding/conbase-opportunities.webp` |
| Business & Bidding (Kinh doanh & Đấu thầu) | Lịch sử / hoạt động cơ hội <br><sub>Opportunity activities / history</sub> | Activities (calls/tasks) per opportunity; tender history `api/tenders/{id}/history` <sub>Nguồn: `api/crm/activities` (+complete); `OpportunityDetail.Activities`</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Thông tin gói thầu <br><sub>Tender package info</sub> | <sub>Nguồn: `api/tenders` CRUD, submit/opened/result/cancel, `/project` (convert to project); `pages/tenders/TenderPages.tsx`</sub> | Completed | `public/images/product/bidding/conbase-tender-packages.webp` |
| Business & Bidding (Kinh doanh & Đấu thầu) | Phân tích Bid / No-Bid <br><sub>Bid/No-Bid analysis</sub> | Weighted criteria configurable per company; Bid / Conditional Bid / No-Bid with reasons; decision by authorized human; facts are internal signals only (docs/08 §1i) <sub>Nguồn: `api/tender-criteria`, `api/tenders/{id}/bid-evaluations`, `/decide`; `modules/tenderintel/TenderIntelTabs.tsx`</sub> | Completed | `public/images/product/bidding/conbase-tender-detail.webp` |
| Business & Bidding (Kinh doanh & Đấu thầu) | Phân tích hồ sơ mời thầu (AI) <br><sub>Invitation-to-bid document analysis</sub> | PDF/Word/Excel by page; AI proposes requirements with file/page/verbatim quote/confidence; machine drops quotes not in text; only human-confirmed used. No OCR (scanned PDFs → manual). Without AI provider: text stored, manual entry (`TenderIntelligence.cs:275`) <sub>Nguồn: `POST api/tenders/{id}/analyses`, `tender-requirements/{id}/confirm\|reject`; TenderIntelTabs</sub> | Completed (AI part needs provider) | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Checklist hồ sơ dự thầu / đánh giá đáp ứng <br><sub>Bid dossier checklist & compliance</sub> | Checklist built from confirmed requirements <sub>Nguồn: `PUT api/tender-requirements/{id}/compliance`</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Tiến độ chuẩn bị hồ sơ (việc gói thầu) <br><sub>Bid preparation tasks</sub> | Deadline reminders (docs/README S4) <sub>Nguồn: `api/tenders/{id}/tasks` (+status/delete); TenderPages</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Bảo lãnh dự thầu <br><sub>Bid bond</sub> | Central guarantee register with expiry reminders <sub>Nguồn: `POST api/tenders/{id}/bid-bonds`; `commercialApi.addBidBond`; `/guarantees`</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Trình giá dự thầu (có phê duyệt) <br><sub>Bid price submission/approval</sub> | Via existing approval workflow; system never submits bids externally <sub>Nguồn: `POST api/tenders/{id}/price-revisions`, `pricing-scenarios/{id}/propose-price`</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Kịch bản giá <br><sub>Pricing scenarios</sub> | Competitive/target/safe/risk; cost, bid price, margin, break-even, sensitivity, commercial discount. No win-probability simulation <sub>Nguồn: `api/tenders/{id}/pricing`, `pricing-scenarios`</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Giá sàn nội bộ <br><sub>Internal bid floor</sub> | 4-eyes; blocks price submission below floor unless exception approved (V079) <sub>Nguồn: `api/tenders/{id}/bid-floor`, `bid-floors/{id}/approve\|reject`, exceptions</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Đối thủ cạnh tranh <br><sub>Competitors</sub> | Only lawfully-held data / public results <sub>Nguồn: `api/tenders/{id}/competitors`</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Kết quả đấu thầu <br><sub>Bid results</sub> | <sub>Nguồn: `POST api/tenders/{id}/result`; `GET api/tenders/results`; `pages/tenders/TenderResultsPage.tsx`</sub> | Completed | `public/images/product/bidding/conbase-bid-results.webp` |
| Business & Bidding (Kinh doanh & Đấu thầu) | Phân tích hiệu quả đấu thầu (tỷ lệ trúng) <br><sub>Bid performance / win rate</sub> | By period & investor, gap vs winner <sub>Nguồn: `TenderResults.cs` (WinRate, WonValue, AvgGapLostPct, per investor) ; TenderResultsPage "Tỷ lệ trúng thầu"</sub> | Completed | `public/images/product/bidding/conbase-bid-results.webp` |
| Business & Bidding (Kinh doanh & Đấu thầu) | AI BOQ (nhập/kiểm tra BOQ) <br><sub>AI BOQ import & check</sub> | Rule-based checks (unit, missing qty/price, duplicates, historical price compare); units never guessed <sub>Nguồn: `api/boqs/{id}/import/preview\|import`, `/analysis`; `BoqIntelPanel.tsx`</sub> | Completed | — |
| Business & Bidding (Kinh doanh & Đấu thầu) | Agent đấu thầu <br><sub>Tender agent</sub> | Read-only, no price visibility <sub>Nguồn: `ai/os/templates/s4-tender`</sub> | Completed (OBSERVE only) | — |

## 2. Estimation (Dự toán)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Estimation (Dự toán) | Hồ sơ dự toán (loại, phương án, phiên bản) <br><sub>Estimate dossiers, variants, versions</sub> | 7 types: Design, Tender, Contract, Internal construction, Adjustment, Settlement, Investment (Investment OFF by default) <sub>Nguồn: `api/estimate-files` (+types, variants, attach); `pages/estimation/EstimateFile*`</sub> | Completed | `public/images/product/estimate/conbase-estimate-dossier.webp` |
| Estimation (Dự toán) | Cấu trúc hạng mục / BOQ dạng cây <br><sub>Project / section / item tree (BOQ)</sub> | Excel-like virtualized grid, copy/paste with Excel, undo 100 steps, autosave, 10k-row tested <sub>Nguồn: `api/boqs`, `/sheet`, `/items/batch`; `pages/boqs/*`, `EstimateSheetPage.tsx`</sub> | Completed | `public/images/product/estimate/conbase-estimate.webp` |
| Estimation (Dự toán) | Gắn WBS / mã chi phí cho dòng <br><sub>WBS / CBS link on lines</sub> | <sub>Nguồn: BoqItem.WbsItemId/CostCodeId; WBS `from-boq`</sub> | Completed | — |
| Estimation (Dự toán) | Diễn giải khối lượng <br><sub>Quantity takeoff</sub> | D1–D3, N, deductions, floor/zone/element/drawing, safe formula engine (no eval) <sub>Nguồn: `api/boqs/{id}/items/{itemId}/takeoff`; `modules/estimation/TakeoffPanel.tsx`</sub> | Completed | — |
| Estimation (Dự toán) | Thư viện định mức – nguồn <br><sub>Norm library – sources</sub> | No separate "specialized/ministry" source type — only Government/Local/Enterprise/Project. Published Gov/Local sets read-only (UI + service + DB trigger); enterprise sets inherit & adjust <sub>Nguồn: `api/est-library/norm-sets`; CHECK `SourceType IN (GOVERNMENT, LOCAL, ENTERPRISE, PROJECT)` (V076)</sub> | Completed | `public/images/product/estimate/conbase-norm-library.webp` |
| Estimation (Dự toán) | Nhập định mức từ Excel <br><sub>Norm import from Excel/CSV</sub> | ≤40 MB, preview with row errors; 20,000 norms tested <sub>Nguồn: `norm-sets/{id}/import/preview\|import`; templates `est-library/templates/{kind}.xlsx`</sub> | Completed | — |
| Estimation (Dự toán) | Dữ liệu định mức Nhà nước cài sẵn <br><sub>Preloaded state norm data</sub> | Customer must import official published files; legal docs must be entered & verified by authorized user <sub>Nguồn: docs/19 §13: "Không có dữ liệu định mức / giá nào được hệ thống tự sinh"; no est.Norm inserts in seed/demo</sub> | Not available | — |
| Estimation (Dự toán) | Tra cứu mã định mức <br><sub>Norm code lookup</sub> | By code, accent-insensitive name, fuzzy trigram; compare same code across sources <sub>Nguồn: `est-library/norms/search`, `/norms/compare`; `NormLookupPage.tsx`</sub> | Completed | — |
| Estimation (Dự toán) | Hao phí VL / NC / Máy <br><sub>Material/labor/machine consumption</sub> | <sub>Nguồn: est.NormComponent; norm editor in `NormSetPages.tsx`</sub> | Completed | — |
| Estimation (Dự toán) | Văn bản pháp lý <br><sub>Legal documents (basis)</sub> | Validity computed from dates/replacement; verify needs `est.legal.verify` <sub>Nguồn: `est-library/legal-docs` (+verify); `LegalDocsPage.tsx`</sub> | Completed | — |
| Estimation (Dự toán) | Thư viện giá (VL/NC/máy, địa phương, DN, hiệu lực, nhập) <br><sub>Price library</sub> | Sources GOV_PUBLISHED, MARKET_SURVEY, SUPPLIER_QUOTE, ENTERPRISE_PLANNED, PROJECT_INTERNAL; province/region; period; can build from purchase history <sub>Nguồn: `est-library/price-sets`, `/prices/batch`, `/import`, `/from-history`, compare</sub> | Completed | `public/images/product/estimate/conbase-price-library.webp` |
| Estimation (Dự toán) | Phân tích đơn giá <br><sub>Unit price analysis</sub> | Prices resolved server-side by price-set priority; coefficients; reasons required for edits <sub>Nguồn: `api/boqs/{id}/items/{itemId}/analysis`, `/from-norm`, `/save-as-norm`, `/reprice`</sub> | Completed | `public/images/product/estimate/conbase-unit-price-analysis.webp` |
| Estimation (Dự toán) | Mẫu tổng hợp kinh phí (chi phí trực tiếp/gián tiếp/thuế) <br><sub>Cost summary calc templates (direct/indirect/tax)</sub> | No preset rates shipped (skeleton template with empty rates); versioned <sub>Nguồn: `api/est-calc-templates`; `CalcTemplatePages.tsx`</sub> | Completed | — |
| Estimation (Dự toán) | Tổng hợp tài nguyên <br><sub>Resource summary (VL/NC/M/fuel)</sub> | By whole project or section, UoM conversion <sub>Nguồn: `GET api/estimates/{id}/resources`; `EstimateReportPage.tsx`</sub> | Completed | — |
| Estimation (Dự toán) | Báo cáo dự toán (tổng hợp, chi tiết) <br><sub>Estimate reports</sub> | Read from saved snapshot + checksum <sub>Nguồn: `api/estimates/{id}/report`; 4 tabs on `/estimates/{id}`</sub> | Completed | — |
| Estimation (Dự toán) | Xuất Excel <br><sub>Excel export</sub> | <sub>Nguồn: `boqs/{id}/export.xlsx`, `estimates/{id}/export?format=xlsx`</sub> | Completed | — |
| Estimation (Dự toán) | Xuất PDF / in <br><sub>PDF export</sub> | Tabular layout; no company-branded form template yet <sub>Nguồn: `estimates/{id}/export?format=pdf` (server-side, DejaVu font)</sub> | Completed | — |
| Estimation (Dự toán) | So sánh phiên bản / phương án <br><sub>Version / variant comparison</sub> | By section & cost element, filter by change type <sub>Nguồn: `boqs/{id}/compare/{otherId}`, `estimates/{id}/compare/{otherId}`; `BoqComparePage.tsx`</sub> | Completed | `public/images/product/estimate/conbase-estimate-compare.webp` |
| Estimation (Dự toán) | Quy trình duyệt dự toán (Draft→Review→Approved→Locked) <br><sub>Approval workflow</sub> | SHA-256 fingerprint of approved content; submitter cannot approve. Default 1-step workflow <sub>Nguồn: `boqs/{id}/submit-review`, `/review`; wf doc type ESTIMATE_VERSION (V080)</sub> | Completed | `public/images/product/estimate/conbase-estimate-boq.webp` |
| Estimation (Dự toán) | Kiểm tra QS <br><sub>QS check</sub> | Deterministic rules + library lookup; not LLM; read-only <sub>Nguồn: `GET boqs/{id}/qs-review`; `EstimateReview.tsx`</sub> | Completed (rule-based) | — |
| Estimation (Dự toán) | Dự toán nội bộ từ HĐ, lãi kế hoạch <br><sub>Internal estimate from contract, planned margin</sub> | Compares direct cost only <sub>Nguồn: `boqs/{id}/contract-margin`, `/target-cost`; `ContractMarginPage.tsx`</sub> | Completed | — |
| Estimation (Dự toán) | Lịch sử / audit <br><sub>History</sub> | <sub>Nguồn: core.AuditLog; versions; export history with SHA-256</sub> | Completed | — |
| Estimation (Dự toán) | Lập ngân sách từ dự toán <br><sub>Budget from estimate</sub> | <sub>Nguồn: `POST budgets/{id}/from-estimate`</sub> | Completed | — |

## 3. Project Management (Quản lý dự án)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Project Management (Quản lý dự án) | Danh sách dự án <br><sub>Project list / CRUD / export</sub> | <sub>Nguồn: `api/projects`; `pages/projects/*`</sub> | Completed | `public/images/product/project/conbase-project-management.webp` |
| Project Management (Quản lý dự án) | Thông tin chủ đầu tư / HĐ CĐT <br><sub>Investor info / investor contract</sub> | <sub>Nguồn: `PUT api/projects/{id}/investor-contract`; `InvestorContractCard.tsx`</sub> | Completed | `public/images/product/project/conbase-project-overview.webp` |
| Project Management (Quản lý dự án) | Thành viên & vai trò dự án <br><sub>Project members & roles</sub> | Data scope per project <sub>Nguồn: `api/projects/{id}/members`; tab "Thành viên"</sub> | Completed | — |
| Project Management (Quản lý dự án) | Cơ cấu tổ chức <br><sub>Org structure (company/branch/department tree)</sub> | <sub>Nguồn: `api/admin/companies\|branches\|departments`; `pages/admin/OrgPage.tsx`</sub> | Completed | — |
| Project Management (Quản lý dự án) | Phân quyền <br><sub>Permissions (RBAC + data scope)</sub> | Server-side check on every API <sub>Nguồn: `api/admin/roles`; `RolesPage.tsx`; docs/05</sub> | Completed | — |
| Project Management (Quản lý dự án) | WBS <br><sub>WBS builder</sub> | Drag & drop; up to 10 levels <sub>Nguồn: `api/projects/{id}/wbs` + `WbsBuilderController` (move, copy, from-BOQ, templates, Excel import/export, baselines+compare, code pattern); `modules/construction/WbsBuilder.tsx`</sub> | Completed | `public/images/product/project/conbase-wbs-progress.webp` |
| Project Management (Quản lý dự án) | Giai đoạn (prj.Phase) <br><sub>Phases table</sub> | Phases are modelled as level-1 WBS nodes instead (docs/18 V062) <sub>Nguồn: `prj.Phase` not referenced by any repository</sub> | Planned | — |
| Project Management (Quản lý dự án) | Kế hoạch tổng / tiến độ <br><sub>Master plan / schedule & progress</sub> | Progress rolled up from verified entries <sub>Nguồn: WBS planned/actual dates & weights; `api/projects/{id}/progress`; tab "Tiến độ"</sub> | Completed | `public/images/product/project/conbase-wbs-progress.webp` |
| Project Management (Quản lý dự án) | Phụ thuộc công việc / đường găng <br><sub>Dependencies / critical path</sub> | Calendar days only (no work calendar) <sub>Nguồn: `api/projects/{id}/wbs-dependencies`; BIM 4D</sub> | Completed (in BIM 4D) | — |
| Project Management (Quản lý dự án) | Biểu đồ Gantt công việc <br><sub>Task Gantt</sub> | Task Gantt (V085): FS/SS/FF/SF + lag, cycle check, critical path (CPM) + float, forecast, drag/resize → preview → confirm, keyboard "Sửa ngày", milestones, plan versions (shared `prj.WbsBaseline`), Day→Year zoom. Calendar days only (no working calendar/holidays), max 2,000 tasks, no MS Project/Primavera import <sub>Nguồn: ERP `docs/20-work-management.md`; `/work-management?view=gantt`; `GanttTests.cs`, `GanttEngineTests.cs`, `work-gantt.e2e.cjs`</sub> | Completed (task Gantt) | `public/images/product/work/conbase-work-gantt.webp` |
| Project Management (Quản lý dự án) | Mốc (milestones) <br><sub>Milestones</sub> | prj.Milestone used via Contract Intelligence + client portal confirmation <sub>Nguồn: `api/contracts/{id}/milestones`, `contract-milestones/{id}/status`; client-portal milestones</sub> | Completed (contract-linked) | — |
| Project Management (Quản lý dự án) | Tài liệu dự án <br><sub>Documents</sub> | Versions, publish to client portal <sub>Nguồn: `api/documents`; `DocumentsPage.tsx`, project tab</sub> | Completed | — |
| Project Management (Quản lý dự án) | Trạng thái / phê duyệt kích hoạt <br><sub>Status tracking / activation approval</sub> | Via workflow engine <sub>Nguồn: `submit-activation`, `/status`; tab "Phê duyệt"</sub> | Completed | — |
| Project Management (Quản lý dự án) | Báo cáo dự án <br><sub>Project reports</sub> | <sub>Nguồn: cost-report, cost-control, profitability; Report Studio</sub> | Completed | — |
| Project Management (Quản lý dự án) | Rủi ro dự án (prj.Risk – sổ rủi ro) <br><sub>Risk register</sub> | BUT computed 15-factor project risk exists in Unified Intelligence (`api/intelligence/projects/{id}/risk`) – market that, not a risk register <sub>Nguồn: `prj.Risk` only counted in `ProjectRepository.cs:76`; no API/UI</sub> | Planned | — |
| Project Management (Quản lý dự án) | Công việc dự án (prj.ProjectTask) <br><sub>Project tasks / Work Management</sub> | V084: CV-yyyy-nnnnn codes, sub-tasks (5 levels), tenant workflow statuses + transitions + WIP limits, Kanban (+ keyboard "Chuyển trạng thái"), My work, list, members (collaborator/watcher/approver), four-eyes approval, checklist, @mention comments, attachments (magic bytes), reminders/overdue (dedup), rowVersion 409, audit log, out-of-scope 404, Report Studio source TASK. NOT done: calendar/workload/timesheet, dashboard templates, AI drafts, contract/BOQ/purchasing/acceptance links (phases 3–6) <sub>Nguồn: ERP `docs/20-work-management.md`; `/api/work`; `WorkManagementTests.cs`, `work-management.e2e.cjs`</sub> | Completed (phases 1–2) | `public/images/product/work/conbase-work-kanban.webp`, `conbase-work-task.webp`, `conbase-work-list.webp`, `conbase-work-workflow.webp`, `conbase-mobile-work.webp` |
| Project Management (Quản lý dự án) | Tổng hợp 360 dự án <br><sub>Project 360 tab</sub> | <sub>Nguồn: `intelligence/projects/{id}/overview`; `ProjectIntelTab.tsx`</sub> | Completed | `public/images/product/project/conbase-project-360.webp` |

## 4. Construction (Thi công)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Construction (Thi công) | Kế hoạch thi công <br><sub>Construction plan</sub> | No separate "construction method plan" document module <sub>Nguồn: WBS planned dates + baselines</sub> | In Progress (một phần) | — |
| Construction (Thi công) | Báo cáo tiến độ (xác nhận 4 mắt) <br><sub>Progress entries, 4-eyes verified</sub> | <sub>Nguồn: `api/progress-entries/{id}/submit\|verify\|reject`</sub> | Completed | — |
| Construction (Thi công) | Công việc (prj.ProjectTask) <br><sub>Site tasks</sub> | Same Work Management module; engineer on phone moves status on Kanban <sub>Nguồn: see §3</sub> | Completed | `public/images/product/work/conbase-mobile-work.webp` |
| Construction (Thi công) | Nhật ký công trường <br><sub>Site diary</sub> | Weather, temperature, work summary, issues, instructions <sub>Nguồn: `api/projects/{id}/diaries`, `site-diaries/{id}/submit\|confirm\|return`; tab "Nhật ký"</sub> | Completed | `public/images/product/construction/conbase-site-diary.webp` |
| Construction (Thi công) | Nhân lực <br><sub>Manpower</sub> | Headcount per trade/subcontractor per diary; no timesheet (payroll in HrOnline) <sub>Nguồn: `ManpowerInput(PartnerId, TradeName, HeadCount)` in `Construction.cs`</sub> | Completed (within diary) | — |
| Construction (Thi công) | Thiết bị (điều động, nhật ký máy, bảo dưỡng, chi phí) <br><sub>Equipment usage</sub> | Daily rate not auto-posted as cost; rented assets not depreciated; no GPS / hour-meter feed <sub>Nguồn: `api/equipment/{id}/assign\|return\|usage\|maintenance\|costs\|transfer\|dispose`; `EquipmentPages.tsx`; asset counts; depreciation</sub> | Completed | `public/images/product/construction/conbase-equipment.webp`, `public/images/product/assets/conbase-assets.webp` |
| Assets (Tài sản & thiết bị) | Hồ sơ tài sản (máy/xe/dụng cụ; sở hữu/thuê), kiểm kê 05-TSCĐ, khấu hao theo kỳ (đường thẳng / số dư giảm dần / sản lượng, phân bổ theo ngày điều động), thanh lý 02-TSCĐ <br><sub>Asset register, counts, depreciation (3 methods), disposal</sub> | One posted depreciation run per period; maintenance cost reaches project only as operating cost <sub>Nguồn: `eqp.AssetCount`, migrations V051/V074, `/equipment-depreciation`, `/asset-counts`</sub> | Completed | `public/images/product/assets/conbase-assets.webp`, `conbase-asset-detail.webp`, `conbase-asset-count.webp`, `conbase-depreciation.webp` |
| Construction (Thi công) | Quản lý thầu phụ (gói thầu phụ) <br><sub>Subcontractor mgmt (work packages)</sub> | <sub>Nguồn: `api/work-packages` (+`/rfq`); `WorkPackagePages.tsx`; subcontract contracts, acceptances, payment claims</sub> | Completed | `public/images/product/construction/conbase-subcontract-packages.webp` |
| Construction (Thi công) | Nghiệm thu <br><sub>Acceptance (investor & subcontract)</sub> | By contract unit price; lump-sum by stage (V072) <sub>Nguồn: `api/acceptances`; `AcceptancePages.tsx`</sub> | Completed | `public/images/product/construction/conbase-acceptance.webp` |
| Construction (Thi công) | Phát sinh <br><sub>Variations / change orders</sub> | Variation → appendix <sub>Nguồn: `api/contracts/{id}/variations`, `api/variations/*`; `projects/{id}/change-orders`</sub> | Completed | — |
| Construction (Thi công) | Vấn đề hiện trường có ảnh, offline <br><sub>Field issues with photos & offline</sub> | BEFORE/AFTER camera photos; offline queue (IndexedDB, no duplicates) only for field issues + photos; diary/progress need network <sub>Nguồn: `api/projects/{id}/field-issues`, `/photos`, `site-photos`; `modules/intelligence/FieldTab.tsx`, `offlineQueue.ts`</sub> | Completed | `public/images/product/construction/conbase-construction.webp`, `public/images/product/construction/conbase-mobile-field.webp` |
| Construction (Thi công) | QA/QC, NCR <br><sub>QA/QC inspections, NCR</sub> | <sub>Nguồn: `inspections`, `ncrs` endpoints; tab "Chất lượng"</sub> | Completed | `public/images/product/construction/conbase-quality.webp` |
| Construction (Thi công) | An toàn <br><sub>Safety records</sub> | <sub>Nguồn: `projects/{id}/safety`, `safety-records/{id}/close`; tab "An toàn"</sub> | Completed | — |
| Construction (Thi công) | Sự cố <br><sub>Incidents</sub> | <sub>Nguồn: `projects/{id}/incidents`, `incidents/{id}/status`</sub> | Completed | — |
| Construction (Thi công) | Kế hoạch vs thực tế <br><sub>Plan vs actual</sub> | <sub>Nguồn: WBS planned vs verified progress; BIM 4D; client portal Gantt</sub> | Completed | — |
| Construction (Thi công) | Kho công trường trong dự án <br><sub>Site warehouse tab</sub> | <sub>Nguồn: project tab "Kho"</sub> | Completed | — |

## 5. Procurement (Mua hàng)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Procurement (Mua hàng) | Phiếu yêu cầu vật tư (đề nghị mua) <br><sub>Purchase request</sub> | Stock check vs warehouses <sub>Nguồn: `api/purchase-requests` (+stock-check, rfq); `PurchaseRequestPages.tsx`</sub> | Completed | `public/images/product/procurement/conbase-procurement.webp` |
| Procurement (Mua hàng) | Phê duyệt <br><sub>Approval</sub> | Configurable multi-step, thresholds, SLA escalation (notify only), delegation <sub>Nguồn: `/submit` → workflow engine (`api/workflow`, `/approvals`)</sub> | Completed | — |
| Procurement (Mua hàng) | RFQ niêm phong <br><sub>Sealed RFQ</sub> | Prices hidden from everyone until opened (`Rfqs.cs:24`) <sub>Nguồn: `api/rfqs` (issue/close/open/award); `RfqDetailPage.tsx`</sub> | Completed | `public/images/product/procurement/conbase-rfq.webp` |
| Procurement (Mua hàng) | So sánh báo giá / chấm thầu <br><sub>Quotation comparison / evaluation</sub> | <sub>Nguồn: `rfqs/{id}/comparison`, `/evaluations`, `/award`</sub> | Completed | — |
| Procurement (Mua hàng) | Nhà cung cấp & cổng NCC <br><sub>Supplier mgmt & supplier portal</sub> | Supplier self-registers, quotes, sees POs, dispatches deliveries, uploads files. No supplier rating module in vendors (supplier benchmark exists in Benchmark) <sub>Nguồn: `api/vendors` (registrations, legal docs verify, expiring docs, materials, trades); `api/portal/*`; `/vendor-registration` public</sub> | Completed | — |
| Procurement (Mua hàng) | Đơn hàng <br><sub>Purchase orders</sub> | <sub>Nguồn: `api/purchase-orders` (from award / from request / framework contracts, send)</sub> | Completed | `public/images/product/procurement/conbase-purchase-order.webp` |
| Procurement (Mua hàng) | Hợp đồng mua (NCC, dịch vụ, nguyên tắc) <br><sub>Purchase contracts</sub> | Framework contract → PO pricing <sub>Nguồn: `/contracts/supply`, `/contracts/service` (views over `api/contracts`)</sub> | Completed | — |
| Procurement (Mua hàng) | Theo dõi giao hàng <br><sub>Delivery tracking</sub> | <sub>Nguồn: `api/deliveries`, `purchase-orders/{id}/deliveries`, `stock-documents/pending-receipts`; `DeliveriesTab.tsx`, `PendingReceiptsPage.tsx`</sub> | Completed | — |
| Procurement (Mua hàng) | Biên bản sai lệch giao nhận <br><sub>Receipt discrepancies</sub> | <sub>Nguồn: `api/receipt-discrepancies`; `ReceiptDiscrepancyPages.tsx`</sub> | Completed | — |
| Procurement (Mua hàng) | Đề nghị thanh toán NCC <br><sub>Supplier payment requests</sub> | Advance / payment / settlement / recovery <sub>Nguồn: `api/supplier-payment-requests`; `SupplierPaymentPages.tsx`</sub> | Completed | — |
| Procurement (Mua hàng) | Đối chiếu đơn hàng – hóa đơn <br><sub>PO–invoice (3-way) matching</sub> | <sub>Nguồn: `api/po-matching`, `ap-invoices/{id}/matches`; `PoMatchingPages.tsx`</sub> | Completed | — |
| Procurement (Mua hàng) | Kế hoạch mua hàng, phân công người mua <br><sub>Purchase plans / buyer assignment</sub> | <sub>Nguồn: `api/purchase-plans` (+my-tasks, buyer-rules)</sub> | Completed | `public/images/product/procurement/conbase-purchase-plan.webp` |
| Procurement (Mua hàng) | Tình trạng mua hàng theo dự án <br><sub>Per-project procurement status</sub> | <sub>Nguồn: `modules/purchasing/ProjectProcurementCards.tsx`; project tab "Mua hàng"</sub> | Completed | — |
| Procurement (Mua hàng) | AI pilot: tồn dưới mức → đề nghị mua nháp <br><sub>AI replenishment pilot</sub> | Requires AI provider <sub>Nguồn: `ai/os/templates/procurement-pilot`</sub> | Completed (PROPOSE, human confirms) | — |

## 6. Material & Warehouse (Vật tư & Kho)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Material & Warehouse (Vật tư & Kho) | Danh mục vật tư <br><sub>Material catalog</sub> | Duplicate detection; status DRAFT/ACTIVE/INACTIVE <sub>Nguồn: `api/materials`; `MaterialListPage.tsx`, `MaterialDetailPage.tsx`</sub> | Completed | `public/images/product/materials/conbase-materials.webp` |
| Material & Warehouse (Vật tư & Kho) | Mã nội bộ + mã quốc tế <br><sub>Internal + international codes</sub> | International: UNSPSC, MasterFormat, OmniClass, Uniclass with format check (`Materials.cs:235`) <sub>Nguồn: `materials/{id}/codes` (+verify); CodeType COMPANY/MANUFACTURER/SUPPLIER/INTERNATIONAL</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Nhóm / loại / thương hiệu / NSX / ĐVT, quy đổi <br><sub>Groups, categories, brands, UoM conversions</sub> | <sub>Nguồn: `materials/categories\|groups\|brands\|manufacturers\|uoms\|uom-conversions`</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Nhập vật tư từ Excel <br><sub>Material import</sub> | <sub>Nguồn: no import endpoint in MaterialsController</sub> | Not available | — |
| Material & Warehouse (Vật tư & Kho) | Nhập / xuất / chuyển / trả / điều chỉnh <br><sub>Receipt / issue / transfer / return / adjustment</sub> | <sub>Nguồn: `api/stock-documents` (+from-po, post, cancel); types RECEIPT, ISSUE, TRANSFER_OUT/IN, ADJUSTMENT, RETURN_TO_SUPPLIER, RETURN_FROM_SITE</sub> | Completed | `public/images/product/materials/conbase-stock-documents.webp` |
| Material & Warehouse (Vật tư & Kho) | Tồn kho, Nhập–Xuất–Tồn <br><sub>Inventory balance, movement summary</sub> | <sub>Nguồn: `inventory/balances`, `/movement-summary`, `/reconciliation`</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Thẻ kho <br><sub>Stock card</sub> | <sub>Nguồn: `inventory/stock-card`</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Kiểm kê <br><sub>Stock count</sub> | <sub>Nguồn: `api/stock-counts`</sub> | Completed | `public/images/product/materials/conbase-stock-count.webp` |
| Material & Warehouse (Vật tư & Kho) | Xuất cho dự án / WBS <br><sub>Issue to project (WBS)</sub> | Posts INCURRED cost to project ledger <sub>Nguồn: StockDocInput.ProjectId/WbsItemId</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Theo dõi tiêu hao <br><sub>Consumption tracking</sub> | <sub>Nguồn: issues → project ledger; Cost Intelligence material usage</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Định mức vs thực tế (MATERIAL_OVER_NORM) <br><sub>Norm vs actual</sub> | Issued qty > approved-estimate qty +10% → anomaly (HIGH if ≥25%) <sub>Nguồn: `CostIntelligence.cs:411` NormRule</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Tồn tối thiểu <br><sub>Min stock</sub> | <sub>Nguồn: `warehouses/{id}/min-levels`; PR stock-check</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Giá bình quân di động <br><sub>Moving average cost</sub> | Per warehouse/material/lot <sub>Nguồn: `Inventory.cs:232`</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Lô / serial <br><sub>Lot & serial tracking</sub> | <sub>Nguồn: `inventory/serials`; `SerialsTab.tsx` (V071)</sub> | Completed | — |
| Material & Warehouse (Vật tư & Kho) | Kho tổng / kho công trình <br><sub>Central & site warehouses</sub> | Assets (equipment) not handled by stock documents <sub>Nguồn: `api/warehouses`</sub> | Completed | `public/images/product/materials/conbase-warehouses.webp` |

## 7. Contracts (Hợp đồng)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Contracts (Hợp đồng) | HĐ CĐT / thầu phụ / NCC / dịch vụ / thuê thiết bị <br><sub>Investor / subcontract / supply / service / equipment-rental contracts</sub> | Equipment purchase contract not a distinct kind (docs/17 §7) <sub>Nguồn: `api/contracts`; `modules/contracts/kinds.ts` (5 views); `ContractPages.tsx`</sub> | Completed | `public/images/product/contracts/conbase-contracts.webp`, `public/images/product/contracts/conbase-investor-contracts.webp`, `public/images/product/contracts/conbase-contract-detail.webp` |
| Contracts (Hợp đồng) | Phụ lục (giá, phát sinh) <br><sub>Appendices</sub> | <sub>Nguồn: `api/price-appendices`, variations → appendix</sub> | Completed | — |
| Contracts (Hợp đồng) | Giá trị, dòng HĐ / khối lượng <br><sub>Value, contract lines / quantities</sub> | <sub>Nguồn: ContractLineDto</sub> | Completed | — |
| Contracts (Hợp đồng) | Điều khoản thanh toán <br><sub>Payment terms</sub> | <sub>Nguồn: PaymentTermDto (`Contracts.cs:25`)</sub> | Completed | — |
| Contracts (Hợp đồng) | Tiến độ thanh toán, đối chiếu HĐ <br><sub>Payment progress / contract reconciliation</sub> | <sub>Nguồn: `contracts/{id}/reconciliation`; `ContractFinanceCard.tsx`</sub> | Completed | — |
| Contracts (Hợp đồng) | Tạm ứng <br><sub>Advances</sub> | <sub>Nguồn: `contracts/{id}/advance`</sub> | Completed | — |
| Contracts (Hợp đồng) | Bảo lãnh <br><sub>Guarantees</sub> | 30/7-day reminders <sub>Nguồn: `api/guarantees` (release/claim/expire/extend); `GuaranteePages.tsx`</sub> | Completed | — |
| Contracts (Hợp đồng) | Nghiệm thu <br><sub>Acceptance</sub> | <sub>Nguồn: `api/acceptances`</sub> | Completed | `public/images/product/construction/conbase-acceptance.webp` |
| Contracts (Hợp đồng) | Hồ sơ thanh toán <br><sub>Payment claims</sub> | Retention, VAT, advance recovery <sub>Nguồn: `api/payment-claims` (+documents checklist, certify, investor-reject)</sub> | Completed | `public/images/product/finance/conbase-finance.webp` |
| Contracts (Hợp đồng) | Quyết toán <br><sub>Final settlement</sub> | <sub>Nguồn: `contracts/{id}/settlement`, `settlements/{id}`</sub> | Completed | — |
| Contracts (Hợp đồng) | Thanh lý <br><sub>Liquidation</sub> | <sub>Nguồn: `settlements/{id}/liquidation`; `LiquidationPages.tsx`</sub> | Completed | — |
| Contracts (Hợp đồng) | Công nợ phải thu / trả <br><sub>Receivables / payables</sub> | <sub>Nguồn: `api/receivables`, `api/payables`; `DebtPages.tsx`</sub> | Completed | — |
| Contracts (Hợp đồng) | Contract Intelligence (AI trích điều khoản có trích dẫn) <br><sub>AI clause extraction with citations</sub> | Verbatim quote + page, unverifiable quotes auto-dropped, only human-confirmed clauses used; conflict detection; obligations; events with notice deadlines. No OCR; max 300 pages/run <sub>Nguồn: `contracts/{id}/analyses`, `clauses/{id}/confirm\|reject`; `ContractIntelTabs.tsx`</sub> | Completed (AI part needs provider) | — |
| Contracts (Hợp đồng) | Khiếu nại (claims) <br><sub>Claims</sub> | Draft → internal approval → human records "sent"; system never sends <sub>Nguồn: `contracts/{id}/claims`, `contract-claims/{id}/submit\|sent\|decision\|close`</sub> | Completed | — |

## 8. Cost Management (Quản lý chi phí)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Cost Management (Quản lý chi phí) | WBS <br><sub>WBS</sub> | Cost-bearing flag (V069) <sub>Nguồn: see §3</sub> | Completed | `public/images/product/project/conbase-wbs-progress.webp` |
| Cost Management (Quản lý chi phí) | Mã chi phí CBS <br><sub>CBS cost codes</sub> | Direct/indirect, fixed/variable, allocation rule; default 11-group set loaded on demand <sub>Nguồn: `api/boqs/cost-codes` (+defaults); `pages/catalog/CostCodePage.tsx`</sub> | Completed | `public/images/product/cost-management/conbase-cost-codes.webp` |
| Cost Management (Quản lý chi phí) | Ngân sách / Cam kết / Thực tế / Dự báo / Đã chi <br><sub>Budget / Committed / Incurred / Forecast / Settled</sub> | Budget versions (ORIGINAL/REVISED), WBS×CBS matrix, monthly phasing, Excel import/export <sub>Nguồn: fin.ProjectLedger stages COMMITTED/INCURRED/SETTLED; `api/projects/{id}/budgets`, `/cost-forecasts`, `/cost-control`</sub> | Completed | `public/images/product/cost-management/conbase-cost-control.webp`, `public/images/product/cost-management/conbase-project-ledger.webp` |
| Cost Management (Quản lý chi phí) | Chênh lệch <br><sub>Variance</sub> | <sub>Nguồn: cost-control, `rpt.vw_ProjectCostControl`</sub> | Completed | — |
| Cost Management (Quản lý chi phí) | Cảnh báo / chặn vượt ngân sách <br><sub>Over-budget warning / blocking</sub> | Default NONE <sub>Nguồn: `cost-allocation/policy` BudgetOverrunRule NONE/WARN/BLOCK → 422 BUDGET_EXCEEDED on commitments</sub> | Completed | — |
| Cost Management (Quản lý chi phí) | Phương pháp EAC <br><sub>EAC forecast methods</sub> | Delay scenario `cost-control/delay-scenario` (estimate) <sub>Nguồn: EacMethod COMMITTED / BUDGET_REMAINING / CPI; forecast MANUAL / REMAINING_QTY</sub> | Completed | — |
| Cost Management (Quản lý chi phí) | Lợi nhuận dự án <br><sub>Project profitability</sub> | Actual / Plan / Forecast separated; EV/CPI/SPI only when data reliable <sub>Nguồn: `projects/{id}/profitability`, `profit-snapshots`; `ProfitTab.tsx`</sub> | Completed | `public/images/product/cost-management/conbase-profitability.webp` |
| Cost Management (Quản lý chi phí) | Phân bổ chi phí WBS/CBS <br><sub>Cost allocation</sub> | Per document and per line <sub>Nguồn: `api/projects/{id}/cost-allocation` (+spread overhead)</sub> | Completed | — |
| Cost Management (Quản lý chi phí) | 7 quy tắc bất thường chi phí <br><sub>7 cost anomaly rules</sub> | Fixed thresholds (price +15% vs median, duplicate invoice 7 days, norm +10%, cost ahead of progress 15 pts) – not tenant-configurable; human decides, system never edits budget <sub>Nguồn: `CostIntelligence.cs:309`: PRICE_ABOVE_HISTORY, DUPLICATE_INVOICE, OVER_BUDGET, UNALLOCATED_COST, MATERIAL_OVER_NORM, COST_AHEAD_OF_PROGRESS, PAYABLE_EXCEEDS_CONTRACT</sub> | Completed | — |
| Cost Management (Quản lý chi phí) | Quyết toán chi phí WBS <br><sub>WBS cost settlement</sub> | Locks new costs into settled scope <sub>Nguồn: `api/projects/{id}/cost-settlements` (+reopen); `CostSettlementCards.tsx`</sub> | Completed | — |
| Cost Management (Quản lý chi phí) | Liên kết BOQ thương mại ↔ thi công <br><sub>Commercial ↔ construction mapping</sub> | <sub>Nguồn: `projects/{id}/boq-mapping`</sub> | Completed | — |
| Cost Management (Quản lý chi phí) | Nhập chi phí nhân công HrOnline <br><sub>Labor cost import</sub> | Totals per project/period only <sub>Nguồn: `projects/{id}/labor-costs`, `hronline/labor-pull`</sub> | Completed | — |

## 9. Finance (Tài chính – Kế toán)

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Finance (Tài chính – Kế toán) | Phiếu thu <br><sub>Receipt vouchers</sub> | <sub>Nguồn: `api/receipt-vouchers` (allocate to many debts, refund)</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Phiếu chi khác / lệnh chi <br><sub>Cash vouchers / payment orders</sub> | Payment marked paid only when a different user confirms with bank reference <sub>Nguồn: `api/cash-vouchers`, `api/payment-orders`</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Công nợ phải thu (AR) / phải trả (AP) <br><sub>AR / AP</sub> | <sub>Nguồn: `api/receivables`, `api/payables`, `ap-invoices`, `ar-invoices`</sub> | Completed | `public/images/product/finance/conbase-payables.webp` |
| Finance (Tài chính – Kế toán) | Hóa đơn bán ra (+điều chỉnh/thay thế, bảng kê GTGT) <br><sub>Sales invoices register, VAT output list</sub> | Records invoices issued elsewhere <sub>Nguồn: `api/ar-invoices` (+adjustments, replacements, vat-register)</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Hóa đơn điện tử (phát hành qua nhà cung cấp HĐĐT) <br><sub>E-invoice issuance integration</sub> | <sub>Nguồn: docs/17 l.195/331 "Còn thiếu: kết nối nhà cung cấp hóa đơn điện tử"; no code</sub> | Not available | — |
| Finance (Tài chính – Kế toán) | Dòng tiền dự án / công ty (dự báo) <br><sub>Cashflow forecast</sub> | Actual/Confirmed/Forecast/Scenario labels; funding gap; 5 scenario types; never borrows/transfers money <sub>Nguồn: `api/cashflow` (+project, compare, working-capital, dashboard, scenarios, payment-priority); `CashflowPages.tsx`</sub> | Completed | `public/images/product/finance/conbase-cashflow.webp`, `public/images/product/finance/conbase-project-cashflow.webp` |
| Finance (Tài chính – Kế toán) | Kế hoạch chi tuần <br><sub>Weekly payment plan</sub> | Based on available balance <sub>Nguồn: `api/payment-plans`</sub> | Completed | `public/images/product/finance/conbase-payment-plan.webp` |
| Finance (Tài chính – Kế toán) | Tạm ứng <br><sub>Advances</sub> | <sub>Nguồn: contract advance, supplier payment requests, expense requests</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Đối chiếu sao kê <br><sub>Bank statement reconciliation</sub> | Any VN bank Excel/CSV, MT940 <sub>Nguồn: `api/bank-statements` (preview, auto-match, match/unmatch)</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Kết nối ngân hàng / SePay <br><sub>Bank API / SePay</sub> | SePay webhook + API (VND only) ready; generic "Conbase JSON v1" contract; no direct bank connected (docs/08 §1o). No money transfer <sub>Nguồn: `api/bank-connections`, `integrations/sepay/webhook`; connectors `SePayConnector`, `BankApiJsonConnector`</sub> | In Progress (một phần) | — |
| Finance (Tài chính – Kế toán) | Kiểm kê quỹ <br><sub>Cash counts</sub> | <sub>Nguồn: `api/cash-counts`</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Sổ quỹ / sổ ngân hàng <br><sub>Cash & bank books</sub> | <sub>Nguồn: `bank-accounts/{id}/book`, `BankBookPages.tsx`</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Sổ cái: nhật ký chung, sổ cái, CĐPS <br><sub>GL journal, ledger, trial balance</sub> | Auto-posting from business docs; default TT99/2025 chart must be reviewed by chief accountant <sub>Nguồn: `api/gl/entries`, `reports/trial-balance`, `account-ledger`; `GlJournalPages.tsx`</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Kết chuyển cuối kỳ <br><sub>Period closing</sub> | <sub>Nguồn: `gl/closings`</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Báo cáo tài chính B01/B02/B03 <br><sub>Financial statements</sub> | Chief accountant must check vs TT99 form before signing <sub>Nguồn: `gl/statements/b01\|b02\|b03`</sub> | Completed (with caveats) | `public/images/product/reports/conbase-financial-statements.webp` |
| Finance (Tài chính – Kế toán) | Tờ khai thuế 01/GTGT, TNDN <br><sub>Tax returns</sub> | No e-filing, no digital signature, no XML – figures to key into HTKK <sub>Nguồn: `api/gl/tax-returns`; `TaxReturnPages.tsx`</sub> | Completed (data prep only) | — |
| Finance (Tài chính – Kế toán) | Ngoại tệ, đánh giá lại <br><sub>FX & revaluation</sub> | <sub>Nguồn: `gl/fx`; `GlFxPage.tsx`</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Kỳ kế toán, khóa sổ <br><sub>Fiscal periods & locking</sub> | <sub>Nguồn: `api/admin/fiscal-periods`</sub> | Completed | — |
| Finance (Tài chính – Kế toán) | Tuyên bố tuân thủ / chứng nhận pháp lý <br><sub>Legal compliance / certification claims</sub> | Do NOT claim "certified accounting software" or "compliant e-invoice/e-tax"; ESG reports "not certification" <sub>Nguồn: docs/08 §1o–1q explicit disclaimers</sub> | Not claimed | — |

## 10. Reporting & Dashboard

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Reporting & Dashboard | Bảng điều khiển quản trị <br><sub>Management dashboard</sub> | <sub>Nguồn: `api/dashboard/summary`; `DashboardPage.tsx`</sub> | Completed | `public/images/product/dashboard/conbase-dashboard.webp`, `public/images/product/dashboard/conbase-mobile-dashboard.webp` |
| Reporting & Dashboard | Báo cáo dự án / tiến độ / chi phí / mua hàng / vật tư / tài chính <br><sub>Operational reports</sub> | <sub>Nguồn: per-module screens + Report Studio sources (`rpt.vw_*`, 15+ sources)</sub> | Completed | — |
| Reporting & Dashboard | Báo cáo động (cũ) <br><sub>Dynamic reports</sub> | Whitelisted views only, read-only DB user; Excel/CSV <sub>Nguồn: `api/reports`, `api/analytics/query`; `pages/analytics/*`</sub> | Completed | `public/images/product/reports/conbase-reports.webp` |
| Reporting & Dashboard | Report Studio – Semantic layer <br><sub>Semantic data layer</sub> | 15 sources, 10 dimensions, 34 measures, versioned formulas, field sensitivity, lineage <sub>Nguồn: `api/studio/model`, `/query`; `ModelPage.tsx`, `ExplorePage.tsx`</sub> | Completed | `public/images/product/reports/conbase-reporting.webp` |
| Reporting & Dashboard | Report Builder <br><sub>Report builder</sub> | KPI/table/matrix/chart/text, params, versions, sharing <sub>Nguồn: `api/studio/reports`; `StudioReportBuilderPage.tsx`</sub> | Completed | — |
| Reporting & Dashboard | Dashboard Builder <br><sub>Dashboard builder</sub> | Global filters, cross-filter, drill-down/through, role templates <sub>Nguồn: `api/studio/dashboards`; `StudioDashboardBuilderPage.tsx`</sub> | Completed | `public/images/product/reports/conbase-dashboards.webp` |
| Reporting & Dashboard | Lập lịch & phân phối <br><sub>Scheduling & distribution</sub> | Each recipient gets file under own permissions; email carries link only <sub>Nguồn: `api/studio/schedules`</sub> | Completed | — |
| Reporting & Dashboard | Định dạng xuất <br><sub>Export formats</sub> | <sub>Nguồn: Excel, PDF, CSV, Excel-from-template</sub> | Completed | — |
| Reporting & Dashboard | Mẫu Excel/ảnh → báo cáo <br><sub>Template import</sub> | No macros/formulas executed <sub>Nguồn: `api/studio/templates`</sub> | Completed | — |
| Reporting & Dashboard | Phân tích nâng cao / Insight <br><sub>Forecast, anomalies, insights</sub> | Forecast with confidence interval labelled "forecast" <sub>Nguồn: `api/studio/insights`; `InsightsPage.tsx`</sub> | Completed | — |
| Reporting & Dashboard | Tổng hợp doanh nghiệp / CEO 360 <br><sub>Enterprise summary / CEO 360</sub> | Role boards CEO/CFO/PD/Site manager/Accountant; each figure labelled Actual/Confirmed/Plan/Forecast/Inferred <sub>Nguồn: `api/intelligence/ceo`, `portfolio-risk`; `IntelligencePage.tsx`</sub> | Completed | `public/images/product/dashboard/conbase-executive-360.webp` |
| Reporting & Dashboard | Phân tích theo dự án <br><sub>By project</sub> | <sub>Nguồn: project dimension everywhere</sub> | Completed | — |
| Reporting & Dashboard | Phân tích theo phòng ban <br><sub>By department</sub> | Don't claim department analysis unless verified <sub>Nguồn: Studio dimensions found: project, branch, partner, material, cost code, WBS, date</sub> | Unverified – không quảng bá | — |
| Reporting & Dashboard | Benchmark dự án <br><sub>Project benchmark</sub> | 31 metrics/6 groups, similar-project only, min sample; industry pool opt-in (≥5 companies/10 projects) <sub>Nguồn: `api/benchmark/*`; `BenchmarkPage.tsx`</sub> | Completed | `public/images/product/reports/conbase-benchmark.webp` |

## 11. AI

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| AI | AI Gateway đa nhà cung cấp <br><sub>Multi-provider AI gateway</sub> | Encrypted keys, monthly token/cost budget, usage log. Customer supplies own API key (none shipped; demo provider inactive) <sub>Nguồn: `AiModels.cs:7` OPENAI, ANTHROPIC, AZURE_OPENAI, COMPATIBLE; `api/ai/admin`; `AiAdminPage.tsx`</sub> | Completed | — |
| AI | Trợ lý AI dùng công cụ <br><sub>Tool-using assistant</sub> | Runs with asker's permissions; errors `AI_NOT_CONFIGURED` without provider; doesn't read attachments <sub>Nguồn: `api/ai/chat`; `AssistantPage.tsx`</sub> | Completed (needs key) | `public/images/product/ai/conbase-ai-assistant.webp` |
| AI | Đề xuất cần người xác nhận <br><sub>Proposals requiring human confirmation</sub> | Assistant: only 2 proposal types (draft purchase request, draft weekly payment plan) <sub>Nguồn: `api/ai/proposals/{id}/confirm\|reject`</sub> | Completed | — |
| AI | AI OS: agent, mức tự chủ <br><sub>AI OS agents & autonomy levels</sub> | Levels OBSERVE→RECOMMEND→PROPOSE→EXECUTE (EXECUTE only after passing eval); emergency stop; autonomy matrix can only lower <sub>Nguồn: `api/ai/os/*` (agents, versions, workflows, events, tools, knowledge, eval suites, kill-switch, cost); `CommandCenterPage.tsx`</sub> | Completed | `public/images/product/ai/conbase-ai.webp` |
| AI | Agent mẫu <br><sub>Agent templates</sub> | Only procurement pilot proposes actions; all others DRAFT/OBSERVE read-only. Knowledge search keyword-only (no vector search) <sub>Nguồn: templates procurement-pilot, s1…s7 + intelligence agent</sub> | Completed | — |
| AI | Tender / Contract intelligence <br><sub>Document intelligence</sub> | Manual fallback without key; no OCR <sub>Nguồn: §1, §7</sub> | Completed (needs key for AI extraction) | — |
| AI | AI tạo báo cáo <br><sub>AI report generator</sub> | VI request → validated config; AI never touches data, never auto-saves <sub>Nguồn: `api/studio/ai`; `modules/studio/aiGenerator.tsx`</sub> | Completed (needs key) | — |
| AI | Kiểm tra QS <br><sub>QS check</sub> | Not LLM <sub>Nguồn: `boqs/{id}/qs-review`</sub> | Completed – rule-based | — |
| AI | "Hỏi Conbase" (Ctrl+J) <br><sub>Ask Conbase command</sub> | Keyword classifier, 10 intents, no LLM, no open questions <sub>Nguồn: `api/intelligence/command`; `CommandBox.tsx`</sub> | Completed – rule-based | — |
| AI | Phát hiện bất thường <br><sub>Anomaly detection</sub> | <sub>Nguồn: cost anomalies (7 rules), Studio insights, carbon anomalies, cross-module recommendations</sub> | Completed – rule-based | — |
| AI | Rủi ro dự án 15 yếu tố <br><sub>Project risk scoring</sub> | Constant thresholds <sub>Nguồn: `intelligence/projects/{id}/risk`</sub> | Completed – rule-based | — |
| AI | Trợ lý CĐT trên cổng <br><sub>Client-portal assistant</sub> | 6 question groups from published data only <sub>Nguồn: S8</sub> | Completed – no LLM | — |
| AI | Roadmap / chưa làm <br><sub>Not done</sub> | Vector search, OCR, more pilots beyond procurement, LLM free-form Q&A in "Hỏi Conbase", AI reading attachments in assistant <sub>Nguồn: docs/08 §1e,1c</sub> | — | — |

## 12. Platform

| Module | Feature | Mô tả | Trạng thái | Screenshot |
|---|---|---|---|---|
| Platform | RBAC + fine permissions + data scope | `api/admin/roles`; docs/05 | Completed | — |
| Platform | Multi-tenant / multi-company / branch | `api/admin/companies\|branches` | Completed | — |
| Platform | Audit log | `api/admin/audit-logs`; `AuditPage.tsx` | Completed | — |
| Platform | MFA (TOTP, email OTP, recovery codes) | `api/security/me/totp\|email-otp\|recovery-codes`; `MfaStep.tsx` | Completed | — |
| Platform | Passkey (WebAuthn) login | `auth/passkey/*`, `security/me/passkeys` | Completed | — |
| Platform | QR login (approve from phone) | `auth/qr/*`, `security/qr/*`; `QrLoginPanel.tsx`, `QrScanPage.tsx` | Completed | — |
| Platform | Security policy, monitor, sessions/devices | `SecurityPolicyPage.tsx`, `SecurityMonitorPage.tsx` | Completed | — |
| Platform | Mobile responsive + mobile nav | README; E2E checks "điện thoại không tràn ngang". No native app | Completed | — |
| Platform | Client (investor) portal | `api/client-portal/*`; `pages/client/ClientPages.tsx` Password re-auth for approvals (no OTP/digital signature) | Completed | — |
| Platform | Vendor / subcontractor portal | `api/portal/*`; `pages/portal/*` | Completed | — |
| Platform | Approval workflow designer, delegation | `WorkflowConfigPage.tsx`, `DelegationsPage.tsx` | Completed | — |
| Platform | HrOnline integration | `api/integrations/hronline/*`; real HrOnline API may need adapter (docs/08 §1d). Payroll stays in HrOnline | Completed (connector contract v1) | — |
| Platform | BIM / Digital Twin (IFC, 3D, 4D, 5D) | `BimController`; `pages/bim/BimModelPage.tsx` IFC2x3/IFC4 only (no native Revit); horizontal section only; client-side rendering limits | Completed | — |
| Platform | Carbon / ESG | `CarbonController`; `SustainabilityPage.tsx` No preset emission factors; draft ESG report, not certification | Completed | — |
| Platform | Benchmark | §10 | Completed | — |
| Platform | Notifications / email | `api/notifications`; `Smtp:Host` / `Smtp:PickupDirectory` config | Completed (SMTP optional) | — |
| Platform | Document management | `api/documents` | Completed | — |
| Platform | UI internationalization (EN) | Vietnamese UI only | Not available | — |
| Platform | Demo data | `database/demo/seed-demo-data.sql` (~66k rows, 244 tables; excludes estimate library norms) | Available | — |
| Platform | Production deployment | Late phases marked "chưa triển khai production" | Not confirmed | — |

## Bổ sung 12/2026 – 8 phân hệ có trang riêng trên website

Rà soát mã nguồn ERP (`master` @ 62876cd) cho 8 nhóm chức năng trước đây chỉ nằm rải rác trong các phân hệ khác; nay có trang giải pháp riêng. Trạng thái trên website lấy theo bảng dưới.

| Phân hệ website | Đã có trong ERP | Chưa có (gắn nhãn Lộ trình trên website) | Ảnh chụp |
|---|---|---|---|
| Kế toán (`/vi/giai-phap/ke-toan`) | Hệ thống tài khoản TT99/2025, 37 vai trò định khoản; định khoản tự động từ hóa đơn bán/mua, đề nghị thanh toán, phiếu thu chi, giao dịch ngân hàng, phiếu kho, khấu hao, chi phí dự án; bút toán đảo khi hủy; xem trước/bật định khoản; chứng từ lỗi; đối chiếu; khóa kỳ; kết chuyển (tỷ giá, 154, 632, GTGT, TNDN, 911); sổ nhật ký chung, sổ cái, cân đối phát sinh, sổ quỹ/ngân hàng; B01/B02/B03 (trực tiếp) bản nháp; tờ khai 01/GTGT, TNDN quý, quyết toán TNDN, khai bổ sung; bảng kê bán ra; nhập sao kê XLSX/CSV/MT940, SePay | Phát hành HĐĐT, XML/nộp thuế điện tử, chữ ký số, lương & TNCN, B09, B03 gián tiếp, hợp nhất, chế độ khác TT99 | `accounting/*` |
| Quy trình phê duyệt (`/vi/giai-phap/quy-trinh-phe-duyet`) | Một bộ máy cho 22 loại chứng từ; phạm vi công ty/chi nhánh/dự án, khoảng giá trị, ưu tiên; bước tuần tự ANY/ALL; người duyệt ROLE/USER/PROJECT_MANAGER/DEPARTMENT_HEAD/REQUESTER_MANAGER/PARENT_DEPARTMENT_HEAD; ngưỡng, SLA, leo thang, ủy quyền, bỏ qua; phiên bản quy trình; hộp duyệt, trả lại/từ chối có lý do, rút lại; ủy quyền; nhắc SLA 3 lần/4 giờ, leo thang 2×SLA (chỉ báo); người trình không tự duyệt; khóa chứng từ; duyệt qua cổng chủ đầu tư | Email, duyệt hàng loạt, đính kèm khi duyệt, ký số/OTP, trình thiết kế sơ đồ, điều kiện tùy biến | `approvals/*` |
| Mô hình BIM (`/vi/giai-phap/mo-hinh-bim`) | IFC2x3/IFC4 ≤ 2 GB, xử lý nền, phiên bản + so sánh; viewer three.js/web-ifc (cây tầng/loại, mặt cắt, đo, góc nhìn, xuyên thấu, tô màu 4D/liên kết); liên kết 11 loại đối tượng ERP, liên kết mất có gợi ý; 4D từ tiến độ VERIFIED + CPM; 5D (xem); đối chiếu khối lượng với BOQ (tham khảo); agent DIGITAL_TWIN; viewer chỉ xem trên cổng chủ đầu tư | Clash detection, BCF, ghi chú trên mô hình, .ifczip/.rvt, AI gợi ý liên kết | `bim/*` (mô hình BIM4LCA, CC BY-SA 4.0) |
| Chất lượng & An toàn (`/vi/giai-phap/chat-luong-an-toan`) | Kiểm tra WORK/HOLD_POINT/FINAL/MATERIAL_INCOMING (PASS/CONDITIONAL/FAIL, gắn WBS); NCR mức độ, đơn vị chịu trách nhiệm, hạn, OPEN→IN_PROGRESS→CLOSED; sự cố REPORTED→INVESTIGATING→RESOLVED→CLOSED bắt buộc nguyên nhân gốc, báo PM; hồ sơ an toàn (kiểm tra, toolbox, vi phạm, huấn luyện, giấy phép); nhật ký xác nhận 4 mắt; vấn đề hiện trường ảnh + GPS + offline | Mẫu ITP, ảnh trên phiếu kiểm tra/NCR, thống kê LTI, quy trình duyệt giấy phép, chi phí khắc phục NCR | `quality-safety/conbase-safety` + ảnh thi công sẵn có |
| Cổng chủ đầu tư & nhà cung cấp (`/vi/giai-phap/cong-chu-dau-tu-nha-cung-cap`) | Tài khoản CLIENT (VIEWER/REVIEWER/APPROVER), nội dung công bố chọn lọc, viewer BIM, trao đổi, duyệt có nhập lại mật khẩu; nhà cung cấp tự đăng ký, giấy tờ có hạn, RFQ được mời, báo giá niêm phong, kết quả của mình, PO, xác nhận giao hàng | Nhà cung cấp gửi đề nghị thanh toán/hóa đơn, ký số/OTP; giao diện cổng mới có tiếng Việt | `portals/*` |

| Phát triển bền vững & Carbon (`/vi/giai-phap/phat-trien-ben-vung-carbon`) | Phát thải = Dữ liệu hoạt động × Hệ số do doanh nghiệp khai báo (không có hệ số dựng sẵn); Scope 1/2/3 theo loại nguồn; vật liệu tự động từ phiếu xuất/nhập trả công trình và dòng PO giao thẳng (V073); nhiên liệu từ nhật ký máy theo loại nhiên liệu thiết bị; nhập tay điện, nước, vận chuyển, chất thải, thầu phụ, thiết bị thuê; mức tin cậy MEASURED/INVOICED (bắt buộc chứng từ)/ESTIMATED; xác minh 4 mắt cho bản ghi và hệ số (hệ số cần tài liệu nguồn); hệ số có nguồn, năm, phiên bản, phạm vi, hiệu lực, thay thế; quy đổi đơn vị chính xác; thiếu hệ số → MISSING_FACTOR, không tính 0; tổng quan theo Scope/nguồn/dự án/vật liệu/thiết bị/thầu phụ/tháng, kg CO2e/m²; mức đầy đủ dữ liệu; bất thường FUEL_RATE_HIGH (≥2× trung vị máy), FUEL_WITHOUT_HOURS, ELECTRICITY_JUMP (≥1,5× TB 3 tháng); gợi ý; so sánh phương án vật liệu; mục tiêu ABSOLUTE/INTENSITY; báo cáo ESG nháp (hệ số đã dùng, giả định, khoảng trống, phần chưa bao gồm); agent SUSTAINABILITY | Xuất PDF/Excel theo GHG Protocol/GRI, thư viện hệ số, nhập EPD, đọc công tơ/cảm biến tự động; đi lại nhân viên, trụ sở, vòng đời sử dụng | `carbon/*` (hệ số minh họa `DEMO_*`) |
| Quản lý thầu phụ (`/vi/giai-phap/quan-ly-thau-phu`) | Gói thầu phụ lấy hạng mục từ dự toán đã duyệt/khóa hoặc hạng mục mới; khối lượng dự toán chỉ giao một lần cho các gói đang hoạt động (đã giao / còn lại); trạng thái DRAFT → BIDDING → AWARDED → CONTRACTED, hủy có lý do; RFQ thầu phụ tạo từ gói, chỉ mời đối tác đã duyệt hồ sơ, nộp báo giá trên cổng NCC; niêm phong, quyền mở niêm phong riêng; so sánh theo dòng, chấm điểm (giá 40%, năng lực, kinh nghiệm, tiến độ, chất lượng, lịch sử); chọn thầu qua workflow (người trình bị loại); hợp đồng nháp từ kết quả chọn thầu, dòng gắn BOQ; VAT / tạm ứng / giữ lại / bảo hành; duyệt hợp đồng ghi COMMITTED; bảo lãnh (thực hiện, tạm ứng, bảo hành) gia hạn / giải tỏa; phát sinh, phụ lục, đối chiếu, quyết toán, thanh lý (giữ lại → công nợ có hạn); nghiệm thu SUBCONTRACTOR có duyệt; hồ sơ thanh toán từ nghiệm thu đã duyệt, không trùng; thu hồi tạm ứng theo % (≤ tạm ứng đã chi), giữ lại, khấu trừ, VAT; checklist chứng từ; công nợ phải trả | Vi phạm thầu phụ, yêu cầu bảo hành (`sub.Violation`, `sub.WarrantyClaim` – chỉ có bảng); thầu phụ lập hồ sơ thanh toán trên cổng; đánh giá thầu phụ định kỳ (`core.PartnerEvaluation` – chỉ có bảng) | `subcontracts/*` (dự án 57, dữ liệu mẫu) |
| Hồ sơ & Bản vẽ (`/vi/giai-phap/quan-ly-ho-so-ban-ve`) | Tải lên PDF, DWG, IFC, DOC/DOCX, XLS/XLSX, PPTX, ảnh, ZIP, CSV, TXT ≤ 50 MB; kiểm tra magic bytes; tên lưu trữ server sinh; SHA-256; số hiệu tự động; 13 loại tài liệu; phiên bản mới giữ bản cũ, ghi chú thay đổi, tải bất kỳ phiên bản; 4 mức bảo mật (RESTRICTED chỉ người tải + `doc.document.manage` / quyền riêng); kế thừa phạm vi dự án; liên kết 11 loại chứng từ; công bố cho chủ đầu tư theo phiên bản, công bố phiên bản mới chủ động, thu hồi có lý do; loại trừ tài liệu mật / đấu thầu / NCC / thầu phụ / gắn hợp đồng chi phí, RFQ, PO, thanh toán phải trả; yêu cầu phê duyệt (thiết kế, vật liệu/mẫu, nghiệm thu, thanh toán, mốc, bàn giao) nhiều vòng, quyết định cần xác thực lại mật khẩu; tệp cổng NCC chỉ thấy của mình; IFC xem trong BIM | Cây thư mục / ACL thư mục (`doc.Folder` – chưa có UI); trình xem PDF/DWG và markup; sổ đăng ký bản vẽ theo revision, transmittal, RFI, so sánh phiên bản; OCR | `documents/*` (bản vẽ sơ đồ mẫu) |

Tài liệu dự án và HrOnline (phòng ban, nhân viên, chi phí nhân công; không có tính lương) đã được nhắc trong các phân hệ hiện có.
