-- Short forms: "call me back" (name + phone) and free resource downloads (name + email + company).
-- Additive only: widens the Type check, makes six columns optional for those short forms, adds Resource.
IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Lead_Type' AND parent_object_id = OBJECT_ID('web.Lead') AND definition NOT LIKE '%CALLBACK%')
  ALTER TABLE web.Lead DROP CONSTRAINT CK_Lead_Type;
GO
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Lead_Type' AND parent_object_id = OBJECT_ID('web.Lead'))
  ALTER TABLE web.Lead ADD CONSTRAINT CK_Lead_Type CHECK (Type IN ('CONSULTATION','DEMO','QUOTE','CALLBACK','RESOURCE'));
GO
ALTER TABLE web.Lead ALTER COLUMN CompanyName NVARCHAR(200) NULL;
ALTER TABLE web.Lead ALTER COLUMN Email NVARCHAR(200) NULL;
ALTER TABLE web.Lead ALTER COLUMN Industry VARCHAR(30) NULL;
ALTER TABLE web.Lead ALTER COLUMN CompanySize VARCHAR(20) NULL;
ALTER TABLE web.Lead ALTER COLUMN Modules VARCHAR(200) NULL;
ALTER TABLE web.Lead ALTER COLUMN Phone VARCHAR(30) NULL;
GO
IF COL_LENGTH('web.Lead', 'Resource') IS NULL ALTER TABLE web.Lead ADD Resource VARCHAR(40) NULL;
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Lead_Type_CreatedAt')
  CREATE INDEX IX_Lead_Type_CreatedAt ON web.Lead(Type, CreatedAt DESC);
GO
