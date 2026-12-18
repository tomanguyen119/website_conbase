/*
 * Prepares DEMO work-management data (tasks, sub-tasks, statuses, checklist, comments, milestones, dependencies,
 * a saved plan version) on one project of a ConBase ERP *development / demo* database, through the ERP's own API
 * (all business rules apply; no direct SQL), so the website screenshots show real screens with readable data.
 *   ERP_URL=http://localhost:5080 ERP_USER=admin ERP_PASS=... PROJECT_ID=35 node scripts/demo-data/seed-work-demo.mjs
 * Dates are relative to TODAY so the Gantt "today" line falls mid-plan. Never run against a production database.
 */
const ERP = process.env.ERP_URL || 'http://localhost:5080';
const USER = process.env.ERP_USER || 'admin';
const PASS = process.env.ERP_PASS;
const PID = Number(process.env.PROJECT_ID || 35);
if (!PASS) { console.error('Set ERP_PASS (demo admin password).'); process.exit(1); }

async function api(token, method, url, body) {
  const r = await fetch(ERP + url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false) throw new Error(`${method} ${url} → ${r.status} ${JSON.stringify(j.error ?? j)}`);
  return j.data;
}
const token = (await api(null, 'POST', '/api/auth/login', { userName: USER, password: PASS })).accessToken;
const day = n => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const get = id => api(token, 'GET', `/api/work/tasks/${id}`);
const me = 1; // the signed-in demo administrator, so "Việc của tôi" is not empty

// Remove the generic generated tasks of the demo project (open ones only; closed ones are kept by the ERP's rules).
const existing = await api(token, 'GET', `/api/work/tasks?projectId=${PID}&pageSize=200`);
for (const t of existing.items.filter(t => !t.taskNo && t.category !== 'DONE' && t.category !== 'CANCELLED')) {
  const d = await get(t.id);
  await api(token, 'DELETE', `/api/work/tasks/${t.id}?rowVersion=${encodeURIComponent(d.task?.rowVersion ?? d.rowVersion)}`).catch(e => console.warn('skip delete', t.id, e.message));
}

// [key, parent, title, assignee, start, due, priority, status, progress, opts]
const T = [
  ['A', null, 'Công tác chuẩn bị', 2, -25, -10, 'MEDIUM'],
  ['A1', 'A', 'Khảo sát, cắm mốc tim tuyến', 3, -25, -20, 'MEDIUM', 'DONE', 100],
  ['A2', 'A', 'Dọn dẹp, phát quang mặt bằng', 4, -18, -13, 'MEDIUM', 'DONE', 100],
  ['A3', 'A', 'Lán trại, biển báo an toàn công trường', 5, -17, -10, 'LOW', 'DONE', 100],
  ['B', null, 'Nền đường', 2, -11, 28, 'HIGH'],
  ['B1', 'B', 'Đào nền đường đoạn Km0 – Km1', 6, -11, 1, 'HIGH', 'IN_PROGRESS', 75],
  ['B2', 'B', 'Đắp nền độ chặt K95 đoạn Km0 – Km1', me, -1, 13, 'HIGH', 'IN_PROGRESS', 25],
  ['B3', 'B', 'Thí nghiệm độ chặt nền K95 (Km0 – Km1)', 7, 15, 17, 'HIGH', null, 0, { requiresApproval: true, approver: 2 }],
  ['M1', null, 'Nghiệm thu nền đường đoạn Km0 – Km1', 2, 19, 19, 'URGENT', null, 0, { milestone: true }],
  ['B4', 'B', 'Đào đắp nền đoạn Km1 – Km2', 6, 3, 28, 'MEDIUM'],
  ['C', null, 'Thoát nước', 8, -4, 33, 'MEDIUM'],
  ['C1', 'C', 'Lắp đặt cống tròn D1000 tại Km0+450', me, -4, 6, 'HIGH', 'REVIEW', 90],
  ['C2', 'C', 'Xây rãnh dọc hai bên tuyến', 8, 17, 33, 'MEDIUM'],
  ['D', null, 'Mặt đường', 9, 20, 56, 'MEDIUM'],
  ['D1', 'D', 'Thi công móng cấp phối đá dăm loại II', 9, 20, 37, 'MEDIUM'],
  ['D2', 'D', 'Tưới nhựa thấm bám', 9, 39, 40, 'LOW'],
  ['D3', 'D', 'Thảm bê tông nhựa C12,5 dày 7 cm', me, 41, 52, 'HIGH'],
  ['D4', 'D', 'Sơn kẻ vạch, lắp biển báo', 10, 53, 56, 'LOW'],
  ['M2', null, 'Thông xe kỹ thuật', 2, 58, 58, 'URGENT', null, 0, { milestone: true }],
];
const id = {};
for (const [k, parent, title, assignee, s, d, priority, , , o = {}] of T) {
  const t = await api(token, 'POST', '/api/work/tasks', {
    projectId: PID, parentTaskId: parent ? id[parent] : null, title, priority, assigneeUserId: assignee,
    startDate: day(s), dueDate: day(d), estimatedHours: o.milestone || !parent ? null : Math.max(8, (d - s + 1) * 8),
    requiresApproval: !!o.requiresApproval, isMilestone: !!o.milestone,
    description: o.milestone ? 'Mốc tiến độ (dữ liệu mẫu demo).' : 'Công việc mẫu demo cho dự án đường giao thông.',
  });
  id[k] = t.id ?? t.task?.id;
  if (o.approver) await api(token, 'POST', `/api/work/tasks/${id[k]}/members`, { userId: o.approver, memberRole: 'APPROVER' });
}
console.log('✔ tasks', Object.keys(id).length);

// Dependencies (finish-to-start unless noted)
const L = [['A1', 'A2'], ['A2', 'B1'], ['B1', 'B2', 'SS', 10], ['B2', 'B3'], ['B3', 'M1'], ['B1', 'B4'], ['C1', 'C2'], ['M1', 'D1'], ['D1', 'D2'], ['D2', 'D3'], ['D3', 'D4'], ['D4', 'M2']];
for (const [a, b, type = 'FS', lag = 0] of L) {
  await api(token, 'POST', '/api/work/gantt/dependencies', { projectId: PID, predecessorTaskId: id[a], successorTaskId: id[b], dependencyType: type, lagDays: lag, shifts: [] });
}
console.log('✔ dependencies', L.length);

// Plan version (approved plan), then the excavation slips 3 days → the ERP cascades the successors.
await api(token, 'POST', `/api/projects/${PID}/wbs/baselines`, { baselineName: 'Kế hoạch được duyệt', note: 'Dữ liệu mẫu demo' });
let b1 = await get(id.B1);
const rv = x => x.task?.rowVersion ?? x.rowVersion;
const pv = await api(token, 'POST', '/api/work/gantt/preview', { projectId: PID, changes: [{ taskId: id.B1, startDate: day(-11), dueDate: day(4), rowVersion: rv(b1) }], cascade: true });
await api(token, 'POST', '/api/work/gantt/apply', { projectId: PID, changes: pv.changes.map(c => ({ taskId: c.taskId, startDate: c.newStart, dueDate: c.newDue, rowVersion: c.rowVersion })) });
console.log('✔ plan version + rescheduled', pv.changes.length, 'task(s)');

// Progress and statuses
for (const [k, , , , , , , status, progress] of T) {
  if (progress) { const x = await get(id[k]); await api(token, 'POST', `/api/work/tasks/${id[k]}/progress`, { progressPercent: progress, rowVersion: rv(x) }); }
  if (status) { const x = await get(id[k]); await api(token, 'POST', `/api/work/tasks/${id[k]}/status`, { statusCode: status, rowVersion: rv(x) }); }
}
{ const x = await get(id.A); await api(token, 'POST', `/api/work/tasks/${id.A}/status`, { statusCode: 'DONE', rowVersion: rv(x) }); }
for (const [k, pct] of [['B', 40], ['C', 45]]) {
  let x = await get(id[k]); await api(token, 'POST', `/api/work/tasks/${id[k]}/progress`, { progressPercent: pct, rowVersion: rv(x) });
  x = await get(id[k]); await api(token, 'POST', `/api/work/tasks/${id[k]}/status`, { statusCode: 'IN_PROGRESS', rowVersion: rv(x) });
}

// Detail of the task shown in the screenshot: members, checklist, comments
await api(token, 'POST', `/api/work/tasks/${id.B2}/members`, { userId: 6, memberRole: 'COLLABORATOR' });
await api(token, 'POST', `/api/work/tasks/${id.B2}/members`, { userId: 2, memberRole: 'WATCHER' });
for (const [title, done] of [['Kiểm tra vật liệu đắp đạt yêu cầu', true], ['Đầm thử, chốt số lượt lu', true], ['Đắp lớp 1 (dày 25 cm)', true], ['Đắp lớp 2 (dày 25 cm)', false], ['Đắp lớp 3 – hoàn thiện mái taluy', false], ['Đề nghị thí nghiệm độ chặt', false]]) {
  const c = await api(token, 'POST', `/api/work/tasks/${id.B2}/checklist`, { title });
  if (done) {
    const item = c?.id ? c : (await get(id.B2)).checklist?.find(i => i.title === title);
    await api(token, 'PUT', `/api/work/tasks/${id.B2}/checklist/${item.id}`, { title, isDone: true, rowVersion: item.rowVersion });
  }
}
await api(token, 'POST', `/api/work/tasks/${id.B2}/comments`, { body: 'Lớp 1 đã đầm đủ số lượt, chờ tư vấn giám sát kiểm tra trước khi đắp lớp 2.', clientRequestId: `demo-${id.B2}-1`, mentionUserIds: [6] });
await api(token, 'POST', `/api/work/tasks/${id.B2}/comments`, { body: 'Dự báo mưa thứ Sáu – ưu tiên lu lèn xong lớp 2 trước chiều thứ Năm.', clientRequestId: `demo-${id.B2}-2`, mentionUserIds: [] });
console.log('✔ statuses, progress, checklist, comments');
console.log(JSON.stringify(id));
console.log('Next (demo DB only): run backdate-work-demo.sql so started/finished tasks carry realistic actual dates.');
