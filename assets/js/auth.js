import { APP_CONFIG } from './config.js';

const AUTH_KEYS = {
  credentials: 'rsud_bangil_admin_creds_v1',
  session: 'rsud_bangil_admin_session_v1',
};

const DEFAULT_DEMO_ADMIN = {
  username: 'dea',
  salt: 'rsud_bangil_demo_salt_v1',
  passwordHash: '7317bd22da86b9c010c1d710a8028a7f4103807bd373854e4eb77801bfe384c1',
};

function generateRandomHex(bytes = 16) {
  if (globalThis.crypto?.getRandomValues) {
    const arr = new Uint8Array(bytes);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`.padEnd(bytes * 2, '0');
}

async function hashPassword(plain, salt = '') {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Browser tidak mendukung secure context (HTTPS/localhost).');
  }
  const payload = `${salt}:${String(plain)}`;
  const data = new TextEncoder().encode(payload);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const AuthService = {
  getCredentials() {
    try {
      const raw = localStorage.getItem(AUTH_KEYS.credentials);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.username && parsed?.passwordHash ? parsed : null;
    } catch {
      return null;
    }
  },

  hasAdmin() {
    return Boolean(this.getCredentials());
  },

  ensureDefaultAdmin() {
    if (this.hasAdmin()) return false;
    localStorage.setItem(AUTH_KEYS.credentials, JSON.stringify(DEFAULT_DEMO_ADMIN));
    return true;
  },

  async setupAdmin(username, password, confirmPassword, accessToken = '') {
    if (this.hasAdmin()) {
      return { ok: false, error: 'Akun admin sudah terdaftar. Silakan login.' };
    }

    const cleanUser = String(username ?? '').trim();
    if (cleanUser.length < 3) {
      return { ok: false, error: 'Username admin minimal 3 karakter.' };
    }

    const cleanPass = String(password ?? '');
    if (cleanPass.length < 6) {
      return { ok: false, error: 'Password minimal 6 karakter.' };
    }

    if (cleanPass !== String(confirmPassword ?? '')) {
      return { ok: false, error: 'Konfirmasi password tidak cocok.' };
    }

    const salt = generateRandomHex(16);
    const creds = {
      username: cleanUser,
      salt,
      passwordHash: await hashPassword(cleanPass, salt),
    };
    localStorage.setItem(AUTH_KEYS.credentials, JSON.stringify(creds));

    const session = {
      username: creds.username,
      role: 'admin',
      token: String(accessToken ?? '').trim() || generateRandomHex(16),
      loggedInAt: Date.now(),
    };
    localStorage.setItem(AUTH_KEYS.session, JSON.stringify(session));
    return { ok: true, session };
  },

  async login(username, password, accessToken = '') {
    const creds = this.getCredentials();
    if (!creds) {
      return { ok: false, error: 'Belum ada akun admin. Silakan buat akun admin terlebih dahulu.' };
    }

    const inputUser = String(username ?? '').trim().toLowerCase();
    const inputHash = await hashPassword(password ?? '', creds.salt || '');

    if (inputUser !== creds.username.toLowerCase() || inputHash !== creds.passwordHash) {
      return { ok: false, error: 'Username atau password salah.' };
    }

    const session = {
      username: creds.username,
      role: 'admin',
      token: String(accessToken ?? '').trim() || generateRandomHex(16),
      loggedInAt: Date.now(),
    };
    localStorage.setItem(AUTH_KEYS.session, JSON.stringify(session));
    return { ok: true, session };
  },

  logout() {
    localStorage.removeItem(AUTH_KEYS.session);
  },

  getSession() {
    try {
      const raw = localStorage.getItem(AUTH_KEYS.session);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.role === 'admin' && parsed?.token ? parsed : null;
    } catch {
      return null;
    }
  },

  isAdmin() {
    return Boolean(this.getSession());
  },

  async changePassword(currentPassword, newPassword, confirmPassword) {
    if (!this.isAdmin()) {
      return { ok: false, error: 'Sesi admin tidak valid. Silakan login ulang.' };
    }

    const creds = this.getCredentials();
    if (!creds) {
      return { ok: false, error: 'Data akun admin tidak ditemukan.' };
    }

    const currentHash = await hashPassword(currentPassword ?? '', creds.salt || '');
    if (currentHash !== creds.passwordHash) {
      return { ok: false, error: 'Password lama tidak sesuai.' };
    }

    const nextPass = String(newPassword ?? '');
    if (nextPass.length < 6) {
      return { ok: false, error: 'Password baru minimal 6 karakter.' };
    }

    if (nextPass !== String(confirmPassword ?? '')) {
      return { ok: false, error: 'Konfirmasi password baru tidak cocok.' };
    }

    const nextSalt = generateRandomHex(16);
    const updated = {
      username: creds.username,
      salt: nextSalt,
      passwordHash: await hashPassword(nextPass, nextSalt),
    };
    localStorage.setItem(AUTH_KEYS.credentials, JSON.stringify(updated));
    return { ok: true };
  },
};

/**
 * Helper untuk tombol tanda mata (toggle show/hide password)
 */
export function bindPasswordToggles(root = document) {
  for (const btn of root.querySelectorAll('[data-toggle-password]')) {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-password');
      const input = document.getElementById(targetId);
      if (!input) return;

      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(isHidden));
      btn.setAttribute('aria-label', isHidden ? 'Sembunyikan password' : 'Tampilkan password');
      btn.classList.toggle('is-visible', isHidden);
    });
  }
}

export { APP_CONFIG };
