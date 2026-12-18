-- Security hardening (additive only): index for the per-recipient cap on customer confirmation e-mails.
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_EmailOutbox_ToAddress' AND object_id = OBJECT_ID('web.EmailOutbox'))
  CREATE INDEX IX_EmailOutbox_ToAddress ON web.EmailOutbox (ToAddress, CreatedAt) INCLUDE (Kind);
GO
