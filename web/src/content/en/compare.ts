// "ConBase vs Excel & disconnected software" comparison page.
// Every ConBase statement is checked against CONBASE_FEATURE_INVENTORY.md; no customers, market figures or competitor names.
import type { CompareContent } from '../vi/compare';

export const compare: CompareContent = {
  metaTitle: 'Construction management spreadsheets vs ERP | ConBase',
  metaDescription: 'Construction management spreadsheets vs ERP: when Excel is still enough, signs it is time to replace Excel, and a sensible step-by-step path to moving off it.',
  eyebrow: 'Comparison',
  title: 'ConBase vs Excel & disconnected software: when to make the move',
  lead: 'Excel is flexible and familiar, and many construction companies have run well on it for years. This page compares both approaches honestly, shows when Excel is still enough, and explains how to move to construction management software without disrupting work.',

  tableTitle: 'Excel / disconnected tools vs ConBase, task by task',
  colTopic: 'Topic',
  colSheets: 'Excel / disconnected tools',
  colConbase: 'ConBase',
  rows: [
    {
      topic: 'Data sources',
      sheets: 'One file per department: estimating, purchasing, stores, accounting. Figures are copied across and drift apart.',
      conbase: 'One shared database for estimates, budgets, purchasing, stock, contracts and finance, with shared master data and cost codes.',
    },
    {
      topic: 'Versions',
      sheets: '“Final”, “final v2” files sent by email and chat; hard to tell who changed what, and when.',
      conbase: 'Estimate versions with section-level comparison; original and revised budgets; WBS baselines to compare against.',
    },
    {
      topic: 'Approvals',
      sheets: 'Wet signatures or an “ok” in a chat; no record of who approved or against which limit.',
      conbase: 'Configurable multi-step approval by value threshold, with delegation; approval history kept on every document.',
    },
    {
      topic: 'Budget vs commitment vs actual',
      sheets: 'Usually only the estimate vs invoiced cost; orders placed but not yet delivered are easily missed.',
      conbase: 'Budget / Committed / Incurred / Forecast by WBS × cost code; can warn on or block commitments that exceed budget.',
    },
    {
      topic: 'Progress',
      sheets: 'Self-reported quantities compiled by hand each week; hard to match against cost incurred.',
      conbase: 'WBS progress entries verified by a second person before roll-up; plan vs actual. Tasks have a Gantt chart with dependencies, critical path and plan-version comparison.',
    },
    {
      topic: 'Purchasing & stock',
      sheets: 'Requests, quotes and stock slips are scattered; site stock levels lag behind.',
      conbase: 'Purchase requests with stock check, sealed RFQs, POs, receipts and issues; issues to site post cost to the WBS.',
    },
    {
      topic: 'Cash flow',
      sheets: 'A separate cash-flow sheet owned by one person; hard to separate firm figures from expected ones.',
      conbase: 'Project and company cash-flow forecasts labelled actual / confirmed / forecast; weekly payment plan based on available balance.',
    },
    {
      topic: 'Permissions & audit',
      sheets: 'File passwords or hidden sheets; whoever has the file sees everything, including cost and margin.',
      conbase: 'Role-based permissions with data scope by company, branch and project, checked on the server; audit log of actions.',
    },
    {
      topic: 'Reporting speed',
      sheets: 'Monthly reports take days of collecting files and checking formulas; figures may be stale on arrival.',
      conbase: 'Dashboards and reports read live operational data; build your own reports, schedule delivery; export to Excel, PDF, CSV.',
    },
    {
      topic: 'Field data',
      sheets: 'Photos and notes live in phones and chat groups; hard to find again at acceptance or in a dispute.',
      conbase: 'Site diary; field issues with before/after photos, recordable offline. Responsive web on phones, no native app.',
    },
  ],

  hiddenTitle: 'The hidden costs of running on spreadsheets',
  hidden: [
    {
      title: 'Time spent collecting and reconciling',
      text: 'Engineers, QS and accountants spend hours every month copying figures and chasing differences between files. That time adds nothing to the project and peaks exactly when a report is urgent.',
    },
    {
      title: 'Formula errors that go unnoticed',
      text: 'One overwritten cell, a SUM range missing rows or a broken file link can throw off a whole summary. Excel raises no alarm, so errors often surface only at final settlement.',
    },
    {
      title: 'Dependence on the file owner',
      text: 'When the person who built the workbook leaves or moves project, the logic leaves with them. Whoever takes over has to reverse-engineer it or start again.',
    },
    {
      title: 'Decisions on late numbers',
      text: 'When cost, commitments and progress are consolidated weeks after the fact, overruns are spotted weeks late too – when it is already hard to change purchasing or the construction approach.',
    },
  ],

  signsTitle: '6 signs it is time to move off spreadsheets',
  signs: [
    'The same metric comes back with a different number from each department.',
    'The monthly project cost report takes days to compile and still needs repeated corrections.',
    'You run several projects at once and management cannot say for sure which ones are losing money.',
    'Budget overruns are discovered at final settlement, not while there is still time to act.',
    'Purchase and payment approvals happen in chat messages, with no trace of who approved what, based on which figures.',
    'A few people hold the “master files” and everyone else waits for them.',
  ],

  stillFineTitle: 'When Excel is still enough',
  stillFine: [
    'You run one or two small projects at a time and the owner personally oversees every payment.',
    'Processes are still changing and departments have not agreed how to work – standardise first, move to software later.',
    'Your need is mainly one-off estimates or quick calculations, not tracking cost, purchasing and cash flow per project.',
    'Nobody has time to lead an implementation: a well-organised workbook beats software that nobody uses.',
  ],

  migrationTitle: 'Replacing Excel for construction management: 5 sensible steps',
  migration: [
    {
      title: 'Set the scope',
      text: 'Pick the few most painful problems (for example project budget vs cost, or purchasing and stock) instead of moving everything at once. Name an owner and define what success looks like.',
    },
    {
      title: 'Clean up master data',
      text: 'Tidy partner, material, unit, cost code (CBS) and WBS template lists, and merge duplicate codes before loading. This is the most laborious step and it sets data quality from then on.',
    },
    {
      title: 'Agree opening balances and budgets',
      text: 'Choose a cut-over date: receivables and payables, stock, contracts in progress and each project’s remaining budget. Budgets can be imported from Excel by WBS × cost code.',
    },
    {
      title: 'Pilot one project',
      text: 'Choose a live project with a willing team. Run a full cycle: purchase request → approval → order → receipt → issue to site → cost report.',
    },
    {
      title: 'Run in parallel, then cut over',
      text: 'Keep Excel running alongside for one or two reporting periods to reconcile. Once the figures match, set the date the old files stop being updated and bring the remaining projects in.',
    },
  ],

  limitsTitle: 'Being clear about ConBase’s scope',
  limits: [
    'The ConBase user interface is currently available in Vietnamese only.',
    'The task Gantt uses calendar days (no working calendars or public holidays yet) and does not import or export Microsoft Project or Primavera files.',
    'No government norms or unit prices are preloaded: you import the officially published norm and price sets from Excel and verify them.',
    'Excel stays useful: copy and paste estimate data with Excel, import norms, budgets and WBS from Excel, and export reports to Excel.',
  ],

  faqTitle: 'Frequently asked questions',
  faq: [
    {
      q: 'How long does it take to replace Excel with construction management software?',
      a: 'It depends on scope and how clean your master data is. The safe route is to start with one pilot project, run in parallel for one or two reporting periods, then expand.',
    },
    {
      q: 'Do we have to give up Excel completely?',
      a: 'No. Excel remains useful for quick calculations and ad-hoc analysis. ConBase imports some data from Excel (norms, budgets, WBS, bank statements) and exports reports to Excel.',
    },
    {
      q: 'Can we reuse estimates we built in Excel?',
      a: 'The ConBase estimate grid supports copy and paste with Excel, and norm sets can be imported from Excel with a row-by-row error preview. For large historical data, test on a sample before fixing the migration scope.',
    },
    {
      q: 'Does the site team need to install an app?',
      a: 'There is no native app; ConBase is a responsive web application that runs in a phone browser. Field issues with photos can be recorded offline and sync later; site diaries and progress entries need a connection.',
    },
    {
      q: 'Does a small contractor need an ERP?',
      a: 'Not always. If you run few projects and the owner oversees every payment, a well-organised workbook may be enough. An ERP pays off when there are many projects, many people entering data and a real need to control approvals.',
    },
  ],

  ctaTitle: 'See ConBase on work that looks like yours',
  ctaText: 'Book a demo to see estimates, budgets, purchasing and cost reporting running in one system – and get an honest view of whether your spreadsheets are still enough.',
};
