/**
 * JEX Command Center — Module: Finances
 * KPI balance, transacciones, portfolio crypto/fiat, conversor de divisas
 */

'use strict';

/* ── EXCHANGE RATES (static placeholder — swap with live API) ─
   Structure ready for: async fetchRates() → { [pair]: rate }
─────────────────────────────────────────────────────────────── */
const STATIC_RATES = {
  // Base: USD
  USD:  1,
  EUR:  0.92,
  USDT: 1.00,
  BTC:  0.0000154,   // 1 USD = 0.0000154 BTC  (≈ $65,000/BTC)
  ETH:  0.000303,    // 1 USD = 0.000303  ETH  (≈ $3,300/ETH)
  ARS:  870,         // 1 USD = 870 ARS (cotización referencia)
};

// Inverse: 1 UNIT → USD
const TO_USD = Object.fromEntries(
  Object.entries(STATIC_RATES).map(([k, v]) => [k, 1 / v])
);

/**
 * Simula fetch de tasas en tiempo real.
 * Reemplazar el cuerpo con llamada a API real (e.g. CoinGecko / ExchangeRate.host).
 * @returns {Promise<typeof STATIC_RATES>}
 */
async function mock_fetchRates() {
  await new Promise(r => setTimeout(r, 200 + Math.random() * 300));
  // Add ±0.5% jitter to simulate live fluctuation
  return Object.fromEntries(
    Object.entries(STATIC_RATES).map(([k, v]) => [k, v * (1 + (Math.random() - 0.5) * 0.01)])
  );
}

/* ── MOCK DATA ──────────────────────────────────────────── */

const BALANCE = {
  total:    42380,
  income:   58200,
  expenses: 15820,
  pending:   3500,
  currency: 'USD',
};

const TRANSACTIONS = [
  { id:1,  title:'Retainer Nebula Studio',  client:'Nebula Studio', date:'2026-03-10', amount:+2800, type:'in',  category:'Retainer', currency:'USD' },
  { id:2,  title:'Suscripción Figma Teams', client:'Interno',       date:'2026-03-09', amount:-56,   type:'out', category:'Software',  currency:'USD' },
  { id:3,  title:'Pago campaña Meta Ads',   client:'Apex Digital',  date:'2026-03-08', amount:+1500, type:'in',  category:'Retainer', currency:'USD' },
  { id:4,  title:'Adobe Creative Cloud',    client:'Interno',       date:'2026-03-07', amount:-60,   type:'out', category:'Software',  currency:'USD' },
  { id:5,  title:'Proyecto UX Kore Labs',   client:'Kore Labs',     date:'2026-03-06', amount:+3500, type:'in',  category:'Proyecto', currency:'USD' },
  { id:6,  title:'Google Workspace',        client:'Interno',       date:'2026-03-05', amount:-14,   type:'out', category:'Software',  currency:'USD' },
  { id:7,  title:'Consultoría estratégica', client:'Volta Media',   date:'2026-03-03', amount:+1200, type:'in',  category:'Consultoría', currency:'USD' },
  { id:8,  title:'AWS hosting mensual',     client:'Interno',       date:'2026-03-02', amount:-42,   type:'out', category:'Hosting',  currency:'USD' },
  { id:9,  title:'Retainer Kore Labs',      client:'Kore Labs',     date:'2026-03-01', amount:+3500, type:'in',  category:'Retainer', currency:'USD' },
  { id:10, title:'Freelancer externo',      client:'Interno',       date:'2026-02-28', amount:-480,  type:'out', category:'Personal', currency:'USD' },
  { id:11, title:'Bonus proyecto landing',  client:'Nebula Studio', date:'2026-02-25', amount:+600,  type:'in',  category:'Bonus',    currency:'USD' },
  { id:12, title:'Dominio + SSL anual',     client:'Interno',       date:'2026-02-20', amount:-35,   type:'out', category:'Hosting',  currency:'USD' },
];

const PORTFOLIO = [
  { symbol:'BTC',  name:'Bitcoin',  amount:0.12,   usd:7800,  pct:'+2.3%',  dir:'up',  color:'#F7931A', bg:'rgba(247,147,26,.12)' },
  { symbol:'ETH',  name:'Ethereum', amount:1.8,    usd:5940,  pct:'-0.8%',  dir:'down', color:'#627EEA', bg:'rgba(98,126,234,.12)' },
  { symbol:'USDT', name:'Tether',   amount:4200,   usd:4200,  pct:'0.0%',   dir:null,  color:'#26A17B', bg:'rgba(38,161,123,.12)' },
  { symbol:'USD',  name:'Efectivo', amount:24440,  usd:24440, pct:null,     dir:null,  color:'#22C55E', bg:'rgba(34,197,94,.12)'  },
];

/* ── STATE ──────────────────────────────────────────────── */
let _rates       = { ...STATIC_RATES };
let _fromCcy     = 'USD';
let _toCcy       = 'BTC';
let _filterType  = '';
let _initialized = false;

/* ── HELPERS ────────────────────────────────────────────── */
const _fmtUSD = n => `$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits:2, maximumFractionDigits:2 })}`;
const _fmtCcy = (n, ccy) => {
  if (['BTC','ETH'].includes(ccy)) return `${parseFloat(n.toFixed(6))} ${ccy}`;
  if (ccy === 'ARS') return `ARS ${Math.round(n).toLocaleString('es-AR')}`;
  return `${parseFloat(n.toFixed(4))} ${ccy}`;
};
const _setText = (id, v) => { const el=document.getElementById(id); if(el) el.textContent=v; };
const _fmtDate = iso => new Date(iso).toLocaleDateString('es-AR',{day:'2-digit',month:'short'});

/* ── RENDER KPI ─────────────────────────────────────────── */
function _renderKPIs() {
  const b = BALANCE;
  document.getElementById('fn-kpi-row').innerHTML = [
    { label:'Balance Total', value:_fmtUSD(b.total),    sub:'USD disponible',   delta:'+8.4%', dir:'up',   accent:'var(--amethyst-500)' },
    { label:'Ingresos',      value:_fmtUSD(b.income),   sub:'Este mes',         delta:'+12%',  dir:'up',   accent:'var(--success)' },
    { label:'Egresos',       value:_fmtUSD(b.expenses), sub:'Este mes',         delta:'+3.1%', dir:'down', accent:'var(--danger)' },
    { label:'Por cobrar',    value:_fmtUSD(b.pending),  sub:'3 facturas abiertas', delta:null, dir:null,   accent:'var(--warning)' },
  ].map(k => `
    <div class="fin-kpi" style="--fin-accent:${k.accent}">
      <div class="fin-kpi__label">${k.label}</div>
      <div class="fin-kpi__value">${k.value}</div>
      <div class="fin-kpi__sub">${k.sub}</div>
      ${k.delta ? `<div class="fin-kpi__delta fin-kpi__delta--${k.dir}">${k.dir==='up'?'▲':'▼'} ${k.delta}</div>` : ''}
    </div>`).join('');
}

/* ── RENDER TRANSACTIONS ─────────────────────────────────── */
function _renderTransactions() {
  const rows = _filterType ? TRANSACTIONS.filter(t => t.type === _filterType) : TRANSACTIONS;
  const list = document.getElementById('fn-tx-list');
  if (!list) return;

  list.innerHTML = rows.map(t => {
    const sign = t.type === 'in' ? '+' : '−';
    return `
    <div class="fin-tx-item">
      <div class="fin-tx-icon fin-tx-icon--${t.type}">
        ${t.type === 'in' ? '↓' : '↑'}
      </div>
      <div class="fin-tx-info">
        <div class="fin-tx-title">${t.title}</div>
        <div class="fin-tx-meta">${t.client} · ${_fmtDate(t.date)} · ${t.category}</div>
      </div>
      <div class="fin-tx-amount fin-tx-amount--${t.type}">${sign}${_fmtUSD(t.amount)}</div>
    </div>`;
  }).join('');
}

/* ── RENDER PORTFOLIO ────────────────────────────────────── */
function _renderPortfolio() {
  const total = PORTFOLIO.reduce((s, p) => s + p.usd, 0);
  _setText('fn-portfolio-total', _fmtUSD(total));
  document.getElementById('fn-portfolio-list').innerHTML = PORTFOLIO.map(p => `
    <div class="fin-portfolio-item">
      <div class="fin-portfolio-icon" style="background:${p.bg};color:${p.color}">${p.symbol}</div>
      <div class="fin-portfolio-info">
        <div class="fin-portfolio-name">${p.name}</div>
        <div class="fin-portfolio-sub">${p.amount} ${p.symbol}</div>
      </div>
      <div class="fin-portfolio-val">
        <div class="fin-portfolio-usd">${_fmtUSD(p.usd)}</div>
        ${p.pct ? `<div class="fin-portfolio-pct fin-portfolio-pct--${p.dir}">${p.pct}</div>` : ''}
      </div>
    </div>`).join('');
}

/* ── CONVERTER ───────────────────────────────────────────── */
function _convert() {
  const input  = document.getElementById('fn-conv-from-val');
  const output = document.getElementById('fn-conv-to-val');
  const rate   = document.getElementById('fn-conv-rate');
  const ars    = document.getElementById('fn-conv-ars');
  if (!input || !output) return;

  const amount  = parseFloat(input.value) || 0;
  const fromUSD = amount * TO_USD[_fromCcy];
  const result  = fromUSD * _rates[_toCcy];

  output.value = ['BTC','ETH'].includes(_toCcy)
    ? result.toFixed(8)
    : result.toFixed(2);

  // Rate label
  const oneUSD  = 1 * TO_USD[_fromCcy] * _rates[_toCcy];
  if (rate) rate.textContent = `1 ${_fromCcy} = ${_fmtCcy(oneUSD, _toCcy)}`;

  // ARS equivalent
  const inARS = fromUSD * _rates['ARS'];
  if (ars) ars.textContent = `≈ ARS ${Math.round(inARS).toLocaleString('es-AR')}`;
}

async function _refreshRates() {
  const dot = document.getElementById('fn-rate-dot');
  if (dot) { dot.style.background = 'var(--warning)'; }
  try {
    _rates = await mock_fetchRates();
    if (dot) dot.style.background = 'var(--success)';
    _convert();
  } catch {
    if (dot) dot.style.background = 'var(--danger)';
  }
}

/* ── TEMPLATE ────────────────────────────────────────────── */
const CCYS = ['USD','USDT','BTC','ETH','EUR','ARS'];

function _buildTemplate() {
  const opts = CCYS.map(c => `<option value="${c}">${c}</option>`).join('');
  return `
<!-- KPI -->
<div id="fn-kpi-row" class="finances-kpi-row"></div>

<!-- GRID -->
<div class="finances-grid">

  <!-- LEFT: transactions -->
  <div class="card">
    <div class="card__header">
      <span class="card__title">Transacciones</span>
      <div class="fin-tx-controls" style="margin:0">
        <div class="filter-pills">
          <span class="filter-pill fn-type-pill active" data-type="">Todas</span>
          <span class="filter-pill fn-type-pill" data-type="in">Ingresos</span>
          <span class="filter-pill fn-type-pill" data-type="out">Egresos</span>
        </div>
      </div>
    </div>
    <div id="fn-tx-list" class="fin-tx-list"></div>
  </div>

  <!-- RIGHT: aside -->
  <div class="finances-aside">

    <!-- Portfolio -->
    <div class="card">
      <div class="card__header">
        <span class="card__title">Portfolio</span>
        <span id="fn-portfolio-total" class="stat-value" style="font-size:var(--text-base)">—</span>
      </div>
      <div id="fn-portfolio-list"></div>
    </div>

    <!-- Converter -->
    <div class="card">
      <div class="card__header">
        <span class="card__title">Conversor</span>
        <div style="display:flex;align-items:center;gap:6px;font-size:var(--text-xs);font-family:var(--font-mono);color:var(--text-tertiary)">
          <span id="fn-rate-dot" style="width:6px;height:6px;border-radius:50%;background:var(--text-disabled);display:inline-block"></span>
          En vivo
        </div>
      </div>
      <div class="fin-converter">
        <div>
          <div class="fin-conv-label">De</div>
          <div class="fin-conv-row">
            <input id="fn-conv-from-val" class="fin-conv-input" type="number" value="1" min="0" step="any" />
            <select id="fn-conv-from-ccy" class="fin-conv-select">
              ${CCYS.map(c => `<option value="${c}"${c===_fromCcy?' selected':''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="fin-conv-divider">⇅</div>

        <div>
          <div class="fin-conv-label">A</div>
          <div class="fin-conv-row">
            <input id="fn-conv-to-val" class="fin-conv-input" type="number" readonly style="opacity:.7" />
            <select id="fn-conv-to-ccy" class="fin-conv-select">
              ${CCYS.map(c => `<option value="${c}"${c===_toCcy?' selected':''}>${c}</option>`).join('')}
            </select>
          </div>
        </div>

        <div id="fn-conv-rate" class="fin-conv-rate">Cargando tasas…</div>
        <div id="fn-conv-ars"  class="fin-conv-ars">≈ ARS —</div>
      </div>
    </div>

  </div>
</div>`;
}

/* ── INIT ────────────────────────────────────────────────── */
export async function init() {
  if (_initialized) return;
  _initialized = true;

  const view = document.getElementById('view-finances');
  if (!view) return;
  view.innerHTML = _buildTemplate();

  _renderKPIs();
  _renderTransactions();
  _renderPortfolio();

  // Type filter pills
  document.querySelectorAll('.fn-type-pill').forEach(p =>
    p.addEventListener('click', () => {
      document.querySelectorAll('.fn-type-pill').forEach(x => x.classList.remove('active'));
      p.classList.add('active');
      _filterType = p.dataset.type;
      _renderTransactions();
    })
  );

  // Converter events
  document.getElementById('fn-conv-from-val')?.addEventListener('input', _convert);
  document.getElementById('fn-conv-from-ccy')?.addEventListener('change', e => { _fromCcy = e.target.value; _convert(); });
  document.getElementById('fn-conv-to-ccy')?.addEventListener('change', e => { _toCcy = e.target.value; _convert(); });

  // Load live rates then convert
  await _refreshRates();
  // Refresh every 60s
  setInterval(_refreshRates, 60_000);
}
