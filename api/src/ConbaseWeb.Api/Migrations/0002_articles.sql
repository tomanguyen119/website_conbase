-- 0002: knowledge-centre articles (additive; no existing table is touched).
-- One row per article and language. Content is loaded/updated by database/seed/articles.sql,
-- generated from web/src/content/articles/*.json by `npm run articles:sql` (web/).
CREATE TABLE web.Article (
    ArticleId      INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Article PRIMARY KEY,
    ArticleKey     VARCHAR(100)   NOT NULL,
    Locale         CHAR(2)        NOT NULL CONSTRAINT CK_Article_Locale CHECK (Locale IN ('vi','en')),
    Slug           VARCHAR(200)   NOT NULL,
    Title          NVARCHAR(250)  NOT NULL,
    Description    NVARCHAR(500)  NOT NULL,
    Category       NVARCHAR(100)  NOT NULL,
    Author         NVARCHAR(100)  NOT NULL,
    CoverImage     VARCHAR(300)   NOT NULL,
    Modules        VARCHAR(300)   NOT NULL,           -- comma-separated module keys
    RelatedKeys    VARCHAR(1000)  NOT NULL,           -- comma-separated article keys
    ReadingMinutes SMALLINT       NOT NULL,
    WordCount      INT            NOT NULL,
    BodyJson       NVARCHAR(MAX)  NOT NULL,
    FaqJson        NVARCHAR(MAX)  NOT NULL,
    ContentHash    CHAR(64)       NOT NULL,
    PublishedOn    DATE           NOT NULL,
    UpdatedOn      DATE           NULL,
    IsPublished    BIT            NOT NULL CONSTRAINT DF_Article_IsPublished DEFAULT (1),
    CreatedAt      DATETIME2(0)   NOT NULL CONSTRAINT DF_Article_CreatedAt DEFAULT SYSUTCDATETIME(),
    ModifiedAt     DATETIME2(0)   NOT NULL CONSTRAINT DF_Article_ModifiedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT UQ_Article_Key_Locale UNIQUE (ArticleKey, Locale),
    CONSTRAINT UQ_Article_Locale_Slug UNIQUE (Locale, Slug)
);
GO
-- JSON validation needs SQL Server 2016+ (ISJSON). On SQL Server 2014 the check is skipped: the content comes only from
-- the generated, validated articles.sql. Dynamic SQL so that 2014 never compiles ISJSON.
IF CAST(SERVERPROPERTY('ProductMajorVersion') AS INT) >= 13
  EXEC(N'ALTER TABLE web.Article ADD CONSTRAINT CK_Article_BodyJson CHECK (ISJSON(BodyJson) = 1), CONSTRAINT CK_Article_FaqJson CHECK (ISJSON(FaqJson) = 1);');
GO
CREATE INDEX IX_Article_List ON web.Article (Locale, IsPublished, PublishedOn DESC) INCLUDE (Slug, Title, Category);
GO
