// "System security" and "Technology architecture" pages – same scope and facts as content/vi/tech.ts.
import type { ArchitectureContent, SecurityContent } from '../vi/tech';

export const security: SecurityContent = {
  metaTitle: 'ConBase System Security – MFA, Passkeys, Permissions, Encryption, Audit | ConBase',
  metaDescription: 'How ConBase protects construction company data: MFA, passkeys, project-scoped permissions, tenant isolation, encrypted secrets, least-privilege database accounts, audit logs, anomaly detection and AI guardrails.',
  eyebrow: 'System security',
  title: 'Layered security, checked on the server, with a trail for every important action.',
  lead: 'Project data, cost prices, contracts and cash flow are a construction company’s most sensitive assets. ConBase protects them with several independent layers – sign-in, permissions, database and monitoring – so that getting past one layer never means access to all the data.',

  principlesTitle: 'Four design principles',
  principles: [
    { title: 'The server decides', text: 'Permissions and data scope are always checked on the server for every API; hiding a button in the UI is for convenience, not protection.' },
    { title: 'Least privilege', text: 'Users see only the projects assigned to them; the application connects to the database with an account that cannot change the schema or delete logs.' },
    { title: 'Never trust outside input', text: 'Uploaded files, webhooks, documents sent to AI and browser parameters are all validated before use.' },
    { title: 'Leave a trail', text: 'Important actions record before / after values; sign-in logs and security events cannot be changed or deleted by the application account.' },
  ],

  layersEyebrow: 'Layers of protection',
  layersTitle: 'Eight layers of protection in ConBase',
  layersLead: 'Each layer has its own automated tests. Everything below is available in the current system.',
  layers: [
    { icon: 'identity', title: 'Identity & sign-in', summary: 'Strong authentication, short sessions, session-theft detection.', items: [
      'Passwords hashed with PBKDF2-SHA256 at 210,000 iterations; by default a 15-minute lockout after 5 failed attempts',
      'Multi-factor authentication: TOTP app, e-mail OTP, recovery codes; TOTP secrets encrypted with AES-GCM',
      'Passkeys (WebAuthn) and QR-code sign-in with number matching across two devices',
      'Access tokens live 15 minutes and stay in browser memory only; refresh tokens sit in an HttpOnly, SameSite=Strict cookie and rotate on every use – reusing an old one revokes the whole session chain',
      'Password changes, account locks and session revocation take effect on the very next request (security stamp)',
      'Each company signs in on its own link; the sign-in screen never asks for or guesses a company code',
      'Per-company security policy; step-up re-authentication before sensitive actions and data exports when the company enables it',
    ] },
    { icon: 'access', title: 'Permissions & data isolation', summary: 'The right people, the right company, the right project.', items: [
      'Roles and 163 fine-grained permissions, plus data scope by company / branch / project',
      'The company (tenant) is taken only from the signed access token – never from parameters sent by the browser',
      'Shared database, but every query filters by company and scope inside the SQL itself',
      'People outside the scope get “not found” (404) rather than “forbidden” – not even the existence of a record is revealed',
      'Supplier, subcontractor and client portals are isolated: each partner sees only its own data, and clients never see cost or profit',
      'Every controller requires sign-in; the list of public endpoints is reviewed and covered by automated tests',
    ] },
    { icon: 'workflow', title: 'Business controls', summary: 'Four-eyes rules and overwrite protection built into the workflows.', items: [
      'Submitters cannot approve their own work: applies to progress, estimates, BOQs, bid floors, bid decisions, payments and tasks that require approval',
      'Multi-level approvals with value thresholds, SLAs, escalation and delegation',
      'Optimistic locking: when two people edit at once, the later save is told about the conflict instead of silently overwriting',
      'Database constraints block duplicates: an acceptance is paid only once, accepted quantities cannot exceed the contract',
    ] },
    { icon: 'data', title: 'Data & database protection', summary: 'Least-privilege accounts, encrypted secrets, append-only logs.', items: [
      'Separate accounts: the migration account is used only for upgrades; the application runs with an account that has no DDL, GRANT or user-creation rights',
      'UPDATE / DELETE on audit logs, sign-in logs and security events is denied at database level',
      'Self-service reports run under a dedicated read-only identity that cannot read the user table',
      'All queries are parameterised; sort columns come from an allow-list',
      'Integration secrets (API keys, webhook keys, TOTP secrets) are encrypted with AES-GCM using a rotatable key ring; JWT signing keys rotate without dropping sessions',
      'Backup scripts use CHECKSUM, RESTORE VERIFYONLY, a restore drill into a temporary database with DBCC CHECKDB, and SHA-256 for the file store',
    ] },
    { icon: 'app', title: 'Application, API & files', summary: 'Blocking the common web application flaws.', items: [
      'Strict Content-Security-Policy, HSTS, Permissions-Policy, COOP/CORP, nosniff; the API sends Cache-Control: no-store – even on errors',
      'Rate limits on sign-in, session refresh and the API',
      'Uploads are checked by extension and binary signature (magic bytes), stored under server-generated keys, always downloaded as attachments',
      'Server-side request forgery (SSRF) is blocked, re-checked after DNS resolution',
      'Bank transaction webhooks verify an HMAC-SHA256 signature; each transaction is recorded once even if the webhook is resent',
      'Start-up warnings when secret keys, connection strings or the admin password are still sample values – naming the key, never logging the value',
    ] },
    { icon: 'monitor', title: 'Monitoring & incident response', summary: 'Anomaly detection, alerts, a documented process.', items: [
      'Detection rules: password spraying, brute force from one IP, success after many failures, unusual sign-in, mass export, privilege changes',
      'A security monitor for administrators; users can review and revoke their own sessions and devices',
      'A documented incident response process: contain, revoke sessions, rotate keys, recover',
    ] },
    { icon: 'ai', title: 'AI guardrails', summary: 'AI suggests, people decide.', items: [
      'AI never accesses the database directly; it can only call allow-listed tools, which go through the same permission layer as users',
      'No AI tool can approve, pay or sign; every write requires a person to confirm',
      'Documents passed to the model are wrapped as data to reduce prompt-injection risk',
      'Each company chooses its AI provider and API key; without one, AI features send no data outside',
    ] },
    { icon: 'ops', title: 'Deployment & operations', summary: 'Separated environments, controlled upgrades.', items: [
      'On-premise deployment on the company’s own infrastructure; data stays on servers the company controls',
      'TLS 1.2 or later at the reverse proxy / IIS; UI and API on the same origin',
      'Schema upgrades through numbered migrations; many versions have rollback scripts that refuse to run when data could be lost',
      'Development sample settings are never loaded in production',
    ] },
  ],

  verifyTitle: 'How it has been verified',
  verifyLead: 'Security is checked with automated tests on a real SQL Server and with scanners run locally on the source code – customer systems are never scanned.',
  verifyStats: [
    { value: '0', label: 'open Critical / High / Medium findings after a five-phase internal audit' },
    { value: '801', label: 'API operations black-box tested across 8 attack groups' },
    { value: '600+', label: 'backend tests on a real SQL Server, run under a least-privilege database account' },
    { value: '0', label: 'dependencies with known vulnerabilities (NuGet, npm) at the last scan' },
  ],
  verifyItems: [
    'Internal security audit: 32 initial findings (4 High, 13 Medium, 12 Low); all fixed or mitigated with a documented reason',
    'Static analysis: Roslyn security analyzers and Semgrep; secret scanning with detect-secrets',
    'Black-box HTTP testing over the whole OpenAPI specification: missing authentication, cross-tenant and cross-scope access, malicious input, security headers',
    'Dedicated tests for tenant isolation, database least privilege, key rotation, step-up, AI guardrails and four-eyes rules',
  ],
  verifyNote: 'Figures from ConBase’s internal security report, run in a development environment. This is not third-party certification; ConBase does not yet hold ISO 27001 certification or an independent penetration test report.',

  openTitle: 'Limitations we state openly',
  open: [
    'MFA is optional per company policy and not enforced by default – we recommend enabling it for administrators and accountants.',
    'The backup scripts do not yet encrypt backups (WITH ENCRYPTION); store backups in a protected location.',
    'No built-in SIEM integration yet; security events are reviewed in the ConBase security monitor.',
    'E-mail OTP depends on the security of the user’s mailbox; prefer a TOTP app or passkeys.',
    'No independent penetration test (for example OWASP ZAP or a third-party pentest) yet.',
  ],

  sharedTitle: 'Your responsibilities when running on-premise',
  sharedLead: 'Because ConBase runs on your infrastructure, some layers belong to your operations team. The ConBase team guides and checks them with you during implementation.',
  shared: [
    'Firewalls, operating system updates, TLS certificates and server access',
    'Backup schedule, backup storage location and regular restore drills',
    'Management of system secret keys and administrator accounts',
    'Password policy, MFA and periodic review of user permissions',
  ],
  architectureLink: 'See the technology architecture',
  privacyLink: 'Website privacy policy',

  faqTitle: 'Security FAQ',
  faq: [
    { q: 'Where is our data stored?', a: 'ConBase is deployed on-premise: the database and file store sit on servers your company controls. The ConBase team only has access when you grant it for support.' },
    { q: 'Can staff see projects they are not assigned to?', a: 'No. Data scope by company / branch / project is applied inside the queries on the server; people outside the scope get “not found”.' },
    { q: 'Can AI approve or pay anything on its own?', a: 'No. AI only calls allow-listed tools, goes through the same permissions as users and has no approve, pay or sign tools. Every write needs a person to confirm.' },
    { q: 'Is ConBase certified?', a: 'Not yet. The results on this page come from internal testing and auditing. When certification or independent testing is available we will publish it with its scope.' },
  ],
};

export const architecture: ArchitectureContent = {
  metaTitle: 'ConBase Technology Architecture – ASP.NET Core 8, React 18, SQL Server | ConBase',
  metaDescription: 'The ConBase technology architecture slice by slice: React 18 + TypeScript UI, ASP.NET Core 8 Web API, Clean Architecture, Dapper, SQL Server with 358 tables in 27 schemas, migrations with rollback, automated tests and on-premise deployment.',
  eyebrow: 'Technology architecture',
  title: 'The ConBase technology architecture, slice by slice.',
  lead: 'One web application, one unified database, clear Clean Architecture layering. Each slice has its own responsibility, its own technology and its own tests.',

  stackEyebrow: 'Technology slices',
  stackTitle: 'From the user’s screen to the database',
  stackLead: 'A request travels top to bottom: UI → edge → API → business logic → infrastructure → data. The three vertical slices – security, audit, testing – apply to every layer.',
  stackAria: 'Diagram of the ConBase technology slices',
  slices: [
    { id: 'client', tone: 'client', label: 'Slice 1', title: 'User interface', summary: 'A single-page web application for desktop, tablet and phone.',
      tech: ['React 18', 'TypeScript 5.6', 'Vite', 'Tailwind CSS 3', 'React Query', 'Zustand', 'React Router 7', 'Recharts', 'three.js + web-ifc'],
      points: ['Excel-style grids for estimates and BOQs with tens of thousands of rows', 'Charts, dashboards and the Gantt drawn in SVG', 'IFC BIM models viewed in 3D in the browser (WebAssembly)', 'Dedicated mobile navigation; field issues can be reported offline', 'Keyboard alternatives to drag-and-drop for Kanban and Gantt'] },
    { id: 'edge', tone: 'edge', label: 'Slice 2', title: 'Edge', summary: 'The single entry point from the Internet or the internal network.',
      tech: ['IIS / reverse proxy', 'TLS 1.2+', 'HSTS', 'CSP'],
      points: ['UI and API served from the same origin', 'Each company has its own sign-in link', 'Security headers on every response'] },
    { id: 'api', tone: 'api', label: 'Slice 3', title: 'API', summary: 'ASP.NET Core 8 Web API with thin controllers and shared middleware.',
      tech: ['ASP.NET Core 8', 'JWT', 'Rate limiting', 'OpenAPI / Swagger'],
      points: ['More than 800 API operations described in OpenAPI', 'Middleware: standard errors, rate limits, company / tenant context, session checks', 'No business logic in controllers'] },
    { id: 'app', tone: 'app', label: 'Slice 4', title: 'Business logic (Application & Domain)', summary: 'Where business rules, permissions, data scope, transactions and audit live.',
      tech: ['Clean Architecture', 'Workflow engine', 'Gantt / CPM engine', 'Report Studio'],
      points: ['All permission checks live in the business layer – they apply wherever the call comes from', 'Approval workflows configured in the UI', 'Task scheduling engine: dependencies, critical path, forecast', 'Report Studio: permission-controlled data sources for self-service reports', 'AI OS: AI agents with allow-listed tools'] },
    { id: 'infra', tone: 'infra', label: 'Slice 5', title: 'Infrastructure', summary: 'Data access, files, background jobs and document libraries.',
      tech: ['Dapper', 'Microsoft.Data.SqlClient', 'ClosedXML / OpenXML', 'ExcelDataReader', 'PdfPig'],
      points: ['Hand-written, parameterised SQL tuned for large reports', 'Background jobs: e-mail outbox, approval SLAs, task reminders – without duplicates', 'Versioned file store with server-generated keys', 'Excel and Word import / export, page-by-page PDF reading'] },
    { id: 'data', tone: 'data', label: 'Slice 6', title: 'Data', summary: 'One project-centric SQL Server database.',
      tech: ['SQL Server 2019+', '358 tables', '27 schemas', 'Migrations V001–V085'],
      points: ['Each fact is written once in its owning table; other modules reference it', 'Foreign keys, UNIQUE and CHECK constraints block duplicates inside the database', 'The stock ledger is append-only; the cost ledger is corrected with reversing entries, never overwritten', 'Numbered migrations run with a separate migration account; 60 rollback scripts'] },
  ],
  crossTitle: 'Vertical slices',
  cross: [
    { title: 'Security', text: 'Authentication, permissions, tenant isolation and logging in every layer.' },
    { title: 'Audit & monitoring', text: 'Before / after audit records, security events, anomaly detection.' },
    { title: 'Automated testing', text: 'Backend on a real SQL Server, UI tests, end-to-end browser scenarios.' },
  ],
  outsideTitle: 'External connections',
  outside: [
    { title: 'HrOnline', tech: ['REST API'], text: 'Synchronises departments, employees and labour cost by period; payroll and insurance stay in HrOnline.' },
    { title: 'Banks', tech: ['HMAC-SHA256 webhook'], text: 'Receives transactions via SePay, records each once and reconciles with the cash book.' },
    { title: 'E-mail', tech: ['SMTP', 'Outbox'], text: 'Notifications, OTPs and reminders through a queue with retries.' },
    { title: 'AI providers', tech: ['OpenAI', 'Anthropic', 'Azure OpenAI', 'Compatible APIs'], text: 'Each company chooses its provider and API key; without one, no data is sent outside.' },
  ],
  detailTitle: 'Each slice in detail',

  flowTitle: 'One request through the slices',
  flowLead: 'Example: an engineer moves a task to “Awaiting review” on the Kanban.',
  flow: [
    'The UI sends an HTTPS request with the access token and the record version (rowVersion)',
    'The edge and middleware check rate limits, the session and the tenant from the token',
    'The business layer checks permissions, project scope, the allowed status transition and the WIP limit',
    'Infrastructure writes the change, the status history and the audit record in one transaction',
    'The database refuses a stale rowVersion – the user is told about the conflict instead of overwriting',
  ],

  principlesTitle: 'Architecture principles',
  principles: [
    { title: 'One source of truth', text: 'Partners, materials, accepted quantities, payables and the cost ledger each have a single owning table.' },
    { title: 'One-way layering', text: 'Shared → Domain → Application → Infrastructure → API; inner layers never depend on outer ones.' },
    { title: 'Constraints in the database', text: 'Even if the application has a bug, the database still blocks duplicates and limit breaches.' },
    { title: 'Upgrades that keep data', text: 'Migrations are additive and idempotent; rollbacks refuse to run when data could be lost.' },
  ],

  numbersTitle: 'The system in numbers',
  numbersNote: 'Counted on the source code and the demo database on 18 December 2026.',
  numbers: [
    { value: '358', label: 'tables in 27 schemas' },
    { value: '85', label: 'migration versions, 60 rollback scripts' },
    { value: '163', label: 'fine-grained permissions' },
    { value: '600+', label: 'backend tests on a real SQL Server' },
    { value: '77', label: 'UI test files' },
    { value: '64', label: 'end-to-end browser scenarios' },
  ],

  notesTitle: 'Scope and notes',
  notes: [
    'ConBase is a layered modular monolith, not a microservices architecture.',
    'The current deployment model is on-premise (Windows Server + IIS or equivalent infrastructure); caching is per server.',
    'There is no native mobile app: the system runs in a mobile browser.',
    'The product interface is currently in Vietnamese.',
  ],
  securityLink: 'See system security in detail',

  faqTitle: 'Technology FAQ',
  faq: [
    { q: 'Does ConBase run on our existing infrastructure?', a: 'ConBase needs Windows Server with IIS (or an equivalent reverse proxy running ASP.NET Core 8) and SQL Server 2019 or later. The ConBase team reviews your infrastructure before recommending a configuration.' },
    { q: 'Do we receive the source code?', a: 'It depends on the contract. Source code transfer rights exist only when the contract states them explicitly.' },
    { q: 'How does it integrate with other software?', a: 'Through an API described in OpenAPI and signed webhooks. Integration scope is quoted per system.' },
  ],
};
