/**
 * ═══════════════════════════════════════════════════════════
 *  JEX COMMAND CENTER — app.js
 *  Core: Navigation Engine | Module Loader | Persistence
 * ═══════════════════════════════════════════════════════════
 */

'use strict';

/* ──────────────────────────────────────────
   MODULE REGISTRY
   Each entry declares id, label, route and
   lazy-loadable init function reference.
────────────────────────────────────────── */
const MODULE_REGISTRY = {
  home:          { id: 'home',          label: 'Dashboard',       breadcrumb: 'JEX / Home' },
  metrics:       { id: 'metrics',       label: 'Métricas',        breadcrumb: 'JEX / Métricas' },
  clients:       { id: 'clients',       label: 'Clientes',        breadcrumb: 'JEX / Clientes' },
  history:       { id: 'history',       label: 'Historial',       breadcrumb: 'JEX / Historial' },
  finances:      { id: 'finances',      label: 'Finanzas',        breadcrumb: 'JEX / Finanzas' },
  calendar:      { id: 'calendar',      label: 'Calendario',      breadcrumb: 'JEX / Calendario' },
  notifications: { id: 'notifications', label: 'Notificaciones',  breadcrumb: 'JEX / Notificaciones' },
  agents:        { id: 'agents',        label: 'Agentes IA',      breadcrumb: 'JEX / Agentes IA' },
  admin:         { id: 'admin',         label: 'Admin',           breadcrumb: 'JEX / Admin' },
};

/* ──────────────────────────────────────────
   PERSISTENCE LAYER
   Dual-mode: IndexedDB primary, LocalStorage fallback
────────────────────────────────────────── */
const DB_NAME    = 'jex_command_center';
const DB_VERSION = 1;

const Storage = (() => {

  let _db = null;

  /**
   * Open (or create) the IndexedDB database.
   * @returns {Promise<IDBDatabase>}
   */
  async function openDB() {
    if (_db) return _db;

    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (e) => {
        const db = e.target.result;

        // Store for app-level settings & state
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
        // Clients data
        if (!db.objectStoreNames.contains('clients')) {
          const cs = db.createObjectStore('clients', { keyPath: 'id', autoIncrement: true });
          cs.createIndex('name', 'name', { unique: false });
        }
        // History log
        if (!db.objectStoreNames.contains('history')) {
          const hs = db.createObjectStore('history', { keyPath: 'id', autoIncrement: true });
          hs.createIndex('clientId', 'clientId', { unique: false });
          hs.createIndex('date', 'date', { unique: false });
        }
        // Finance transactions
        if (!db.objectStoreNames.contains('finances')) {
          const fs = db.createObjectStore('finances', { keyPath: 'id', autoIncrement: true });
          fs.createIndex('type', 'type', { unique: false });
          fs.createIndex('date', 'date', { unique: false });
        }
        // Tasks (Home + Calendar)
        if (!db.objectStoreNames.contains('tasks')) {
          const ts = db.createObjectStore('tasks', { keyPath: 'id', autoIncrement: true });
          ts.createIndex('status', 'status', { unique: false });
          ts.createIndex('dueDate', 'dueDate', { unique: false });
        }
        // Notifications
        if (!db.objectStoreNames.contains('notifications')) {
          const ns = db.createObjectStore('notifications', { keyPath: 'id', autoIncrement: true });
          ns.createIndex('read', 'read', { unique: false });
          ns.createIndex('date', 'date', { unique: false });
        }
      };

      req.onsuccess = (e) => {
        _db = e.target.result;
        resolve(_db);
      };

      req.onerror = (e) => {
        console.warn('[JEX Storage] IndexedDB unavailable, using LocalStorage fallback', e);
        reject(e);
      };
    });
  }

  /**
   * Generic set — writes to a given store.
   * @param {string} storeName
   * @param {object} value
   */
  async function set(storeName, value) {
    try {
      const db   = await openDB();
      const tx   = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      return new Promise((resolve, reject) => {
        const req = store.put(value);
        req.onsuccess = () => resolve(req.result);
        req.onerror   = () => reject(req.error);
      });
    } catch {
      // LocalStorage fallback
      const key = `jex_${storeName}_${value.key || value.id || Date.now()}`;
      localStorage.setItem(key, JSON.stringify(value));
    }
  }

  /**
   * Generic get — reads from a given store by key.
   * @param {string} storeName
   * @param {any} key
   */
  async function get(storeName, key) {
    try {
      const db    = await openDB();
      const tx    = db.transaction(storeName, 'readonly');
      const store  = tx.objectStore(storeName);
      return new Promise((resolve, reject) => {
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror   = () => reject(req.error);
      });
    } catch {
      const lsKey = `jex_${storeName}_${key}`;
      const val   = localStorage.getItem(lsKey);
      return val ? JSON.parse(val) : null;
    }
  }

  /**
   * Get all records from a store.
   * @param {string} storeName
   */
  async function getAll(storeName) {
    try {
      const db    = await openDB();
      const tx    = db.transaction(storeName, 'readonly');
      const store  = tx.objectStore(storeName);
      return new Promise((resolve, reject) => {
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror   = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  /**
   * Delete a record by key.
   * @param {string} storeName
   * @param {any} key
   */
  async function remove(storeName, key) {
    try {
      const db    = await openDB();
      const tx    = db.transaction(storeName, 'readwrite');
      const store  = tx.objectStore(storeName);
      return new Promise((resolve, reject) => {
        const req = store.delete(key);
        req.onsuccess = () => resolve();
        req.onerror   = () => reject(req.error);
      });
    } catch {
      const lsKey = `jex_${storeName}_${key}`;
      localStorage.removeItem(lsKey);
    }
  }

  /**
   * Settings shortcut — save a key/value pair.
   * @param {string} key
   * @param {any} value
   */
  async function saveSetting(key, value) {
    return set('settings', { key, value, updatedAt: Date.now() });
  }

  /**
   * Settings shortcut — retrieve a value by key.
   * @param {string} key
   * @param {any} defaultValue
   */
  async function getSetting(key, defaultValue = null) {
    const record = await get('settings', key);
    return record ? record.value : defaultValue;
  }

  return { openDB, set, get, getAll, remove, saveSetting, getSetting };
})();


/* ──────────────────────────────────────────
   NAVIGATION ENGINE
────────────────────────────────────────── */
const Router = (() => {

  let _currentModule = null;       // null = nothing loaded yet
  const _moduleCache  = new Map(); // cache initialized module instances

  /** Elements */
  const $pageTitle      = document.getElementById('page-title');
  const $pageBreadcrumb = document.getElementById('page-breadcrumb');
  const $navLinks       = document.querySelectorAll('.sidebar__nav-link[data-module]');
  const $views          = document.querySelectorAll('.module-view');

  /**
   * Navigate to a module by id.
   * @param {string} moduleId
   */
  async function navigateTo(moduleId) {
    if (!MODULE_REGISTRY[moduleId]) {
      console.warn(`[JEX Router] Unknown module: "${moduleId}"`);
      return;
    }

    if (moduleId === _currentModule) return;

    _currentModule = moduleId;
    const meta = MODULE_REGISTRY[moduleId];

    // Update topbar
    if ($pageTitle)      $pageTitle.textContent      = meta.label;
    if ($pageBreadcrumb) $pageBreadcrumb.textContent  = meta.breadcrumb;

    // Swap active nav link
    $navLinks.forEach(link => {
      const isActive = link.dataset.module === moduleId;
      link.classList.toggle('active', isActive);
      link.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    // Swap active view + trigger float-in animation
    $views.forEach(view => {
      const isActive = view.dataset.module === moduleId;
      view.classList.toggle('active', isActive);
      if (isActive) {
        view.classList.remove('view-animate');
        void view.offsetWidth; // reflow to restart animation
        view.classList.add('view-animate');
      }
    });

    // Persist last active module
    await Storage.saveSetting('lastModule', moduleId);

    // Emit event for module to self-initialize
    document.dispatchEvent(new CustomEvent('jex:navigate', {
      detail: { moduleId, meta }
    }));

    // Lazy init module if not cached
    await _initModule(moduleId);
  }

  /**
   * Dynamically import and initialize a module.
   * @param {string} moduleId
   */
  async function _initModule(moduleId) {
    if (_moduleCache.has(moduleId)) return;

    const $view = document.getElementById(`view-${moduleId}`);

    // Show spinner only if view is empty
    if ($view && !$view.children.length) {
      $view.innerHTML = `<div class="jex-spinner" aria-label="Cargando…">
        <div class="jex-spinner__ring"></div>
      </div>`;
    }

    try {
      const mod = await import(`./modules/${moduleId}/${moduleId}.js`);
      if (typeof mod.init === 'function') {
        await mod.init();
      }
      _moduleCache.set(moduleId, mod);
    } catch (err) {
      _renderPlaceholder(moduleId);
    }
  }

  /**
   * Render a placeholder UI for unbuilt modules.
   * @param {string} moduleId
   */
  function _renderPlaceholder(moduleId) {
    const $view = document.getElementById(`view-${moduleId}`);
    if (!$view || $view.children.length > 0) return;

    const meta = MODULE_REGISTRY[moduleId];
    $view.innerHTML = `
      <div class="module-placeholder">
        <div class="module-placeholder__icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <rect x="3" y="3" width="18" height="18" rx="4"/>
            <path d="M8 12h8M12 8v8"/>
          </svg>
        </div>
        <p class="module-placeholder__title">${meta.label}</p>
        <p class="module-placeholder__sub">Módulo pendiente de construcción</p>
      </div>
    `;
  }

  /**
   * Bind click listeners to nav links.
   */
  function _bindNavLinks() {
    $navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const moduleId = link.dataset.module;
        if (moduleId) navigateTo(moduleId);
      });
    });
  }

  /**
   * Restore last visited module from storage.
   */
  async function restoreSession() {
    const last = await Storage.getSetting('lastModule', 'home');
    await navigateTo(last);
  }

  return { navigateTo, restoreSession, _bindNavLinks };
})();


/* ──────────────────────────────────────────
   GLOBAL EVENT BUS
   Lightweight pub/sub for cross-module comms.
────────────────────────────────────────── */
const EventBus = (() => {
  const _listeners = {};

  function on(event, callback) {
    if (!_listeners[event]) _listeners[event] = [];
    _listeners[event].push(callback);
  }

  function off(event, callback) {
    if (!_listeners[event]) return;
    _listeners[event] = _listeners[event].filter(cb => cb !== callback);
  }

  function emit(event, data) {
    (_listeners[event] || []).forEach(cb => cb(data));
  }

  return { on, off, emit };
})();


/* ──────────────────────────────────────────
   GLOBAL UTILITIES
────────────────────────────────────────── */
const Utils = {

  /**
   * Format a number as currency string.
   * @param {number} amount
   * @param {string} currency  ISO currency code
   * @param {string} locale
   */
  formatCurrency(amount, currency = 'USD', locale = 'es-AR') {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(amount);
  },

  /**
   * Format a date.
   * @param {string|Date} date
   * @param {Intl.DateTimeFormatOptions} opts
   */
  formatDate(date, opts = { dateStyle: 'medium' }) {
    return new Intl.DateTimeFormat('es-AR', opts).format(new Date(date));
  },

  /**
   * Debounce — limits function call rate.
   * @param {Function} fn
   * @param {number} delay ms
   */
  debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  /**
   * Generate a random UUID-like string (client-side only).
   */
  uuid() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
  },

  /**
   * Create a DOM element with attributes.
   * @param {string} tag
   * @param {object} attrs
   * @param {string} innerHTML
   */
  el(tag, attrs = {}, innerHTML = '') {
    const element = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') element.className = v;
      else element.setAttribute(k, v);
    });
    if (innerHTML) element.innerHTML = innerHTML;
    return element;
  },
};


/* ──────────────────────────────────────────
   APP CONFIG
   Global constants used across modules.
────────────────────────────────────────── */
const AppConfig = {
  version:      '1.0.0-alpha',
  appName:      'JEX Command Center',

  /* API integration stubs (populated per module) */
  apis: {
    clickup:         { enabled: false, token: null, workspaceId: null },
    googleCalendar:  { enabled: false, clientId: null },
    anthropicClaude: { enabled: false, apiKey: null },
    gemini:          { enabled: false, apiKey: null },
  },

  /* Supported currencies */
  currencies: ['USD', 'USDT', 'ETH', 'BTC', 'EUR', 'ARS'],

  /* Filter periods */
  periods: [
    { key: 'D', label: 'Día' },
    { key: 'S', label: 'Semana' },
    { key: 'M', label: 'Mes' },
    { key: 'A', label: 'Año' },
  ],
};


/* ──────────────────────────────────────────
   APP INIT
────────────────────────────────────────── */
async function bootstrap() {
  console.log(`[JEX] Booting ${AppConfig.appName} v${AppConfig.version}`);

  try {
    // 1. Open DB (ensure schema exists)
    await Storage.openDB();
    console.log('[JEX] IndexedDB ready');
  } catch {
    console.warn('[JEX] IndexedDB failed — LocalStorage fallback active');
  }

  // 2. Bind navigation
  Router._bindNavLinks();

  // 3. Restore last session
  await Router.restoreSession();

  // 4. Settings modal
  _bindSettingsModal();

  // 5. Notification dropdown
  _bindNotifDropdown();

  console.log('[JEX] Boot complete');
}

/* ──────────────────────────────────────────
   SETTINGS MODAL
────────────────────────────────────────── */
function _bindSettingsModal() {
  const modal      = document.getElementById('settings-modal');
  const inputAnth  = document.getElementById('cfg-anthropic');
  const inputGem   = document.getElementById('cfg-gemini');
  const statusEl   = document.getElementById('cfg-status');
  const settingsBtn = document.querySelector('.sidebar__settings-btn');

  const devToggle = document.getElementById('cfg-dev-mode');

  function _open() {
    inputAnth.value   = localStorage.getItem('jex_api_anthropic') || '';
    inputGem.value    = localStorage.getItem('jex_api_gemini')    || '';
    devToggle.checked = localStorage.getItem('jex_dev_mode') === '1';
    statusEl.textContent = '';
    modal.hidden = false;
    inputAnth.focus();
  }

  function _close() { modal.hidden = true; }

  function _save() {
    const a = inputAnth.value.trim();
    const g = inputGem.value.trim();
    if (a) localStorage.setItem('jex_api_anthropic', a);
    else   localStorage.removeItem('jex_api_anthropic');
    if (g) localStorage.setItem('jex_api_gemini', g);
    else   localStorage.removeItem('jex_api_gemini');
    localStorage.setItem('jex_dev_mode', devToggle.checked ? '1' : '0');
    statusEl.textContent = '✓ Guardado correctamente';
    setTimeout(_close, 900);
  }

  settingsBtn?.addEventListener('click', _open);
  document.getElementById('cfg-close-btn')?.addEventListener('click', _close);
  document.getElementById('cfg-cancel-btn')?.addEventListener('click', _close);
  document.getElementById('cfg-save-btn')?.addEventListener('click', _save);
  modal?.addEventListener('click', e => { if (e.target === modal) _close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) _close(); });
}

/* ──────────────────────────────────────────
   NOTIFICATION DROPDOWN
────────────────────────────────────────── */
function _bindNotifDropdown() {
  const trigger  = document.getElementById('notif-trigger');
  const dropdown = document.getElementById('notif-dropdown');
  if (!trigger || !dropdown) return;

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !dropdown.hidden;
    dropdown.hidden = isOpen;
    trigger.setAttribute('aria-expanded', String(!isOpen));
  });

  document.addEventListener('click', (e) => {
    if (!dropdown.hidden && !dropdown.contains(e.target) && e.target !== trigger) {
      dropdown.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('notif-clear')?.addEventListener('click', () => {
    dropdown.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  });
}

// Run on DOM ready
document.addEventListener('DOMContentLoaded', bootstrap);


/* ──────────────────────────────────────────
   EXPORTS
   Expose to module scripts via window.JEX
────────────────────────────────────────── */
window.JEX = {
  Storage,
  Router,
  EventBus,
  Utils,
  AppConfig,
  MODULE_REGISTRY,
};
