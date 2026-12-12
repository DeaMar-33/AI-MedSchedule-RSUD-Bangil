import { APP_CONFIG } from './config.js';
import { AuthService, bindPasswordToggles } from './auth.js';

const DEPRECATED_FREE_MODELS = new Set([
  'deepseek/deepseek-chat-v3-0324:free',
  'google/gemini-2.0-flash-exp:free',
  'openrouter/free',
]);

/**
 * Modul Penyimpanan Lokal (Stateless - hanya localStorage)
 */
const StorageService = {
  getSessionId() {
    let sessionId = localStorage.getItem(APP_CONFIG.storageKeys.sessionId);
    if (!sessionId) {
      sessionId = typeof crypto?.randomUUID === 'function'
        ? crypto.randomUUID()
        : `rsud_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(APP_CONFIG.storageKeys.sessionId, sessionId);
    }
    return sessionId;
  },

  resetSessionId() {
    localStorage.removeItem(APP_CONFIG.storageKeys.sessionId);
    return this.getSessionId();
  },

  loadSettings() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKeys.settings);
      const parsed = raw ? JSON.parse(raw) : {};
      const merged = { ...APP_CONFIG.defaults, ...parsed };
      if (!merged.openRouterModel || DEPRECATED_FREE_MODELS.has(merged.openRouterModel)) {
        merged.openRouterModel = APP_CONFIG.defaults.openRouterModel;
      }
      return merged;
    } catch {
      return { ...APP_CONFIG.defaults };
    }
  },

  saveSettings(settings) {
    localStorage.setItem(APP_CONFIG.storageKeys.settings, JSON.stringify(settings));
  },

  loadHistory() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKeys.chatHistory);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveHistory(messages) {
    localStorage.setItem(APP_CONFIG.storageKeys.chatHistory, JSON.stringify(messages));
  },

  clearHistory() {
    localStorage.removeItem(APP_CONFIG.storageKeys.chatHistory);
  },

  loadTheme() {
    const saved = localStorage.getItem(APP_CONFIG.storageKeys.theme);
    return saved === 'dark' ? 'dark' : APP_CONFIG.defaults.theme;
  },

  saveTheme(theme) {
    localStorage.setItem(APP_CONFIG.storageKeys.theme, theme);
  },
};

/**
 * Utilitas Normalisasi & Validasi Cakupan RSUD Bangil
 */
function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isWithinMedicalScope(text) {
  const normalized = normalizeText(text);
  if (!normalized) return false;

  const isGreeting = APP_CONFIG.greetingTerms.some((term) =>
    ` ${normalized} `.includes(` ${normalizeText(term)} `)
  );
  if (isGreeting) return true;

  return APP_CONFIG.domainScopeTerms.some((term) =>
    ` ${normalized} `.includes(` ${normalizeText(term)} `)
  );
}

/**
 * Renderer Markdown Aman (Escaping HTML untuk mencegah XSS)
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInlineMarkdown(escapedLine) {
  return escapedLine
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
}

function renderMarkdown(markdownText) {
  const raw = String(markdownText ?? '');
  const codeBlocks = [];

  const withPlaceholders = raw.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    const safeLang = lang ? ` class="language-${escapeHtml(lang)}"` : '';
    codeBlocks.push(`<pre><code${safeLang}>${escapeHtml(code.trim())}</code></pre>`);
    return `\n@@CODEBLOCK_${idx}@@\n`;
  });

  const lines = withPlaceholders.split(/\r?\n/);
  const htmlParts = [];
  let listType = null;

  const closeList = () => {
    if (listType) {
      htmlParts.push(`</${listType}>`);
      listType = null;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeList();
      continue;
    }

    const codeMatch = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
    if (codeMatch) {
      closeList();
      htmlParts.push(codeBlocks[Number(codeMatch[1])]);
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      closeList();
      const level = headingMatch[1].length + 1;
      htmlParts.push(`<h${level}>${formatInlineMarkdown(escapeHtml(headingMatch[2]))}</h${level}>`);
      continue;
    }

    const ulMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (ulMatch) {
      if (listType !== 'ul') {
        closeList();
        listType = 'ul';
        htmlParts.push('<ul>');
      }
      htmlParts.push(`<li>${formatInlineMarkdown(escapeHtml(ulMatch[1]))}</li>`);
      continue;
    }

    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (listType !== 'ol') {
        closeList();
        listType = 'ol';
        htmlParts.push('<ol>');
      }
      htmlParts.push(`<li>${formatInlineMarkdown(escapeHtml(olMatch[1]))}</li>`);
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s+(.+)$/);
    if (quoteMatch) {
      closeList();
      htmlParts.push(`<blockquote>${formatInlineMarkdown(escapeHtml(quoteMatch[1]))}</blockquote>`);
      continue;
    }

    closeList();
    htmlParts.push(`<p>${formatInlineMarkdown(escapeHtml(trimmed))}</p>`);
  }

  closeList();
  return htmlParts.join('');
}

/**
 * Modul Klien AI (Netlify Function Proxy + Fallback OpenRouter Langsung)
 */
const AIClient = {
  async fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } finally {
      clearTimeout(timerId);
    }
  },

  async askAssistant(pertanyaan, history, settings) {
    if (!isWithinMedicalScope(pertanyaan)) {
      return {
        output:
          `Maaf, pertanyaan tersebut berada di luar cakupan layanan **MedSchedule AI — RSUD Bangil**. Saat ini saya membantu informasi **jadwal praktik dokter poliklinik** dan **pengajuan perubahan jadwal/shift** di RSUD Bangil (Hotline: **${APP_CONFIG.serviceHotline}**).`,
        provider: 'scope-guard',
      };
    }

    const recentMessages = history
      .filter((msg) => !msg.isError)
      .slice(-6)
      .map((msg) => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content,
      }));

    const messages = [
      { role: 'system', content: APP_CONFIG.openRouterSystemPrompt },
      ...recentMessages,
      { role: 'user', content: pertanyaan },
    ];
    const model = settings.openRouterModel || APP_CONFIG.defaults.openRouterModel;
    const apiKey = (settings.openRouterApiKey || '').trim();

    // 1. Coba lewat Netlify Function (/.netlify/functions/chat) agar aman dari CORS & bisa baca .env
    const fnHeaders = { 'Content-Type': 'application/json' };
    if (apiKey) fnHeaders['x-openrouter-key'] = apiKey;

    try {
      const fnRes = await this.fetchWithTimeout(
        '/.netlify/functions/chat',
        {
          method: 'POST',
          headers: fnHeaders,
          body: JSON.stringify({ model, messages }),
        },
        settings.requestTimeoutMs
      );

      if (fnRes.ok) {
        const fnData = await fnRes.json();
        const fnOutput = String(fnData?.output ?? '').trim();
        if (!fnOutput) throw new Error('Server mengembalikan respons kosong.');
        return { output: fnOutput, provider: apiKey ? 'openrouter' : 'openrouter-env' };
      }

      // Jika bukan 404 (berarti Netlify Function aktif tapi ada error API/key)
      if (fnRes.status !== 404) {
        const fnErr = await fnRes.json().catch(() => ({}));
        throw new Error(fnErr?.error || `Server merespons HTTP ${fnRes.status}.`);
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error(`Permintaan timeout setelah ${Math.round(settings.requestTimeoutMs / 1000)} detik.`);
      }
      // Jika error bukan 404 dari lokal, lempar pesan error yang jelas
      if (err?.message && !err.message.includes('Failed to fetch')) {
        throw err;
      }
    }

    // 2. Fallback langsung ke OpenRouter (saat dijalankan di XAMPP/Live Server lokal tanpa Netlify)
    if (!apiKey) {
      throw new Error(
        'OpenRouter API Key belum diisi. Isi OPENROUTER_API_KEY di Netlify atau lewat tombol Pengaturan.'
      );
    }

    let response;
    try {
      response = await this.fetchWithTimeout(
        settings.openRouterEndpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
            'HTTP-Referer': window.location.origin,
            'X-Title': APP_CONFIG.appName,
          },
          body: JSON.stringify({ model, messages, temperature: 0.3 }),
        },
        settings.requestTimeoutMs
      );
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error(`Permintaan ke OpenRouter timeout setelah ${Math.round(settings.requestTimeoutMs / 1000)} detik.`);
      }
      throw new Error('Gagal terhubung ke OpenRouter API. Periksa koneksi internet Anda.');
    }

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new Error(`OpenRouter API gagal (HTTP ${response.status}): ${errBody.slice(0, 150)}`);
    }

    const data = await response.json();
    const output = String(data?.choices?.[0]?.message?.content ?? '').trim();
    if (!output) throw new Error('OpenRouter mengembalikan respons kosong.');

    return { output, provider: 'openrouter' };
  },
};

/**
 * Kontroler Portal RSUD Bangil (Direktori Dokter + Asisten AI)
 */
class RSUDPortalApp {
  constructor() {
    if (!AuthService.isAdmin()) {
      window.location.replace('login.html');
      return;
    }
    this.settings = StorageService.loadSettings();
    this.history = StorageService.loadHistory();
    this.sessionId = StorageService.getSessionId();
    this.theme = StorageService.loadTheme();
    this.activeCategory = 'Semua';
    this.searchQuery = '';
    this.isProcessing = false;

    this.cacheDom();
    this.applyTheme(this.theme);
    this.bindEvents();
    bindPasswordToggles(document);
    this.syncAuthUI();
    this.renderCategoryFilters();
    this.renderDoctorDirectory();
    this.renderQuickPrompts();
    this.renderHistory();
    this.syncSettingsForm();
    this.updateConnectionStatus();
  }

  cacheDom() {
    this.el = {
      tabDirectory: document.getElementById('tabDirectory'),
      tabAssistant: document.getElementById('tabAssistant'),
      viewDirectory: document.getElementById('viewDirectory'),
      viewAssistant: document.getElementById('viewAssistant'),
      doctorSearchInput: document.getElementById('doctorSearchInput'),
      categoryFilterList: document.getElementById('categoryFilterList'),
      doctorGrid: document.getElementById('doctorGrid'),
      quickPromptsList: document.getElementById('quickPromptsList'),
      chatMessages: document.getElementById('chatMessages'),
      emptyState: document.getElementById('emptyState'),
      chatForm: document.getElementById('chatForm'),
      chatInput: document.getElementById('chatInput'),
      sendBtn: document.getElementById('sendBtn'),
      statusDot: document.getElementById('statusDot'),
      statusText: document.getElementById('statusText'),
      modeBadge: document.getElementById('modeBadge'),
      themeToggleBtn: document.getElementById('themeToggleBtn'),
      adminBadge: document.getElementById('adminBadge'),
      loginBtn: document.getElementById('loginBtn'),
      clearBtn: document.getElementById('clearBtn'),
      exportBtn: document.getElementById('exportBtn'),
      settingsBtn: document.getElementById('settingsBtn'),
      changePassBtn: document.getElementById('changePassBtn'),
      logoutBtn: document.getElementById('logoutBtn'),
      settingsDialog: document.getElementById('settingsDialog'),
      settingsForm: document.getElementById('settingsForm'),
      changePasswordDialog: document.getElementById('changePasswordDialog'),
      changePasswordForm: document.getElementById('changePasswordForm'),
      changePassError: document.getElementById('changePassError'),
      currentPassInput: document.getElementById('currentPassInput'),
      newPassInput: document.getElementById('newPassInput'),
      confirmPassInput: document.getElementById('confirmPassInput'),
      posterDialog: document.getElementById('posterDialog'),
      posterTitle: document.getElementById('posterTitle'),
      posterSubtitle: document.getElementById('posterSubtitle'),
      posterImg: document.getElementById('posterImg'),
      posterClinicBadge: document.getElementById('posterClinicBadge'),
      posterDoctorName: document.getElementById('posterDoctorName'),
      posterHours: document.getElementById('posterHours'),
      posterAskBtn: document.getElementById('posterAskBtn'),
      confirmClearDialog: document.getElementById('confirmClearDialog'),
      openRouterKeyInput: document.getElementById('openRouterKeyInput'),
      openRouterModelInput: document.getElementById('openRouterModelInput'),
      toast: document.getElementById('toast'),
    };
  }

  bindEvents() {
    this.el.tabDirectory.addEventListener('click', () => this.switchTab('directory'));
    this.el.tabAssistant.addEventListener('click', () => this.switchTab('assistant'));

    this.el.doctorSearchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value;
      this.renderDoctorDirectory();
    });

    this.el.chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSend(this.el.chatInput.value);
    });

    this.el.chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleSend(this.el.chatInput.value);
      }
    });

    this.el.chatInput.addEventListener('input', () => this.autoResizeInput());
    this.el.themeToggleBtn.addEventListener('click', () => this.toggleTheme());
    this.el.exportBtn.addEventListener('click', () => this.exportHistory());

    this.el.clearBtn.addEventListener('click', () => {
      if (this.history.length === 0) {
        this.showToast('Riwayat percakapan masih kosong.');
        return;
      }
      this.el.confirmClearDialog.showModal();
    });

    this.el.confirmClearDialog.addEventListener('close', () => {
      if (this.el.confirmClearDialog.returnValue === 'confirm') {
        this.history = [];
        StorageService.clearHistory();
        this.sessionId = StorageService.resetSessionId();
        this.renderHistory();
        this.showToast('Riwayat percakapan berhasil dihapus.');
      }
      this.el.confirmClearDialog.returnValue = '';
    });

    this.el.settingsBtn.addEventListener('click', () => {
      if (!AuthService.isAdmin()) {
        this.showToast('Hanya Admin yang dapat mengakses Pengaturan API Key.');
        return;
      }
      this.syncSettingsForm();
      this.el.settingsDialog.showModal();
    });

    this.el.settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!AuthService.isAdmin()) return;
      this.saveSettingsFromForm();
      this.el.settingsDialog.close();
    });

    this.el.changePassBtn.addEventListener('click', () => {
      if (!AuthService.isAdmin()) return;
      this.el.changePasswordForm.reset();
      this.el.changePassError.hidden = true;
      this.el.changePasswordDialog.showModal();
    });

    this.el.changePasswordForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      this.el.changePassError.hidden = true;
      const res = await AuthService.changePassword(
        this.el.currentPassInput.value,
        this.el.newPassInput.value,
        this.el.confirmPassInput.value
      );
      if (!res.ok) {
        this.el.changePassError.textContent = res.error;
        this.el.changePassError.hidden = false;
        return;
      }
      this.el.changePasswordForm.reset();
      this.el.changePasswordDialog.close();
      this.showToast('Password admin berhasil diperbarui.');
    });

    this.el.logoutBtn.addEventListener('click', () => {
      AuthService.logout();
      window.location.replace('login.html');
    });
  }

  syncAuthUI() {
    const session = AuthService.getSession();
    const isAdmin = Boolean(session);
    this.el.adminBadge.hidden = !isAdmin;
    this.el.adminBadge.textContent = isAdmin ? `Admin: ${session.username}` : 'Admin';
    this.el.loginBtn.hidden = isAdmin;
    this.el.settingsBtn.hidden = !isAdmin;
    this.el.changePassBtn.hidden = !isAdmin;
    this.el.logoutBtn.hidden = !isAdmin;
  }

  switchTab(tab) {
    const isDirectory = tab === 'directory';
    this.el.tabDirectory.classList.toggle('is-active', isDirectory);
    this.el.tabAssistant.classList.toggle('is-active', !isDirectory);
    this.el.tabDirectory.setAttribute('aria-selected', String(isDirectory));
    this.el.tabAssistant.setAttribute('aria-selected', String(!isDirectory));
    this.el.viewDirectory.hidden = !isDirectory;
    this.el.viewAssistant.hidden = isDirectory;
    if (!isDirectory) {
      this.scrollToBottom();
      this.el.chatInput.focus();
    }
  }

  renderCategoryFilters() {
    this.el.categoryFilterList.innerHTML = '';
    for (const cat of APP_CONFIG.clinicCategories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-pill${cat === this.activeCategory ? ' is-active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        this.activeCategory = cat;
        this.renderCategoryFilters();
        this.renderDoctorDirectory();
      });
      this.el.categoryFilterList.appendChild(btn);
    }
  }

  renderDoctorDirectory() {
    const q = normalizeText(this.searchQuery);
    const filtered = APP_CONFIG.doctorsDirectory.filter((item) => {
      const matchCategory = this.activeCategory === 'Semua' || item.category === this.activeCategory;
      const matchSearch =
        !q ||
        normalizeText(item.clinic).includes(q) ||
        normalizeText(item.doctor).includes(q);
      return matchCategory && matchSearch;
    });

    this.el.doctorGrid.innerHTML = '';
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'med-card directory-empty';
      empty.textContent = 'Tidak ditemukan dokter atau poliklinik yang sesuai. Coba kata kunci lain.';
      this.el.doctorGrid.appendChild(empty);
      return;
    }

    for (const item of filtered) {
      const card = document.createElement('article');
      card.className = 'med-card doctor-card';
      card.innerHTML = `
        <div class="doctor-card__header">
          <img class="doctor-card__avatar" src="${escapeHtml(item.photo)}" alt="Foto ${escapeHtml(item.doctor)}" loading="lazy" />
          <div class="doctor-card__info">
            <span class="med-badge doctor-card__clinic">${escapeHtml(item.clinic)}</span>
            <h3 class="doctor-card__name">${escapeHtml(item.doctor)}</h3>
          </div>
        </div>
        <div class="doctor-card__meta">
          <span class="doctor-card__hours">${escapeHtml(item.hours)}</span>
          <div class="doctor-card__actions">
            <button type="button" class="btn btn--ghost doctor-card__photo" title="Lihat profil &amp; jadwal dokter">Profil</button>
            <button type="button" class="btn btn--primary doctor-card__ask">Tanya AI</button>
          </div>
        </div>
      `;
      card.querySelector('.doctor-card__photo').addEventListener('click', () => {
        this.openPosterPreview(item);
      });
      card.querySelector('.doctor-card__ask').addEventListener('click', () => {
        const prompt = `Informasi jadwal praktik ${item.doctor} di ${item.clinic} RSUD Bangil?`;
        this.switchTab('assistant');
        this.handleSend(prompt);
      });
      this.el.doctorGrid.appendChild(card);
    }
  }

  openPosterPreview(item) {
    this.el.posterTitle.textContent = 'Detail Dokter Poliklinik';
    this.el.posterSubtitle.textContent = 'Jadwal Praktik Harian RSUD Bangil';
    this.el.posterImg.src = item.photo;
    this.el.posterImg.alt = `Foto ${item.doctor}`;
    this.el.posterClinicBadge.textContent = item.clinic;
    this.el.posterDoctorName.textContent = item.doctor;
    this.el.posterHours.textContent = `Jam Praktik: ${item.hours} (Setiap Hari Kerja)`;
    this.el.posterAskBtn.onclick = () => {
      this.el.posterDialog.close();
      this.switchTab('assistant');
      this.handleSend(`Informasi jadwal praktik ${item.doctor} di ${item.clinic} RSUD Bangil?`);
    };
    this.el.posterDialog.showModal();
  }

  renderQuickPrompts() {
    this.el.quickPromptsList.innerHTML = '';
    for (const prompt of APP_CONFIG.quickPrompts) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-prompt-chip';
      btn.textContent = prompt;
      btn.addEventListener('click', () => {
        if (!this.isProcessing) this.handleSend(prompt);
      });
      this.el.quickPromptsList.appendChild(btn);
    }
  }

  applyTheme(theme) {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    if (this.theme === 'dark') {
      document.documentElement.dataset.theme = 'dark';
      this.el.themeToggleBtn.textContent = 'Mode Terang';
      this.el.themeToggleBtn.setAttribute('aria-pressed', 'true');
    } else {
      delete document.documentElement.dataset.theme;
      this.el.themeToggleBtn.textContent = 'Mode Gelap';
      this.el.themeToggleBtn.setAttribute('aria-pressed', 'false');
    }
  }

  toggleTheme() {
    const nextTheme = this.theme === 'dark' ? 'light' : 'dark';
    this.applyTheme(nextTheme);
    StorageService.saveTheme(nextTheme);
  }

  autoResizeInput() {
    const input = this.el.chatInput;
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
  }

  renderHistory() {
    const container = this.el.chatMessages;
    container.innerHTML = '';

    if (this.history.length === 0) {
      this.el.emptyState.hidden = false;
      container.appendChild(this.el.emptyState);
      return;
    }

    this.el.emptyState.hidden = true;
    for (const msg of this.history) {
      container.appendChild(this.createMessageElement(msg));
    }
    this.scrollToBottom();
  }

  createMessageElement(msg) {
    const article = document.createElement('article');
    article.className = `message message--${msg.role}${msg.isError ? ' message--error' : ''}`;

    const meta = document.createElement('div');
    meta.className = 'message__meta';
    const sender = msg.role === 'user' ? 'Pengguna' : 'MedSchedule AI';
    const providerTag = msg.provider ? ` · ${msg.provider}` : '';
    const time = new Date(msg.timestamp).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    meta.textContent = `${sender}${providerTag} · ${time}`;

    const bubble = document.createElement('div');
    bubble.className = 'message__bubble';
    if (msg.role === 'user') {
      bubble.textContent = msg.content;
    } else {
      bubble.innerHTML = renderMarkdown(msg.content);
    }

    article.appendChild(meta);
    article.appendChild(bubble);
    return article;
  }

  showTypingIndicator() {
    this.el.emptyState.hidden = true;
    const el = document.createElement('article');
    el.id = 'typingIndicator';
    el.className = 'message message--assistant';
    el.innerHTML = `
      <div class="message__meta">MedSchedule AI · memeriksa jadwal...</div>
      <div class="message__bubble typing-dots" aria-label="MedSchedule AI sedang memproses">
        <span></span><span></span><span></span>
      </div>
    `;
    this.el.chatMessages.appendChild(el);
    this.scrollToBottom();
  }

  removeTypingIndicator() {
    document.getElementById('typingIndicator')?.remove();
  }

  scrollToBottom() {
    this.el.chatMessages.scrollTop = this.el.chatMessages.scrollHeight;
  }

  setStatus(state, label) {
    this.el.statusDot.dataset.state = state;
    this.el.statusText.textContent = label;
    this.el.modeBadge.textContent = 'OpenRouter AI';
  }

  updateConnectionStatus() {
    const hasKey = Boolean((this.settings.openRouterApiKey || '').trim());
    this.setStatus(
      'online',
      hasKey ? 'OpenRouter Siap' : 'Siap (Netlify Env / Pengaturan)'
    );
  }

  async handleSend(rawText) {
    const text = String(rawText ?? '').trim();
    if (!text || this.isProcessing) return;

    this.isProcessing = true;
    this.el.sendBtn.disabled = true;
    this.el.chatInput.value = '';
    this.autoResizeInput();

    this.appendMessage({ role: 'user', content: text, timestamp: Date.now() });
    this.showTypingIndicator();

    try {
      const result = await AIClient.askAssistant(text, this.history, this.settings);
      this.removeTypingIndicator();
      this.appendMessage({
        role: 'assistant',
        content: result.output,
        provider: result.provider,
        timestamp: Date.now(),
      });
      this.setStatus('online', 'OpenRouter Aktif');
    } catch (err) {
      this.removeTypingIndicator();
      this.appendMessage({
        role: 'assistant',
        content: `**Terjadi kendala saat memproses permintaan:**\n\n> ${err.message}\n\nPastikan **OPENROUTER_API_KEY** di Netlify Env atau menu **Pengaturan** sudah benar.`,
        isError: true,
        timestamp: Date.now(),
      });
      this.setStatus('offline', 'Koneksi Bermasalah');
    } finally {
      this.isProcessing = false;
      this.el.sendBtn.disabled = false;
      this.el.chatInput.focus();
    }
  }

  appendMessage(msg) {
    this.history.push(msg);
    StorageService.saveHistory(this.history);
    this.el.emptyState.hidden = true;
    this.el.chatMessages.appendChild(this.createMessageElement(msg));
    this.scrollToBottom();
  }

  syncSettingsForm() {
    if (!AuthService.isAdmin()) {
      this.el.openRouterKeyInput.value = '';
      return;
    }
    this.el.openRouterKeyInput.value = this.settings.openRouterApiKey;
    this.el.openRouterModelInput.value = this.settings.openRouterModel;
  }

  saveSettingsFromForm() {
    if (!AuthService.isAdmin()) return;
    this.settings = {
      ...this.settings,
      openRouterApiKey: this.el.openRouterKeyInput.value.trim(),
      openRouterModel: this.el.openRouterModelInput.value.trim() || APP_CONFIG.defaults.openRouterModel,
    };
    StorageService.saveSettings(this.settings);
    this.updateConnectionStatus();
    this.showToast('Pengaturan OpenRouter berhasil disimpan.');
  }

  exportHistory() {
    if (this.history.length === 0) {
      this.showToast('Belum ada riwayat percakapan untuk diekspor.');
      return;
    }

    const lines = [
      `# Riwayat Percakapan - ${APP_CONFIG.appName}`,
      `Session ID: ${this.sessionId}`,
      `Diekspor pada: ${new Date().toLocaleString('id-ID')}`,
      '',
      ...this.history.map((msg) => {
        const who = msg.role === 'user' ? 'Pengguna' : 'MedSchedule AI';
        const time = new Date(msg.timestamp).toLocaleString('id-ID');
        return `### ${who} (${time})\n${msg.content}\n`;
      }),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `riwayat-medschedule-rsud-bangil-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    this.showToast('Riwayat percakapan berhasil diekspor (.md).');
  }

  showToast(message) {
    this.el.toast.textContent = message;
    this.el.toast.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.el.toast.hidden = true;
    }, 3000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new RSUDPortalApp();
});
