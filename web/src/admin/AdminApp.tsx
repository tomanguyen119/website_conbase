import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Download, LogOut, RefreshCw, Search } from 'lucide-react';
import { LogoMark } from '../components/Logo';
import { api, ApiError, downloadCsv, PACKAGES, PRIORITIES, priorityOf, STATUSES, statusLabel, TYPES, typeLabel, type LeadDetail, type LeadRow, type Me } from './api';

const prioCls: Record<string, string> = { HIGH: 'bg-red-50 text-red-800 ring-red-200', MEDIUM: 'bg-amber-50 text-amber-800 ring-amber-200', LOW: 'bg-slate-50 text-slate-600 ring-slate-200' };
const PriorityBadge = ({ score }: { score?: number }) => { const p = priorityOf(score); return <span title={`Điểm ${score ?? 0}/100`} className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${prioCls[p]}`}>{PRIORITIES.find(x => x[0] === p)?.[1]} · {score ?? 0}</span>; };

const fmt = (d?: string | null) => (d ? new Date(d.endsWith('Z') ? d : d + 'Z').toLocaleString('vi-VN') : '');
const input = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20';
const btn = 'inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60';

function Login({ onDone }: { onDone: (m: Me) => void }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    try { onDone(await api<Me>('/api/admin/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })); }
    catch (x) { setErr(x instanceof ApiError && x.status === 423 ? 'Tài khoản tạm khóa do đăng nhập sai nhiều lần. Thử lại sau 15 phút.' : x instanceof ApiError && x.status === 429 ? 'Quá nhiều lần thử. Vui lòng đợi.' : 'Email hoặc mật khẩu không đúng.'); }
    finally { setBusy(false); }
  }
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-card ring-1 ring-slate-200">
        <div className="mb-6 flex items-center gap-2"><LogoMark /><h1 className="font-display text-lg font-bold">Quản lý lead ConBase</h1></div>
        {err && <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>}
        <label className="block text-sm font-semibold" htmlFor="a-email">Email</label>
        <input id="a-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className={`${input} mt-1 w-full`} />
        <label className="mt-4 block text-sm font-semibold" htmlFor="a-pass">Mật khẩu</label>
        <input id="a-pass" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className={`${input} mt-1 w-full`} />
        <button type="submit" disabled={busy} className={`${btn} mt-6 w-full justify-center`}>Đăng nhập</button>
      </form>
    </main>
  );
}

function Detail({ id, users, onChanged }: { id: number; users: { id: number; name: string }[]; onChanged: () => void }) {
  const [d, setD] = useState<LeadDetail | null>(null);
  const [note, setNote] = useState(''); const [type, setType] = useState('CALL'); const [err, setErr] = useState('');
  useEffect(() => { setD(null); api<LeadDetail>(`/api/admin/leads/${id}`).then(setD).catch(() => setErr('Không tải được lead.')); }, [id]);
  if (!d) return <p className="p-6 text-sm text-ink-muted">{err || 'Đang tải…'}</p>;
  const L = d.lead;
  const patch = async (body: object) => { try { setD(await api<LeadDetail>(`/api/admin/leads/${id}`, { method: 'PATCH', body: JSON.stringify(body) })); onChanged(); } catch { setErr('Cập nhật thất bại.'); } };
  const addActivity = async (e: FormEvent) => {
    e.preventDefault(); if (!note.trim()) return;
    try { setD(await api<LeadDetail>(`/api/admin/leads/${id}/activities`, { method: 'POST', body: JSON.stringify({ type, note }) })); setNote(''); } catch { setErr('Không lưu được hoạt động.'); }
  };
  const rows: [string, unknown][] = [
    ['Loại yêu cầu', typeLabel(String(L.type))], ['Điểm ưu tiên', `${L.score ?? 0}/100 (${PRIORITIES.find(x => x[0] === priorityOf(Number(L.score)))?.[1]})`], ['Tài liệu', L.resource], ['Gói quan tâm', L.package], ['Số pháp nhân', L.legalEntities], ['Nguồn lead', L.leadSource === 'PRICING_PAGE' ? 'Pricing Page' : L.leadSource],
    ['Doanh nghiệp', L.companyName], ['Chức vụ', L.jobTitle], ['Điện thoại', L.phone], ['Email', L.email], ['Ngành', L.industry], ['Quy mô', L.companySize],
    ['Số dự án', L.activeProjects], ['Phân hệ', L.modules], ['Liên hệ lúc', L.contactTime], ['Ngày demo', L.preferredDate], ['Ngôn ngữ', L.locale],
    ['Trang gửi', L.sourcePage], ['Landing page', L.landingPage], ['Referrer', L.referrer], ['UTM', [L.utmSource, L.utmMedium, L.utmCampaign, L.utmTerm, L.utmContent].filter(Boolean).join(' / ')],
    ['Đồng ý', `${L.consentVersion} · ${fmt(L.consentAt as string)}`], ['Tạo lúc', fmt(L.createdAt)],
  ];
  return (
    <div className="space-y-6 p-6">
      <div>
        <p className="font-mono text-sm text-brand">{L.code} · {typeLabel(String(L.type))}</p>
        <h2 className="font-display text-xl font-bold">{L.fullName}</h2>
      </div>
      {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">Trạng thái
          <select value={L.status} onChange={e => patch({ status: e.target.value })} className={`${input} mt-1 block w-full`}>{STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label className="text-sm font-semibold">Người phụ trách
          <select value={L.assignedToId ?? ''} onChange={e => patch(e.target.value ? { assignedToId: Number(e.target.value) } : { unassign: true })} className={`${input} mt-1 block w-full`}>
            <option value="">— Chưa giao —</option>{users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
      </div>
      <dl className="grid grid-cols-[140px_1fr] gap-x-4 gap-y-1.5 text-sm">
        {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="contents"><dt className="text-ink-muted">{k}</dt><dd className="break-words">{String(v)}</dd></div>)}
      </dl>
      {L.requirements && <div><h3 className="text-sm font-semibold">Nhu cầu</h3><p className="mt-1 whitespace-pre-wrap rounded-lg bg-canvas p-3 text-sm">{String(L.requirements)}</p></div>}
      <form onSubmit={addActivity} className="rounded-xl border border-slate-200 p-4">
        <h3 className="text-sm font-semibold">Ghi nhận liên hệ</h3>
        <div className="mt-2 flex gap-2">
          <select value={type} onChange={e => setType(e.target.value)} className={input} aria-label="Loại hoạt động">
            <option value="CALL">Cuộc gọi</option><option value="EMAIL">Email</option><option value="MEETING">Cuộc họp</option><option value="NOTE">Ghi chú</option>
          </select>
          <input value={note} onChange={e => setNote(e.target.value)} maxLength={2000} placeholder="Nội dung…" className={`${input} flex-1`} aria-label="Nội dung" />
          <button type="submit" className={btn}>Lưu</button>
        </div>
      </form>
      <div>
        <h3 className="text-sm font-semibold">Lịch sử</h3>
        <ol className="mt-2 space-y-2">
          {d.activities.map(a => (
            <li key={a.id} className="rounded-lg bg-canvas px-3 py-2 text-sm">
              <span className="font-semibold">{a.type === 'STATUS_CHANGE' ? `${statusLabel(a.fromStatus!)} → ${statusLabel(a.toStatus!)}` : a.type}</span>
              {a.note && <span> · {a.note}</span>}
              <span className="block text-xs text-ink-muted">{fmt(a.createdAt)}{a.actorName ? ` · ${a.actorName}` : ''}</span>
            </li>
          ))}
        </ol>
      </div>
      {d.emails.length > 0 && <p className="text-xs text-ink-muted">Email: {d.emails.map(e => `${e.kind} ${e.status}`).join(' · ')}</p>}
    </div>
  );
}

export function AdminApp() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [status, setStatus] = useState(''); const [q, setQ] = useState(''); const [page, setPage] = useState(1);
  const [type, setType] = useState(''); const [pkg, setPkg] = useState(''); const [prio, setPrio] = useState(''); const [overdue, setOverdue] = useState(false);
  const [exportErr, setExportErr] = useState('');
  const [data, setData] = useState<{ total: number; pageSize: number; items: LeadRow[]; counts: { status: string; count: number }[]; overdue: number } | null>(null);
  const [users, setUsers] = useState<{ id: number; name: string }[]>([]);
  const [sel, setSel] = useState<number | null>(null);

  useEffect(() => { api<Me>('/api/admin/auth/me').then(setMe).catch(() => setMe(null)); }, []);
  const load = useCallback(() => {
    const p = filters(); p.set('page', String(page)); p.set('pageSize', '25');
    api<typeof data>(`/api/admin/leads?${p}`).then(setData).catch(e => { if (e instanceof ApiError && e.status === 401) setMe(null); });
  }, [page, status, q, type, pkg, prio, overdue]);
  function filters() {
    const p = new URLSearchParams();
    if (status) p.set('status', status); if (q.trim()) p.set('q', q.trim()); if (type) p.set('type', type);
    if (pkg) p.set('package', pkg); if (prio) p.set('priority', prio); if (overdue) p.set('overdue', 'true');
    return p;
  }
  const exportCsv = async () => {
    setExportErr('');
    try { await downloadCsv(filters()); } catch (e) { setExportErr(e instanceof ApiError && e.status === 403 ? 'Chỉ quản trị viên (ADMIN) được xuất CSV.' : 'Không xuất được CSV.'); }
  };
  useEffect(() => { if (me) { load(); api<{ id: number; name: string }[]>('/api/admin/users').then(setUsers).catch(() => {}); } }, [me, load]);

  if (me === undefined) return null;
  if (me === null) return <Login onDone={setMe} />;
  const logout = async () => { await api('/api/admin/auth/logout', { method: 'POST' }).catch(() => {}); setMe(null); };
  const count = (s: string) => data?.counts.find(c => c.status === s)?.count ?? 0;

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
        <div className="flex items-center gap-2"><LogoMark className="h-7 w-7" /><span className="font-display font-bold">Quản lý lead</span></div>
        <div className="flex items-center gap-3 text-sm"><span className="text-ink-muted">{me.name}</span><button onClick={logout} className="inline-flex items-center gap-1 text-brand"><LogOut className="h-4 w-4" />Đăng xuất</button></div>
      </header>
      <div className="grid lg:grid-cols-[1fr_480px]">
        <section className="p-6">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => { setStatus(''); setPage(1); }} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${status === '' ? 'bg-brand text-white' : 'bg-white ring-1 ring-slate-200'}`}>Tất cả</button>
            {STATUSES.map(([v, l]) => <button key={v} onClick={() => { setStatus(v); setPage(1); }} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${status === v ? 'bg-brand text-white' : 'bg-white ring-1 ring-slate-200'}`}>{l} ({count(v)})</button>)}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <select value={type} onChange={e => { setType(e.target.value); setPage(1); }} className={input} aria-label="Loại yêu cầu"><option value="">Mọi loại yêu cầu</option>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            <select value={pkg} onChange={e => { setPkg(e.target.value); setPage(1); }} className={input} aria-label="Gói"><option value="">Mọi gói</option>{PACKAGES.map(v => <option key={v} value={v}>{v}</option>)}</select>
            <select value={prio} onChange={e => { setPrio(e.target.value); setPage(1); }} className={input} aria-label="Mức ưu tiên"><option value="">Mọi mức ưu tiên</option>{PRIORITIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            <button type="button" onClick={() => { setOverdue(o => !o); setPage(1); }} aria-pressed={overdue} data-testid="filter-overdue"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold ${overdue ? 'bg-red-600 text-white' : 'bg-white text-red-700 ring-1 ring-red-200'}`}>
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />Quá 24h chưa xử lý ({data?.overdue ?? 0})
            </button>
            {me.role === 'ADMIN' && <button type="button" onClick={exportCsv} className={`${btn} ml-auto`} data-testid="export-csv"><Download className="h-4 w-4" aria-hidden="true" />Xuất CSV</button>}
          </div>
          {exportErr && <p role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{exportErr}</p>}
          <form onSubmit={e => { e.preventDefault(); setPage(1); load(); }} className="mt-4 flex gap-2">
            <div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-soft" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm mã, tên, doanh nghiệp, email, điện thoại" className={`${input} w-full pl-9`} aria-label="Tìm kiếm" /></div>
            <button type="submit" className={btn}><RefreshCw className="h-4 w-4" />Tải lại</button>
          </form>
          <div className="mt-4 overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-ink-muted"><tr><th className="px-3 py-2">Mã</th><th className="px-3 py-2">Khách hàng</th><th className="px-3 py-2">Yêu cầu / phân hệ</th><th className="px-3 py-2">Ưu tiên</th><th className="px-3 py-2">Trạng thái</th><th className="px-3 py-2">Phụ trách</th><th className="px-3 py-2">Ngày</th></tr></thead>
              <tbody>
                {data?.items.map(l => (
                  <tr key={l.id} onClick={() => setSel(l.id)} className={`cursor-pointer border-t border-slate-100 hover:bg-brand-50 ${sel === l.id ? 'bg-brand-50' : ''}`}>
                    <td className="px-3 py-2 font-mono text-xs"><button className="text-brand underline-offset-2 hover:underline" onClick={() => setSel(l.id)}>{l.code}</button></td>
                    <td className="px-3 py-2"><span className="font-semibold">{l.fullName}</span><span className="block text-xs text-ink-muted">{l.companyName ?? l.phone}</span></td>
                    <td className="px-3 py-2 text-xs"><span className={`mb-0.5 block font-semibold ${l.type === 'QUOTE' ? 'text-accent-700' : 'text-ink'}`}>{typeLabel(l.type)}{l.package ? ` · ${l.package}` : ''}{l.resource ? ` · ${l.resource}` : ''}</span>{l.modules}</td>
                    <td className="px-3 py-2"><PriorityBadge score={l.score} /></td>
                    <td className="px-3 py-2">{statusLabel(l.status)}{l.overdue && <span className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-red-700" data-testid="overdue-flag"><AlertTriangle className="h-3 w-3" aria-hidden="true" />Quá 24h</span>}</td>
                    <td className="px-3 py-2 text-xs">{l.assignedToName ?? '—'}</td>
                    <td className="px-3 py-2 text-xs">{fmt(l.createdAt)}</td>
                  </tr>
                ))}
                {data && data.items.length === 0 && <tr><td colSpan={7} className="px-3 py-8 text-center text-ink-muted">Không có lead.</td></tr>}
              </tbody>
            </table>
          </div>
          {data && data.total > data.pageSize && (
            <div className="mt-3 flex items-center gap-3 text-sm">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="rounded border px-2 py-1 disabled:opacity-40">‹</button>
              <span>Trang {page} / {Math.ceil(data.total / data.pageSize)}</span>
              <button disabled={page >= Math.ceil(data.total / data.pageSize)} onClick={() => setPage(p => p + 1)} className="rounded border px-2 py-1 disabled:opacity-40">›</button>
            </div>
          )}
        </section>
        <aside className="border-l border-slate-200 bg-white">{sel ? <Detail id={sel} users={users} onChanged={load} /> : <p className="p-6 text-sm text-ink-muted">Chọn một lead để xem chi tiết.</p>}</aside>
      </div>
    </div>
  );
}
