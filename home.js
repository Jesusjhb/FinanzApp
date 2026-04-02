/**
 * JEX Command Center — Module: Home
 * 3-column dashboard: Proyectos+Equipo | Feed comunicación | Métricas ring
 */
'use strict';

/* ── MOCK DATA ─────────────────────────────────────────── */

const MOCK_PROJECTS = [
  { id:1, name:'Rebrand Nebula Studio', client:'Nebula Studio', progress:72, color:'#FFFFFF', status:'En curso',  deadline:'Mar 20' },
  { id:2, name:'Campaña Meta Q2',       client:'Apex Digital',  progress:45, color:'#CCCCCC', status:'En curso',  deadline:'Mar 25' },
  { id:3, name:'Web Volta Media',       client:'Volta Media',   progress:62, color:'#AAAAAA', status:'En curso',  deadline:'Mar 28' },
  { id:4, name:'App UX Kore Labs',      client:'Kore Labs',     progress:28, color:'#888888', status:'Inicio',    deadline:'Abr 5'  },
];

const MOCK_TEAM = [
  { name:'Maximiliano R.', role:'Art Director',    color:'#9333EA', initials:'MR', status:'online'  },
  { name:'Valentina S.',   role:'Copywriter',      color:'#E91E8C', initials:'VS', status:'online'  },
  { name:'Nicolás F.',     role:'Dev Frontend',    color:'#3B82F6', initials:'NF', status:'busy'    },
  { name:'Camila T.',      role:'Social Media',    color:'#22C55E', initials:'CT', status:'online'  },
  { name:'Diego M.',       role:'Motion Designer', color:'#F59E0B', initials:'DM', status:'offline' },
];

const MOCK_NOTES = [
  { id:1, client:'Nebula Studio', initials:'NS', color:'#9333EA', text:'Revisar entregables de branding antes del lunes. Confirmar paleta final con Marcos.', time:'hace 12 min', tag:'Urgente',  tagType:'danger'  },
  { id:2, client:'Apex Digital',  initials:'AD', color:'#E91E8C', text:'La campaña de Meta arrancó bien. CTR 3.2%. Seguimiento de conversiones pendiente.', time:'hace 1 h',   tag:'En curso', tagType:'info'    },
  { id:3, client:'Volta Media',   initials:'VM', color:'#22C55E', text:'Solicitan propuesta para Q2. Adjuntar brief del año pasado como referencia.',         time:'ayer',       tag:'Pendiente',tagType:'warning' },
  { id:4, client:'Kore Labs',     initials:'KL', color:'#3B82F6', text:'Aprobaron el wireframe v3. Siguiente paso: prototipo interactivo en Figma.',           time:'ayer',       tag:'Aprobado', tagType:'success' },
];

const MOCK_TASKS = {
  todo: [
    { id:1, text:'Enviar propuesta de rediseño a Nebula Studio', client:'Nebula Studio', priority:'alta'  },
    { id:2, text:'Actualizar métricas de campaña en ClickUp',    client:'Apex Digital',  priority:'media' },
    { id:3, text:'Agendar call de kickoff con Volta Media',      client:'Volta Media',   priority:'alta'  },
    { id:4, text:'Crear assets para post de Instagram × 5',     client:'Kore Labs',     priority:'baja'  },
  ],
  review: [
    { id:5, text:'Landing page hero section — versión 2',  client:'Nebula Studio', priority:'alta'  },
    { id:6, text:'Copy para newsletter de Marzo',          client:'Apex Digital',  priority:'media' },
    { id:7, text:'Informe mensual de performance Q1',      client:'Volta Media',   priority:'baja'  },
  ],
};

const MOCK_METRICS = {
  D: { invoice:4200,   invoicePct:68, hours:6.5,  hoursPct:54, completed:4,   pending:6  },
  S: { invoice:18700,  invoicePct:74, hours:38,   hoursPct:79, completed:18,  pending:14 },
  M: { invoice:54000,  invoicePct:81, hours:142,  hoursPct:65, completed:63,  pending:21 },
  A: { invoice:187000, invoicePct:92, hours:1840, hoursPct:88, completed:412, pending:21 },
};

/* ── STATE ─────────────────────────────────────────────── */
let _activePeriod = 'S';
let _initialized  = false;

/* ── HELPERS ─────────────────────────────────────────────── */
const priorityMap = {
  alta:  { label:'Alta',  cls:'badge--danger'  },
  media: { label:'Media', cls:'badge--warning' },
  baja:  { label:'Baja',  cls:'badge--info'    },
};
const statusMap = {
  online:  'home-team-status--online',
  busy:    'home-team-status--busy',
  offline: 'home-team-status--offline',
};
const _fmtK   = n => n >= 1000 ? `$${(n/1000).toFixed(0)}k` : `$${n}`;
const _fmtH   = n => n >= 100  ? `${(n/1).toFixed(0)}h`     : `${n}h`;
const _setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

function _setRing(id, pct, color) {
  const el = document.getElementById(id);
  if (!el) return;
  const r    = 54;
  const circ = 2 * Math.PI * r;
  el.style.strokeDasharray  = circ;
  el.style.strokeDashoffset = circ - (Math.min(pct, 100) / 100) * circ;
  el.style.stroke           = color || 'url(#ringGradA)';
}

/* ── RENDER ─────────────────────────────────────────────── */
function _renderProjects() {
  const c = document.getElementById('home-projects-list');
  if (!c) return;
  c.innerHTML = MOCK_PROJECTS.map(p => `
    <div class="home-project-item">
      <div class="home-project-dot" style="background:${p.color}"></div>
      <div class="home-project-info">
        <div class="home-project-name">${p.name}</div>
        <div class="home-project-meta">${p.client} · ${p.deadline}</div>
        <div class="home-project-bar-wrap">
          <div class="home-project-bar" style="width:${p.progress}%;background:${p.color}"></div>
        </div>
      </div>
      <span class="badge badge--draft" style="flex-shrink:0">${p.progress}%</span>
    </div>`).join('');
  // Animate bars after paint
  requestAnimationFrame(() => {
    c.querySelectorAll('.home-project-bar').forEach((b, i) => {
      b.style.width = '0%';
      setTimeout(() => { b.style.width = MOCK_PROJECTS[i].progress + '%'; }, 100 + i * 80);
    });
  });
}

function _renderTeam() {
  const c = document.getElementById('home-team-list');
  if (!c) return;
  c.innerHTML = MOCK_TEAM.map(m => `
    <div class="home-team-member">
      <div class="home-team-avatar" style="background:${m.color}22;color:${m.color}">${m.initials}</div>
      <div class="home-team-info">
        <div class="home-team-name">${m.name}</div>
        <div class="home-team-role">${m.role}</div>
      </div>
      <span class="home-team-status ${statusMap[m.status]}"></span>
    </div>`).join('');
}

function _renderNotes() {
  const c = document.getElementById('home-notes-list');
  if (!c) return;
  c.innerHTML = MOCK_NOTES.map(n => `
    <article class="home-note" data-id="${n.id}">
      <div class="home-note__header">
        <div class="home-note__avatar" style="background:${n.color}22;color:${n.color};border-color:${n.color}44">${n.initials}</div>
        <div class="home-note__meta">
          <span class="home-note__client">${n.client}</span>
          <span class="home-note__time">${n.time}</span>
        </div>
        <span class="badge badge--${n.tagType}">${n.tag}</span>
      </div>
      <p class="home-note__text">${n.text}</p>
      <div class="home-note__actions">
        <button class="btn btn--ghost btn--sm">Responder</button>
        <button class="btn btn--ghost btn--sm">Ver más</button>
      </div>
    </article>`).join('');
}

function _renderTasks(list, containerId) {
  const c = document.getElementById(containerId);
  if (!c) return;
  if (!list.length) { c.innerHTML = `<p class="home-tasks__empty">Sin tareas ✓</p>`; return; }
  c.innerHTML = list.map(t => `
    <div class="home-task" data-id="${t.id}">
      <button class="home-task__check" aria-label="Completar" data-task-id="${t.id}">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <polyline points="2,6 5,9 10,3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <div class="home-task__body">
        <span class="home-task__text">${t.text}</span>
        <span class="home-task__client">${t.client}</span>
      </div>
      <span class="badge ${priorityMap[t.priority].cls}">${priorityMap[t.priority].label}</span>
    </div>`).join('');
  c.querySelectorAll('.home-task__check').forEach(btn =>
    btn.addEventListener('click', () => btn.closest('.home-task').classList.toggle('home-task--done'))
  );
}

function _renderMetrics(period) {
  const m = MOCK_METRICS[period];
  if (!m) return;
  _setText('hm-invoice-val',   _fmtK(m.invoice));
  _setText('hm-invoice-pct',   `${m.invoicePct}%`);
  _setText('hm-hours-val',     _fmtH(m.hours));
  _setText('hm-hours-pct',     `${m.hoursPct}%`);
  _setText('hm-completed-chip', m.completed);
  _setText('hm-pending-chip',   m.pending);
  setTimeout(() => {
    _setRing('hm-ring-invoice', m.invoicePct);
    _setRing('hm-ring-hours',   m.hoursPct, 'url(#ringGradB)');
  }, 80);
}

function _bindPeriodPills() {
  document.querySelectorAll('.home-period-pill').forEach(pill =>
    pill.addEventListener('click', () => {
      document.querySelectorAll('.home-period-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      _activePeriod = pill.dataset.period;
      _renderMetrics(_activePeriod);
    })
  );
}

function _bindTabs() {
  document.querySelectorAll('.home-tab').forEach(tab =>
    tab.addEventListener('click', () => {
      document.querySelectorAll('.home-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.home-tasks-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const t = document.getElementById(tab.dataset.target);
      if (t) t.classList.add('active');
    })
  );
}

/* ── SVG DEFS (shared gradients) ─────────────────────────── */
const SVG_DEFS = `
<svg width="0" height="0" style="display:none;position:absolute;pointer-events:none">
  <defs>
    <linearGradient id="ringGradA" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%"   stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#AAAAAA"/>
    </linearGradient>
    <linearGradient id="ringGradB" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%"   stop-color="#CCCCCC"/>
      <stop offset="100%" stop-color="#888888"/>
    </linearGradient>
  </defs>
</svg>`;

/* ── RING SVG helper ─────────────────────────────────────── */
function _ringCard(id, title, valId, pctId, subLabel, gradId) {
  const r = 54, cx = 68, cy = 68, sw = 8;
  const circ = 2 * Math.PI * r;
  return `
<div class="card home-ring-card">
  <div class="home-ring-label">${title}</div>
  <div class="home-ring-wrap" style="width:136px;height:136px">
    <svg class="home-ring-svg" viewBox="0 0 136 136" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="${cx}" cy="${cy}" r="${r}" stroke="rgba(255,255,255,.06)" stroke-width="${sw}"/>
      <circle id="${id}" cx="${cx}" cy="${cy}" r="${r}"
        stroke="${gradId}" stroke-width="${sw}" stroke-linecap="round"
        transform="rotate(-90 ${cx} ${cy})"
        style="stroke-dasharray:${circ};stroke-dashoffset:${circ};transition:stroke-dashoffset 700ms cubic-bezier(0.34,1.56,0.64,1)"/>
    </svg>
    <div class="home-ring-center">
      <span id="${valId}" class="home-ring-value">—</span>
      <span id="${pctId}" class="home-ring-sub">—</span>
      <span class="home-ring-sub" style="margin-top:1px;font-size:.55rem">${subLabel}</span>
    </div>
  </div>
</div>`;
}

/* ── TEMPLATE ─────────────────────────────────────────────── */
function _buildTemplate() {
  const pills = ['D','S','M','A'].map(p =>
    `<span class="filter-pill home-period-pill${p===_activePeriod?' active':''}" data-period="${p}">${p}</span>`
  ).join('');

  return `${SVG_DEFS}

<div class="home-header">
  <div class="home-greeting">
    <span class="home-greeting__eyebrow">Bienvenido de vuelta</span>
    <h2 class="home-greeting__title">Command Center <span class="home-greeting__accent">/ JEX</span></h2>
  </div>
  <div class="home-quick-stats">
    <div class="home-qs-chip"><span class="home-qs-chip__dot home-qs-chip__dot--green"></span><span id="hm-completed-chip">—</span> completadas</div>
    <div class="home-qs-chip"><span class="home-qs-chip__dot home-qs-chip__dot--magenta"></span><span id="hm-pending-chip">—</span> pendientes</div>
    <div style="display:flex;align-items:center;gap:8px"><span style="font-size:0.7rem;font-family:var(--font-mono);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:.08em">Período</span><div class="filter-pills">${pills}</div></div>
  </div>
</div>

<div class="home-grid">

  <!-- ── COL LEFT: Proyectos + Equipo ── -->
  <div class="module-stack">
    <div class="card">
      <div class="card__header">
        <span class="card__title">Proyectos Activos</span>
        <span class="badge badge--accent">${MOCK_PROJECTS.length}</span>
      </div>
      <div id="home-projects-list" class="home-projects-list"></div>
    </div>

    <div class="card">
      <div class="card__header">
        <span class="card__title">JEX Creative Team</span>
        <span class="badge badge--success" style="font-size:.6rem">
          ${MOCK_TEAM.filter(m=>m.status==='online').length} online
        </span>
      </div>
      <div id="home-team-list" class="home-team-list"></div>
    </div>
  </div>

  <!-- ── COL CENTRE: Comunicación ── -->
  <div class="module-stack">
    <div class="card">
      <div class="card__header">
        <span class="card__title">Centro de Comunicación</span>
        <button class="btn btn--ghost btn--sm">+ Nueva nota</button>
      </div>
      <div id="home-notes-list" class="home-notes-list"></div>
    </div>

    <div class="card">
      <div class="card__header">
        <span class="card__title">Tareas</span>
        <div class="home-task-tabs">
          <button class="home-tab active" data-target="home-tasks-todo">
            Por hacer <span class="home-tab__count">${MOCK_TASKS.todo.length}</span>
          </button>
          <button class="home-tab" data-target="home-tasks-review">
            Por revisar <span class="home-tab__count">${MOCK_TASKS.review.length}</span>
          </button>
        </div>
      </div>
      <div id="home-tasks-todo"   class="home-tasks-panel active"></div>
      <div id="home-tasks-review" class="home-tasks-panel"></div>
    </div>
  </div>

  <!-- ── COL RIGHT: Métricas ring ── -->
  <div class="module-stack">
    ${_ringCard('hm-ring-invoice', 'Amount to Invoice', 'hm-invoice-val', 'hm-invoice-pct', 'del objetivo', 'url(#ringGradA)')}
    ${_ringCard('hm-ring-hours',   'Track Time',        'hm-hours-val',   'hm-hours-pct',   'registradas',  'url(#ringGradB)')}

    <div class="card">
      <div class="card__header"><span class="card__title">Actividad</span></div>
      <div class="home-feed">
        <div class="home-feed__item"><span class="home-feed__dot home-feed__dot--success"></span><div class="home-feed__body"><span class="home-feed__text">Aprobado — <strong>Kore Labs</strong></span><span class="home-feed__time">hace 25 min</span></div></div>
        <div class="home-feed__item"><span class="home-feed__dot home-feed__dot--accent"></span><div class="home-feed__body"><span class="home-feed__text">Nueva nota — <strong>Apex Digital</strong></span><span class="home-feed__time">hace 1 h</span></div></div>
        <div class="home-feed__item"><span class="home-feed__dot home-feed__dot--warning"></span><div class="home-feed__body"><span class="home-feed__text">Tarea vencida — <strong>Volta Media</strong></span><span class="home-feed__time">hace 3 h</span></div></div>
        <div class="home-feed__item"><span class="home-feed__dot home-feed__dot--magenta"></span><div class="home-feed__body"><span class="home-feed__text">Factura emitida — <strong>Nebula Studio · $1,200 USD</strong></span><span class="home-feed__time">ayer</span></div></div>
      </div>
    </div>
  </div>

</div>`;
}

/* ── INIT ─────────────────────────────────────────────────── */
export async function init() {
  if (_initialized) return;
  _initialized = true;
  const view = document.getElementById('view-home');
  if (!view) return;
  view.innerHTML = _buildTemplate();
  _renderProjects();
  _renderTeam();
  _renderNotes();
  _renderTasks(MOCK_TASKS.todo,   'home-tasks-todo');
  _renderTasks(MOCK_TASKS.review, 'home-tasks-review');
  _bindPeriodPills();
  _bindTabs();
  _renderMetrics(_activePeriod);
}
