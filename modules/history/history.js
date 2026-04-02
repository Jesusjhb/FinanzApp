/**
 * JEX Command Center — Module: History
 * Tabla reactiva de trabajos con búsqueda, filtros y paginación
 */

'use strict';

/* ── MOCK DATA ─────────────────────────────────────────── */

const CLIENT_META = {
  'Nebula Studio': { color: '#9333EA', initials: 'NS' },
  'Apex Digital':  { color: '#E91E8C', initials: 'AD' },
  'Volta Media':   { color: '#22C55E', initials: 'VM' },
  'Kore Labs':     { color: '#3B82F6', initials: 'KL' },
};

const HISTORY_DB = [
  { id:1,  title:'Rediseño de logotipo v3',         type:'Diseño',     client:'Nebula Studio', date:'2026-03-10', status:'delivered' },
  { id:2,  title:'Manual de marca — entrega final', type:'Branding',   client:'Nebula Studio', date:'2026-03-08', status:'approved'  },
  { id:3,  title:'Campaña Meta Ads Q1',             type:'Publicidad', client:'Apex Digital',  date:'2026-03-01', status:'delivered' },
  { id:4,  title:'Informe de performance Febrero',  type:'Reporte',    client:'Apex Digital',  date:'2026-03-03', status:'approved'  },
  { id:5,  title:'Propuesta comercial Q2',          type:'Propuesta',  client:'Volta Media',   date:'2026-03-01', status:'revision'  },
  { id:6,  title:'Wireframes app móvil v3',         type:'UX/UI',      client:'Kore Labs',     date:'2026-03-11', status:'approved'  },
  { id:7,  title:'Copy para newsletter Marzo',      type:'Redacción',  client:'Apex Digital',  date:'2026-03-05', status:'revision'  },
  { id:8,  title:'Assets Instagram — pack 10',      type:'Diseño',     client:'Nebula Studio', date:'2026-02-28', status:'delivered' },
  { id:9,  title:'Auditoría SEO Q1',                type:'Análisis',   client:'Apex Digital',  date:'2026-02-25', status:'delivered' },
  { id:10, title:'Prototipo interactivo Figma',     type:'UX/UI',      client:'Kore Labs',     date:'2026-03-13', status:'draft'     },
  { id:11, title:'Video institucional — guión',     type:'Audiovisual',client:'Volta Media',   date:'2026-02-15', status:'cancelled' },
  { id:12, title:'Presentación inversores',         type:'Diseño',     client:'Kore Labs',     date:'2026-02-20', status:'delivered' },
  { id:13, title:'Identidad visual sublabel',       type:'Branding',   client:'Nebula Studio', date:'2026-02-10', status:'delivered' },
  { id:14, title:'Dashboard de analítica web',      type:'Desarrollo', client:'Kore Labs',     date:'2026-02-05', status:'approved'  },
  { id:15, title:'Estrategia de contenidos Q2',     type:'Estrategia', client:'Apex Digital',  date:'2026-03-12', status:'revision'  },
  { id:16, title:'Landing page producto nuevo',     type:'Desarrollo', client:'Nebula Studio', date:'2026-01-30', status:'delivered' },
  { id:17, title:'Fotografía de producto — edición',type:'Fotografía', client:'Volta Media',   date:'2026-01-20', status:'delivered' },
];

const STATUS_META = {
  delivered: { label:'Entregado',   cls:'badge--delivered' },
  approved:  { label:'Aprobado',    cls:'badge--approved'  },
  revision:  { label:'En revisión', cls:'badge--revision'  },
  draft:     { label:'Borrador',    cls:'badge--draft'     },
  cancelled: { label:'Cancelado',   cls:'badge--cancelled' },
};

/* ── STATE ─────────────────────────────────────────────── */
const PAGE_SIZE   = 8;
let _query        = '';
let _filterClient = '';
let _filterStatus = '';
let _sortKey      = 'date';
let _sortDir      = 'desc';
let _page         = 1;
let _initialized  = false;

/* ── FILTER + SORT ENGINE ───────────────────────────────── */
function _process() {
  let rows = [...HISTORY_DB];

  if (_query) {
    const q = _query.toLowerCase();
    rows = rows.filter(r => r.title.toLowerCase().includes(q) || r.type.toLowerCase().includes(q));
  }
  if (_filterClient) rows = rows.filter(r => r.client === _filterClient);
  if (_filterStatus) rows = rows.filter(r => r.status === _filterStatus);

  rows.sort((a, b) => {
    let va = a[_sortKey], vb = b[_sortKey];
    if (_sortKey === 'date') { va = new Date(va); vb = new Date(vb); }
    else { va = va.toLowerCase(); vb = vb.toLowerCase(); }
    return _sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
  });

  return rows;
}

/* ── RENDER ─────────────────────────────────────────────── */
function _fmtDate(iso) {
  return new Date(iso).toLocaleDateString('es-AR', { day:'2-digit', month:'short', year:'numeric' });
}

function _renderTable() {
  const rows     = _process();
  const total    = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (_page > totalPages) _page = totalPages;

  const pageRows = rows.slice((_page - 1) * PAGE_SIZE, _page * PAGE_SIZE);

  // Count
  const countEl = document.getElementById('hx-count');
  if (countEl) countEl.textContent = `${total} registro${total !== 1 ? 's' : ''}`;

  // Table body
  const tbody = document.getElementById('hx-tbody');
  if (!tbody) return;

  if (!pageRows.length) {
    tbody.innerHTML = `
      <tr><td colspan="5" style="padding:0;border:none">
        <div class="history-empty">
          <div class="history-empty__icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <p class="history-empty__title">Sin resultados</p>
          <p class="history-empty__sub">Ajustá los filtros o el texto de búsqueda</p>
        </div>
      </td></tr>`;
    _renderPagination(0, 1, 1);
    return;
  }

  tbody.innerHTML = pageRows.map(r => {
    const cm = CLIENT_META[r.client] ?? { color:'#9090A8', initials:'??' };
    const sm = STATUS_META[r.status] ?? { label: r.status, cls:'badge--draft' };
    return `
      <tr>
        <td>
          <span style="font-size:var(--text-sm);font-weight:500;color:var(--text-primary)">${r.title}</span>
        </td>
        <td>
          <span class="history-client-cell">
            <span class="history-client-dot" style="background:${cm.color}"></span>
            <span style="font-size:var(--text-sm);color:var(--text-secondary)">${r.client}</span>
          </span>
        </td>
        <td><span class="history-type-chip">${r.type}</span></td>
        <td><span style="font-size:var(--text-sm);font-family:var(--font-mono);color:var(--text-tertiary)">${_fmtDate(r.date)}</span></td>
        <td><span class="badge ${sm.cls}">${sm.label}</span></td>
      </tr>`;
  }).join('');

  _renderPagination(total, _page, totalPages);
}

function _renderPagination(total, current, totalPages) {
  const info = document.getElementById('hx-page-info');
  const pages = document.getElementById('hx-pages');
  if (!info || !pages) return;

  const from = total ? (current - 1) * PAGE_SIZE + 1 : 0;
  const to   = Math.min(current * PAGE_SIZE, total);
  info.textContent = total ? `${from}–${to} de ${total}` : '0 registros';

  let html = `<button class="history-page-btn" id="hx-prev" ${current <= 1 ? 'disabled' : ''}>‹</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="history-page-btn${i === current ? ' active' : ''}" data-page="${i}">${i}</button>`;
  }
  html += `<button class="history-page-btn" id="hx-next" ${current >= totalPages ? 'disabled' : ''}>›</button>`;
  pages.innerHTML = html;

  pages.querySelector('#hx-prev')?.addEventListener('click', () => { _page--; _renderTable(); });
  pages.querySelector('#hx-next')?.addEventListener('click', () => { _page++; _renderTable(); });
  pages.querySelectorAll('[data-page]').forEach(btn =>
    btn.addEventListener('click', () => { _page = +btn.dataset.page; _renderTable(); })
  );
}

/* ── SORT HEADER ──────────────────────────────────────────── */
function _bindSortHeaders() {
  document.querySelectorAll('[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (_sortKey === key) _sortDir = _sortDir === 'asc' ? 'desc' : 'asc';
      else { _sortKey = key; _sortDir = 'desc'; }
      document.querySelectorAll('[data-sort]').forEach(h => h.classList.remove('asc','desc'));
      th.classList.add(_sortDir);
      _page = 1; _renderTable();
    });
  });
}

/* ── TEMPLATE ─────────────────────────────────────────────── */
const _clients  = [...new Set(HISTORY_DB.map(r => r.client))].sort();
const _statuses = [...new Set(HISTORY_DB.map(r => r.status))];

function _buildTemplate() {
  return `
<div class="history-controls">
  <div class="history-search">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
    <input id="hx-search" type="search" placeholder="Buscar trabajo..." />
  </div>

  <select id="hx-filter-client" class="history-select">
    <option value="">Todos los clientes</option>
    ${_clients.map(c => `<option value="${c}">${c}</option>`).join('')}
  </select>

  <select id="hx-filter-status" class="history-select">
    <option value="">Todos los estados</option>
    ${_statuses.map(s => `<option value="${s}">${STATUS_META[s]?.label ?? s}</option>`).join('')}
  </select>

  <div class="history-controls__spacer"></div>
  <span id="hx-count" class="history-count">— registros</span>
</div>

<div class="history-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th><span class="history-th-sort desc" data-sort="title">Entregable <svg class="sort-icon" width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M5 2v6M2 5l3 3 3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span></th>
        <th><span class="history-th-sort" data-sort="client">Cliente <svg class="sort-icon" width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M5 2v6M2 5l3 3 3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span></th>
        <th>Tipo</th>
        <th><span class="history-th-sort desc" data-sort="date">Fecha <svg class="sort-icon" width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M5 2v6M2 5l3 3 3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span></th>
        <th>Estado</th>
      </tr>
    </thead>
    <tbody id="hx-tbody"></tbody>
  </table>
  <div class="history-pagination">
    <span id="hx-page-info" class="history-pagination__info"></span>
    <div id="hx-pages" class="history-pagination__pages"></div>
  </div>
</div>`;
}

/* ── INIT ─────────────────────────────────────────────────── */
export async function init() {
  if (_initialized) return;
  _initialized = true;

  const view = document.getElementById('view-history');
  if (!view) return;
  view.innerHTML = _buildTemplate();

  // Reactive controls
  document.getElementById('hx-search').addEventListener('input', e => {
    _query = e.target.value.trim(); _page = 1; _renderTable();
  });
  document.getElementById('hx-filter-client').addEventListener('change', e => {
    _filterClient = e.target.value; _page = 1; _renderTable();
  });
  document.getElementById('hx-filter-status').addEventListener('change', e => {
    _filterStatus = e.target.value; _page = 1; _renderTable();
  });

  _bindSortHeaders();
  _renderTable();
}
