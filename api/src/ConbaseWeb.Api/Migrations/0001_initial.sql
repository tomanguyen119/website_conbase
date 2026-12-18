-- ConBase website: lead capture & admin. Additive only (no DROP / no data rewrite).
IF SCHEMA_ID('web') IS NULL EXEC('CREATE SCHEMA web');
GO
IF OBJECT_ID('web.LeadCodeSeq', 'SO') IS NULL CREATE SEQUENCE web.LeadCodeSeq AS INT START WITH 1 INCREMENT BY 1;
GO
IF OBJECT_ID('web.AdminUser', 'U') IS NULL
CREATE TABLE web.AdminUser (
  Id             INT IDENTITY(1,1) CONSTRAINT PK_AdminUser PRIMARY KEY,
  Email          NVARCHAR(200) NOT NULL CONSTRAINT UQ_AdminUser_Email UNIQUE,
  DisplayName    NVARCHAR(120) NOT NULL,
  PasswordHash   VARCHAR(400)  NOT NULL,
  Role           VARCHAR(20)   NOT NULL CONSTRAINT DF_AdminUser_Role DEFAULT 'SALES' CONSTRAINT CK_AdminUser_Role CHECK (Role IN ('ADMIN','SALES')),
  IsActive       BIT           NOT NULL CONSTRAINT DF_AdminUser_IsActive DEFAULT 1,
  FailedLogins   INT           NOT NULL CONSTRAINT DF_AdminUser_Failed DEFAULT 0,
  LockedUntil    DATETIME2(0)  NULL,
  LastLoginAt    DATETIME2(0)  NULL,
  CreatedAt      DATETIME2(0)  NOT NULL CONSTRAINT DF_AdminUser_CreatedAt DEFAULT SYSUTCDATETIME()
);
GO
IF OBJECT_ID('web.Lead', 'U') IS NULL
CREATE TABLE web.Lead (
  Id              BIGINT IDENTITY(1,1) CONSTRAINT PK_Lead PRIMARY KEY,
  Code            VARCHAR(20)    NOT NULL CONSTRAINT UQ_Lead_Code UNIQUE,
  Type            VARCHAR(20)    NOT NULL CONSTRAINT CK_Lead_Type CHECK (Type IN ('CONSULTATION','DEMO')),
  Status          VARCHAR(20)    NOT NULL CONSTRAINT DF_Lead_Status DEFAULT 'NEW'
                  CONSTRAINT CK_Lead_Status CHECK (Status IN ('NEW','CONTACTED','QUALIFIED','DEMO_SCHEDULED','PROPOSAL_SENT','NEGOTIATION','WON','LOST')),
  FullName        NVARCHAR(120)  NOT NULL,
  CompanyName     NVARCHAR(200)  NOT NULL,
  JobTitle        NVARCHAR(120)  NULL,
  Phone           VARCHAR(30)    NOT NULL,
  Email           NVARCHAR(200)  NOT NULL,
  Industry        VARCHAR(30)    NOT NULL,
  CompanySize     VARCHAR(20)    NOT NULL,
  ActiveProjects  VARCHAR(20)    NULL,
  Modules         VARCHAR(200)   NOT NULL,
  Requirements    NVARCHAR(2000) NULL,
  ContactTime     VARCHAR(20)    NULL,
  PreferredDate   DATE           NULL,
  Locale          VARCHAR(5)     NOT NULL,
  SourcePage      NVARCHAR(300)  NULL,
  LandingPage     NVARCHAR(300)  NULL,
  Referrer        NVARCHAR(500)  NULL,
  UtmSource       NVARCHAR(100)  NULL,
  UtmMedium       NVARCHAR(100)  NULL,
  UtmCampaign     NVARCHAR(150)  NULL,
  UtmTerm         NVARCHAR(150)  NULL,
  UtmContent      NVARCHAR(150)  NULL,
  ConsentVersion  VARCHAR(30)    NOT NULL,
  ConsentAt       DATETIME2(0)   NOT NULL,
  IpHash          CHAR(64)       NULL,
  UserAgent       NVARCHAR(300)  NULL,
  AssignedToId    INT            NULL CONSTRAINT FK_Lead_AssignedTo REFERENCES web.AdminUser(Id),
  CreatedAt       DATETIME2(0)   NOT NULL CONSTRAINT DF_Lead_CreatedAt DEFAULT SYSUTCDATETIME(),
  UpdatedAt       DATETIME2(0)   NOT NULL CONSTRAINT DF_Lead_UpdatedAt DEFAULT SYSUTCDATETIME()
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Lead_Status_CreatedAt')
  CREATE INDEX IX_Lead_Status_CreatedAt ON web.Lead(Status, CreatedAt DESC);
GO
IF OBJECT_ID('web.LeadActivity', 'U') IS NULL
CREATE TABLE web.LeadActivity (
  Id          BIGINT IDENTITY(1,1) CONSTRAINT PK_LeadActivity PRIMARY KEY,
  LeadId      BIGINT        NOT NULL CONSTRAINT FK_LeadActivity_Lead REFERENCES web.Lead(Id),
  Type        VARCHAR(20)   NOT NULL CONSTRAINT CK_LeadActivity_Type CHECK (Type IN ('CREATED','STATUS_CHANGE','ASSIGNMENT','CALL','EMAIL','MEETING','NOTE')),
  Note        NVARCHAR(2000) NULL,
  FromStatus  VARCHAR(20)   NULL,
  ToStatus    VARCHAR(20)   NULL,
  ActorId     INT           NULL CONSTRAINT FK_LeadActivity_Actor REFERENCES web.AdminUser(Id),
  CreatedAt   DATETIME2(0)  NOT NULL CONSTRAINT DF_LeadActivity_CreatedAt DEFAULT SYSUTCDATETIME()
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_LeadActivity_Lead')
  CREATE INDEX IX_LeadActivity_Lead ON web.LeadActivity(LeadId, CreatedAt DESC);
GO
IF OBJECT_ID('web.EmailOutbox', 'U') IS NULL
CREATE TABLE web.EmailOutbox (
  Id          BIGINT IDENTITY(1,1) CONSTRAINT PK_EmailOutbox PRIMARY KEY,
  LeadId      BIGINT         NULL CONSTRAINT FK_EmailOutbox_Lead REFERENCES web.Lead(Id),
  Kind        VARCHAR(20)    NOT NULL CONSTRAINT CK_EmailOutbox_Kind CHECK (Kind IN ('CUSTOMER','SALES')),
  ToAddress   NVARCHAR(200)  NOT NULL,
  Subject     NVARCHAR(300)  NOT NULL,
  BodyHtml    NVARCHAR(MAX)  NOT NULL,
  Status      VARCHAR(10)    NOT NULL CONSTRAINT DF_EmailOutbox_Status DEFAULT 'PENDING' CONSTRAINT CK_EmailOutbox_Status CHECK (Status IN ('PENDING','SENT','FAILED')),
  Attempts    INT            NOT NULL CONSTRAINT DF_EmailOutbox_Attempts DEFAULT 0,
  LastError   NVARCHAR(1000) NULL,
  NextAttemptAt DATETIME2(0) NOT NULL CONSTRAINT DF_EmailOutbox_Next DEFAULT SYSUTCDATETIME(),
  CreatedAt   DATETIME2(0)   NOT NULL CONSTRAINT DF_EmailOutbox_CreatedAt DEFAULT SYSUTCDATETIME(),
  SentAt      DATETIME2(0)   NULL
);
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_EmailOutbox_Pending')
  CREATE INDEX IX_EmailOutbox_Pending ON web.EmailOutbox(Status, NextAttemptAt);
GO
