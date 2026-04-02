/**
 * JEX Command Center — Module: Calendar
 * Vista mensual, eventos mock, sincronización simulada Google Calendar, form validado
 */

'use strict';

/* ── MOCK EVENTS ─────────────────────────────────────────── */

const EVENT_COLORS = ['#9333EA','#E91E8C','#22C55E','#3B82F6','#F59E0B','#EF4444'];

const MOCK_EVENTS = [
  { id:1,  title:'Call Nebula Studio',       date:'2026-03-02', time:'10:00', end:'11:00', color:'#9333EA', type:'reunion' },
  { id:2,  title:'Entrega rebrand v3',        date:'2026-03-05', time:'18:00', end:'18:30', color:'#22C55E', type:'entrega' },
  { id:3,  title:'Review campaña Meta Ads',   date:'2026-03-10', time:'09:00', end:'10:00', color:'#E91E8C', type:'reunion' },
  { id:4,  title:'Informe mensual Apex',      date:'2026-03-11', time:'15:00', end:'16:00', color:'#E91E8C', type:'entrega' },
  { id:5,  title:'Kickoff UX Kore Labs',      date:'2026-03-13', time:'11:00', end:'12:00', color:'#3B82F6', type:'reunion' },
  { id:6,  title:'Pago retainer Nebula',      date:'2026-03-13', time:'09:00', end:'09:30', color:'#F59E0B', type:'pago' },
  { id:7,  title:'Wireframes v3 — deadline',  date:'2026-03-13', time:'17:00', end:'17:30', color:'#3B82F6', type:'entrega' },
  { id:8,  title:'Propuesta Volta Media',     date:'2026-03-18', time:'14:00', end:'15:00', color:'#22C55E', type:'propuesta' },
  { id:9,  title:'Sprint review Kore Labs',   date:'2026-03-20', time:'16:00', end:'17:30', color:'#3B82F6', type:'reunion' },
  { id:10, title:'Facturación Q1',            date:'2026-03-25', time:'10:00', end:'11:00', color:'#F59E0B', type:'admin' },
  { id:11, title:'Newsletter Apex Digital',   date:'2026-03-27', time:'12:00', end:'13:00', color:'#E91E8C', type:'entrega' },
  { id:12, title:'Retrospectiva de equipo',   date:'2026-03-31', time:'17:00', end:'18:00', color:'#9333EA', type:'interno' },
];

/* ── STATE ─────────────────────────────────────────────── */
let _year        = new Date().getFullYear();
let _month       = new Date().getMonth();        // 0-indexed
let _events      = [...MOCK_EVENTS];
let _selectedDay = null;
let _formColor   = EVENT_COLORS[0];
let _initialized = false;
let _nextId      = 100;

const TODAY = new Date();

/* ── HELPERS ─────────────────────────────────────────────── */
const _pad  = n => String(n).padStart(2, '0');
const _iso  = (y,m,d) => `${y}-${_pad(m+1)}-${_pad(d)}`;
const _setText = (id,v) => { const el=document.getElementById(id); if(el) el.textContent=v; };

const MONTH_NAMES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const TYPE_BADGE = {
  reunion:  'badge--info',
  entrega:  'badge--success',
  pago:     'badge--warning',
  propuesta:'badge--accent',
  admin:    'badge--draft',
  interno:  'badge--magenta',
};

/* ── SIMULATE GOOGLE CALENDAR SYNC ─────────────────────────
   Placeholder async — swap body for real gapi.client call
─────────────────────────────────────────────────────────── */
async function mock_syncGoogleCalendar() {
  const dot = document.getElementById('cal-sync-dot');
  if (dot) { dot.style.background = 'var(--warning)'; dot.style.animation = 'pulse 1s infinite'; }
  await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
  if (dot) { dot.style.background = 'var(--success)'; dot.style.animation = ''; }
  return true; // resolved events would be merged here
}

/* ── BUILD MONTH MATRIX ─────────────────────────────────── */
function _buildMatrix(year, month) {
  const first   = new Date(year, month, 1).getDay();        // 0=Sun
  const days    = new Date(year, month + 1, 0).getDate();
  // Mon-first offset
  const offset  = first === 0 ? 6 : first - 1;
  const prev    = new Date(year, month, 0).getDate();       // last day prev month

  const cells = [];
  for (let i = offset - 1; i >= 0; i--) cells.push({ day: prev - i, cur: false, dateStr: _iso(year, month-1, prev-i) });
  for (let d = 1; d <= days; d++)        cells.push({ day: d, cur: true,  dateStr: _iso(year, month, d) });
  const fill = 42 - cells.length;
  for (let d = 1; d <= fill; d++)        cells.push({ day: d, cur: false, dateStr: _iso(year, month+1, d) });
  return cells;
}

/* ── RENDER GRID ─────────────────────────────────────────── */
function _renderGrid() {
  _setText('cal-month-title', `${MONTH_NAMES[_month]} ${_year}`);

  const grid   = document.getElementById('cal-grid');
  if (!grid) return;

  const cells  = _buildMatrix(_year, _month);
  const todayStr = _iso(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());

  const byDay = {};
  _events.forEach(e => { (byDay[e.date] ??= []).push(e); });

  grid.innerHTML = cells.map(cell => {
    const isToday  = cell.dateStr === todayStr;
    const isOther  = !cell.cur;
    const isSel    = cell.dateStr === _selectedDay;
    const dayEvts  = byDay[cell.dateStr] ?? [];
    const maxShow  = 2;
    const shown    = dayEvts.slice(0, maxShow);
    const extra    = dayEvts.length - maxShow;

    const cls = [
      'cal-cell',
      isOther  ? 'other-month' : '',
      isToday  ? 'today'       : '',
      isSel    ? 'selected'    : '',
    ].filter(Boolean).join(' ');

    const pills = shown.map(e => `
      <span class="cal-event-pill" style="background:${e.color}22;color:${e.color}">
        <span style="width:5px;height:5px;border-radius:50%;background:${e.color};flex-shrink:0"></span>
        ${e.time} ${e.title}
      </span>`).join('');

    const morePill = extra > 0 ? `<span class="cal-event-more">+${extra} más</span>` : '';

    return `<div class="${cls}" data-date="${cell.dateStr}">
      <span class="cal-cell__day">${cell.day}</span>
      ${pills}${morePill}
    </div>`;
  }).join('');

  grid.querySelectorAll('.cal-cell').forEach(el =>
    el.addEventListener('click', () => _selectDay(el.dataset.date))
  );
}

/* ── SELECT DAY ─────────────────────────────────────────── */
function _selectDay(dateStr) {
  _selectedDay = dateStr;
  _renderGrid();
  _renderUpcoming();
  // Prefill date in form
  const fi = document.getElementById('cal-form-date');
  if (fi) fi.value = dateStr;
}

/* ── RENDER UPCOMING ─────────────────────────────────────── */
function _renderUpcoming() {
  const list = document.getElementById('cal-upcoming-list');
  if (!list) return;

  const now = new Date();
  const cutoff = new Date(now.getTime() + 7 * 86400000);

  const upcoming = _events
    .filter(e => { const d = new Date(e.date); return d >= now && d <= cutoff; })
    .sort((a,b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .slice(0, 6);

  if (!upcoming.length) {
    list.innerHTML = `<p style="font-size:var(--text-sm);color:var(--text-disabled);padding:var(--space-3);text-align:center">Sin eventos próximos</p>`;
    return;
  }

  list.innerHTML = upcoming.map(e => {
    const d = new Date(e.date + 'T00:00:00');
    const label = d.toLocaleDateString('es-AR', { weekday:'short', day:'numeric', month:'short' });
    return `
    <div class="cal-upcoming-item">
      <div class="cal-upcoming-strip" style="background:${e.color}"></div>
      <div class="cal-upcoming-info">
        <div class="cal-upcoming-title">${e.title}</div>
        <div class="cal-upcoming-meta">${label} · ${e.time}${e.end ? ' → '+e.end : ''}</div>
        <div class="cal-upcoming-badge">
          <span class="badge ${TYPE_BADGE[e.type] ?? 'badge--draft'}">${e.type}</span>
        </div>
      </div>
    </div>`;
  }).join('');
}

/* ── FORM VALIDATION + SAVE ─────────────────────────────── */
function _bindForm() {
  const form  = document.getElementById('cal-new-form');
  const btnSave = document.getElementById('cal-btn-save');
  if (!form || !btnSave) return;

  // Color swatches
  document.querySelectorAll('.cal-color-swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('.cal-color-swatch').forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      _formColor = sw.dataset.color;
    });
  });

  btnSave.addEventListener('click', () => {
    const title = document.getElementById('cal-form-title');
    const date  = document.getElementById('cal-form-date');
    const time  = document.getElementById('cal-form-time');
    const end   = document.getElementById('cal-form-end');

    let valid = true;

    [title, date, time].forEach(el => {
      el.classList.remove('error');
      const errEl = document.getElementById(`${el.id}-err`);
      if (errEl) errEl.textContent = '';
    });

    if (!title.value.trim()) {
      title.classList.add('error');
      const e = document.getElementById('cal-form-title-err');
      if (e) e.textContent = 'El título es obligatorio';
      valid = false;
    }
    if (!date.value) {
      date.classList.add('error');
      const e = document.getElementById('cal-form-date-err');
      if (e) e.textContent = 'Seleccioná una fecha';
      valid = false;
    }
    // STRICT: time is mandatory
    if (!time.value) {
      time.classList.add('error');
      const e = document.getElementById('cal-form-time-err');
      if (e) e.textContent = '⚠ La hora de inicio es obligatoria';
      valid = false;
    }

    if (!valid) return;

    const newEvent = {
      id:    _nextId++,
      title: title.value.trim(),
      date:  date.value,
      time:  time.value,
      end:   end.value || '',
      color: _formColor,
      type:  document.getElementById('cal-form-type')?.value || 'reunion',
    };

    _events.push(newEvent);
    _renderGrid();
    _renderUpcoming();

    // Reset form
    form.reset();
    document.querySelectorAll('.cal-color-swatch').forEach((s,i) => s.classList.toggle('active', i===0));
    _formColor = EVENT_COLORS[0];

    // Visual feedback
    btnSave.textContent = '✓ Guardado';
    setTimeout(() => { btnSave.textContent = 'Guardar Evento'; }, 1500);
  });
}

/* ── TEMPLATE ─────────────────────────────────────────────── */
function _buildTemplate() {
  const DAYS_HEADER = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  const colorSwatches = EVENT_COLORS.map((c,i) =>
    `<span class="cal-color-swatch${i===0?' active':''}" data-color="${c}" style="background:${c}" title="${c}"></span>`
  ).join('');

  return `
<div class="calendar-shell">

  <!-- LEFT: calendar -->
  <div>
    <div class="cal-header">
      <div class="cal-header__nav">
        <button class="cal-nav-btn" id="cal-prev">‹</button>
        <span id="cal-month-title" class="cal-month-title"></span>
        <button class="cal-nav-btn" id="cal-next">›</button>
        <button class="btn btn--ghost btn--sm" id="cal-today-btn">Hoy</button>
      </div>
      <div class="cal-header__right">
        <div class="cal-sync-badge">
          <span id="cal-sync-dot" class="cal-sync-dot"></span>
          Google Calendar
        </div>
        <button class="btn btn--primary btn--sm" id="cal-sync-btn">⟳ Sincronizar</button>
      </div>
    </div>

    <div class="cal-weekdays">
      ${DAYS_HEADER.map(d => `<div class="cal-weekday">${d}</div>`).join('')}
    </div>
    <div id="cal-grid" class="cal-grid"></div>
  </div>

  <!-- RIGHT: aside -->
  <div class="cal-aside">

    <!-- Upcoming -->
    <div class="card">
      <div class="card__header">
        <span class="card__title">Próximos 7 días</span>
        <span class="badge badge--accent" id="cal-upcoming-count"></span>
      </div>
      <div id="cal-upcoming-list" class="cal-upcoming-list"></div>
    </div>

    <!-- New event form -->
    <div class="card">
      <div class="card__header">
        <span class="card__title">Nueva Tarea / Evento</span>
      </div>
      <form id="cal-new-form" class="cal-form" onsubmit="return false">

        <div class="cal-form-field">
          <label class="cal-form-label" for="cal-form-title">Título<span>*</span></label>
          <input id="cal-form-title" class="cal-form-input" type="text" placeholder="Nombre del evento…" autocomplete="off" />
          <span id="cal-form-title-err" class="cal-form-error"></span>
        </div>

        <div class="cal-form-field">
          <label class="cal-form-label" for="cal-form-date">Fecha<span>*</span></label>
          <input id="cal-form-date" class="cal-form-input" type="date" />
          <span id="cal-form-date-err" class="cal-form-error"></span>
        </div>

        <div class="cal-form-field">
          <label class="cal-form-label" for="cal-form-time">Hora inicio<span>*</span></label>
          <div class="cal-time-row">
            <div>
              <input id="cal-form-time" class="cal-form-input" type="time" />
              <span id="cal-form-time-err" class="cal-form-error"></span>
            </div>
            <div>
              <input id="cal-form-end" class="cal-form-input" type="time" placeholder="Fin" />
            </div>
          </div>
        </div>

        <div class="cal-form-field">
          <label class="cal-form-label" for="cal-form-type">Tipo</label>
          <select id="cal-form-type" class="cal-form-input">
            <option value="reunion">Reunión</option>
            <option value="entrega">Entrega</option>
            <option value="pago">Pago</option>
            <option value="propuesta">Propuesta</option>
            <option value="admin">Administración</option>
            <option value="interno">Interno</option>
          </select>
        </div>

        <div class="cal-form-field">
          <label class="cal-form-label">Color</label>
          <div class="cal-color-row">${colorSwatches}</div>
        </div>

        <button id="cal-btn-save" class="btn btn--primary" style="width:100%;justify-content:center">
          Guardar Evento
        </button>

      </form>
    </div>

  </div>
</div>`;
}

/* ── INIT ─────────────────────────────────────────────────── */
export async function init() {
  if (_initialized) return;
  _initialized = true;

  const view = document.getElementById('view-calendar');
  if (!view) return;

  view.innerHTML = _buildTemplate();

  // Nav buttons
  document.getElementById('cal-prev').addEventListener('click', () => {
    _month--; if (_month < 0) { _month = 11; _year--; }
    _renderGrid();
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    _month++; if (_month > 11) { _month = 0; _year++; }
    _renderGrid();
  });
  document.getElementById('cal-today-btn').addEventListener('click', () => {
    _year = TODAY.getFullYear(); _month = TODAY.getMonth();
    _renderGrid();
  });

  // Sync button
  document.getElementById('cal-sync-btn').addEventListener('click', async () => {
    const btn = document.getElementById('cal-sync-btn');
    btn.textContent = '⟳ Sincronizando…'; btn.disabled = true;
    await mock_syncGoogleCalendar();
    btn.textContent = '✓ Sincronizado'; btn.disabled = false;
    setTimeout(() => { btn.textContent = '⟳ Sincronizar'; }, 2000);
  });

  _renderGrid();
  _renderUpcoming();
  _bindForm();

  // Upcoming count badge
  const now = new Date(), cutoff = new Date(now.getTime() + 7*86400000);
  const count = _events.filter(e => { const d=new Date(e.date); return d>=now && d<=cutoff; }).length;
  _setText('cal-upcoming-count', count);

  // Simulate initial sync
  await mock_syncGoogleCalendar();
}
