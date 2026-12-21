// "Free resources" page: content of the downloadable checklists (rendered to branded PDFs).
// Practical, not promotional; the single ConBase line in each `note` only states capabilities listed in CONBASE_FEATURE_INVENTORY.md.
import type { ResourcesContent } from '../vi/resources';

export const resources: ResourcesContent = {
  metaTitle: 'Free resources for construction companies | ConBase',
  metaDescription: 'The ConBase Construction ERP catalog and free downloadable checklists for construction companies in Vietnam: project cost control by WBS and CBS, and a practical readiness checklist for ERP rollout.',
  eyebrow: 'Resources',
  title: 'Free resources for construction companies',
  lead: 'Practical checklists drawn from cost control and system rollout work in construction companies. Use them straight away, whether you manage projects in Excel or in software.',

  items: {
    'cost-control-checklist': {
      title: 'Construction project cost control checklist by WBS and CBS',
      summary: '42 checks in 7 groups, from setting up WBS and CBS, budgeting and recording commitments to forecasting and close-out – so you know whether a project makes money before it is too late.',
      intro: 'Most cost overruns do not come from one big mistake but from many small items booked to the wrong place or recorded too late. This checklist helps management, QS and accounting review how cost is controlled on each project. Tick what is already in place and prioritise the gaps.',
      sections: [
        {
          title: '1. WBS and CBS structure',
          items: [
            'Each project has a single WBS, broken down far enough to assign responsibility and measure quantities.',
            'A company-wide cost code set (CBS) separates materials, labour, plant, subcontract and overheads.',
            'Every cost can be linked to a WBS item and a cost code; there is no unexplained “other costs” bucket.',
            'It is defined who may create or change WBS and CBS codes, and how codes are numbered.',
            'There is an agreed method for allocating site overheads (site facilities, utilities, site management) to work items.',
            'The contract BOQ with the client is mapped to the internal construction WBS.',
          ],
        },
        {
          title: '2. Budget',
          items: [
            'The budget is built from the internal construction estimate, not simply copied from the contract value.',
            'Each budget line sits at a WBS × cost code intersection, with quantity and unit rate.',
            'The original budget is approved and locked; every change creates a new version with a reason.',
            'There is a planned margin or target cost, and the board knows the figure.',
            'The budget is phased by month so it can be compared with progress and cash flow.',
            'Contingency is held separately, not hidden in the unit rates of individual lines.',
          ],
        },
        {
          title: '3. Commitments (contracts and orders)',
          items: [
            'Subcontracts, material orders and plant hire are recorded as commitments when signed, not when invoiced.',
            'Before signing, the approver can see the remaining budget for the relevant WBS item and cost code.',
            'Approval limits are set by value, and the approver is never the person who raised the request.',
            'Variations and amendments with subcontractors and suppliers are added to the committed value straight away.',
            'Large purchases are backed by a comparison of several supplier quotes, with the reason for the choice recorded.',
            'Purchase orders, goods receipts and invoices are matched before payment.',
          ],
        },
        {
          title: '4. Actual cost',
          items: [
            'Materials are charged to the project when issued to site, to the right WBS item – not when bought into the central store.',
            'Labour and plant costs are collected by project and by period.',
            'Advances to site crews and subcontractors are tracked separately and cleared on time.',
            'Site overheads are allocated periodically using the agreed rule.',
            'Invoices are checked for duplicates (same supplier, same amount, close dates) before being recorded.',
            'Costs are locked by period; changing a closed period requires approval and a reason.',
          ],
        },
        {
          title: '5. Progress vs cost',
          items: [
            'Completed quantities are verified by a second person, not taken from self-reported figures alone.',
            'Each month, % of budget spent is compared with % of work completed for every major work item.',
            'Actual material consumption is compared with the norms in the approved estimate.',
            'Variation quantities are recorded separately with supporting evidence (instructions, site records).',
            'Client acceptance and payment documents are prepared promptly from verified quantities.',
            'Every large variance has a recorded cause and a named person responsible for action.',
          ],
        },
        {
          title: '6. Forecasts and alerts',
          items: [
            'The estimate at completion (EAC) is updated monthly for each major work item.',
            'Each forecast states its method: based on commitments, remaining budget or cost performance.',
            'Overrun alert thresholds are defined, together with who receives the alerts.',
            'The effect of schedule delay on indirect costs (site team, plant, site facilities) is estimated.',
            'Project profit is shown separately as actual, planned and forecast figures.',
            'The project cash-flow forecast is updated at the same time as the cost forecast.',
          ],
        },
        {
          title: '7. Reporting and close-out',
          items: [
            'The monthly project cost report shows budget, committed, actual, forecast and variance.',
            'Project teams and accounting work from one source of figures, not one spreadsheet each.',
            'The site manager, QS and accountant hold a regular cost review.',
            'Completed work items are cost-settled and locked against further postings.',
            'Subcontractor and supplier balances are reconciled and confirmed before contract close-out.',
            'Actual unit rates and wastage are recorded for use in future estimates.',
          ],
        },
      ],
      note: 'This checklist works with Excel or software. If many boxes are still empty, start with the WBS–CBS structure and with recording commitments. An ERP such as ConBase can hold budget, committed, actual and forecast cost on one WBS × cost code matrix.',
    },
    'erp-readiness-checklist': {
      title: 'ERP readiness checklist for construction companies',
      summary: '42 checks in 7 groups: goals, project team, processes, master data, opening balances, infrastructure and security, and training – so your ERP rollout does not stall halfway.',
      intro: 'ERP projects rarely struggle because of the software; they struggle because there is no real owner, the data is not clean and processes are not agreed. This checklist helps construction companies assess their readiness before choosing and rolling out a system. Every open item should get an owner and a due date.',
      sections: [
        {
          title: '1. Goals and scope',
          items: [
            'You have written down 3–5 specific problems to solve (for example: profit is only known at final settlement).',
            'Each goal has a measurable indicator (time to produce the monthly report, number of uncoded costs…).',
            'Phase 1 modules are chosen and what is deferred to later phases is written down.',
            'You have decided which companies, branches and projects go into the system first.',
            'Current software (accounting, HR, timekeeping…) is listed, with a decision to keep, replace or integrate each.',
            'The rollout budget covers infrastructure, training, data migration and the time of internal staff.',
          ],
        },
        {
          title: '2. Sponsor and project team',
          items: [
            'A board member sponsors the project, with the authority to decide when departments disagree.',
            'An internal project lead has real time allocated, not just “when there is spare time”.',
            'Each function (estimating, purchasing, stores, accounting, site) names a contact who knows the work.',
            'The chief accountant is involved from day one, especially on the chart of accounts and automatic posting.',
            'Meeting rhythm, decision-making and where change requests are logged have been agreed.',
            'The rollout timeline avoids peak periods such as year-end closing or major project handovers.',
          ],
        },
        {
          title: '3. Processes',
          items: [
            'The current main flow is mapped: purchase request → approval → order → goods receipt → payment.',
            'The new process is agreed, dropping duplicate steps instead of moving old habits into the software.',
            'An approval matrix exists: document type, value threshold, approver and delegate.',
            'It is defined who may see cost, project margin and financial figures.',
            'There is a rule for coding costs to WBS and cost codes, applied to every project.',
            'Mandatory forms required by contracts and clients have been collected for reference.',
          ],
        },
        {
          title: '4. Master data',
          items: [
            'The partner list (clients, suppliers, subcontractors) is de-duplicated, with tax codes and bank accounts.',
            'The material list has consistent codes, standard units of measure and unit conversion factors.',
            'The cost code set (CBS) and WBS templates are approved.',
            'The list of stores (central and site) and who is responsible for each is final.',
            'Norm and price sets used for estimating come from official source files and are checked as still in force.',
            'The list of users, roles, departments and branches is ready.',
          ],
        },
        {
          title: '5. Opening balances',
          items: [
            'A cut-over date is chosen, usually the start of a month or quarter.',
            'Receivables and payables are reconciled by partner and by contract.',
            'Stock in every store is physically counted on the cut-over date.',
            'Contracts in progress have value, amounts accepted and paid, advances and live guarantees recorded.',
            'Remaining budget and cost to date for each active project are agreed.',
            'Opening general ledger balances are confirmed by the chief accountant.',
          ],
        },
        {
          title: '6. Infrastructure and security',
          items: [
            'The server meets the recommended specification (operating system, database) and has a named administrator.',
            'Automatic backups are scheduled, copies are stored in another location, and a restore has been tested successfully.',
            'Access from site or while travelling goes through a secure channel with HTTPS encryption.',
            'Multi-factor authentication is enabled for administrator and payment-approver accounts.',
            'There is a process for granting and revoking accounts when staff join, change roles or leave.',
            'Personal data protection requirements are reviewed against current regulations, with professional advice where needed.',
          ],
        },
        {
          title: '7. Training and go-live',
          items: [
            'Training is role-based and uses the company’s real data rather than only sample data.',
            'Short how-to guides exist for each everyday task.',
            'One project has been piloted through a full business cycle before expanding.',
            'Parallel running with the old way of working is time-boxed, with clear reconciliation criteria.',
            'The date the old files stop being updated is set and announced company-wide.',
            'A support contact and an issue-handling routine are in place for the first weeks.',
          ],
        },
      ],
      note: 'You do not need every box ticked before starting, but the sponsor, master data and backups should be addressed early. With a system installed on your own server, as ConBase is, infrastructure and backups stay under your control.',
    },
  },
};
