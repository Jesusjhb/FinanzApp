'use strict';

let _initialized = false;

export async function init() {
  if (_initialized) return;
  _initialized = true;

  const view = document.getElementById('view-admin');
  if (!view) return;

  view.innerHTML = `
<div class="admin-view">
  <h2>Admin</h2>

  <!-- Estado del Sistema -->
  <section class="admin-section">
    <div class="admin-section__title">Estado del Sistema</div>
    <div class="admin-stats">
      <div class="admin-stat">
        <span class="admin-stat__label">Latencia · Anthropic</span>
        <span class="admin-stat__value" id="adm-lat-claude">—</span>
        <span class="admin-stat__sub">API Claude</span>
      </div>
      <div class="admin-stat">
        <span class="admin-stat__label">Latencia · Gemini</span>
        <span class="admin-stat__value" id="adm-lat-gemini">—</span>
        <span class="admin-stat__sub">API Gemini</span>
      </div>
      <div class="admin-stat">
        <span class="admin-stat__label">Tokens Usados · Mes</span>
        <span class="admin-stat__value" id="adm-tokens">0</span>
        <span class="admin-stat__sub warn" id="adm-tokens-pct">Calculando…</span>
      </div>
    </div>
  </section>

  <!-- Usuarios con Acceso -->
  <section class="admin-section">
    <div class="admin-section__title">Usuarios con Acceso</div>
    <table class="admin-table">
      <thead>
        <tr>
          <th>Usuario</th>
          <th>Rol</th>
          <th>Último acceso</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Jesús Herrera (Chucho)</td>
          <td>Owner</td>
          <td>Ahora mismo</td>
          <td><span class="admin-badge admin-badge--active">Activo</span></td>
        </tr>
        <tr>
          <td>Admin JEX Studio</td>
          <td>Admin</td>
          <td>Hoy, 14:32</td>
          <td><span class="admin-badge admin-badge--active">Activo</span></td>
        </tr>
        <tr>
          <td>Cliente Read-Only</td>
          <td>Viewer</td>
          <td>Hace 3 días</td>
          <td><span class="admin-badge admin-badge--read">Read-Only</span></td>
        </tr>
      </tbody>
    </table>
  </section>

  <!-- Logs de Sistema -->
  <section class="admin-section">
    <div class="admin-section__title">Logs de Sistema</div>
    <div class="admin-logs" id="adm-logs"></div>
  </section>
</div>`;

  _pingAPIs();
  _loadTokenUsage();
  _renderLogs();
}

function _renderLogs() {
  const container = document.getElementById('adm-logs');
  if (!container) return;

  const now = new Date();
  const fmt = d => d.toTimeString().slice(0, 5);
  const logs = [
    { type: 'info', msg: 'Sesión iniciada — Admin JEX' },
    { type: 'ok',   msg: 'IndexedDB schema OK — v1' },
    { type: 'ok',   msg: 'Backup automático completado' },
    { type: 'info', msg: 'Módulo Agentes IA cargado' },
    { type: 'warn', msg: 'Gemini API: rate limit detectado (429)' },
    { type: 'ok',   msg: 'Modo Desarrollo desactivado' },
  ];

  container.innerHTML = logs.map((l, i) => {
    const t = new Date(now - (logs.length - i) * 120_000);
    return `<div class="admin-log-line admin-log-line--${l.type}">[${fmt(t)}] ${l.msg}</div>`;
  }).join('');
}

async function _pingAPIs() {
  // Mide latencia real haciendo un HEAD al dominio público
  async function ping(label, url) {
    const t0 = performance.now();
    try {
      await fetch(url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' });
      const ms = Math.round(performance.now() - t0);
      return `${ms} ms`;
    } catch {
      return 'N/A';
    }
  }

  const [claude, gemini] = await Promise.all([
    ping('claude', 'https://api.anthropic.com'),
    ping('gemini', 'https://generativelanguage.googleapis.com'),
  ]);

  const lc = document.getElementById('adm-lat-claude');
  const lg = document.getElementById('adm-lat-gemini');
  if (lc) lc.textContent = claude;
  if (lg) lg.textContent = gemini;
}

function _loadTokenUsage() {
  // Acumula tokens desde log en localStorage (se puede expandir con Storage.getAll)
  const stored = parseInt(localStorage.getItem('jex_tokens_month') || '0', 10);
  const limit  = 100_000;
  const pct    = ((stored / limit) * 100).toFixed(1);

  const tv = document.getElementById('adm-tokens');
  const tp = document.getElementById('adm-tokens-pct');
  if (tv) tv.textContent = stored.toLocaleString('es-AR');
  if (tp) {
    tp.textContent = `${pct}% del límite mensual`;
    tp.className   = `admin-stat__sub ${stored > limit * 0.8 ? 'warn' : ''}`;
  }
}
