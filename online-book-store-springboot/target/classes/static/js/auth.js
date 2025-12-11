const DEFAULT_TIMEOUT = 10_000;

async function postJson(path, body, { timeout = DEFAULT_TIMEOUT } = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal
    });

    const raw = await res.text();
    let data;
    try { data = JSON.parse(raw); } catch { data = raw; }

    return { ok: res.ok, status: res.status, data, raw };
  } finally {
    clearTimeout(id);
  }
}

function setAuthStorage({ token, role = 'USER', email }) {
  if (token) localStorage.setItem('token', token);
  if (role) localStorage.setItem('role', role);
  if (email) localStorage.setItem('email', email);
}

function redirectByRole(role) {
  if (role === 'ADMIN') window.location.href = '/admin';
  else window.location.href = '/dashboard';
}

function updateMessage(elId, text) {
  const el = document.getElementById(elId);
  if (el) el.textContent = text ?? '';
}

async function callAuth(endpoint, body, messageElementId, { disableButtonId = null, timeout } = {}) {
  const msgEl = document.getElementById(messageElementId);
  updateMessage(messageElementId, '');

  const btn = disableButtonId ? document.getElementById(disableButtonId) : null;
  if (btn) btn.disabled = true;

  try {
    const result = await postJson(`/auth/${endpoint}`, body, { timeout });

    if (!result.ok) {
      const errorText = (typeof result.data === 'string' && result.data) ? result.data : `Request failed (${result.status})`;
      updateMessage(messageElementId, errorText);
      return { success: false, error: errorText };
    }

    const data = result.data;
    if (data && data.token) {
      setAuthStorage({ token: data.token, role: data.role || 'USER', email: body.email });
      redirectByRole(data.role || 'USER');
      return { success: true, data };
    } else {
      const info = typeof data === 'string' ? data : 'Unexpected response from server';
      updateMessage(messageElementId, info);
      return { success: false, error: info };
    }

  } catch (err) {
    console.error('callAuth error:', err);
    updateMessage(messageElementId, err.name === 'AbortError' ? 'Request timed out' : 'Request failed');
    return { success: false, error: err };
  } finally {
    if (btn) btn.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail')?.value?.trim();
      const password = document.getElementById('loginPassword')?.value;
      await callAuth('login', { email, password }, 'loginMessage', { disableButtonId: 'loginSubmit' });
    });
  }

  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('signupEmail')?.value?.trim();
      const password = document.getElementById('signupPassword')?.value;
      await callAuth('signup', { email, password }, 'signupMessage', { disableButtonId: 'signupSubmit' });
    });
  }
});