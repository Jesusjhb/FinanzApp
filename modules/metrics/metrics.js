/**
 * JEX Command Center — Module: Metrics
 * Rendimiento filtrable D/S/M/A + Gráfico de dona por cliente (Chart.js)
 */

'use strict';

/* ── MOCK DATA ─────────────────────────────────────────── */

const PALETTE = [
  '#9333EA', '#E91E8C', '#C084FC', '#F472B6',
  '#7C3AED', '#DB2777', '#A855F7', '#EC4899',
];

const CLIENTS = [
  { id: 1, name: 'Nebula Studio',  initials: 'NS' },
  { id: 2, name: 'Apex Digital',   initials: 'AD' },
  { id: 3, name: 'Volta Media',    initials: 'VM' },
  { id: 4, name: 'Kore Labs',      initials: 'KL' },
  { id: 5, name: 'Drift Agency',   initials: 'DA' },
  { id: 6, name: 'Sync Creative',  initials: 'SC' },
];

const MOCK_DB = {
  D: {
    kpi: { tasks: 4,   revenue: 1200,  hours: 6.5,  clients: 3 },
    kpiDelta: { tasks: '+2', revenue: '+8%', hours: '+1.5', clients: '0' },
    kpiDir:   { tasks: 'up', revenue: 'up', hours: 'up', clients: null },
    volume: [12, 22, 8, 15, 5, 9],
  },
  S: {
    kpi: { tasks: 18,  revenue: 5800,  hours: 38,   clients: 5 },
    kpiDelta: { tasks: '+5', revenue: '+12%', hours: '+4', clients: '+1' },
    kpiDir:   { tasks: 'up', revenue: 'up', hours: 'up', clients: 'up' },
    volume: [42, 65, 31, 58, 19, 28],
  },
  M: {
    kpi: { tasks: 63,  revenue: 22400, hours: 148,  clients: 6 },
    kpiDelta: { tasks: '+11', revenue: '+18%', hours: '+22', clients: '+2' },
    kpiDir:   { tasks: 'up', revenue: 'up', hours: 'up', clients: 'up' },
    volume: [180, 240, 95, 210, 70, 110],
  },
  A: {
    kpi: { tasks: 412, revenue: 187000, hours: 1840, clients: 6 },
    kpiDelta: { tasks: '+84', revenue: '+31%', hours: '+210', clients: '+3' },
    kpiDir:   { tasks: 'up', revenue: 'up', hours: 'up', clients: 'up' },
    volume: [1200, 1850, 620, 1430, 480, 780],
  },
};

/* ── SIMULATE CLICKUP API FETCH ─────────────────────────
   Simulates network latency (300–900ms) + occasional error
────────────────────────────────────────────────────────── */
async function mock_fetchClickUpData(period) {
  const delay = 300 + Math.random() * 600;
  await new Promise(r => setTimeout(r, delay));

  // Simulate 5% error rate for realistic UX testing
  if (Math.random() < 0.05) throw new Error('ClickUp API timeout (simulated)');

  return structuredClone(MOCK_DB[period] ?? MOCK_DB['S']);
}

/* ── STATE ─────────────────────────────────────────────── */
let _period      = 'S';
let _chart       = null;
let _initialized = false;

/* ── HELPERS ───────────────────────────────────────────── */
const _fmtUSD = n => n >= 1000
  ? `$${(n / 1000).toFixed(1)}k`
  : `$${n}`;

const _fmtNum = n => n >= 1000
  ? `${(n / 1000).toFixed(1)}k`
  : String(n);

const _setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

function _setApiStatus(state) {
  const dot   = document.getElementById('mx-api-dot');
  const label = document.getElementById('mx-api-label');
  if (!dot || !label) return;
  dot.className = 'metrics-api-status__dot';
  const map = {
    loading: ['metrics-api-status__dot--loading', 'Cargando...'],
    ok:      ['metrics-api-status__dot--ok',      'ClickUp: OK'],
    error:   ['metrics-api-status__dot--error',   'ClickUp: Error'],
    idle:    ['',                                  'ClickUp: simulado'],
  };
  const [cls, text] = map[state] ?? map.idle;
  if (cls) dot.classList.add(cls);
  label.textContent = text;
}

/* ── RENDER ─────────────────────────────────────────────── */

function _renderKPIs(data) {
  const { kpi, kpiDelta, kpiDir } = data;

  const kpis = [
    { id: 'mx-kpi-tasks',   label: 'Tareas Completadas', value: _fmtNum(kpi.tasks),   delta: kpiDelta.tasks,   dir: kpiDir.tasks,   accent: 'var(--amethyst-500)' },
    { id: 'mx-kpi-revenue', label: 'Ingresos',           value: _fmtUSD(kpi.revenue), delta: kpiDelta.revenue, dir: kpiDir.revenue, accent: 'var(--magenta-500)' },
    { id: 'mx-kpi-hours',   label: 'Horas Trabajadas',   value: `${kpi.hours}h`,      delta: kpiDelta.hours,   dir: kpiDir.hours,   accent: 'var(--amethyst-400)' },
    { id: 'mx-kpi-clients', label: 'Clientes Activos',   value: kpi.clients,          delta: kpiDelta.clients, dir: kpiDir.clients, accent: 'var(--magenta-400)' },
  ];

  const row = document.getElementById('mx-kpi-row');
  if (!row) return;

  row.innerHTML = kpis.map(k => `
    <div class="metrics-kpi" style="--kpi-accent:${k.accent}">
      <div class="metrics-kpi__label">${k.label}</div>
      <div class="metrics-kpi__value" id="${k.id}">${k.value}</div>
      ${k.dir ? `
        <div class="metrics-kpi__delta metrics-kpi__delta--${k.dir}">
          ${k.dir === 'up' ? '▲' : '▼'} ${k.delta}
        </div>` : ''}
    </div>`).join('');
}

function _renderBreakdown(volume) {
  const total = volume.reduce((a, b) => a + b, 0);
  const list  = document.getElementById('mx-breakdown-list');
  if (!list) return;

  list.innerHTML = CLIENTS.map((c, i) => {
    const pct = total ? Math.round((volume[i] / total) * 100) : 0;
    return `
    <div class="metrics-client-row">
      <div class="metrics-client-row__avatar"
           style="background:${PALETTE[i]}22;color:${PALETTE[i]};border:1px solid ${PALETTE[i]}44">
        ${c.initials}
      </div>
      <div class="metrics-client-row__info">
        <span class="metrics-client-row__name">${c.name}</span>
        <div class="metrics-client-row__bar-wrap">
          <div class="metrics-client-row__bar"
               style="width:${pct}%;background:${PALETTE[i]}"></div>
        </div>
      </div>
      <span class="metrics-client-row__tasks">${volume[i]} / ${pct}%</span>
    </div>`;
  }).join('');
}

async function _loadChartJS() {
  if (window.Chart) return window.Chart;
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';
    s.onload  = () => resolve(window.Chart);
    s.onerror = () => reject(new Error('Chart.js load failed'));
    document.head.appendChild(s);
  });
}

async function _renderDonut(volume) {
  const Chart  = await _loadChartJS();
  const canvas = document.getElementById('mx-donut-canvas');
  if (!canvas) return;

  const total  = volume.reduce((a, b) => a + b, 0);
  const labels = CLIENTS.map(c => c.name);

  // Update center overlay
  _setText('mx-chart-total', _fmtNum(total));

  // Destroy previous instance
  if (_chart) { _chart.destroy(); _chart = null; }

  // Hide skeleton, show canvas
  const skeleton = document.getElementById('mx-chart-skeleton');
  if (skeleton) skeleton.style.display = 'none';
  canvas.style.display = 'block';

  _chart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data: volume,
        backgroundColor: PALETTE.slice(0, volume.length).map(c => c + 'CC'),
        borderColor:     PALETTE.slice(0, volume.length),
        borderWidth: 2,
        hoverBorderWidth: 3,
        hoverOffset: 8,
      }],
    },
    options: {
      cutout: '72%',
      responsive: true,
      maintainAspectRatio: false,
      animation: { animateRotate: true, duration: 700, easing: 'easeInOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#18181D',
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          titleColor: '#F0F0F5',
          bodyColor: '#9090A8',
          padding: 12,
          callbacks: {
            label: ctx => {
              const pct = total ? Math.round((ctx.raw / total) * 100) : 0;
              return `  ${ctx.raw} tareas (${pct}%)`;
            },
          },
        },
      },
    },
  });

  _renderLegend(volume, total);
}

function _renderLegend(volume, total) {
  const container = document.getElementById('mx-donut-legend');
  if (!container) return;
  container.innerHTML = CLIENTS.map((c, i) => {
    const pct = total ? Math.round((volume[i] / total) * 100) : 0;
    return `
    <div class="metrics-legend-item">
      <span class="metrics-legend-item__swatch" style="background:${PALETTE[i]}"></span>
      <span class="metrics-legend-item__name">${c.name}</span>
      <span class="metrics-legend-item__pct">${pct}%</span>
    </div>`;
  }).join('');
}

/* ── PERIOD SWITCH ─────────────────────────────────────── */
async function _switchPeriod(period) {
  _period = period;

  document.querySelectorAll('.mx-period-pill').forEach(p =>
    p.classList.toggle('active', p.dataset.period === period)
  );

  _setApiStatus('loading');
  try {
    const data = await mock_fetchClickUpData(period);
    _renderKPIs(data);
    await _renderDonut(data.volume);
    _renderBreakdown(data.volume);
    _setApiStatus('ok');
  } catch (err) {
    _setApiStatus('error');
    console.warn('[JEX Metrics]', err.message);
  }
}

/* ── TEMPLATE ──────────────────────────────────────────── */
function _buildTemplate() {
  const pills = ['D','S','M','A'].map(p =>
    `<span class="filter-pill mx-period-pill${p === _period ? ' active' : ''}" data-period="${p}">${p}</span>`
  ).join('');

  return `
<div class="metrics-header">
  <div>
    <h2 class="metrics-header__title">Métricas</h2>
    <p class="metrics-header__sub">Rendimiento de la agencia — integración ClickUp</p>
  </div>
  <div class="metrics-header__controls">
    <div class="metrics-api-status">
      <span id="mx-api-dot" class="metrics-api-status__dot"></span>
      <span id="mx-api-label">ClickUp: simulado</span>
    </div>
    <div class="filter-pills">${pills}</div>
  </div>
</div>

<!-- KPI ROW -->
<div id="mx-kpi-row" class="metrics-kpi-row"></div>

<!-- MAIN GRID -->
<div class="metrics-main">

  <!-- DONUT CARD -->
  <div class="metrics-chart-card">
    <div class="metrics-chart-card__header">
      <span class="card__title">Volumen por Cliente</span>
      <span class="badge badge--accent">Tareas totales</span>
    </div>

    <div class="metrics-chart-wrap">
      <div id="mx-chart-skeleton" class="metrics-chart-skeleton skeleton"></div>
      <canvas id="mx-donut-canvas" style="display:none" width="260" height="260"></canvas>
      <div class="metrics-chart-center">
        <span id="mx-chart-total" class="metrics-chart-center__val">—</span>
        <span class="metrics-chart-center__label">tareas</span>
      </div>
    </div>

    <div id="mx-donut-legend" class="metrics-chart-legend"></div>
  </div>

  <!-- BREAKDOWN CARD -->
  <div class="metrics-breakdown-card">
    <div class="metrics-breakdown-card__header">
      <span class="card__title">Ranking Clientes</span>
      <span class="badge badge--magenta" id="mx-period-label">Esta semana</span>
    </div>
    <div id="mx-breakdown-list"></div>
  </div>

</div>`;
}

/* ── INIT ──────────────────────────────────────────────── */
export async function init() {
  if (_initialized) return;
  _initialized = true;

  const view = document.getElementById('view-metrics');
  if (!view) return;

  view.innerHTML = _buildTemplate();

  // Bind period pills
  document.querySelectorAll('.mx-period-pill').forEach(pill =>
    pill.addEventListener('click', () => _switchPeriod(pill.dataset.period))
  );

  // Initial load
  await _switchPeriod(_period);
}
