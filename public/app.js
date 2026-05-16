/* =====================================================
   Sentinel Auth — Frontend Application
   Vanilla JS SPA with hash routing
   ===================================================== */

(() => {
  const API_BASE = '/api';
  const STORAGE_KEY = 'sentinel_auth';

  /* ---------- Tiny helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const html = (strings, ...values) =>
    strings.reduce((acc, str, i) => acc + str + (values[i] ?? ''), '');
  const escape = (s = '') =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Auth storage ---------- */
  const Auth = {
    get() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; }
      catch { return null; }
    },
    set(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); },
    clear() { localStorage.removeItem(STORAGE_KEY); },
    get token() { return this.get()?.token || null; },
    get user() { return this.get()?.user || null; },
  };

  /* ---------- API client ---------- */
  const api = async (path, { method = 'GET', body, auth = false } = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && Auth.token) headers.Authorization = `Bearer ${Auth.token}`;

    const res = await fetch(API_BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    let data = null;
    try { data = await res.json(); } catch { /* no body */ }

    if (!res.ok) {
      const err = new Error(data?.message || `Request failed (${res.status})`);
      err.status = res.status;
      err.errors = data?.errors;
      throw err;
    }
    return data;
  };

  /* ---------- Toasts ---------- */
  const Toast = {
    container: null,
    init() { this.container = $('#toastContainer'); },
    show({ title = '', message = '', type = 'info', duration = 3800 }) {
      const icons = {
        success: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        error:   '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        info:    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
      };
      const el = document.createElement('div');
      el.className = `toast ${type}`;
      el.innerHTML = html`
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-body">
          ${title ? `<div class="toast-title">${escape(title)}</div>` : ''}
          <div class="toast-msg">${escape(message)}</div>
        </div>
        <button class="toast-close" aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;
      const remove = () => {
        el.classList.add('leaving');
        setTimeout(() => el.remove(), 250);
      };
      $('.toast-close', el).addEventListener('click', remove);
      this.container.appendChild(el);
      setTimeout(remove, duration);
    },
    success(message, title = 'Success') { this.show({ title, message, type: 'success' }); },
    error(message, title = 'Error')     { this.show({ title, message, type: 'error' }); },
    info(message, title = '')           { this.show({ title, message, type: 'info' }); },
  };

  /* ---------- SVG icons ---------- */
  const I = {
    user:   '<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    mail:   '<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    lock:   '<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    badge:  '<svg class="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>',
    eye:    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    arrow:  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    copy:   '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    refresh:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>',
    logout: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    check:  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    shield: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  };

  /* ---------- Validators ---------- */
  const V = {
    username: (v) => {
      if (!v) return 'Username is required';
      if (v.length < 3) return 'At least 3 characters';
      if (v.length > 30) return 'Maximum 30 characters';
      if (!/^[a-zA-Z0-9_.-]+$/.test(v)) return 'Only letters, numbers, _ . -';
      return '';
    },
    email: (v) => {
      if (!v) return 'Email is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Invalid email format';
      return '';
    },
    password: (v) => {
      if (!v) return 'Password is required';
      if (v.length < 6) return 'At least 6 characters';
      return '';
    },
    fullName: (v) => {
      if (v && v.length > 80) return 'Maximum 80 characters';
      return '';
    },
  };

  const passwordStrength = (pwd = '') => {
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/\d/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score++;
    return Math.min(score, 4);
  };
  const strengthLabel = (lvl) => ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][lvl];

  /* ---------- Forms helper ---------- */
  const wireField = (root, name, validator) => {
    const wrap = $(`[data-field="${name}"]`, root);
    if (!wrap) return;
    const input = $('input', wrap);
    const errEl = $('.field-error', wrap);

    const validate = () => {
      const msg = validator(input.value.trim());
      if (msg) {
        wrap.classList.add('has-error');
        errEl.textContent = msg;
      } else {
        wrap.classList.remove('has-error');
        errEl.textContent = '';
      }
      return !msg;
    };
    input.addEventListener('blur', validate);
    input.addEventListener('input', () => {
      if (wrap.classList.contains('has-error')) validate();
    });
    return { input, validate };
  };

  const wirePasswordToggle = (root) => {
    $$('.toggle-pwd', root).forEach((btn) => {
      const target = $(btn.dataset.target, root);
      let visible = false;
      btn.innerHTML = I.eye;
      btn.addEventListener('click', () => {
        visible = !visible;
        target.type = visible ? 'text' : 'password';
        btn.innerHTML = visible ? I.eyeOff : I.eye;
      });
    });
  };

  /* ---------- Pages ---------- */
  const renderLogin = (root) => {
    root.innerHTML = html`
      <section class="auth-wrap">
        <div class="auth-hero">
          <span class="eyebrow"><span class="badge-dot"></span> Secure Authentication</span>
          <h1 class="hero-title">Welcome back to <span class="grad">Sentinel</span></h1>
          <p class="hero-sub">Sign in to access your secured workspace. Your session is protected with industry-standard JWT bearer tokens and encrypted credentials.</p>
          <ul class="feature-list">
            <li><span class="check">${I.check}</span><span><strong>Bearer Token Security</strong> — Stateless JWT authentication on every request.</span></li>
            <li><span class="check">${I.check}</span><span><strong>Bcrypt Hashing</strong> — Passwords are salted and hashed with 12 rounds.</span></li>
            <li><span class="check">${I.check}</span><span><strong>Rate-limited APIs</strong> — Protection against brute-force attempts.</span></li>
          </ul>
        </div>

        <div class="card" role="form">
          <div class="card-header">
            <h2 class="card-title">Sign in</h2>
            <p class="card-subtitle">Enter your credentials to continue</p>
          </div>

          <form class="form" id="loginForm" novalidate>
            <div class="field" data-field="email">
              <label for="loginEmail">Email Address</label>
              <div class="input-wrap">
                <span class="icon">${I.mail}</span>
                <input id="loginEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required />
              </div>
              <span class="field-error"></span>
            </div>

            <div class="field" data-field="password">
              <label for="loginPassword">Password</label>
              <div class="input-wrap">
                <span class="icon">${I.lock}</span>
                <input id="loginPassword" name="password" type="password" autocomplete="current-password" placeholder="••••••••" required />
                <button type="button" class="toggle-pwd" data-target="#loginPassword" aria-label="Toggle password visibility"></button>
              </div>
              <span class="field-error"></span>
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="loginSubmit">
              <span class="spinner"></span>
              <span class="btn-label">Sign in</span>
              ${I.arrow}
            </button>

            <div class="divider">or</div>

            <p class="switch-cta">
              Don't have an account? <a data-route="#/register">Create one →</a>
            </p>
          </form>
        </div>
      </section>
    `;

    const form = $('#loginForm', root);
    const fEmail = wireField(form, 'email', V.email);
    const fPwd = wireField(form, 'password', V.password);
    wirePasswordToggle(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const okEmail = fEmail.validate();
      const okPwd = fPwd.validate();
      if (!okEmail || !okPwd) return;

      const submit = $('#loginSubmit', form);
      submit.classList.add('loading');
      submit.disabled = true;

      try {
        const res = await api('/auth/login', {
          method: 'POST',
          body: { email: fEmail.input.value.trim(), password: fPwd.input.value },
        });
        Auth.set({ user: res.data.user, token: res.data.token });
        Toast.success(`Signed in as ${res.data.user.username}`, 'Welcome back');
        setTimeout(() => navigate('#/dashboard'), 250);
      } catch (err) {
        Toast.error(err.message);
        if (err.errors) {
          err.errors.forEach((e) => {
            const wrap = $(`[data-field="${e.field}"]`, form);
            if (wrap) {
              wrap.classList.add('has-error');
              $('.field-error', wrap).textContent = e.message;
            }
          });
        }
      } finally {
        submit.classList.remove('loading');
        submit.disabled = false;
      }
    });
  };

  const renderRegister = (root) => {
    root.innerHTML = html`
      <section class="auth-wrap">
        <div class="auth-hero">
          <span class="eyebrow"><span class="badge-dot"></span> Get Started</span>
          <h1 class="hero-title">Create your <span class="grad">Sentinel</span> account</h1>
          <p class="hero-sub">Join thousands of developers who trust Sentinel for secure, modern authentication. No credit card required, ever.</p>
          <ul class="feature-list">
            <li><span class="check">${I.check}</span><span><strong>Free forever</strong> — No hidden fees or trial periods.</span></li>
            <li><span class="check">${I.check}</span><span><strong>Privacy first</strong> — Your data is yours. We don't track you.</span></li>
            <li><span class="check">${I.check}</span><span><strong>30-second setup</strong> — Start building immediately.</span></li>
          </ul>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Create account</h2>
            <p class="card-subtitle">Start with the basics</p>
          </div>

          <form class="form" id="registerForm" novalidate>
            <div class="form-row">
              <div class="field" data-field="username">
                <label for="regUsername">Username</label>
                <div class="input-wrap">
                  <span class="icon">${I.user}</span>
                  <input id="regUsername" name="username" type="text" autocomplete="username" placeholder="janedoe" required />
                </div>
                <span class="field-error"></span>
              </div>
              <div class="field" data-field="fullName">
                <label for="regFullName">Full Name</label>
                <div class="input-wrap">
                  <span class="icon">${I.badge}</span>
                  <input id="regFullName" name="fullName" type="text" autocomplete="name" placeholder="Jane Doe" />
                </div>
                <span class="field-error"></span>
              </div>
            </div>

            <div class="field" data-field="email">
              <label for="regEmail">Email Address</label>
              <div class="input-wrap">
                <span class="icon">${I.mail}</span>
                <input id="regEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required />
              </div>
              <span class="field-error"></span>
            </div>

            <div class="field" data-field="password">
              <label for="regPassword">Password</label>
              <div class="input-wrap">
                <span class="icon">${I.lock}</span>
                <input id="regPassword" name="password" type="password" autocomplete="new-password" placeholder="At least 6 characters" required />
                <button type="button" class="toggle-pwd" data-target="#regPassword" aria-label="Toggle password visibility"></button>
              </div>
              <span class="field-error"></span>
              <div class="strength" id="strength">
                <div class="strength-bar"><div></div></div>
                <span class="strength-label">Type a password</span>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="registerSubmit">
              <span class="spinner"></span>
              <span class="btn-label">Create account</span>
              ${I.arrow}
            </button>

            <div class="divider">or</div>

            <p class="switch-cta">
              Already have an account? <a data-route="#/login">Sign in →</a>
            </p>
          </form>
        </div>
      </section>
    `;

    const form = $('#registerForm', root);
    const fUsername = wireField(form, 'username', V.username);
    const fFullName = wireField(form, 'fullName', V.fullName);
    const fEmail = wireField(form, 'email', V.email);
    const fPwd = wireField(form, 'password', V.password);
    wirePasswordToggle(form);

    // Password strength
    const strengthEl = $('#strength', form);
    const strengthLabelEl = $('.strength-label', strengthEl);
    fPwd.input.addEventListener('input', () => {
      const v = fPwd.input.value;
      if (!v) {
        strengthEl.className = 'strength';
        strengthLabelEl.textContent = 'Type a password';
        return;
      }
      const lvl = passwordStrength(v);
      strengthEl.className = `strength lvl-${lvl}`;
      strengthLabelEl.textContent = strengthLabel(lvl);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ok = [
        fUsername.validate(),
        fFullName.validate(),
        fEmail.validate(),
        fPwd.validate(),
      ].every(Boolean);
      if (!ok) return;

      const submit = $('#registerSubmit', form);
      submit.classList.add('loading');
      submit.disabled = true;

      try {
        const res = await api('/auth/register', {
          method: 'POST',
          body: {
            username: fUsername.input.value.trim(),
            fullName: fFullName.input.value.trim(),
            email: fEmail.input.value.trim(),
            password: fPwd.input.value,
          },
        });
        Auth.set({ user: res.data.user, token: res.data.token });
        Toast.success('Your account has been created', 'Welcome!');
        setTimeout(() => navigate('#/dashboard'), 250);
      } catch (err) {
        Toast.error(err.message);
        if (err.errors) {
          err.errors.forEach((e) => {
            const wrap = $(`[data-field="${e.field}"]`, form);
            if (wrap) {
              wrap.classList.add('has-error');
              $('.field-error', wrap).textContent = e.message;
            }
          });
        }
      } finally {
        submit.classList.remove('loading');
        submit.disabled = false;
      }
    });
  };

  const renderDashboard = async (root) => {
    if (!Auth.token) return navigate('#/login');

    root.innerHTML = html`<div class="full-loader"><div class="loader-ring"></div></div>`;

    try {
      const res = await api('/users/me', { auth: true });
      const user = res.data.user;
      Auth.set({ user, token: Auth.token });
      paintDashboard(root, user);
    } catch (err) {
      Toast.error(err.message || 'Session expired. Please sign in again.');
      Auth.clear();
      setTimeout(() => navigate('#/login'), 600);
    }
  };

  const paintDashboard = (root, user) => {
    const initials = (user.fullName || user.username || '?')
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const tokenPreview = Auth.token;
    const created = user.createdAt ? new Date(user.createdAt) : null;
    const updated = user.updatedAt ? new Date(user.updatedAt) : null;
    const accountAge = created
      ? Math.max(1, Math.floor((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24)))
      : 0;
    const fmt = (d) => (d ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—');

    root.innerHTML = html`
      <section class="dashboard">
        <div class="dash-header">
          <div class="greeting">
            <h1>Welcome back, <span class="grad">${escape(user.fullName?.split(' ')[0] || user.username)}</span></h1>
            <p>Here's everything tied to your authenticated session.</p>
          </div>
          <div class="dash-actions">
            <button class="btn btn-ghost" id="refreshBtn">
              <span class="spinner"></span>
              ${I.refresh}
              <span class="btn-label">Refresh</span>
            </button>
            <button class="btn btn-primary" id="logoutBtn" style="margin-left:10px">
              ${I.logout}
              <span class="btn-label">Sign out</span>
            </button>
          </div>
        </div>

        <div class="dash-grid">
          <div class="card profile-card">
            <div class="avatar-block">
              <div class="avatar">${escape(initials)}</div>
              <div class="avatar-info">
                <h2>${escape(user.fullName || user.username)}</h2>
                <div class="email">${escape(user.email)}</div>
                <span class="role">${I.shield} ${escape(user.role || 'user')}</span>
              </div>
            </div>

            <div class="detail-list">
              <div class="detail-row">
                <span class="key">User ID</span>
                <span class="val">${escape(user._id || user.id)}</span>
              </div>
              <div class="detail-row">
                <span class="key">Username</span>
                <span class="val">${escape(user.username)}</span>
              </div>
              <div class="detail-row">
                <span class="key">Email</span>
                <span class="val">${escape(user.email)}</span>
              </div>
              <div class="detail-row">
                <span class="key">Full name</span>
                <span class="val">${escape(user.fullName || '—')}</span>
              </div>
              <div class="detail-row">
                <span class="key">Role</span>
                <span class="val">${escape(user.role || 'user')}</span>
              </div>
              <div class="detail-row">
                <span class="key">Created</span>
                <span class="val">${escape(fmt(created))}</span>
              </div>
              <div class="detail-row">
                <span class="key">Last updated</span>
                <span class="val">${escape(fmt(updated))}</span>
              </div>
            </div>
          </div>

          <div class="side-stack">
            <div class="card stats-card">
              <div class="section-label"><h3>Session overview</h3></div>
              <div class="stats-row">
                <div class="stat">
                  <div class="label">Account age</div>
                  <div class="value">${accountAge} <span style="font-size:14px;color:var(--text-dim);font-weight:500">${accountAge === 1 ? 'day' : 'days'}</span></div>
                  <div class="meta">Since ${escape(created ? created.toLocaleDateString() : '—')}</div>
                </div>
                <div class="stat">
                  <div class="label">Auth method</div>
                  <div class="value">JWT</div>
                  <div class="meta">Bearer token</div>
                </div>
                <div class="stat">
                  <div class="label">Token length</div>
                  <div class="value">${tokenPreview.length}</div>
                  <div class="meta">characters</div>
                </div>
                <div class="stat">
                  <div class="label">Status</div>
                  <div class="value" style="background:var(--gradient-primary);-webkit-background-clip:text;background-clip:text;color:transparent">Active</div>
                  <div class="meta">Authenticated</div>
                </div>
              </div>
            </div>

            <div class="card token-card">
              <div class="section-label">
                <h3>Bearer token</h3>
                <span style="font-size:11.5px;color:var(--text-mute);letter-spacing:0.05em;text-transform:uppercase">JWT</span>
              </div>
              <div class="token-box" id="tokenBox">${escape(tokenPreview)}</div>
              <div class="token-actions">
                <button class="icon-btn" id="copyTokenBtn">${I.copy}<span>Copy token</span></button>
                <button class="icon-btn" id="copyHeaderBtn">${I.copy}<span>Copy header</span></button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;

    $('#logoutBtn', root).addEventListener('click', () => {
      Auth.clear();
      Toast.info('You have been signed out', 'Goodbye');
      setTimeout(() => navigate('#/login'), 200);
    });

    $('#refreshBtn', root).addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.classList.add('loading');
      btn.disabled = true;
      try {
        const res = await api('/users/me', { auth: true });
        Auth.set({ user: res.data.user, token: Auth.token });
        paintDashboard(root, res.data.user);
        Toast.success('Profile refreshed');
      } catch (err) {
        Toast.error(err.message || 'Failed to refresh');
      } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
      }
    });

    const copy = async (text, label) => {
      try {
        await navigator.clipboard.writeText(text);
        Toast.success(`${label} copied to clipboard`);
      } catch {
        Toast.error('Could not copy. Please copy manually.');
      }
    };
    $('#copyTokenBtn', root).addEventListener('click', () => copy(tokenPreview, 'Token'));
    $('#copyHeaderBtn', root).addEventListener('click', () =>
      copy(`Authorization: Bearer ${tokenPreview}`, 'Authorization header')
    );
  };

  /* ---------- Router ---------- */
  const routes = {
    '#/login':     renderLogin,
    '#/register':  renderRegister,
    '#/dashboard': renderDashboard,
  };

  const navigate = (hash) => {
    if (location.hash !== hash) {
      location.hash = hash;
    } else {
      handleRoute();
    }
  };

  const handleRoute = () => {
    const root = $('#app');
    let hash = location.hash || '#/login';

    // Default redirect when authenticated
    if ((hash === '#/' || hash === '#' || hash === '') && Auth.token) hash = '#/dashboard';
    if ((hash === '#/' || hash === '#' || hash === '') && !Auth.token) hash = '#/login';

    // Guard: must be logged in to view dashboard
    if (hash === '#/dashboard' && !Auth.token) hash = '#/login';
    // Guard: don't show login/register if already logged in
    if ((hash === '#/login' || hash === '#/register') && Auth.token) hash = '#/dashboard';

    if (location.hash !== hash) {
      history.replaceState(null, '', hash);
    }

    const renderer = routes[hash] || renderLogin;
    renderer(root);
  };

  /* ---------- Server status ---------- */
  const checkServer = async () => {
    const pill = $('#serverStatus');
    const text = $('.status-text', pill);
    try {
      await api('/health');
      pill.classList.remove('offline');
      pill.classList.add('online');
      text.textContent = 'API online';
    } catch {
      pill.classList.remove('online');
      pill.classList.add('offline');
      text.textContent = 'API offline';
    }
  };

  /* ---------- Init ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    Toast.init();
    $('#year').textContent = new Date().getFullYear();

    // Click delegation for [data-route] links
    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-route]');
      if (link) {
        e.preventDefault();
        navigate(link.dataset.route);
      }
    });

    window.addEventListener('hashchange', handleRoute);
    handleRoute();
    checkServer();
    setInterval(checkServer, 30000);
  });
})();
