/**
 * JEX Command Center — Module: Clients
 * Patrón Maestro-Detalle: Lista buscable + Panel de perfil
 */

'use strict';

/* ── MOCK DATA ─────────────────────────────────────────── */

const CLIENTS_DB = [
  {
    id: 1,
    name: 'Nebula Studio',
    initials: 'NS',
    color: '#9333EA',
    type: 'Diseño & Branding',
    status: 'active',
    contact: 'Marcos Ibáñez',
    email: 'marcos@nebulastudio.co',
    since: 'Ene 2023',
    country: 'Argentina',
    billing: { monthly: 2800, paid: 16800, outstanding: 2800, currency: 'USD' },
    tags: ['Retainer', 'Diseño', 'Social'],
    timeline: [
      { title: 'Rebrand completo aprobado', date: '10 Mar 2026', status: 'completed', color: '#22C55E' },
      { title: 'Manual de identidad v2 en revisión', date: '5 Mar 2026', status: 'review', color: '#F59E0B' },
      { title: 'Assets para campaña Q1', date: '28 Feb 2026', status: 'completed', color: '#22C55E' },
      { title: 'Kickoff campaña Q2', date: '20 Mar 2026', status: 'pending', color: '#9333EA' },
    ],
    docs: [
      { name: 'Brief Rebrand 2026.pdf', type: 'pdf', size: '2.4 MB', date: '1 Mar 2026' },
      { name: 'Brand Guidelines v2.doc', type: 'doc', size: '1.1 MB', date: '8 Mar 2026' },
      { name: 'Figma — Sistema de diseño', type: 'link', size: 'figma.com', date: '10 Mar 2026' },
    ],
  },
  {
    id: 2,
    name: 'Apex Digital',
    initials: 'AD',
    color: '#E91E8C',
    type: 'Marketing Digital',
    status: 'active',
    contact: 'Valentina Cruz',
    email: 'v.cruz@apexdigital.io',
    since: 'Jun 2023',
    country: 'México',
    billing: { monthly: 1500, paid: 13500, outstanding: 0, currency: 'USD' },
    tags: ['Retainer', 'Ads', 'Analytics'],
    timeline: [
      { title: 'Campaña Meta Q1 lanzada', date: '1 Mar 2026', status: 'completed', color: '#22C55E' },
      { title: 'Informe mensual Febrero', date: '3 Mar 2026', status: 'completed', color: '#22C55E' },
      { title: 'A/B test landing page', date: '15 Mar 2026', status: 'pending', color: '#9333EA' },
    ],
    docs: [
      { name: 'Informe Feb 2026.pdf', type: 'pdf', size: '980 KB', date: '3 Mar 2026' },
      { name: 'Google Ads — Dashboard', type: 'link', size: 'ads.google.com', date: '1 Mar 2026' },
    ],
  },
  {
    id: 3,
    name: 'Volta Media',
    initials: 'VM',
    color: '#22C55E',
    type: 'Producción Audiovisual',
    status: 'prospect',
    contact: 'Diego Romero',
    email: 'diego@voltamedia.ar',
    since: 'Feb 2026',
    country: 'Argentina',
    billing: { monthly: 0, paid: 0, outstanding: 0, currency: 'USD' },
    tags: ['Propuesta', 'Nuevo'],
    timeline: [
      { title: 'Primera reunión de descubrimiento', date: '15 Feb 2026', status: 'completed', color: '#22C55E' },
      { title: 'Propuesta Q2 enviada', date: '1 Mar 2026', status: 'review', color: '#F59E0B' },
    ],
    docs: [
      { name: 'Propuesta JEX × Volta.pdf', type: 'pdf', size: '3.2 MB', date: '1 Mar 2026' },
    ],
  },
  {
    id: 4,
    name: 'Kore Labs',
    initials: 'KL',
    color: '#3B82F6',
    type: 'Producto & UX',
    status: 'active',
    contact: 'Sofía Méndez',
    email: 'sofia@korelabs.dev',
    since: 'Sep 2022',
    country: 'Colombia',
    billing: { monthly: 3500, paid: 49000, outstanding: 3500, currency: 'USD' },
    tags: ['Retainer', 'UX', 'Dev', 'Figma'],
    timeline: [
      { title: 'Wireframes v3 aprobados', date: '11 Mar 2026', status: 'completed', color: '#22C55E' },
      { title: 'Prototipo interactivo en curso', date: '13 Mar 2026', status: 'active', color: '#3B82F6' },
      { title: 'Pruebas de usabilidad', date: '25 Mar 2026', status: 'pending', color: '#9333EA' },
      { title: 'Handoff a dev', date: '5 Abr 2026', status: 'pending', color: '#9333EA' },
    ],
    docs: [
      { name: 'Wireframes v3.fig', type: 'link', size: 'figma.com', date: '11 Mar 2026' },
      { name: 'User research report.pdf', type: 'pdf', size: '4.1 MB', date: '5 Mar 2026' },
      { name: 'Sprint board — ClickUp', type: 'link', size: 'clickup.com', date: '13 Mar 2026' },
    ],
  },
];

/* ── STATE ─────────────────────────────────────────────── */
let _selectedId  = null;
let _filtered    = [...CLIENTS_DB];
let _initialized = false;

/* ── HELPERS ─────────────────────────────────────────────── */
const _fmtUSD = n => n === 0 ? '—' : `$${n.toLocaleString('es-AR')}`;
const _statusLabel = { active:'Activo', inactive:'Inactivo', prospect:'Prospecto' };

const _statusBadge = s => ({
  active:   'badge--success',
  inactive: 'badge--info',
  prospect: 'badge--warning',
}[s] ?? 'badge--info');

const _docIconClass = t => ({ pdf:'client-doc-item__icon--pdf', link:'client-doc-item__icon--link', doc:'client-doc-item__icon--doc' }[t] ?? 'client-doc-item__icon--doc');
const _docIconLabel = t => ({ pdf:'PDF', link:'URL', doc:'DOC' }[t] ?? 'FIL');

/* ── RENDER: list ─────────────────────────────────────────── */
function _renderList(clients) {
  const el = document.getElementById('cl-list');
  if (!el) return;
  if (!clients.length) {
    el.innerHTML = `<p style="padding:var(--space-4);text-align:center;font-size:var(--text-sm);color:var(--text-disabled)">Sin resultados</p>`;
    return;
  }
  el.innerHTML = clients.map(c => `
    <div class="clients-list-item${c.id === _selectedId ? ' active' : ''}" data-id="${c.id}">
      <div class="clients-list-item__avatar" style="background:${c.color}22;color:${c.color};border:1px solid ${c.color}44">${c.initials}</div>
      <div class="clients-list-item__info">
        <div class="clients-list-item__name">${c.name}</div>
        <div class="clients-list-item__type">${c.type}</div>
      </div>
      <span class="clients-list-item__status clients-list-item__status--${c.status}"></span>
    </div>`).join('');

  el.querySelectorAll('.clients-list-item').forEach(item =>
    item.addEventListener('click', () => _selectClient(+item.dataset.id))
  );
}

/* ── RENDER: detail ─────────────────────────────────────────── */
function _renderDetail(c) {
  const panel = document.getElementById('cl-detail');
  if (!panel) return;

  if (!c) {
    panel.innerHTML = `
      <div class="clients-detail-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
        <p style="font-size:var(--text-sm);color:var(--text-tertiary)">Seleccioná un cliente</p>
      </div>`;
    return;
  }

  const b = c.billing;
  panel.innerHTML = `
    <!-- PROFILE HEADER -->
    <div class="client-profile-card">
      <div class="client-profile-card__top">
        <div class="client-profile-card__avatar"
             style="background:${c.color}18;color:${c.color};border-color:${c.color}44">${c.initials}</div>
        <div class="client-profile-card__info">
          <div class="client-profile-card__name">${c.name}</div>
          <div class="client-profile-card__category">${c.type} · ${c.country}</div>
          <div class="client-profile-card__tags">
            <span class="badge ${_statusBadge(c.status)}">${_statusLabel[c.status]}</span>
            ${c.tags.map(t => `<span class="badge badge--accent">${t}</span>`).join('')}
          </div>
        </div>
        <div class="client-profile-card__actions">
          <button class="btn btn--ghost btn--sm">✉ Email</button>
          <button class="btn btn--primary btn--sm">+ Nota</button>
        </div>
      </div>
      <div class="client-meta-grid">
        <div class="client-meta-item">
          <div class="client-meta-item__label">Contacto</div>
          <div class="client-meta-item__value">${c.contact}</div>
        </div>
        <div class="client-meta-item">
          <div class="client-meta-item__label">Email</div>
          <div class="client-meta-item__value" style="font-size:var(--text-xs)">${c.email}</div>
        </div>
        <div class="client-meta-item">
          <div class="client-meta-item__label">Cliente desde</div>
          <div class="client-meta-item__value">${c.since}</div>
        </div>
        <div class="client-meta-item">
          <div class="client-meta-item__label">Proyectos</div>
          <div class="client-meta-item__value">${c.timeline.length}</div>
        </div>
      </div>
    </div>

    <!-- BILLING -->
    <div>
      <p class="card__title" style="margin-bottom:var(--space-3)">Facturación</p>
      <div class="client-billing-grid">
        <div class="client-billing-stat" style="--billing-accent:var(--amethyst-500)">
          <div class="client-billing-stat__label">Mensual</div>
          <div class="client-billing-stat__value">${_fmtUSD(b.monthly)}</div>
          <div class="client-billing-stat__sub">${b.currency} / mes</div>
        </div>
        <div class="client-billing-stat" style="--billing-accent:var(--success)">
          <div class="client-billing-stat__label">Cobrado total</div>
          <div class="client-billing-stat__value">${_fmtUSD(b.paid)}</div>
          <div class="client-billing-stat__sub">Desde ${c.since}</div>
        </div>
        <div class="client-billing-stat" style="--billing-accent:${b.outstanding > 0 ? 'var(--danger)' : 'var(--success)'}">
          <div class="client-billing-stat__label">Pendiente</div>
          <div class="client-billing-stat__value" style="color:${b.outstanding > 0 ? 'var(--danger)' : 'var(--success)'}">${_fmtUSD(b.outstanding)}</div>
          <div class="client-billing-stat__sub">${b.outstanding > 0 ? 'Por cobrar' : 'Al día ✓'}</div>
        </div>
      </div>
    </div>

    <!-- TIMELINE -->
    <div class="card">
      <div class="card__header">
        <span class="card__title">Timeline de Proyectos</span>
        <button class="btn btn--ghost btn--sm">+ Hito</button>
      </div>
      <div class="client-timeline">
        ${c.timeline.map(t => `
        <div class="client-timeline-item">
          <span class="client-timeline-item__dot" style="background:${t.color}"></span>
          <div class="client-timeline-item__body">
            <div class="client-timeline-item__title">${t.title}</div>
            <div class="client-timeline-item__meta">${t.date}</div>
            <div class="client-timeline-item__badge">
              <span class="badge ${t.status === 'completed' ? 'badge--success' : t.status === 'review' ? 'badge--warning' : t.status === 'active' ? 'badge--info' : 'badge--accent'}">
                ${{ completed:'Completado', review:'En revisión', active:'En curso', pending:'Pendiente' }[t.status]}
              </span>
            </div>
          </div>
        </div>`).join('')}
      </div>
    </div>

    <!-- DOCS DROPZONE -->
    <div class="client-dropzone" id="cl-dropzone-card">
      <div class="card__header">
        <span class="card__title">Documentos & Links</span>
        <button class="btn btn--ghost btn--sm" id="cl-add-link-btn">+ Link</button>
      </div>
      <div class="client-dropzone__area" id="cl-drop-area">
        <div class="client-dropzone__icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <p class="client-dropzone__label">Arrastrá archivos aquí o <span style="color:var(--amethyst-400);cursor:pointer">seleccioná</span></p>
        <p class="client-dropzone__sub">PDF, DOC, PNG — máx. 20 MB</p>
        <input type="file" id="cl-file-input" style="display:none" multiple />
      </div>
      <div class="client-docs-list" id="cl-docs-list">
        ${c.docs.map(d => _docItemHTML(d)).join('')}
      </div>
    </div>`;

  _bindDropzone(c);
}

function _docItemHTML(d) {
  return `
    <div class="client-doc-item">
      <div class="client-doc-item__icon ${_docIconClass(d.type)}">${_docIconLabel(d.type)}</div>
      <div class="client-doc-item__info">
        <div class="client-doc-item__name">${d.name}</div>
        <div class="client-doc-item__meta">${d.size} · ${d.date}</div>
      </div>
      <button class="client-doc-item__action" aria-label="Abrir">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
          <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
        </svg>
      </button>
    </div>`;
}

/* ── DROPZONE LOGIC ─────────────────────────────────────── */
function _bindDropzone(client) {
  const area  = document.getElementById('cl-drop-area');
  const input = document.getElementById('cl-file-input');
  const list  = document.getElementById('cl-docs-list');
  if (!area || !input || !list) return;

  const addFile = (file) => {
    const mock = { name: file.name, type: file.name.endsWith('.pdf') ? 'pdf' : 'doc', size: `${(file.size / 1024).toFixed(0)} KB`, date: new Date().toLocaleDateString('es-AR') };
    list.insertAdjacentHTML('afterbegin', _docItemHTML(mock));
  };

  area.addEventListener('dragover', e => { e.preventDefault(); area.classList.add('drag-over'); });
  area.addEventListener('dragleave', () => area.classList.remove('drag-over'));
  area.addEventListener('drop', e => {
    e.preventDefault(); area.classList.remove('drag-over');
    [...e.dataTransfer.files].forEach(addFile);
  });
  area.addEventListener('click', () => input.click());
  input.addEventListener('change', () => { [...input.files].forEach(addFile); input.value = ''; });
}

/* ── SELECT ─────────────────────────────────────────────── */
function _selectClient(id) {
  _selectedId = id;
  _renderList(_filtered);
  _renderDetail(CLIENTS_DB.find(c => c.id === id) ?? null);
}

/* ── SEARCH ─────────────────────────────────────────────── */
function _bindSearch() {
  const input = document.getElementById('cl-search');
  if (!input) return;
  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();
    _filtered = q ? CLIENTS_DB.filter(c => c.name.toLowerCase().includes(q) || c.type.toLowerCase().includes(q)) : [...CLIENTS_DB];
    _renderList(_filtered);
  });
}

/* ── TEMPLATE ─────────────────────────────────────────────── */
function _buildTemplate() {
  return `
<div class="clients-shell">
  <aside class="clients-sidebar">
    <div class="clients-sidebar__head">
      <div class="clients-sidebar__title">Clientes <span class="badge badge--accent" style="margin-left:6px">${CLIENTS_DB.length}</span></div>
      <div class="clients-search">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input id="cl-search" type="search" placeholder="Buscar cliente..." />
      </div>
    </div>
    <div id="cl-list" class="clients-list"></div>
  </aside>
  <div id="cl-detail" class="clients-detail"></div>
</div>`;
}

/* ── INIT ─────────────────────────────────────────────────── */
export async function init() {
  if (_initialized) return;
  _initialized = true;
  const view = document.getElementById('view-clients');
  if (!view) return;
  view.innerHTML = _buildTemplate();
  _renderList(_filtered);
  _renderDetail(null);
  _bindSearch();
  // Auto-select first client
  _selectClient(CLIENTS_DB[0].id);
}
