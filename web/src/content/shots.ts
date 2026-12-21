/**
 * Registry of the REAL product screenshots captured from the ConBase ERP (scripts/capture-screenshots.cjs).
 * Desktop: 1600×1000 (+ "-800" variant 800×500). Mobile: 780×1688.
 */
export const shotFiles = {
  dashboard: 'dashboard/conbase-dashboard', executive360: 'dashboard/conbase-executive-360', apps: 'dashboard/conbase-apps',
  opportunities: 'bidding/conbase-opportunities', tenderPackages: 'bidding/conbase-tender-packages', tenderDetail: 'bidding/conbase-tender-detail', bidResults: 'bidding/conbase-bid-results',
  estimate: 'estimate/conbase-estimate', estimateDossier: 'estimate/conbase-estimate-dossier', estimateCompare: 'estimate/conbase-estimate-compare',
  normLibrary: 'estimate/conbase-norm-library', priceLibrary: 'estimate/conbase-price-library', estimateBoq: 'estimate/conbase-estimate-boq', unitPriceAnalysis: 'estimate/conbase-unit-price-analysis',
  projects: 'project/conbase-project-management', projectOverview: 'project/conbase-project-overview', wbsProgress: 'project/conbase-wbs-progress', project360: 'project/conbase-project-360',
  field: 'construction/conbase-construction', siteDiary: 'construction/conbase-site-diary', quality: 'construction/conbase-quality', subcontract: 'construction/conbase-subcontract-packages',
  acceptance: 'construction/conbase-acceptance', equipment: 'construction/conbase-equipment',
  purchaseRequests: 'procurement/conbase-procurement', rfq: 'procurement/conbase-rfq', purchaseOrder: 'procurement/conbase-purchase-order', purchasePlan: 'procurement/conbase-purchase-plan',
  materials: 'materials/conbase-materials', warehouses: 'materials/conbase-warehouses', stockDocuments: 'materials/conbase-stock-documents', stockCount: 'materials/conbase-stock-count',
  contracts: 'contracts/conbase-contracts', investorContracts: 'contracts/conbase-investor-contracts', contractDetail: 'contracts/conbase-contract-detail',
  costControl: 'cost-management/conbase-cost-control', projectLedger: 'cost-management/conbase-project-ledger', profitability: 'cost-management/conbase-profitability', costCodes: 'cost-management/conbase-cost-codes',
  paymentClaims: 'finance/conbase-finance', paymentPlan: 'finance/conbase-payment-plan', payables: 'finance/conbase-payables', cashflow: 'finance/conbase-cashflow', projectCashflow: 'finance/conbase-project-cashflow',
  studio: 'reports/conbase-reporting', dashboards: 'reports/conbase-dashboards', reports: 'reports/conbase-reports', benchmark: 'reports/conbase-benchmark',
  dashExecutive: 'reports/conbase-dashboard-executive', dashProjectControl: 'reports/conbase-dashboard-project-control', dashCostWbs: 'reports/conbase-dashboard-cost-wbs', dashProcurement: 'reports/conbase-dashboard-procurement', statements: 'reports/conbase-financial-statements',
  workGantt: 'work/conbase-work-gantt', workKanban: 'work/conbase-work-kanban', workList: 'work/conbase-work-list', workTask: 'work/conbase-work-task', workWorkflow: 'work/conbase-work-workflow',
  assets: 'assets/conbase-assets', assetDetail: 'assets/conbase-asset-detail', assetCount: 'assets/conbase-asset-count', depreciation: 'assets/conbase-depreciation',
  generalJournal: 'accounting/conbase-general-journal', trialBalance: 'accounting/conbase-trial-balance', vatReturn: 'accounting/conbase-vat-return', accountingSetup: 'accounting/conbase-accounting-setup',
  approvalInbox: 'approvals/conbase-approval-inbox', approvalWorkflows: 'approvals/conbase-approval-workflows', approvalSteps: 'approvals/conbase-approval-steps',
  bim4d: 'bim/conbase-bim-4d-model', bimModel: 'bim/conbase-bim-model', bimSchedule: 'bim/conbase-bim-schedule', bimLinks: 'bim/conbase-bim-links',
  safety: 'quality-safety/conbase-safety', clientPortal: 'portals/conbase-client-portal', supplierRegistry: 'portals/conbase-supplier-registry',
  portalRfqs: 'portals/conbase-portal-rfqs', portalQuotation: 'portals/conbase-portal-quotation', portalOrder: 'portals/conbase-portal-order', portalProfile: 'portals/conbase-portal-profile', investorPortal: 'portals/conbase-investor-portal',
  carbonProject: 'carbon/conbase-carbon-project', carbonDashboard: 'carbon/conbase-carbon-dashboard', emissionFactors: 'carbon/conbase-emission-factors',
  carbonInsights: 'carbon/conbase-carbon-insights', carbonTargets: 'carbon/conbase-carbon-targets',
  workPackages: 'subcontracts/conbase-work-packages', subcontractPackage: 'subcontracts/conbase-subcontract-package',
  subcontractSealedRfq: 'subcontracts/conbase-subcontract-sealed-rfq', subcontractComparison: 'subcontracts/conbase-subcontract-comparison',
  subcontractContract: 'subcontracts/conbase-subcontract-contract', subcontractClaim: 'subcontracts/conbase-subcontract-claim',
  projectDocuments: 'documents/conbase-project-documents', documentVersions: 'documents/conbase-document-versions',
  clientPublications: 'documents/conbase-client-publications', drawingApproval: 'documents/conbase-drawing-approval',
  aiOs: 'ai/conbase-ai', aiAssistant: 'ai/conbase-ai-assistant',
  mobileDashboard: 'dashboard/conbase-mobile-dashboard', mobileField: 'construction/conbase-mobile-field', mobileWork: 'work/conbase-mobile-work', mobileApprovals: 'approvals/conbase-mobile-approvals',
} as const;
export type ShotId = keyof typeof shotFiles;

export const isMobileShot = (id: ShotId) => id.startsWith('mobile');
export const shotSrc = (id: ShotId, small = false) => `/images/product/${shotFiles[id]}${small && !isMobileShot(id) ? '-800' : ''}.webp`;
export const shotSize = (id: ShotId) => (isMobileShot(id) ? { width: 780, height: 1688 } : { width: 1600, height: 1000 });
export const shotSrcSet = (id: ShotId) => (isMobileShot(id) ? undefined : `${shotSrc(id, true)} 800w, ${shotSrc(id)} 1600w`);
