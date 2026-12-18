-- DEMO DATABASE ONLY. Run after seed-work-demo.mjs.
-- The ERP stamps ActualStart / CompletedAt with the moment a status changes, so tasks seeded in one go would all have
-- "started / finished today". This back-dates those two stamps on the demo project's seeded tasks (TaskNo set) so the
-- Gantt shows a project that has been running for a few weeks: started tasks began on (or one day after) their plan
-- start, finished tasks finished on their due date. Plan dates, statuses and progress are left exactly as the API set them.
SET QUOTED_IDENTIFIER ON; SET ANSI_NULLS ON;
DECLARE @ProjectId BIGINT = 35;
UPDATE t SET
  ActualStart = CASE WHEN t.ActualStart IS NULL THEN NULL
                     WHEN t.Title LIKE N'Đào nền đường%' THEN DATEADD(DAY, 1, t.StartDate)
                     ELSE t.StartDate END,
  CompletedAt = CASE WHEN t.CompletedAt IS NULL THEN NULL ELSE DATEADD(HOUR, 17, CAST(t.DueDate AS DATETIME2)) END
FROM prj.ProjectTask t
WHERE t.ProjectId = @ProjectId AND t.TaskNo IS NOT NULL AND t.IsDeleted = 0;
SELECT TaskNo, Title, StartDate, DueDate, ActualStart, CompletedAt FROM prj.ProjectTask WHERE ProjectId = @ProjectId AND TaskNo IS NOT NULL AND IsDeleted = 0 ORDER BY TaskNo;
