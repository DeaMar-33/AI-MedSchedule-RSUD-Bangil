import { APP_CONFIG } from './config.js';

const AUTH_KEYS = {
  credentials: 'rsud_bangil_admin_creds_v1',
  session: 'rsud_bangil_admin_session_v1',
};

const DEFAULT_ADMIN = {
  username: 'dea',
  defaultPassword: 'dea123@',
};

async function hashPassword(plain) {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(String(plain));
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `plain:${plain}`;
}

export const AuthService = {
  async ensureDefaultAdmin() {
    const raw = localStorage.getItem(AUTH_KEYS.credentials);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.username && parsed?.passwordHash) return parsed;
      } catch {
        // fallback recreate default
      }
    }
    const creds = {
      username: DEFAULT_ADMIN.username,
      passwordHash: await hashPassword(DEFAULT_ADMIN.defaultPassword),
    };
    localStorage.setItem(AUTH_KEYS.credentials, JSON.stringify(creds));
    return creds;
  },

  async login(username, password) {
    const creds = await this.ensureDefaultAdmin();
    const inputUser = String(username ?? '').trim().toLowerCase();
    const inputHash = await hashPassword(password ?? '');

    if (inputUser !== creds.username.toLowerCase() || inputHash !== creds.passwordHash) {
      return { ok: false, error: 'Username atau password salah.' };
    }

    const session = {
      username: creds.username,
      role: 'admin',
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
      return parsed?.role === 'admin' ? parsed : null;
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

    const creds = await this.ensureDefaultAdmin();
    const currentHash = await hashPassword(currentPassword ?? '');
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

    const updated = {
      username: creds.username,
      passwordHash: await hashPassword(nextPass),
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
