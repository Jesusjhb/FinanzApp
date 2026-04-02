/**
 * JEX — Module: Notifications
 * Mock alerts, read/unread toggle, individual & bulk delete
 */
'use strict';

/* ── MOCK DATA ─────────────────────────────────────────── */
const now = Date.now();
const T = {
  m5:  now - 5   * 60000,
  m30: now - 30  * 60000,
  h1:  now - 3600000,
  h3:  now - 3 * 3600000,
  d1:  now + 86400000,
  d2:  now + 2 * 86400000,
  d3:  now + 3 * 86400000,
};

let _items = [
  { id:1,  type:'task',   unread:true,  icon:'📋', iconBg:'#9333EA22', title:'Entrega: Rebrand Nebula Studio',      desc:'Deadline mañana a las 18:00. 3 pantallas pendientes de revisión.',        time: T.d1, tag:'urgente',   tagClass:'badge--danger'  },
  { id:2,  type:'task',   unread:true,  icon:'📋', iconBg:'#E91E8C22', title:'Call: Review campaña Meta Ads',       desc:'Reunión programada en 2 días — 09:00 hs con Apex Digital.',              time: T.d2, tag:'reunión',   tagClass:'badge--info'    },
  { id:3,  type:'task',   unread:true,  icon:'⚡', iconBg:'#F59E0B22', title:'Factura pendiente — Kore Labs',       desc:'$2,400 USD por cobrar. Vence en 3 días.',                                time: T.d3, tag:'finanzas',  tagClass:'badge--warning' },
  { id:4,  type:'update', unread:true,  icon:'🔄', iconBg:'#3B82F622', title:'ClickUp sincronizado',                desc:'12 tareas actualizadas desde el último acceso.',                         time: T.h1, tag:'sync',      tagClass:'badge--accent'  },
  { id:5,  type:'update', unread:false, icon:'✅', iconBg:'#22C55E22', title:'Entrega aprobada — Volta Media',      desc:'El cliente aprobó los wireframes v3. Listo para producción.',            time: T.h3, tag:'aprobado',  tagClass:'badge--success' },
  { id:6,  type:'update', unread:false, icon:'📎', iconBg:'#9333EA22', title:'Nuevo documento en Nebula Studio',   desc:'nebula_brief_q2.pdf subido al repositorio del cliente.',                  time: T.h3, tag:'archivo',   tagClass:'badge--draft'   },
  { id:7,  type:'task',   unread:false, icon:'📋', iconBg:'#E91E8C22', title:'Sprint review — Kore Labs',          desc:'Programado en 7 días. Preparar métricas de velocidad.',                  time: T.d3, tag:'interno',   tagClass:'badge--draft'   },
  { id:8,  type:'update', unread:false, icon:'💬', iconBg:'#3B82F622', title:'Comentario en historial de Apex',    desc:'Nota agregada: "Ajustar paleta tipográfica para mobile".',               time: T.m30,tag:'nota',      tagClass:'badge--info'    },
  { id:9,  type:'update', unread:true,  icon:'💰', iconBg:'#22C55E22', title:'Pago recibido — Nebula Studio',      desc:'$1,800 USD acreditados. Balance actualizado.',                           time: T.m5, tag:'ingreso',   tagClass:'badge--success' },
];

let _filter  = 'all'; // 'all' | 'unread'
let _initialized = false;

/* ── HELPERS ─────────────────────────────────────────────── */
function _relTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 0) {
    const d = Math.abs(diff);
    if (d < 3600000)  return `en ${Math.round(d/60000)}m`;
    if (d < 86400000) return `en ${Math.round(d/3600000)}h`;
    return `en ${Math.round(d/86400000)}d`;
  }
  if (diff < 60000)   return 'ahora';
  if (diff < 3600000) return `hace ${Math.round(diff/60000)}m`;
  if (diff < 86400000)return `hace ${Math.round(diff/3600000)}h`;
  return `hace ${Math.round(diff/86400000)}d`;
}

function _visible() {
  return _filter === 'unread' ? _items.filter(i => i.unread) : [..._items];
}

/* ── RENDER ─────────────────────────────────────────────── */
function _render() {
  const list    = document.getElementById('notif-list');
  const chip    = document.getElementById('notif-unread-count');
  const unreadN = _items.filter(i => i.unread).length;
  if (chip) chip.textContent = unreadN;

  const visible = _visible();
  if (!list) return;

  if (!visible.length) {
    list.innerHTML = `<div class="notif-empty">
      <span style="font-size:2rem">🔕</span>
      <span style="font-size:var(--text-sm)">Sin notificaciones</span>
    </div>`;
    return;
  }

  list.innerHTML = visible.map(item => `
    <div class="notif-item ${item.unread ? 'unread' : 'read'}" data-id="${item.id}">
      <div class="notif-item__icon" style="background:${item.iconBg}">${item.icon}</div>
      <div class="notif-item__body">
        <div class="notif-item__title">${item.title}</div>
        <div class="notif-item__desc">${item.desc}</div>
        <div class="notif-item__meta">
          <span class="badge ${item.tagClass}">${item.tag}</span>
          <span class="notif-item__time">${_relTime(item.time)}</span>
        </div>
      </div>
      <div class="notif-item__controls">
        <div class="notif-ctrl-btn" title="${item.unread?'Marcar leído':'Marcar no leído'}"
             data-action="toggle" data-id="${item.id}">
          ${item.unread ? '👁' : '○'}
        </div>
        <div class="notif-ctrl-btn notif-ctrl-btn--delete" title="Eliminar"
             data-action="delete" data-id="${item.id}">✕</div>
      </div>
    </div>
  `).join('');

  // Delegate events on list
  list.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = Number(btn.dataset.id);
      if (btn.dataset.action === 'toggle') _toggleRead(id);
      if (btn.dataset.action === 'delete') _deleteItem(id);
    });
  });
}

/* ── ACTIONS ─────────────────────────────────────────────── */
function _toggleRead(id) {
  const item = _items.find(i => i.id === id);
  if (item) { item.unread = !item.unread; _render(); }
}
function _deleteItem(id) {
  _items = _items.filter(i => i.id !== id);
  _render();
}
function _markAllRead() {
  _items.forEach(i => i.unread = false);
  _render();
}
function _deleteAll() {
  const visible = _visible().map(i => i.id);
  _items = _items.filter(i => !visible.includes(i.id));
  _render();
}

/* ── TEMPLATE ─────────────────────────────────────────────── */
function _buildTemplate() {
  return `
<div class="notif-header">
  <div class="notif-header__left">
    <h2 class="notif-title">Notificaciones</h2>
    <span id="notif-unread-count" class="notif-unread-chip">0</span>
  </div>
  <div class="notif-actions">
    <button class="btn btn--ghost btn--sm" id="notif-mark-all">✓ Marcar todo leído</button>
    <button class="btn btn--ghost btn--sm btn--danger" id="notif-delete-all">🗑 Limpiar</button>
  </div>
</div>

<div class="notif-tabs">
  <div class="notif-tab active" data-tab="all">Todas</div>
  <div class="notif-tab" data-tab="unread">No leídas</div>
</div>

<div id="notif-list" class="notif-list"></div>
  `;
}

/* ── INIT ─────────────────────────────────────────────────── */
export async function init() {
  if (_initialized) return;
  _initialized = true;

  const view = document.getElementById('view-notifications');
  if (!view) return;
  view.innerHTML = _buildTemplate();

  document.getElementById('notif-mark-all').addEventListener('click', _markAllRead);
  document.getElementById('notif-delete-all').addEventListener('click', _deleteAll);

  document.querySelectorAll('.notif-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.notif-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      _filter = tab.dataset.tab;
      _render();
    });
  });

  _render();
}
