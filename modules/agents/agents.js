/**
 * JEX — Module: Agents IA
 * Multi-select cards, parallel execution routing:
 *   text/script tasks → Claude API
 *   image/mockup tasks → Gemini API
 */
'use strict';

/* ── AGENT REGISTRY ────────────────────────────────────── */
// api: 'claude' | 'gemini'
const AGENTS = [
  {
    id: 'caption-writer',
    name: 'Caption Writer',
    desc: 'Genera copys y captions para redes con tono ajustable por marca.',
    icon: '✍️', iconBg: '#9333EA22',
    api: 'claude',
    endpoint: '/v1/messages', // Anthropic
    model: 'claude-opus-4-5',
  },
  {
    id: 'script-generator',
    name: 'Script Generator',
    desc: 'Escribe guiones para Reels, TikTok o YouTube con estructura gancho-cuerpo-CTA.',
    icon: '🎬', iconBg: '#7C3AED22',
    api: 'claude',
    endpoint: '/v1/messages',
    model: 'claude-opus-4-5',
  },
  {
    id: 'carousel-copy',
    name: 'Carousel Copy',
    desc: 'Genera el copy slide-a-slide para carruseles educativos o de ventas.',
    icon: '🗂️', iconBg: '#C084FC22',
    api: 'claude',
    endpoint: '/v1/messages',
    model: 'claude-opus-4-5',
  },
  {
    id: 'blog-writer',
    name: 'Blog Writer',
    desc: 'Redacta artículos SEO-ready con estructura H1/H2 y meta description.',
    icon: '📝', iconBg: '#9333EA22',
    api: 'claude',
    endpoint: '/v1/messages',
    model: 'claude-opus-4-5',
  },
  {
    id: 'email-sequence',
    name: 'Email Sequence',
    desc: 'Crea secuencias de email marketing (bienvenida, nurture, conversión).',
    icon: '📧', iconBg: '#A855F722',
    api: 'claude',
    endpoint: '/v1/messages',
    model: 'claude-opus-4-5',
  },
  {
    id: 'mockup-generator',
    name: 'Mockup Generator',
    desc: 'Genera mockups visuales y composiciones de marca para presentaciones.',
    icon: '🖼️', iconBg: '#E91E8C22',
    api: 'gemini', type: 'image',
    model: 'gemini-2.5-flash-image',
  },
  {
    id: 'ad-creative',
    name: 'Ad Creative',
    desc: 'Diseña variaciones visuales de anuncios para Meta Ads y Google Display.',
    icon: '🎨', iconBg: '#DB277722',
    api: 'gemini', type: 'image',
    model: 'gemini-2.5-flash-image',
  },
  {
    id: 'thumbnail-maker',
    name: 'Thumbnail Maker',
    desc: 'Crea thumbnails optimizados para YouTube y portadas de podcast.',
    icon: '🖼️', iconBg: '#F472B622',
    api: 'gemini', type: 'image',
    model: 'gemini-2.5-flash-image',
  },
  {
    id: 'brand-palette',
    name: 'Brand Palette',
    desc: 'Genera propuestas de paletas cromáticas y guías de estilo visual.',
    icon: '🎭', iconBg: '#EC489922',
    api: 'gemini', type: 'image',
    model: 'gemini-2.5-flash-image',
  },
];

/* ── STATE ─────────────────────────────────────────────── */
let _selected    = new Set();   // Set of agent ids
let _running     = false;
let _logLines    = [];
let _initialized = false;

/* ── HELPERS ─────────────────────────────────────────────── */
function _updateRunBtn() {
  const btn  = document.getElementById('agents-run-btn');
  const lbl  = document.getElementById('agents-selected-label');
  if (!btn) return;
  const n = _selected.size;
  btn.disabled = n === 0 || _running;
  if (lbl) lbl.textContent = n === 0 ? 'Ningún agente seleccionado' : `${n} agente${n>1?'s':''} seleccionado${n>1?'s':''}`;
}

function _appendLog(text, cls = '') {
  _logLines.push({ text, cls });
  const container = document.getElementById('agents-log-lines');
  if (!container) return;
  const line = document.createElement('div');
  line.className = `agents-log__line ${cls ? 'agents-log__line--'+cls : ''}`.trim();
  line.textContent = text;
  container.appendChild(line);
  container.scrollTop = container.scrollHeight;
}

/* ── API KEY HELPERS ──────────────────────────────────── */
function _getKeys() {
  return {
    anthropic: localStorage.getItem('jex_api_anthropic') || '',
    gemini:    localStorage.getItem('jex_api_gemini')    || '',
  };
}

function _isDevMode() {
  return localStorage.getItem('jex_dev_mode') === '1';
}

/* ── MOCK (Dev Mode) ─────────────────────────────────── */
async function _mockCall(agent) {
  await new Promise(r => setTimeout(r, 2000));
  if (agent.type === 'image') {
    const seed = Math.floor(Math.random() * 1000);
    const imgRes = await fetch(`https://picsum.photos/seed/${seed}/400/225`);
    const blob   = await imgRes.blob();
    const b64    = await new Promise(res => {
      const reader = new FileReader();
      reader.onloadend = () => res(reader.result.split(',')[1]);
      reader.readAsDataURL(blob);
    });
    return { id: agent.id, status: 'success', tokens: 0, imageB64: b64, mimeType: 'image/jpeg' };
  }
  return { id: agent.id, status: 'success', tokens: 142, content: '[Dev Mode] Respuesta simulada.' };
}

/* ── REAL API CALLS ───────────────────────────────────── */
async function _callClaude(agent, prompt) {
  const { anthropic } = _getKeys();
  if (!anthropic) throw new Error('Anthropic API Key no configurada. Ve a Configuración.');

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type':         'application/json',
      'x-api-key':            anthropic,
      'anthropic-version':    '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model:      agent.model,
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt || `Ejecuta el agente: ${agent.name}. ${agent.desc}` }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Claude API error ${res.status}`);
  }

  const data = await res.json();
  const tokens = (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0);
  return { id: agent.id, status: 'success', tokens, content: data.content?.[0]?.text || '' };
}

async function _callGemini(agent, prompt) {
  const { gemini } = _getKeys();
  if (!gemini) throw new Error('Gemini API Key no configurada. Ve a Configuración.');

  if (agent.type === 'image') {
    // ── Gemini image generation — generateContent ──────────
    const imagePrompt = _buildImagePrompt(agent, prompt);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${agent.model}:generateContent?key=${gemini}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: imagePrompt }] }],
        generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      if (res.status === 429) {
        _appendLog(`⚠️ Cuota excedida en ${agent.name}. Esperando 60 segundos para reintentar…`, 'error');
        await new Promise(r => setTimeout(r, 60_000));
        return _callGemini(agent, prompt); // un reintento
      }
      throw new Error(err?.error?.message || `Gemini image API error ${res.status}`);
    }

    const data = await res.json();
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const imgPart = parts.find(p => p.inlineData?.mimeType?.startsWith('image/'));
    if (!imgPart) throw new Error('El modelo no retornó imagen. Intenta con un prompt más descriptivo.');
    return {
      id: agent.id, status: 'success', tokens: data.usageMetadata?.totalTokenCount || 0,
      imageB64: imgPart.inlineData.data,
      mimeType: imgPart.inlineData.mimeType,
    };

  } else {
    // ── Gemini — texto ─────────────────────────────────────
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${agent.model}:generateContent?key=${gemini}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt || `Ejecuta el agente: ${agent.name}. ${agent.desc}` }] }],
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `Gemini API error ${res.status}`);
    }
    const data = await res.json();
    const tokens = data.usageMetadata?.totalTokenCount || 0;
    return { id: agent.id, status: 'success', tokens, content: data.candidates?.[0]?.content?.parts?.[0]?.text || '' };
  }
}

function _buildImagePrompt(agent, userPrompt) {
  const base = userPrompt?.trim();
  const context = {
    'mockup-generator': 'Professional brand mockup, clean composition, dark background, premium design aesthetic',
    'ad-creative':      'High-impact digital advertisement creative, bold typography, vibrant colors, conversion-optimized layout',
    'thumbnail-maker':  'Eye-catching YouTube thumbnail, bold contrast, clear focal point, professional finish',
    'brand-palette':    'Brand color palette visualization, elegant swatches, typography pairing, cohesive brand identity board',
  }[agent.id] || agent.desc;
  return base ? `${context}. ${base}` : context;
}

async function _api_call(agent, prompt) {
  if (_isDevMode()) return _mockCall(agent);
  return agent.api === 'claude' ? _callClaude(agent, prompt) : _callGemini(agent, prompt);
}

async function _runAgents() {
  if (_selected.size === 0 || _running) return;
  _running = true;
  _updateRunBtn();

  const btn = document.getElementById('agents-run-btn');
  if (btn) btn.textContent = '⟳ Ejecutando…';

  const selectedAgents = AGENTS.filter(a => _selected.has(a.id));
  const claudeAgents   = selectedAgents.filter(a => a.api === 'claude');
  const geminiAgents   = selectedAgents.filter(a => a.api === 'gemini');

  _appendLog(`── Ejecución paralela iniciada (${selectedAgents.length} agentes) ──`);
  if (claudeAgents.length)  _appendLog(`→ Claude API: ${claudeAgents.map(a=>a.name).join(', ')}`, 'claude');
  if (geminiAgents.length)  _appendLog(`→ Gemini API: ${geminiAgents.map(a=>a.name).join(', ')}`, 'gemini');

  // Console routing log (production integration point)
  console.group('[JEX Agents] Execution routing');
  if (claudeAgents.length) {
    console.log('%c[CLAUDE]', 'color:#C084FC;font-weight:bold', claudeAgents.map(a => ({
      agent: a.id, endpoint: a.endpoint, model: a.model
    })));
  }
  if (geminiAgents.length) {
    console.log('%c[GEMINI]', 'color:#F472B6;font-weight:bold', geminiAgents.map(a => ({
      agent: a.id, endpoint: a.endpoint, model: a.model
    })));
  }
  console.groupEnd();

  // Run all in parallel
  const results = await Promise.allSettled(
    selectedAgents.map(agent =>
      _api_call(agent).then(res => ({ agent, res }))
    )
  );

  results.forEach(r => {
    if (r.status === 'fulfilled') {
      const { agent, res } = r.value;
      const cls = agent.api === 'claude' ? 'claude' : 'gemini';
      if (res.imageB64) {
        _appendLog(`✓ ${agent.name} — imagen generada (Imagen 3)`, cls);
        _openResultModal(agent.name, res.imageB64, res.mimeType);
      } else {
        _appendLog(`✓ ${agent.name} — ${res.tokens} tokens (${agent.api.toUpperCase()})`, cls);
      }
    } else {
      _appendLog(`✕ Error: ${r.reason?.message ?? 'unknown'}`, 'error');
    }
  });

  const success = results.filter(r => r.status === 'fulfilled').length;
  _appendLog(`── Completado: ${success}/${selectedAgents.length} exitosos ──`, 'success');

  _running = false;
  if (btn) btn.textContent = '▶ Ejecutar Agentes';
  _updateRunBtn();
}

/* ── IMAGE RESULT MODAL ───────────────────────────────────── */
function _openResultModal(agentName, b64, mimeType) {
  let modal = document.getElementById('agent-result-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'agent-result-modal';
    modal.className = 'ar-overlay';
    modal.innerHTML = `
      <div class="ar-panel">
        <div class="ar-header">
          <span class="ar-title" id="ar-title"></span>
          <button class="ar-close" id="ar-close-btn" aria-label="Cerrar">✕</button>
        </div>
        <div class="ar-img-wrap">
          <img id="ar-img" class="ar-img" alt="Imagen generada" />
        </div>
        <div class="ar-actions">
          <a id="ar-download" class="ar-btn ar-btn--dl" download="jex-result.png">↓ Descargar PNG</a>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });
    document.getElementById('ar-close-btn').addEventListener('click', () => { modal.hidden = true; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) modal.hidden = true; });
  }

  const src = `data:${mimeType};base64,${b64}`;
  document.getElementById('ar-title').textContent = agentName + ' — Resultado';
  document.getElementById('ar-img').src = src;
  document.getElementById('ar-download').href = src;
  document.getElementById('ar-download').download = `jex-${agentName.toLowerCase().replace(/\s+/g,'-')}.png`;
  modal.hidden = false;
}

/* ── INIT ─────────────────────────────────────────────────── */
export async function init() {
  if (_initialized) return;
  _initialized = true;

  const view = document.getElementById('view-agents');
  if (!view) return;

  view.innerHTML = `
    <div class="coming-soon">
      <div class="coming-soon__icon-wrap">
        <div class="coming-soon__icon-glow"></div>
        <div class="coming-soon__icon-bg"></div>
        <div class="coming-soon__icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L13.09 8.26L19 6L15.45 11.1L21 13L15.45 14.9L19 20L13.09 17.74L12 24L10.91 17.74L5 20L8.55 14.9L3 13L8.55 11.1L5 6L10.91 8.26L12 2Z"
              stroke="url(#grad-star)" stroke-width="1.5" stroke-linejoin="round" fill="none"/>
            <defs>
              <linearGradient id="grad-star" x1="3" y1="2" x2="21" y2="24" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#9333EA"/>
                <stop offset="100%" stop-color="#E91E8C"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <div class="coming-soon__badge">
        <span class="coming-soon__badge-dot"></span>
        En desarrollo
      </div>
      <h2 class="coming-soon__title">Próximamente</h2>
      <p class="coming-soon__desc">
        Los Agentes IA de JEX están siendo configurados.<br>
        Caption Writer, Script Generator, Mockup Generator y más — muy pronto.
      </p>
    </div>
  `;
}
