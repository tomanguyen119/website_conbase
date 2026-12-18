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
  techDetails: 'Technical details (for your IT team)',
  layers: [
    { icon: 'identity', title: 'Identity & sign-in', summary: 'Strong authentication, short sessions, session-theft detection.', plain: 'Even with an employee’s password, an intruder struggles to sign in; stolen sessions are revoked.', items: [
      'Passwords hashed with PBKDF2-SHA256 at 210,000 iterations; by default a 15-minute lockout after 5 failed attempts',
      'Multi-factor authentication: TOTP app, e-mail OTP, recovery codes; TOTP secrets encrypted with AES-GCM',
      'Passkeys (WebAuthn) and QR-code sign-in with number matching across two devices',
      'Access tokens live 15 minutes and stay in browser memory only; refresh tokens sit in an HttpOnly, SameSite=Strict cookie and rotate on every use – reusing an old one revokes the whole session chain',
      'Password changes, account locks and session revocation take effect on the very next request (security stamp)',
      'Each company signs in on its own link; the sign-in screen never asks for or guesses a company code',
      'Per-company security policy; step-up re-authentication before sensitive actions and data exports when the company enables it',
    ] },
    { icon: 'access', title: 'Permissions & data isolation', summary: 'The right people, the right company, the right project.', plain: 'Staff see only their assigned projects; one company’s data never mixes with another’s.', items: [
      'Roles and 163 fine-grained permissions, plus data scope by company / branch / project',
      'The company (tenant) is taken only from the signed access token – never from parameters sent by the browser',
      'Shared database, but every query filters by company and scope inside the SQL itself',
      'People outside the scope get “not found” (404) rather than “forbidden” – not even the existence of a record is revealed',
      'Supplier, subcontractor and client portals are isolated: each partner sees only its own data, and clients never see cost or profit',
      'Every controller requires sign-in; the list of public endpoints is reviewed and covered by automated tests',
    ] },
    { icon: 'workflow', title: 'Business controls', summary: 'Four-eyes rules and overwrite protection built into the workflows.', plain: 'Nobody approves their own proposal; two people editing at once never lose each other’s work.', items: [
      'Submitters cannot approve their own work: applies to progress, estimates, BOQs, bid floors, bid decisions, payments and tasks that require approval',
      'Multi-level approvals with value thresholds, SLAs, escalation and delegation',
      'Optimistic locking: when two people edit at once, the later save is told about the conflict instead of silently overwriting',
      'Database constraints block duplicates: an acceptance is paid only once, accepted quantities cannot exceed the contract',
    ] },
    { icon: 'data', title: 'Data & database protection', summary: 'Least-privilege accounts, encrypted secrets, append-only logs.', plain: 'Even if the application were exploited, an attacker could not delete logs or read secret keys.', items: [
      'Separate accounts: the migration account is used only for upgrades; the application runs with an account that has no DDL, GRANT or user-creation rights',
      'UPDATE / DELETE on audit logs, sign-in logs and security events is denied at database level',
      'Self-service reports run under a dedicated read-only identity that cannot read the user table',
      'All queries are parameterised; sort columns come from an allow-list',
      'Integration secrets (API keys, webhook keys, TOTP secrets) are encrypted with AES-GCM using a rotatable key ring; JWT signing keys rotate without dropping sessions',
      'Backup scripts use CHECKSUM, RESTORE VERIFYONLY, a restore drill into a temporary database with DBCC CHECKDB, and SHA-256 for the file store',
    ] },
    { icon: 'app', title: 'Application, API & files', summary: 'Blocking the common web application flaws.', plain: 'Malicious files, forged links and common web attacks are blocked up front.', items: [
      'Strict Content-Security-Policy, HSTS, Permissions-Policy, COOP/CORP, nosniff; the API sends Cache-Control: no-store – even on errors',
      'Rate limits on sign-in, session refresh and the API',
      'Uploads are checked by extension and binary signature (magic bytes), stored under server-generated keys, always downloaded as attachments',
      'Server-side request forgery (SSRF) is blocked, re-checked after DNS resolution',
      'Bank transaction webhooks verify an HMAC-SHA256 signature; each transaction is recorded once even if the webhook is resent',
      'Start-up warnings when secret keys, connection strings or the admin password are still sample values – naming the key, never logging the value',
    ] },
    { icon: 'monitor', title: 'Monitoring & incident response', summary: 'Anomaly detection, alerts, a documented process.', plain: 'Unusual sign-ins and mass exports are detected and reported to administrators.', items: [
      'Detection rules: password spraying, brute force from one IP, success after many failures, unusual sign-in, mass export, privilege changes',
      'A security monitor for administrators; users can review and revoke their own sessions and devices',
      'A documented incident response process: contain, revoke sessions, rotate keys, recover',
    ] },
    { icon: 'ai', title: 'AI guardrails', summary: 'AI suggests, people decide.', plain: 'AI only helps read and propose – it never approves, pays or signs.', items: [
      'AI never accesses the database directly; it can only call allow-listed tools, which go through the same permission layer as users',
      'No AI tool can approve, pay or sign; every write requires a person to confirm',
      'Documents passed to the model are wrapped as data to reduce prompt-injection risk',
      'Each company chooses its AI provider and API key; without one, AI features send no data outside',
    ] },
    { icon: 'ops', title: 'Deployment & operations', summary: 'Separated environments, controlled upgrades.', plain: 'Data stays on your company’s servers; upgrades never lose data.', items: [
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
  metaTitle: 'ConBase System Architecture – how your data is protected | ConBase',
  metaDescription: 'How ConBase works, in short: users connect through a secure gateway, the server checks permissions on every action, data stays on your own servers, with audit logs, monitoring and backups. Built on Microsoft .NET, SQL Server and React.',
  eyebrow: 'System architecture',
  title: 'How ConBase works – and why your data is safe.',
  lead: 'No IT background needed: every action in ConBase passes through four stages, each of them controlled. Your data stays on your company’s own servers.',

  diagramTitle: 'One action, four stages',
  diagramLead: 'Example: an accountant opens a project’s payment claim.',
  diagramAria: 'ConBase architecture diagram with four stages and a surrounding protection layer',
  blocks: [
    { icon: 'users', step: '1', title: 'Users', text: 'Sign in from a desktop, tablet or phone – only a browser is needed.', tech: 'React · TypeScript' },
    { icon: 'gate', step: '2', title: 'Secure gateway', text: 'The connection is encrypted; sign-in can add a second factor or a passkey.', tech: 'HTTPS / TLS · MFA' },
    { icon: 'server', step: '3', title: 'ConBase server', text: 'Checks whether this person may access this project – on every action, no exceptions.', tech: 'Microsoft .NET 8' },
    { icon: 'database', step: '4', title: 'Your company’s data', text: 'Stored on servers your company controls, in one unified database for every module.', tech: 'Microsoft SQL Server' },
  ],
  shieldTitle: 'A protection layer around all four stages',
  shield: [
    { icon: 'log', text: 'Every important action is logged – nobody can edit or delete the log' },
    { icon: 'radar', text: 'Unusual sign-ins and data exports are detected and flagged' },
    { icon: 'backup', text: 'Backups, backup verification and restore drills' },
    { icon: 'test', text: 'Thousands of automated tests before every update' },
  ],
  connectTitle: 'Connections to other systems',
  connects: [
    { title: 'HrOnline', text: 'People and labour cost' },
    { title: 'Banks (SePay)', text: 'Signed, verified transactions' },
    { title: 'E-mail', text: 'Notifications, OTP codes, reminders' },
    { title: 'AI: OpenAI, Anthropic, Gemini…', text: 'Chosen and keyed by your company' },
  ],

  assurancesTitle: '6 reasons to feel confident',
  assurancesLead: 'What the ConBase architecture guarantees, in plain words – technical details are on the System security page.',
  assurances: [
    { icon: 'home', title: 'Your data stays home', text: 'ConBase is installed on your company’s servers. The ConBase team only has access when you grant it for support.' },
    { icon: 'eye', title: 'Who sees what is defined', text: 'Each person sees only their assigned projects and functions. Clients and suppliers see only their own part.' },
    { icon: 'key', title: 'Sign-in that is hard to steal', text: 'Passwords are one-way hashed, with two-factor sign-in, passkeys and lockout after repeated failures.' },
    { icon: 'log', title: 'Every change leaves a trail', text: 'Who changed what, when, and the before / after values are kept; approved figures are never overwritten.' },
    { icon: 'backup', title: 'A plan for incidents', text: 'Backup and restore scripts have been rehearsed; an incident response process is written down.' },
    { icon: 'ai', title: 'AI never decides alone', text: 'AI reads only permitted data and makes proposals; approvals and payments are always done by people.' },
  ],

  numbersTitle: 'A proven platform',
  numbersNote: 'Counted on the source code and the demo database on 18 December 2026.',
  numbers: [
    { value: '21', label: 'modules on one database' },
    { value: '163', label: 'fine-grained permissions for the right access' },
    { value: '600+', label: 'automated server tests on a real SQL Server' },
    { value: '85', label: 'controlled database upgrades' },
  ],

  stackTitle: 'Technology platform',
  stackLead: 'Mainstream, long-term-supported technologies – easy for your IT team to run.',
  stack: [
    { label: 'User interface', items: 'React 18, TypeScript – any modern browser, desktop or phone' },
    { label: 'Application server', items: 'Microsoft ASP.NET Core 8' },
    { label: 'Database', items: 'Microsoft SQL Server 2019 or later' },
    { label: 'Deployment', items: 'Windows Server + IIS or equivalent infrastructure, on your own servers' },
  ],

  notesTitle: 'Notes',
  notes: [
    'The current deployment model is installation at the company (on-premise).',
    'There is no native mobile app: the system runs in a phone browser.',
    'The product interface is currently in Vietnamese.',
  ],
  securityLink: 'See system security in detail',

  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'What infrastructure do we need?', a: 'A Windows Server with IIS (or equivalent infrastructure) and SQL Server 2019 or later. The ConBase team reviews your setup and recommends a configuration before implementation.' },
    { q: 'Do we receive the source code?', a: 'It depends on the contract. Source code transfer rights exist only when the contract states them explicitly.' },
    { q: 'Can it connect to other software?', a: 'Yes, through a standard API and signed webhooks. Integration scope is quoted per system.' },
  ],
};
