(function (window) {
  'use strict';

  const U = () => window.SciUtils;
  const S = () => window.SciStore;

  let currentModalHtml = '';
  let lastViewedSlug = '';

  function showToast(message, type = 'info') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.innerHTML = `<span>${U().escapeHtml(message)}</span>`;
    root.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 4200);
  }

  function openModal(html) {
    currentModalHtml = html;
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = html;
  }

  function closeModal() {
    currentModalHtml = '';
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  }

  function renderAuthModal(mode = 'login') {
    const store = S();
    const current = store.getCurrentUser();

    let body = '';
    let title = 'Tizimga kirish';

    if (mode === 'register') {
      title = "Ro'yxatdan o'tish";
      body = `
        <form id="auth-register-form">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="reg-fn">Ism *</label>
              <input id="reg-fn" name="first_name" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="reg-ln">Familiya *</label>
              <input id="reg-ln" name="last_name" class="form-control" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-email">Email *</label>
            <input id="reg-email" name="email" type="email" class="form-control" placeholder="ism@example.uz" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-phone">Telefon (+998...)</label>
            <input id="reg-phone" name="phone" class="form-control" placeholder="+998901234567" />
          </div>
          <div class="form-group">
            <label class="form-label" for="reg-pass">Parol (kamida 8 belgi, harf va raqam) *</label>
            <input id="reg-pass" name="password" type="password" class="form-control" required />
          </div>
          <div id="auth-error" class="form-error" style="margin-bottom:10px;"></div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Ro'yxatdan o'tish</button>
          <p class="form-hint" style="text-align:center;margin-top:12px;">
            Akkauntingiz bormi? <a href="#" data-switch-auth="login">Kirish</a>
          </p>
        </form>
      `;
    } else if (mode === 'verify') {
      title = 'Emailni tasdiqlash (AUTH-02)';
      body = `
        <form id="auth-verify-form">
          <p style="margin-top:0;color:var(--ink-secondary);">
            <strong>${U().escapeHtml(current ? current.email : '')}</strong> manziliga 6 xonali tasdiqlash kodi yuborildi.
            <br/><span class="form-hint">(Demo rejimda tasdiqlash kodi: <code>123456</code>)</span>
          </p>
          <div class="form-group">
            <label class="form-label" for="verify-code">6 xonali kod</label>
            <input id="verify-code" name="code" class="form-control" value="123456" maxlength="6" required />
          </div>
          <div id="auth-error" class="form-error" style="margin-bottom:10px;"></div>
          <button type="submit" class="btn btn-emerald" style="width:100%;">Tasdiqlash</button>
        </form>
      `;
    } else if (mode === 'forgot') {
      title = 'Parolni tiklash (AUTH-04)';
      body = `
        <form id="auth-forgot-form">
          <p style="margin-top:0;color:var(--ink-secondary);">Email manzilingizni kiriting — parolni tiklash uchun bir martalik havola yuboriladi.</p>
          <div class="form-group">
            <label class="form-label" for="forgot-email">Email</label>
            <input id="forgot-email" name="email" type="email" class="form-control" required />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Havola yuborish</button>
          <p class="form-hint" style="text-align:center;margin-top:12px;">
            <a href="#" data-switch-auth="login">Kirish oynasiga qaytish</a>
          </p>
        </form>
      `;
    } else {
      body = `
        <form id="auth-login-form">
          <div class="alert alert-blue" style="margin-bottom:14px;">
            <span>ℹ️</span>
            <div style="font-size:12.5px;">
              <strong>Demo hisoblar:</strong><br/>
              Xaridor: <code>aziza@scimarket.uz</code> / <code>Test1234</code><br/>
              Sotuvchi: <code>dilshod@scimarket.uz</code> / <code>Test1234</code><br/>
              Moderator: <code>nodira@scimarket.uz</code> / <code>Test1234</code><br/>
              Admin: <code>admin@scimarket.uz</code> / <code>Admin1234</code>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="login-email">Email</label>
            <input id="login-email" name="email" type="email" class="form-control" placeholder="aziza@scimarket.uz" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="login-pass">Parol</label>
            <input id="login-pass" name="password" type="password" class="form-control" placeholder="••••••••" required />
          </div>
          <div id="auth-error" class="form-error" style="margin-bottom:10px;"></div>
          <button type="submit" class="btn btn-primary" style="width:100%;">Kirish</button>
          <div style="display:flex;justify-content:space-between;margin-top:12px;font-size:13px;">
            <a href="#" data-switch-auth="forgot">Parolni unutdingizmi?</a>
            <a href="#" data-switch-auth="register">Ro'yxatdan o'tish</a>
          </div>
        </form>
      `;
    }

    openModal(`
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title" id="auth-modal-title">${title}</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
          <div class="modal-body">${body}</div>
        </div>
      </div>
    `);
  }

  function renderReportModal(materialId) {
    openModal(`
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">🚩 Materialga shikoyat qilish (CAT-09)</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
          <form id="report-material-form">
            <input type="hidden" name="material_id" value="${materialId}" />
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label" for="rep-cat">Shikoyat turi</label>
                <select id="rep-cat" name="category" class="form-control">
                  <option value="Plagiat">Plagiat / ko'chirmakashlik</option>
                  <option value="Mualliflik huquqi">Mualliflik huquqi buzilishi</option>
                  <option value="Nomaqbul kontent">Nomaqbul yoki sifatsiz kontent</option>
                  <option value="Boshqa">Boshqa sabab</option>
                </select>
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label" for="rep-reason">Batafsil izoh *</label>
                <textarea id="rep-reason" name="reason" class="form-control" rows="3" placeholder="Shikoyat sababini aniq yozing..." required></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-close-modal>Bekor qilish</button>
              <button type="submit" class="btn btn-danger">Shikoyat yuborish</button>
            </div>
          </form>
        </div>
      </div>
    `);
  }

  function renderReceiptModal(orderId) {
    const store = S();
    const u = U();
    const state = store.getState();
    const order = state.orders.find((o) => o.id === Number(orderId));
    if (!order) return;
    const mat = state.materials.find((m) => m.id === order.material_id);
    const pay = state.payments.find((p) => p.order_id === order.id);
    const buyer = store.getUserById(order.buyer_id);

    openModal(`
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">🧾 Elektron chek #${order.id}</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
          <div class="modal-body">
            <div style="border:1px solid var(--border);border-radius:var(--radius-md);padding:18px;background:var(--surface-alt);">
              <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
                <strong>SciMarket Platformasi</strong>
                ${u.statusBadge(order.status)}
              </div>
              <div style="font-size:13.5px;display:flex;flex-direction:column;gap:6px;">
                <div><strong>Xaridor:</strong> ${buyer ? u.escapeHtml(`${buyer.first_name} ${buyer.last_name} (${buyer.email})`) : ''}</div>
                <div><strong>Material:</strong> ${mat ? u.escapeHtml(mat.title) : ''}</div>
                <div><strong>To'lov tizimi:</strong> ${u.escapeHtml(order.provider)}</div>
                <div><strong>Tranzaksiya ID:</strong> <code>${pay ? u.escapeHtml(pay.provider_tx_id) : '—'}</code></div>
                <div><strong>Sana:</strong> ${u.formatDateTime(order.created_at)}</div>
                <div><strong>Jami to'langan summa:</strong> <strong style="font-size:16px;">${u.formatSum(order.price)}</strong></div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" onclick="window.print()">Chop etish</button>
            <button type="button" class="btn btn-primary" data-close-modal>Yopish</button>
          </div>
        </div>
      </div>
    `);
  }

  function renderRefundModal(orderId) {
    openModal(`
      <div class="modal-backdrop" role="dialog" aria-modal="true">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title">↩️ Pulni qaytarish (Refund) so'rovi</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
          <form id="refund-request-form">
            <input type="hidden" name="order_id" value="${orderId}" />
            <div class="modal-body">
              <p class="form-hint" style="margin-top:0;">Texnik nosozlik yoki fayl ochilmagan taqdirda 24 soat ichida so'rov yuborishingiz mumkin (PAY-10).</p>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label" for="ref-reason">Sabab *</label>
                <textarea id="ref-reason" name="reason" class="form-control" rows="3" placeholder="Muammoni batafsil yozing..." required></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-close-modal>Bekor qilish</button>
              <button type="submit" class="btn btn-primary">So'rov yuborish</button>
            </div>
          </form>
        </div>
      </div>
    `);
  }

  function renderHeader() {
    const store = S();
    const u = U();
    const state = store.getState();
    const user = store.getCurrentUser();
    const cartCount = state.session.cart.length;
    const unreadNotifs = user ? state.notifications.filter((n) => n.user_id === user.id && !n.read_at).length : 0;
    const hash = window.location.hash || '#/';

    const header = document.getElementById('site-header');
    if (!header) return;

    header.innerHTML = `
      <div class="container header-inner">
        <a href="#/" class="brand">
          <span class="brand__mark">S</span>
          <span>
            SciMarket
            <span class="brand__sub">Ilmiy Marketplace</span>
          </span>
        </a>

        <div class="header-search">
          <form id="header-search-form" class="header-search__input-wrap">
            <input
              type="search"
              id="header-search-input"
              class="header-search__input"
              placeholder="Maqola, tezis, muallif qidirish..."
              autocomplete="off"
              aria-label="Qidirish"
            />
            <button type="submit" class="header-search__btn">Qidirish</button>
          </form>
          <div id="header-autocomplete" class="autocomplete-dropdown" style="display:none;"></div>
        </div>

        <nav class="header-nav" aria-label="Asosiy navigatsiya">
          <a href="#/catalog" class="nav-link ${hash.startsWith('#/catalog') ? 'active' : ''}">Katalog</a>
          <a href="#/cabinet/upload" class="nav-link nav-link--accent ${hash.startsWith('#/cabinet/upload') ? 'active' : ''}">+ Material yuklash</a>
          ${
            user && (user.role === 'admin' || user.role === 'moderator')
              ? `<a href="#/admin/dashboard" class="nav-link ${hash.startsWith('#/admin') ? 'active' : ''}">🛡️ ${user.role === 'admin' ? 'Admin' : 'Moderatsiya'}</a>`
              : ''
          }
          <a href="#/page/yordam" class="nav-link ${hash === '#/page/yordam' ? 'active' : ''}">Yordam</a>
        </nav>

        <div class="header-actions">
          <button type="button" class="icon-btn mobile-toggle" id="mobile-menu-btn" aria-label="Menyuni ochish">☰</button>
          <a href="#/checkout" class="icon-btn" title="Savat" aria-label="Savat (${cartCount})">
            🛒
            ${cartCount ? `<span class="icon-btn__badge">${cartCount}</span>` : ''}
          </a>

          ${
            user
              ? `
                <a href="#/cabinet/notifications" class="icon-btn" title="Bildirishnomalar" aria-label="Bildirishnomalar (${unreadNotifs})">
                  🔔
                  ${unreadNotifs ? `<span class="icon-btn__badge icon-btn__badge--rose">${unreadNotifs}</span>` : ''}
                </a>
                <a href="#/cabinet/profile" class="btn btn-secondary btn-sm">
                  👤 ${u.escapeHtml(user.first_name)}
                </a>
                <button type="button" class="btn btn-ghost btn-sm" id="logout-btn" title="Chiqish">Chiqish</button>
              `
              : `
                <button type="button" class="btn btn-primary btn-sm" data-action="open-auth" data-mode="login">Kirish</button>
              `
          }
        </div>
      </div>
    `;

    // Sync utility role dropdown
    const roleSelect = document.getElementById('quick-role-switch');
    if (roleSelect) {
      if (!user) roleSelect.value = 'guest';
      else if (['buyer', 'seller', 'moderator', 'admin'].includes(user.role)) roleSelect.value = user.role;
    }
  }

  function renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand" style="color:#fff;margin-bottom:10px;">
              <span class="brand__mark">S</span>
              <span>SciMarket</span>
            </div>
            <p style="font-size:13.5px;color:#94a3b8;margin:0 0 12px;max-width:300px;">
              Talabalar, magistrantlar, tadqiqotchilar va o'qituvchilar uchun ilmiy maqola va tezislar savdo platformasi.
            </p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <span class="utility-badge">Payme</span>
              <span class="utility-badge">Click</span>
              <span class="utility-badge">Uzum Pay</span>
              <span class="utility-badge">Humo / Uzcard</span>
            </div>
          </div>

          <div>
            <h4 class="footer-heading">Platforma</h4>
            <ul class="footer-links">
              <li><a href="#/catalog">Ilmiy katalog</a></li>
              <li><a href="#/cabinet/upload">Material yuklash</a></li>
              <li><a href="#/cabinet/purchases">Xaridlarim</a></li>
              <li><a href="#/page/yordam">Ko'p beriladigan savollar</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Huquqiy hujjatlar</h4>
            <ul class="footer-links">
              <li><a href="#/page/shartlar">Foydalanish shartlari (Offerta)</a></li>
              <li><a href="#/page/maxfiylik">Maxfiylik siyosati</a></li>
              <li><a href="#/page/qaytarish">Qaytarish (Refund) siyosati</a></li>
            </ul>
          </div>

          <div>
            <h4 class="footer-heading">Aloqa</h4>
            <ul class="footer-links">
              <li><a href="#/page/biz-haqimizda">Biz haqimizda</a></li>
              <li><a href="#/page/aloqa">Bog'lanish</a></li>
              <li><span>support@scimarket.uz</span></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 SciMarket. Barcha huquqlar himoyalangan.</span>
          <span>PRD v1.0 asosida yaratilgan</span>
        </div>
      </div>
    `;
  }

  function route() {
    const rawHash = window.location.hash || '#/';
    const [pathPart, queryPart] = rawHash.slice(1).split('?');
    const path = pathPart || '/';
    const queryParams = new URLSearchParams(queryPart || '');
    const segments = path.split('/').filter(Boolean);

    let html = '';
    if (segments.length === 0) {
      html = window.SciPagesPublic.renderHomePage();
    } else if (segments[0] === 'catalog') {
      html = window.SciPagesPublic.renderCatalogPage(queryParams);
    } else if (segments[0] === 'material' && segments[1]) {
      const slug = decodeURIComponent(segments[1]);
      if (lastViewedSlug !== slug) {
        const m = S().getMaterialBySlug(slug);
        if (m) S().incrementMaterialView(m.id);
        lastViewedSlug = slug;
      }
      html = window.SciPagesPublic.renderMaterialDetailPage(slug);
    } else if (segments[0] === 'author' && segments[1]) {
      html = window.SciPagesPublic.renderAuthorProfilePage(segments[1]);
    } else if (segments[0] === 'checkout') {
      html = window.SciPagesCheckout.renderCheckoutPage(segments[1] || null);
    } else if (segments[0] === 'cabinet') {
      html = window.SciPagesCabinet.renderCabinetPage(segments[1] || 'profile', segments[2] || null);
    } else if (segments[0] === 'admin') {
      html = window.SciPagesAdmin.renderAdminPage(segments[1] || 'dashboard');
    } else if (segments[0] === 'page') {
      html = window.SciPagesPublic.renderStaticPage(segments[1] || 'biz-haqimizda');
    } else {
      html = window.SciPagesPublic.renderHomePage();
    }

    renderHeader();
    renderFooter();
    const main = document.getElementById('main-content');
    if (main) {
      main.innerHTML = html;
    }
  }

  function navigateCatalog(extraParams) {
    const form = document.getElementById('catalog-filter-form');
    const params = new URLSearchParams();
    if (form) {
      const fd = new FormData(form);
      for (const [k, v] of fd.entries()) {
        if (String(v).trim()) params.set(k, String(v).trim());
      }
    }
    const sortEl = document.getElementById('catalog-sort');
    if (sortEl && sortEl.value) params.set('sort', sortEl.value);

    Object.entries(extraParams || {}).forEach(([k, v]) => {
      if (v) params.set(k, String(v));
      else params.delete(k);
    });
    window.location.hash = `#/catalog?${params.toString()}`;
  }

  function showUploadStep(targetStep) {
    document.querySelectorAll('[data-upload-step]').forEach((el) => {
      el.style.display = el.dataset.uploadStep === String(targetStep) ? 'block' : 'none';
    });
    document.querySelectorAll('[data-step-pill]').forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.stepPill === String(targetStep));
      if (Number(pill.dataset.stepPill) < Number(targetStep)) pill.classList.add('done');
    });
  }

  function handleUploadSubmit(form, asDraft) {
    const fd = new FormData(form);
    const title = String(fd.get('title') || '').trim();
    const abs = String(fd.get('abstract') || '').trim();

    if (!title) {
      showUploadStep(1);
      document.getElementById('u-title')?.focus();
      showToast('Iltimos, material sarlavhasini kiriting.', 'error');
      return;
    }
    if (!abs) {
      showUploadStep(2);
      document.getElementById('u-abs')?.focus();
      showToast('Iltimos, qisqa annotatsiya kiriting.', 'error');
      return;
    }

    const fileInput = document.getElementById('u-file');
    const file = fileInput && fileInput.files && fileInput.files[0];

    if (file) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['pdf', 'doc', 'docx'].includes(ext)) {
        showToast('Faqat PDF, DOC yoki DOCX formatlar qabul qilinadi (UPL-01)!', 'error');
        return;
      }
      const maxBytes = (S().getState().settings.max_file_mb || 25) * 1024 * 1024;
      if (file.size > maxBytes) {
        showToast(`Fayl hajmi ${S().getState().settings.max_file_mb} MB dan oshmasligi kerak (UPL-02)!`, 'error');
        return;
      }
    }

    const res = S().saveMaterial({
      id: fd.get('id') || null,
      title,
      type: fd.get('type'),
      category_id: fd.get('category_id'),
      language: fd.get('language'),
      pages_count: fd.get('pages_count'),
      year: fd.get('year'),
      abstract: abs,
      keywords: fd.get('keywords'),
      preview_text: fd.get('preview_text'),
      price: fd.get('price'),
      copyrightConfirmed: Boolean(fd.get('copyrightConfirmed')),
      asDraft,
      file_name: file ? file.name : null,
      file_size: file ? file.size : null,
      file_mime: file ? file.type : null
    });

    if (!res.ok) {
      showToast(res.error, 'error');
    } else {
      showToast(
        asDraft ? 'Qoralama saqlandi.' : 'Material moderatsiyaga yuborildi!',
        'success'
      );
      window.location.hash = '#/cabinet/materials';
    }
  }

  function setupEvents() {
    // Role switcher
    const roleSelect = document.getElementById('quick-role-switch');
    if (roleSelect) {
      roleSelect.addEventListener('change', (e) => {
        S().quickSwitchRole(e.target.value);
        showToast(`Rol o'zgartirildi: ${e.target.options[e.target.selectedIndex].text}`, 'success');
        route();
      });
    }

    // Delegated clicks
    document.addEventListener('click', (e) => {
      const closeTrigger = e.target.closest('[data-close-modal]');
      if (closeTrigger || e.target.classList.contains('modal-backdrop')) {
        closeModal();
        return;
      }

      const authSwitch = e.target.closest('[data-switch-auth]');
      if (authSwitch) {
        e.preventDefault();
        renderAuthModal(authSwitch.dataset.switchAuth);
        return;
      }

      const logoutBtn = e.target.closest('#logout-btn');
      if (logoutBtn) {
        S().logout();
        showToast('Tizimdan chiqdingiz.');
        window.location.hash = '#/';
        return;
      }

      const mobileBtn = e.target.closest('#mobile-menu-btn');
      if (mobileBtn) {
        const user = S().getCurrentUser();
        openModal(`
          <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Mobil menyu">
            <div class="modal-dialog">
              <div class="modal-header">
                <h3 class="modal-title">SciMarket Navigatsiya</h3>
                <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
              </div>
              <div class="modal-body" style="display:flex;flex-direction:column;gap:10px;">
                <form onsubmit="event.preventDefault(); window.location.hash='#/catalog?q='+encodeURIComponent(this.q.value.trim()); document.querySelector('[data-close-modal]').click();">
                  <div style="display:flex;gap:8px;">
                    <input name="q" type="search" class="form-control" placeholder="Maqola, tezis qidirish..." />
                    <button type="submit" class="btn btn-primary btn-sm">Qidirish</button>
                  </div>
                </form>
                <a href="#/" class="btn btn-secondary" data-close-modal>Bosh sahifa</a>
                <a href="#/catalog" class="btn btn-secondary" data-close-modal>Katalog</a>
                <a href="#/cabinet/upload" class="btn btn-secondary" data-close-modal>+ Material yuklash</a>
                ${user && (user.role === 'admin' || user.role === 'moderator') ? `<a href="#/admin/dashboard" class="btn btn-secondary" data-close-modal>Admin / Moderatsiya</a>` : ''}
                <a href="#/page/yordam" class="btn btn-secondary" data-close-modal>Yordam (FAQ)</a>
              </div>
            </div>
          </div>
        `);
        return;
      }

      const pageBtn = e.target.closest('[data-catalog-page]');
      if (pageBtn) {
        navigateCatalog({ page: pageBtn.dataset.catalogPage });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const providerBtn = e.target.closest('[data-select-provider]');
      if (providerBtn) {
        window.SciPagesCheckout.setSelectedProvider(providerBtn.dataset.selectProvider);
        route();
        return;
      }

      const confirmCheckout = e.target.closest('#confirm-checkout-btn');
      if (confirmCheckout) {
        const ids = confirmCheckout.dataset.ids
          .split(',')
          .map(Number)
          .filter(Boolean);
        const provider = window.SciPagesCheckout.getSelectedProvider();
        const res = S().checkoutMaterials(ids, provider);
        if (!res.ok) {
          showToast(res.error, 'error');
          return;
        }
        route();
        openModal(window.SciPagesCheckout.renderOrderSuccessModal(res.orders));
        return;
      }

      const stepNext = e.target.closest('[data-step-next]');
      if (stepNext) {
        const targetStep = stepNext.dataset.stepNext;
        showUploadStep(targetStep);
        return;
      }

      const stepPrev = e.target.closest('[data-step-prev]');
      if (stepPrev) {
        const targetStep = stepPrev.dataset.stepPrev;
        showUploadStep(targetStep);
        return;
      }

      const uploadSubmitBtn = e.target.closest('[data-upload-submit]');
      if (uploadSubmitBtn) {
        const form = document.getElementById('upload-material-form');
        if (form) handleUploadSubmit(form, uploadSubmitBtn.dataset.uploadSubmit === 'draft');
        return;
      }

      const markReadBtn = e.target.closest('#mark-notifs-read');
      if (markReadBtn) {
        S().markNotificationsRead();
        showToast("Barcha bildirishnomalar o'qilgan deb belgilandi.", 'success');
        return;
      }

      const exportCsvBtn = e.target.closest('#export-payments-csv');
      if (exportCsvBtn) {
        const state = S().getState();
        const rows = state.orders.map((o) => ({
          Buyurtma_ID: o.id,
          Xaridor_ID: o.buyer_id,
          Material_ID: o.material_id,
          Provayder: o.provider,
          Summa: o.price,
          Komissiya: o.commission_amount,
          Sotuvchi_ulushi: o.seller_amount,
          Holat: o.status,
          Sana: o.created_at
        }));
        U().exportCsv('scimarket_tolovlar.csv', rows);
        showToast('CSV fayl yuklab olindi!', 'success');
        return;
      }

      const resetDemoBtn = e.target.closest('#reset-demo-btn');
      if (resetDemoBtn) {
        S().resetDemoData();
        showToast("Demo ma'lumotlar boshlang'ich holatga qaytarildi.", 'success');
        window.location.hash = '#/';
        return;
      }

      const actEl = e.target.closest('[data-action]');
      if (!actEl) return;

      const action = actEl.dataset.action;
      const id = actEl.dataset.id;

      if (action === 'open-auth') {
        renderAuthModal(actEl.dataset.mode || 'login');
      } else if (action === 'toggle-fav') {
        const res = S().toggleFavorite(id);
        if (!res.ok) {
          showToast(res.error, 'warning');
          renderAuthModal('login');
        } else {
          showToast(res.added ? "Sevimlilarga qo'shildi ❤️" : "Sevimlilardan o'chirildi");
        }
      } else if (action === 'add-cart') {
        const state = S().getState();
        if (state.session.cart.includes(Number(id))) {
          window.location.hash = '#/checkout';
          return;
        }
        const res = S().addToCart(id);
        if (!res.ok) showToast(res.error, 'error');
        else showToast("Savatga qo'shildi 🛒", 'success');
      } else if (action === 'remove-cart') {
        S().removeFromCart(id);
        route();
      } else if (action === 'quick-buy') {
        const user = S().getCurrentUser();
        const mat = S().getState().materials.find((m) => m.id === Number(id));
        if (user && mat && mat.seller_id === user.id) {
          showToast("O'z materialingizni sotib olish mumkin emas (PAY-08).", 'error');
          return;
        }
        window.location.hash = `#/checkout/${id}`;
      } else if (action === 'download-mat') {
        const res = S().executeDownload(id);
        if (!res.ok) {
          showToast(res.error, 'error');
        } else {
          showToast(
            `Imzolangan havola (${res.expiresInMin} daqiqa amal qiladi) orqali yuklab olindi! Watermark qo'shildi.`,
            'success'
          );
        }
      } else if (action === 'open-report') {
        if (!S().getCurrentUser()) {
          showToast('Shikoyat yuborish uchun tizimga kiring.', 'warning');
          renderAuthModal('login');
          return;
        }
        renderReportModal(id);
      } else if (action === 'view-receipt') {
        renderReceiptModal(actEl.dataset.order);
      } else if (action === 'open-refund') {
        renderRefundModal(actEl.dataset.order);
      } else if (action === 'archive-mat') {
        const res = S().archiveMaterial(id);
        if (res.ok) showToast('Material holati yangilandi.', 'success');
        else showToast(res.error, 'error');
      } else if (action === 'mod-approve') {
        const res = S().moderateMaterial(id, true, '');
        if (res.ok) showToast('Material tasdiqlandi va katalogga chiqarildi!', 'success');
        else showToast(res.error, 'error');
      } else if (action === 'mod-reject') {
        const reasonEl = document.getElementById(`reject-reason-${id}`);
        const reason = reasonEl ? reasonEl.value : '';
        const res = S().moderateMaterial(id, false, reason);
        if (res.ok) showToast('Material sabab bilan rad etildi.', 'warning');
        else showToast(res.error, 'error');
      } else if (action === 'toggle-block') {
        const res = S().toggleUserBlock(id);
        if (res.ok) showToast('Foydalanuvchi holati yangilandi.', 'success');
        else showToast(res.error, 'error');
      } else if (action === 'payout-approve' || action === 'payout-reject') {
        const res = S().processPayout(id, action === 'payout-approve');
        if (res.ok) showToast("Pul yechish so'rovi qayta ishlandi.", 'success');
        else showToast(res.error, 'error');
      } else if (action === 'refund-approve' || action === 'refund-reject') {
        const res = S().processRefund(id, action === 'refund-approve');
        if (res.ok) showToast("Refund so'rovi qayta ishlandi.", 'success');
        else showToast(res.error, 'error');
      } else if (action === 'resolve-report') {
        const res = S().resolveReport(id);
        if (res.ok) showToast('Shikoyat yopildi.', 'success');
        else showToast(res.error, 'error');
      } else if (action === 'delete-cat') {
        const res = S().deleteCategory(id);
        if (res.ok) showToast("Kategoriya o'chirildi.", 'success');
        else showToast(res.error, 'error');
      }
    });

    // Delegated form submissions
    document.addEventListener('submit', (e) => {
      const form = e.target;
      if (form.id === 'hero-search-form') {
        e.preventDefault();
        const q = document.getElementById('hero-search-input')?.value || '';
        window.location.hash = `#/catalog?q=${encodeURIComponent(q.trim())}`;
      } else if (form.id === 'header-search-form') {
        e.preventDefault();
        const q = document.getElementById('header-search-input')?.value || '';
        const dd = document.getElementById('header-autocomplete');
        if (dd) dd.style.display = 'none';
        window.location.hash = `#/catalog?q=${encodeURIComponent(q.trim())}`;
      } else if (form.id === 'catalog-filter-form') {
        e.preventDefault();
        navigateCatalog({ page: 1 });
      } else if (form.id === 'auth-login-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().login(fd.get('email'), fd.get('password'));
        if (!res.ok) {
          document.getElementById('auth-error').textContent = res.error;
        } else {
          closeModal();
          showToast(`Xush kelibsiz, ${res.user.first_name}!`, 'success');
        }
      } else if (form.id === 'auth-register-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().register({
          first_name: fd.get('first_name'),
          last_name: fd.get('last_name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          password: fd.get('password')
        });
        if (!res.ok) {
          document.getElementById('auth-error').textContent = res.error;
        } else {
          showToast('Ro\'yxatdan o\'tdingiz! Emailni tasdiqlang.', 'success');
          renderAuthModal('verify');
        }
      } else if (form.id === 'auth-verify-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().verifyEmail(fd.get('code'));
        if (!res.ok) {
          document.getElementById('auth-error').textContent = res.error;
        } else {
          closeModal();
          showToast('Email muvaffaqiyatli tasdiqlandi!', 'success');
        }
      } else if (form.id === 'auth-forgot-form') {
        e.preventDefault();
        closeModal();
        showToast('Parolni tiklash havolasi emailingizga yuborildi (demo).', 'success');
      } else if (form.id === 'review-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().addReview(fd.get('material_id'), fd.get('rating'), fd.get('comment'));
        if (res.ok) showToast('Sharhingiz qo\'shildi! Rahmat.', 'success');
        else showToast(res.error, 'error');
      } else if (form.id === 'report-material-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().submitReport(fd.get('material_id'), fd.get('category'), fd.get('reason'));
        if (res.ok) {
          closeModal();
          showToast('Shikoyatingiz moderatorga yuborildi.', 'success');
        } else {
          showToast(res.error, 'error');
        }
      } else if (form.id === 'refund-request-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().requestRefund(fd.get('order_id'), fd.get('reason'));
        if (res.ok) {
          closeModal();
          showToast('Refund so\'rovi adminga yuborildi.', 'success');
        } else {
          showToast(res.error, 'error');
        }
      } else if (form.id === 'profile-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().updateProfile({
          first_name: fd.get('first_name'),
          last_name: fd.get('last_name'),
          phone: fd.get('phone'),
          new_password: fd.get('new_password'),
          academic_degree: fd.get('academic_degree'),
          organization: fd.get('organization'),
          bio: fd.get('bio'),
          payout_card: fd.get('payout_card'),
          become_seller: Boolean(fd.get('academic_degree') || fd.get('organization') || fd.get('bio'))
        });
        if (res.ok) showToast('Profil saqlandi!', 'success');
        else showToast(res.error, 'error');
      } else if (form.id === 'upload-material-form') {
        e.preventDefault();
        const submitter = e.submitter;
        const asDraft = submitter && submitter.value === 'draft';
        handleUploadSubmit(form, asDraft);
      } else if (form.id === 'payout-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().requestPayout(fd.get('amount'), fd.get('card'));
        if (res.ok) showToast('Pul yechish so\'rovi yuborildi!', 'success');
        else showToast(res.error, 'error');
      } else if (form.id === 'add-category-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().addCategory(fd.get('name_uz'), fd.get('parent_id'), fd.get('icon'));
        if (res.ok) showToast('Kategoriya qo\'shildi!', 'success');
        else showToast(res.error, 'error');
      } else if (form.id === 'admin-settings-form') {
        e.preventDefault();
        const fd = new FormData(form);
        const res = S().updateSettings({
          commission_percent: fd.get('commission_percent'),
          max_file_mb: fd.get('max_file_mb'),
          min_price: fd.get('min_price'),
          max_price: fd.get('max_price'),
          min_payout: fd.get('min_payout'),
          allow_free: Boolean(fd.get('allow_free'))
        });
        if (res.ok) showToast('Platforma sozlamalari saqlandi (US-04)!', 'success');
        else showToast(res.error, 'error');
      }
    });

    // Live inputs & selects
    document.addEventListener('change', (e) => {
      if (e.target.id === 'catalog-sort') {
        navigateCatalog({ page: 1 });
      } else if (e.target.dataset.changeRole) {
        const res = S().changeUserRole(e.target.dataset.changeRole, e.target.value);
        if (res.ok) showToast('Foydalanuvchi roli yangilandi.', 'success');
        else showToast(res.error, 'error');
      } else if (e.target.id === 'u-file') {
        const file = e.target.files && e.target.files[0];
        const info = document.getElementById('u-file-info');
        if (file && info) {
          info.textContent = `Tanlangan fayl: ${file.name} (${U().formatBytes(file.size)})`;
        }
      }
    });

    document.addEventListener('input', (e) => {
      // Real-time net earnings preview (US-02)
      if (e.target.id === 'u-price') {
        const price = Number(e.target.value) || 0;
        const comm = S().getState().settings.commission_percent;
        const net = price - Math.round((price * comm) / 100);
        const el = document.getElementById('net-amount-val');
        if (el) el.textContent = U().formatSum(net);
      }

      // Header autocomplete (SRCH-05)
      if (e.target.id === 'header-search-input') {
        const q = e.target.value.trim();
        const dd = document.getElementById('header-autocomplete');
        if (!dd) return;
        if (q.length < 2) {
          dd.style.display = 'none';
          return;
        }
        const matches = S().getPublicMaterials({ q }).slice(0, 5);
        if (!matches.length) {
          dd.style.display = 'none';
          return;
        }
        dd.innerHTML = matches
          .map(
            (m) => `
          <button type="button" class="autocomplete-item" data-goto-mat="${U().escapeHtml(m.slug)}">
            <div>
              <div class="autocomplete-item__title">${U().highlightText(m.title, q)}</div>
              <div class="autocomplete-item__meta">${U().escapeHtml(m.type)} · ${m.pages_count} sahifa</div>
            </div>
            <strong style="font-size:13px;white-space:nowrap;">${U().formatSum(m.price)}</strong>
          </button>
        `
          )
          .join('');
        dd.style.display = 'block';
      }
    });

    document.addEventListener('mousedown', (e) => {
      const acBtn = e.target.closest('[data-goto-mat]');
      if (acBtn) {
        const dd = document.getElementById('header-autocomplete');
        if (dd) dd.style.display = 'none';
        window.location.hash = `#/material/${acBtn.dataset.gotoMat}`;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && currentModalHtml) closeModal();
    });
  }

  // Subscribe to store updates
  S().subscribe(() => {
    route();
  });

  window.addEventListener('hashchange', route);
  window.addEventListener('DOMContentLoaded', () => {
    setupEvents();
    route();
  });
})(window);
