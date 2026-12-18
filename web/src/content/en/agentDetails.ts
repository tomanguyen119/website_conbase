// Detail content for each AI agent page (/en/solutions/ai/ai-agents/<slug>). Mirrors ../vi/agentDetails.ts.
import type { AgentCode } from '../../i18n/routes';
import type { AgentDetail, AgentDetailLabels } from '../vi/agentDetails';

export const agentDetailLabels: AgentDetailLabels = {
  breadcrumb: 'AI agents',
  who: 'Who receives the result',
  reads: 'Data the agent may read',
  result: 'What you get after each run',
  example: 'Illustrative example',
  exampleNote: 'An illustrative scenario with sample data, not customer data.',
  guardTitle: 'Hard limits of this agent',
  guardLead: 'These limits live in the agent configuration and the system’s permissions – they do not depend on the AI “behaving”.',
  guards: [
    'Installed as a DRAFT – it does not run until an administrator reviews and activates it',
    'Runs under its own system identity with a read-only role, limited to the assigned scope',
    'Can only call the tools on its own list; steps and tool calls per run are capped',
    'Every run is logged: triggering event, tools called, tokens, cost; an emergency stop is available',
  ],
  levelTitle: 'Default autonomy level',
  levelNote: 'Only an administrator can change the autonomy level, with a reason; every change is logged.',
  providersTitle: 'Runs on the AI model your company chooses',
  related: 'Part of module',
  sameGroup: 'Agents in the same group',
  allAgents: 'See all 13 AI agents',
  metaSuffix: 'An AI agent in ConBase – installable template, least privilege, people decide.',
  more: 'See details',
};

export const agentDetails: Record<AgentCode, AgentDetail> = {
  UNIFIED_INTELLIGENCE_AGENT: {
    summary: 'When a project’s risk rises, the executive summary agent reads the project’s 360° view and answers one question: “what is going on with this project, and what should we do first?” – every finding states its source and date.',
    who: 'Executives, project directors.',
    reads: [
      'Project overview: schedule, cost, cash flow, contract risk, site issues, benchmarks',
      'Portfolio risk picture',
      'Views from the installed specialist agents (cost, field, cash flow, contract, BIM, benchmark) – each runs under its own permissions',
    ],
    result: [
      'A summary per area, each point labelled ACTUAL, PLAN, FORECAST or ASSESSMENT',
      'Source and date of every figure',
      '1–3 recommended actions for the person in charge',
    ],
    example: [
      'A sample project moves to high risk',
      'The agent reads the overview and sees cost over budget plus a pending contract event',
      'It asks the contract agent about the notice deadline',
      'The project director receives a summary with 2 actions for the week',
    ],
    related: 'reporting',
  },
  PROFIT_PROTECTION_AGENT: {
    summary: 'When a medium or high cost anomaly is detected, the profit protection agent explains why it matters, estimates the impact on expected profit and suggests what to check.',
    who: 'Project directors, project cost controllers.',
    reads: [
      'The project’s cost anomaly alerts',
      'Project profit picture: budget, actual cost, estimate at completion',
    ],
    result: [
      'A short explanation of why the alert matters',
      'Estimated impact on expected profit – always labelled as an estimate',
      '1–3 concrete checks for the person in charge',
    ],
    example: [
      'Steel cost on one work item exceeds the usual range',
      'The agent compares it with the project budget and forecast',
      'The owner is advised to check received quantities and the steel purchase contract price',
    ],
    related: 'cost',
  },
  FIELD_AGENT: {
    summary: 'Whenever a new site issue is recorded, the field agent assesses its priority and flags related open items on the project – so the site team misses nothing.',
    who: 'Project directors, site managers.',
    reads: [
      'Details of the newly recorded site issue',
      'The project’s site situation: open issues / NCRs, diaries, photos',
    ],
    result: [
      'Suggested priority: low / medium / high',
      'Related open issues and NCRs',
      'Missing diary entries or photos, things to check',
    ],
    example: [
      'An engineer records a crack in a level-3 masonry wall',
      'The agent sees an open NCR in the same area and no photos in that day’s diary',
      'The site manager is notified; the agent recommends a qualified inspection – it never concludes on structural safety',
    ],
    related: 'construction',
  },
  DIGITAL_TWIN_AGENT: {
    summary: 'When an IFC model version finishes processing, the BIM agent checks model health and compares it with schedule, cost and quantities in the ERP.',
    who: 'BIM team, project directors, estimators.',
    reads: [
      'Processing warnings and broken element-to-ERP links',
      '4D progress: delayed items and critical-path items (based only on confirmed site data)',
      '5D cost: cost variance by model',
      'Model quantities versus the BOQ',
    ],
    result: [
      'Number of warnings and broken links, with re-link suggestions',
      'Delayed items and delayed critical items',
      'Cost variance, quantity lines that differ from the BOQ, and next actions',
    ],
    example: [
      'A new model version is uploaded after a design change',
      'The agent finds 12 elements no longer linked to a WBS item',
      'The BIM team receives the list with suggestions – a person decides how to re-link',
    ],
    related: 'project',
  },
  BENCHMARK_AGENT: {
    summary: 'When the benchmark data set is recalculated, the benchmark agent shows which projects risk overrunning cost compared with similar projects and which perform best – with sample sizes as evidence.',
    who: 'Executives, planning & engineering.',
    reads: [
      'Cost risk against benchmark for projects under construction',
      'Rankings by cost / m², labour man-days / m², first-pass inspection rate',
      'A project’s position and its highest cost items',
      'Good-quality suppliers',
    ],
    result: [
      'Projects at risk of exceeding the benchmark, with sample size, median and percentiles',
      'Best projects and those below benchmark productivity',
      'Indicators without enough samples are stated plainly instead of guessed',
    ],
    example: [
      'The benchmark set is recalculated at month end',
      'The agent finds a factory project whose cost / m² is above the 75th percentile of the same type and size',
      'Executives receive the highest cost items to review',
    ],
    related: 'reporting',
  },
  SUSTAINABILITY_AGENT: {
    summary: 'When emissions are calculated, the carbon agent summarises emissions by scope, source, project, material and equipment – and always says how complete the data is.',
    who: 'Executives, ESG / environment team.',
    reads: [
      'Emissions dashboard by scope, source, project, material and equipment',
      'Unusual fuel / electricity consumption',
      'Sources of configured emission factors',
      'Alternative material options (when asked)',
    ],
    result: [
      'Total emissions (tCO2e), by scope, and the largest sources',
      'Share of records calculated, verified, estimated; missing factors',
      'Anomalies, savings ideas and assumptions',
    ],
    example: [
      'Monthly fuel data for site machinery is converted to emissions',
      'The agent sees unusually high diesel use on one excavator and 8 material records without a factor',
      'The ESG team receives the list to add factors – the agent never invents a factor',
    ],
    related: 'carbon',
  },
  TENDER_AGENT: {
    summary: 'As a tender deadline approaches, the bidding agent reviews the bid: which requirements are still unconfirmed, which mandatory ones are unmet, what must be done before the deadline – and it never sees prices.',
    who: 'Sales & bidding team.',
    reads: [
      'Tender brief: requirements extracted from the tender documents and the bid checklist',
      'Bid / No-Bid assessment',
      'BOQ check (when the tender has a BOQ)',
    ],
    result: [
      'Deadline and number of requirements awaiting confirmation',
      'Mandatory requirements not met or not assessed, missing categories – each with page number and quote',
      'A to-do list before the submission deadline',
    ],
    example: [
      'A tender is 5 days from its deadline',
      'The agent finds 3 unconfirmed capability requirements and a missing bid bond in the checklist',
      'The bidding team gets a to-do list; the bid decision and price remain with authorised people',
    ],
    related: 'bidding',
  },
  CONTRACT_AGENT: {
    summary: 'When a contract event is recorded, the contract agent reads the confirmed clauses, states notice deadlines and risks – and may propose a DRAFT claim for an authorised person to review.',
    who: 'Contracts team, project directors, legal.',
    reads: [
      'Contract brief and CONFIRMED clauses (clauses read by AI but not confirmed are never used)',
      'The newly recorded contract event',
    ],
    result: [
      'Clause basis with verbatim quotes and page numbers',
      'Notice deadline (if any) and days remaining; conflicts between clauses',
      'A proposal to draft a claim when there is a basis – awaiting approval',
    ],
    example: [
      'Event recorded: the employer handed over the site 10 days late',
      'The agent finds the confirmed site-handover clause and a 14-day notice period',
      'The contracts team receives a DRAFT extension-of-time claim proposal; the agent recommends legal review',
    ],
    related: 'contracts',
  },
  MATERIAL_AGENT: {
    summary: 'Step one of the replenishment workflow: the materials agent finds items below minimum stock in the assigned warehouse / project and proposes quantities to buy.',
    who: 'Storekeepers, materials team; the result goes to the budget agent.',
    reads: [
      'Items below minimum stock by warehouse / project',
      'Material master data (code, unit)',
    ],
    result: [
      'Short items with proposed purchase quantity and unit',
      'An empty list when nothing is short – the workflow stops',
    ],
    example: [
      'PCB40 cement in the site store drops below minimum',
      'The agent proposes the quantity needed to reach the reorder level',
      'The result is passed to the budget agent',
    ],
    related: 'materials',
  },
  FINANCE_AGENT: {
    summary: 'Step two of the replenishment workflow: the budget agent estimates the purchase value and checks whether the project still has budget.',
    who: 'Project accountants; the result goes to the procurement agent.',
    reads: [
      'Project budget and cost incurred',
      'Latest purchase price of each material',
    ],
    result: [
      'Estimated purchase value and remaining budget',
      'Within budget or not – when data is insufficient the answer defaults to NO, so a person must approve',
    ],
    example: [
      'Receives the cement and steel shortage list from the materials agent',
      'Estimates the value at latest prices and compares it with remaining budget',
      'An “over budget” result forces the purchase request to wait for approval',
    ],
    related: 'cost',
  },
  PROCUREMENT_AGENT: {
    summary: 'Step three of the replenishment workflow: the procurement agent creates ONE DRAFT purchase request for the short items – always awaiting confirmation, never submitted or ordered.',
    who: 'Procurement team.',
    reads: [
      'Open purchase requests of the project (to avoid duplicates)',
      'Latest material prices to estimate unit prices',
    ],
    result: [
      'One DRAFT purchase request with quantities and estimated unit prices',
      'Items skipped because an open request already exists',
    ],
    example: [
      'The shortage list and budget check are ready',
      'Steel already has an open request, so the agent drafts a request for cement only',
      'Procurement reviews, edits and submits it through the normal approval flow',
    ],
    related: 'procurement',
  },
  SUPPLIER_AGENT: {
    summary: 'When a purchase request is submitted, the supplier agent compares estimated unit prices with price history and registered suppliers – and speaks up only when there is a concrete finding.',
    who: 'Requesters, procurement team.',
    reads: [
      'The submitted purchase request',
      'Price history and registered suppliers of each material',
    ],
    result: [
      'Findings per material (e.g. price above history, no registered supplier)',
      'A notification to the requester when there is a finding',
    ],
    example: [
      'A purchase request for sand is submitted',
      'The agent sees the estimated price is clearly above the last 3 purchases',
      'The requester is notified to double-check before approval',
    ],
    related: 'procurement',
  },
  FINANCING_AGENT: {
    summary: 'When the cash flow forecast shows a shortfall, the cash flow agent tells you when, how much and why – and suggests a payment priority. It never touches money.',
    who: 'CFOs, chief accountants.',
    reads: [
      '90-day weekly cash flow forecast',
      'Working capital: overdue receivables, tied-up capital',
      'Payables, to suggest a priority order',
    ],
    result: [
      'First shortfall date, funding gap and its drivers',
      'Overdue receivables to chase, payments that could be deferred',
      'Figures separated into ACTUAL / CONFIRMED / FORECAST, plus data gaps',
    ],
    example: [
      'The forecast shows a shortfall in week 6 due to a large subcontractor payment',
      'The agent points to 2 overdue receivables from the employer',
      'The CFO is advised to chase collections and defer low-priority payments – people still decide',
    ],
    related: 'finance',
  },
};
