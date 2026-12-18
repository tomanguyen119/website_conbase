// "AI Agents" page – same scope and facts as content/vi/agents.ts.
import type { AgentsContent } from '../vi/agents';

import { agentDetailLabels, agentDetails } from './agentDetails';
export const agents: AgentsContent = {
  metaTitle: 'AI Agents in ConBase – 13 agents for projects, procurement, finance and bidding | ConBase',
  metaDescription: 'The 13 ConBase AI agent templates in detail: executive summary, profit protection, field, BIM, bidding, contracts, materials, procurement, suppliers, cash flow and carbon. Powered by AI APIs from OpenAI, Anthropic (Claude), Azure OpenAI and Google Gemini.',
  eyebrow: 'AI Agents',
  title: 'ConBase AI agents: one job each, least privilege, people decide.',
  lead: 'An AI agent is a “specialist assistant” that runs when a business event happens – stock falls below minimum, a tender deadline approaches, cash flow forecasts a shortfall… Each agent reads only the data its job needs, uses only allow-listed tools and never approves, pays or signs anything.',
  heroProviders: 'Runs on AI APIs from: OpenAI · Anthropic (Claude) · Azure OpenAI · Google Gemini and compatible APIs',

  levelsTitle: 'Four autonomy levels – you decide how far an agent may go',
  levelsLead: 'Newly installed agents are always drafts at a low level. Only an administrator can raise the level, with a reason; every agent has an emergency stop.',
  levels: {
    observe: { name: 'Observe', text: 'Reads and summarises, records the result. Sends nothing, creates nothing.' },
    recommend: { name: 'Recommend', text: 'Sends suggestions to the right person. Creates no documents.' },
    propose: { name: 'Propose', text: 'Creates a proposal that an authorised person accepts or rejects.' },
    execute: { name: 'Limited execution', text: 'Creates DRAFT documents within set limits (for example within budget). Approval and payment stay with people.' },
  },
  labels: { trigger: 'Runs when', does: 'What it does', never: 'Never', level: 'Default level' },

  groupsTitle: '13 AI agent templates',
  groupsLead: 'The agents below ship with ConBase as installable templates. Each company picks the agents it needs, reviews their configuration and activates them.',
  groups: [
    { title: 'Management & projects', lead: 'Help the board and project directors see problems early.', agents: [
      { code: 'UNIFIED_INTELLIGENCE_AGENT', icon: 'intel', name: 'Executive summary agent', trigger: 'When a project’s risk level rises, or on request.', does: ['Summarises the project overview and portfolio risk', 'Hands detailed work to the right specialist agent'], never: 'View-only; runs with the requester’s permissions.', level: 'observe' },
      { code: 'PROFIT_PROTECTION_AGENT', icon: 'profit', name: 'Profit protection agent', trigger: 'When a medium or high cost anomaly is detected.', does: ['Explains the anomaly from cost and budget data', 'Suggests next steps to the person in charge'], never: 'Does not change budgets or create / cancel documents.', level: 'recommend' },
      { code: 'FIELD_AGENT', icon: 'field', name: 'Field agent', trigger: 'When a new site issue is recorded.', does: ['Assesses the priority of the issue', 'Flags related open issues / NCRs and missing diary entries or photos'], never: 'Does not close issues or change site data.', level: 'observe' },
      { code: 'DIGITAL_TWIN_AGENT', icon: 'bim', name: 'BIM model agent', trigger: 'When an IFC model version finishes processing.', does: ['Checks model “health” and broken links with suggestions', 'Cross-checks 4D progress, 5D cost and quantities'], never: 'Does not create or re-map links, confirm quantities, quality or acceptance.', level: 'observe' },
      { code: 'BENCHMARK_AGENT', icon: 'benchmark', name: 'Project benchmark agent', trigger: 'When the benchmark data set is recalculated.', does: ['Shows where a project stands against similar projects', 'Rankings, cost risk, supplier ratings'], never: 'Does not change figures; results follow the requester’s permissions.', level: 'observe' },
      { code: 'SUSTAINABILITY_AGENT', icon: 'carbon', name: 'Carbon emissions agent', trigger: 'When emissions are calculated.', does: ['Summarises emissions, anomalies and missing factors', 'Compares material options; always states assumptions and data completeness'], never: 'Does not create factors, verify data or claim green certification.', level: 'observe' },
    ] },
    { title: 'Business, bidding & contracts', lead: 'Speeds up reading documents without taking pricing decisions.', agents: [
      { code: 'TENDER_AGENT', icon: 'tender', name: 'Bidding agent', trigger: 'When a tender submission deadline approaches.', does: ['Summarises confirmed requirements and the bid checklist', 'Reviews the Bid / No-Bid assessment, checks the BOQ'], never: 'Cannot see prices; never submits bids, decides to bid or confirms prices.', level: 'observe' },
      { code: 'CONTRACT_AGENT', icon: 'contract', name: 'Contract agent', trigger: 'When assigned a task or a contract event occurs.', does: ['Summarises confirmed contract clauses', 'Drafts claims as a proposal (DRAFT only)'], never: 'Never approves, sends to the counterparty or records anything as sent.', level: 'observe' },
    ] },
    { title: 'Materials & procurement', lead: 'Four agents work together in the stock replenishment workflow: from stock falling below minimum to a draft purchase request.', agents: [
      { code: 'MATERIAL_AGENT', icon: 'material', name: 'Materials agent', trigger: 'When stock falls below the minimum level.', does: ['Lists short materials and the quantity needed to reach the reorder level'], never: 'Reads stock and the material catalogue only.', level: 'observe' },
      { code: 'FINANCE_AGENT', icon: 'budget', name: 'Budget agent', trigger: 'Next step of the replenishment workflow.', does: ['Estimates the purchase value and checks it against the project budget'], never: 'Does not change budgets or approve spending.', level: 'observe' },
      { code: 'PROCUREMENT_AGENT', icon: 'purchase', name: 'Procurement agent', trigger: 'Once the shortage list and budget check are ready.', does: ['Creates a DRAFT purchase request', 'Always routes to an approver when over budget'], never: 'Never submits for approval, places orders or pays.', level: 'propose' },
      { code: 'SUPPLIER_AGENT', icon: 'supplier', name: 'Supplier agent', trigger: 'When a purchase request is submitted.', does: ['Compares estimated unit prices with price history and registered suppliers', 'Notifies the requester only when there is a concrete finding'], never: 'Does not edit the request, never contacts suppliers, never reveals one supplier’s quote to another.', level: 'recommend' },
    ] },
    { title: 'Finance', lead: 'Early warnings about cash – never touches cash.', agents: [
      { code: 'FINANCING_AGENT', icon: 'cash', name: 'Cash flow agent', trigger: 'When the cash flow forecast shows a shortfall.', does: ['Summarises cash flow and working capital', 'Suggests a payment priority order'], never: 'Never borrows, commits credit or transfers money.', level: 'observe' },
    ] },
  ],

  workflowTitle: 'Example: low stock → draft purchase request',
  workflowLead: 'A sample workflow showing agents working together while the final decision stays with people.',
  workflow: [
    'Cement stock at a site warehouse falls below minimum',
    'The materials agent lists what to buy and how much',
    'The budget agent checks the value against the project budget',
    'The procurement agent creates a DRAFT purchase request – over budget always waits for approval',
    'Purchasing is notified; submission, approval, ordering and payment follow the normal approval workflow',
  ],

  providersTitle: 'Which AI APIs does ConBase use?',
  providersLead: 'ConBase does not build its own language model. Each company chooses a provider, uses its own API key and can switch providers without touching its data.',
  providers: [
    { name: 'OpenAI', models: 'GPT models', how: 'Direct connection to the OpenAI API.' },
    { name: 'Anthropic', models: 'Claude models', how: 'Direct connection to the Anthropic API.' },
    { name: 'Azure OpenAI', models: 'OpenAI models on Microsoft Azure', how: 'Uses a deployment in the company’s own Azure account.' },
    { name: 'Google Gemini & other providers', models: 'Gemini and models with an OpenAI-compatible API', how: 'Connected through the “compatible API” mode with the provider’s endpoint.', note: 'Test on the company’s own account during implementation.' },
  ],
  providersNote: 'API keys are encrypted in the database; companies set monthly token / cost budgets and see cost per agent and per model. AI usage is paid by the company directly to the provider. Without a configured provider, AI features send no data outside.',

  safetyTitle: 'Why you can switch AI agents on with confidence',
  safety: [
    { title: 'Least privilege', text: 'Each agent has its own identity and role and reads only the data it needs – the bidding agent, for example, cannot see prices.' },
    { title: 'No “dangerous buttons”', text: 'No agent has tools to approve, pay, sign, submit bids or borrow money.' },
    { title: 'Verified before trusted', text: 'Evaluation suites measure accuracy, correct tool use and fabricated references; passing does not raise the level automatically.' },
    { title: 'Full trail', text: 'Every run records the event, tools called, tokens and cost; there is an emergency stop.' },
  ],

  otherTitle: 'Other AI features (not agents)',
  other: [
    'AI assistant answering from data the user is allowed to see',
    'Reading tender documents and contracts: requirements and clauses with verbatim quotes and page numbers',
    'Building reports from Vietnamese requests in Report Studio',
    'Draft documents (purchase requests, weekly payment plans) awaiting human confirmation',
  ],

  notesTitle: 'Notes',
  notes: [
    'Agents are installed as drafts and do not run on their own; each company reviews roles and tools and activates each agent.',
    'Agent results depend on the company’s real data and the chosen AI model; measure them again with the evaluation suites on your own data before scaling up.',
    'The product interface is currently in Vietnamese.',
  ],
  backToAi: 'See the Artificial Intelligence module',
  banner: { title: 'See each AI agent in detail', text: '13 agent templates: when each runs, what it does, what it never does, its default autonomy level – and how ConBase uses AI APIs from OpenAI, Anthropic (Claude), Azure OpenAI and Google Gemini.', cta: 'See the 13 AI agents' },

  faqTitle: 'AI agent FAQ',
  faq: [
    { q: 'Is our data sent to the AI provider?', a: 'Only the data needed for each run, after filtering by the agent’s permissions. Review the data policy of the provider you choose (OpenAI, Anthropic, Azure, Google…). Without a configured provider, nothing is sent.' },
    { q: 'Can we use Gemini?', a: 'It can be connected through the OpenAI-compatible API that Google offers. We recommend running the evaluation suites on your own account before production use.' },
    { q: 'Can an AI agent place orders or move money?', a: 'No. The highest level only allows DRAFT documents within set limits; submission, approval, ordering and payment are always done by people.' },
    { q: 'How is AI cost controlled?', a: 'Companies set monthly token and cost limits; each agent has a runs-per-hour limit; cost is reported per agent and per model.' },
  ],
  detailLabels: agentDetailLabels,
  details: agentDetails,
};
