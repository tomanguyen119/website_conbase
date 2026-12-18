-- Pricing page / quote requests (additive only: widens one CHECK constraint and adds three nullable columns).
IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Lead_Type' AND parent_object_id = OBJECT_ID('web.Lead') AND definition NOT LIKE '%QUOTE%')
  ALTER TABLE web.Lead DROP CONSTRAINT CK_Lead_Type;
GO
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Lead_Type' AND parent_object_id = OBJECT_ID('web.Lead'))
  ALTER TABLE web.Lead ADD CONSTRAINT CK_Lead_Type CHECK (Type IN ('CONSULTATION','DEMO','QUOTE'));
GO
IF COL_LENGTH('web.Lead', 'Package') IS NULL ALTER TABLE web.Lead ADD Package VARCHAR(20) NULL;
IF COL_LENGTH('web.Lead', 'LegalEntities') IS NULL ALTER TABLE web.Lead ADD LegalEntities VARCHAR(10) NULL;
IF COL_LENGTH('web.Lead', 'LeadSource') IS NULL ALTER TABLE web.Lead ADD LeadSource VARCHAR(30) NULL;
GO
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Lead_Package')
  ALTER TABLE web.Lead ADD CONSTRAINT CK_Lead_Package CHECK (Package IS NULL OR Package IN ('STANDARD','PROFESSIONAL','ENTERPRISE','CORPORATE','UNSURE'));
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Lead_LeadSource')
  ALTER TABLE web.Lead ADD CONSTRAINT CK_Lead_LeadSource CHECK (LeadSource IS NULL OR LeadSource IN ('WEBSITE','PRICING_PAGE'));
GO
