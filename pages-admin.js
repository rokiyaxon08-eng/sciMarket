(function (window) {
  'use strict';

  const U = () => window.SciUtils;
  const S = () => window.SciStore;

  function renderAdminPage(tab = 'dashboard') {
    const store = S();
    const u = U();
    const state = store.getState();
    const user = store.getCurrentUser();

    if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
      return `
        <section class="section"><div class="container" style="max-width:620px;">
          <div class="empty-state">
            <div style="font-size:38px;margin-bottom:8px;">🛡️</div>
            <h2>Admin / Moderator paneliga kirish cheklangan</h2>
            <p style="color:var(--ink-muted);margin-bottom:16px;">Ushbu bo'lim faqat Moderator yoki Admin roli uchun ochiq. Yuqoridagi «Demo kirish» orqali Moderator yoki Admin rolini tanlang.</p>
            <a href="#/" class="btn btn-primary">Bosh sahifaga qaytish</a>
          </div>
        </div></section>
      `;
    }

    const pendingModCount = state.materials.filter((m) => m.status === 'pending').length;
    const pendingPayoutCount = state.payouts.filter((p) => p.status === 'requested').length;
    const openReportsCount = state.reports.filter((r) => r.status === 'open').length;

    const allTabs = [
      { id: 'dashboard', label: '📊 Dashboard', roles: ['admin', 'moderator'] },
      { id: 'moderation', label: '✅ Moderatsiya navbati', badge: pendingModCount, roles: ['admin', 'moderator'] },
      { id: 'materials', label: '📚 Barcha materiallar', roles: ['admin', 'moderator'] },
      { id: 'reports', label: '🚩 Shikoyatlar', badge: openReportsCount, roles: ['admin', 'moderator'] },
      { id: 'users', label: '👥 Foydalanuvchilar', roles: ['admin'] },
      { id: 'payments', label: "💳 To'lovlar va Refund", roles: ['admin'] },
      { id: 'payouts', label: '💸 Pul yechish', badge: pendingPayoutCount, roles: ['admin'] },
      { id: 'categories', label: '🗂️ Kategoriyalar', roles: ['admin'] },
      { id: 'audit', label: '📜 Audit log', roles: ['admin'] },
      { id: 'settings', label: '⚙️ Sozlamalar', roles: ['admin'] }
    ].filter((t) => t.roles.includes(user.role));

    const activeTab = allTabs.some((t) => t.id === tab) ? tab : 'dashboard';

    let body = '';
    switch (activeTab) {
      case 'moderation':
        body = renderModerationTab();
        break;
      case 'materials':
        body = renderAdminMaterialsTab();
        break;
      case 'reports':
        body = renderReportsTab();
        break;
      case 'users':
        body = renderUsersTab();
        break;
      case 'payments':
        body = renderPaymentsTab();
        break;
      case 'payouts':
        body = renderPayoutsTab();
        break;
      case 'categories':
        body = renderCategoriesTab();
        break;
      case 'audit':
        body = renderAuditTab();
        break;
      case 'settings':
        body = renderSettingsTab();
        break;
      case 'dashboard':
      default:
        body = renderDashboardTab();
        break;
    }

    return `
      <section class="section" style="padding-top:26px;">
        <div class="container">
          <div class="breadcrumbs"><a href="#/">Bosh sahifa</a> <span>/</span> <span>${user.role === 'admin' ? 'Admin panel' : 'Moderator paneli'}</span></div>
          <div class="dash-layout">
            <aside class="dash-nav" aria-label="Admin bo'limlari">
              <div style="padding:10px 12px 14px;border-bottom:1px solid var(--border);margin-bottom:8px;">
                <div style="font-weight:800;">${user.role === 'admin' ? 'Admin Boshqaruvi' : 'Kontent Moderatsiyasi'}</div>
                <div style="font-size:12px;color:var(--ink-muted);">${u.escapeHtml(`${user.first_name} ${user.last_name}`)}</div>
              </div>
              ${allTabs
                .map(
                  (t) => `
                <a href="#/admin/${t.id}" class="dash-nav__btn ${activeTab === t.id ? 'active' : ''}" style="text-decoration:none;">
                  <span>${t.label}</span>
                  ${t.badge ? `<span class="badge badge-amber">${t.badge}</span>` : ''}
                </a>
              `
                )
                .join('')}
            </aside>
            <div>${body}</div>
          </div>
        </div>
      </section>
    `;
  }

  function renderDashboardTab() {
    const store = S();
    const u = U();
    const state = store.getState();

    const paidOrders = state.orders.filter((o) => o.status === 'paid');
    const gmv = paidOrders.reduce((s, o) => s + o.price, 0);
    const commRevenue = paidOrders.reduce((s, o) => s + o.commission_amount, 0);
    const pendingMods = state.materials.filter((m) => m.status === 'pending').length;
    const pendingPayouts = state.payouts.filter((p) => p.status === 'requested').length;

    const topMaterials = [...state.materials]
      .filter((m) => m.status === 'approved')
      .sort((a, b) => b.downloads_count - a.downloads_count)
      .slice(0, 5);

    const chartData = topMaterials.map((m) => ({
      label: m.title.slice(0, 10) + '…',
      value: m.downloads_count,
      display: `${m.downloads_count} dl`
    }));

    return `
      <div class="kpi-grid">
        <div class="card kpi-card">
          <div class="kpi-card__label">Foydalanuvchilar</div>
          <div class="kpi-card__value">${state.users.length}</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card__label">Umumiy savdo (GMV)</div>
          <div class="kpi-card__value">${u.formatSum(gmv)}</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card__label">Platforma komissiyasi</div>
          <div class="kpi-card__value" style="color:var(--emerald);">${u.formatSum(commRevenue)}</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card__label">Kutilayotgan moderatsiya / yechish</div>
          <div class="kpi-card__value" style="color:var(--amber);">${pendingMods} / ${pendingPayouts}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-body">
            <h2 style="margin:0 0 12px;font-size:18px;">Eng ko'p sotilgan/yuklangan materiallar</h2>
            ${u.renderBarChartSvg(chartData)}
          </div>
        </div>
        <div class="card">
          <div class="card-body">
            <h2 style="margin:0 0 12px;font-size:18px;">Tezkor navbat</h2>
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:var(--surface-alt);border-radius:var(--radius-md);">
                <span>Moderatsiya kutayotgan materiallar</span>
                <a href="#/admin/moderation" class="btn btn-primary btn-sm">Ko'rish (${pendingMods})</a>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:var(--surface-alt);border-radius:var(--radius-md);">
                <span>Pul yechish so'rovlari</span>
                <a href="#/admin/payouts" class="btn btn-secondary btn-sm">Ko'rish (${pendingPayouts})</a>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:var(--surface-alt);border-radius:var(--radius-md);">
                <span>Ochiq shikoyatlar</span>
                <a href="#/admin/reports" class="btn btn-secondary btn-sm">Ko'rish (${state.reports.filter((r) => r.status === 'open').length})</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderModerationTab() {
    const store = S();
    const u = U();
    const state = store.getState();

    // US-03: Oldest pending material comes first
    const queue = state.materials
      .filter((m) => m.status === 'pending')
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 6px;font-family:var(--font-serif);font-size:24px;">Moderatsiya navbati (${queue.length})</h1>
          <p class="form-hint" style="margin-bottom:18px;">Eng eski yuborilgan material navbat boshida ko'rsatiladi (US-03). Rad etishda sabab ko'rsatish majburiy.</p>

          ${
            !queue.length
              ? `<div class="empty-state"><div style="font-size:34px;margin-bottom:8px;">✨</div><h3>Moderatsiya navbati bo'sh!</h3><p style="color:var(--ink-muted);">Barcha yuborilgan materiallar ko'rib chiqilgan.</p></div>`
              : queue
                  .map((m) => {
                    const seller = store.getUserById(m.seller_id);
                    const cat = store.getCategoryById(m.category_id);
                    return `
                      <div class="card" style="margin-bottom:16px;border-color:var(--amber-border);">
                        <div class="card-body">
                          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
                            <div>
                              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                                <span class="badge badge-amber">Kutilmoqda</span>
                                <span class="badge badge-blue">${u.escapeHtml(m.type)}</span>
                                ${cat ? `<span class="badge badge-slate">${u.escapeHtml(cat.name_uz)}</span>` : ''}
                              </div>
                              <h3 style="margin:0;font-family:var(--font-serif);font-size:20px;">${u.escapeHtml(m.title)}</h3>
                              <div style="font-size:12.5px;color:var(--ink-muted);margin-top:4px;">
                                Muallif: <strong>${seller ? u.escapeHtml(`${seller.first_name} ${seller.last_name}`) : ''}</strong> · Yuborilgan: ${u.formatDateTime(m.created_at)} · Narx: <strong>${u.formatSum(m.price)}</strong>
                              </div>
                            </div>
                            <button type="button" class="btn btn-secondary btn-sm" data-action="download-mat" data-id="${m.id}">📎 Faylni tekshirish</button>
                          </div>

                          <p style="font-size:13.5px;color:var(--ink-secondary);margin:0 0 10px;"><strong>Annotatsiya:</strong> ${u.escapeHtml(m.abstract)}</p>
                          <div style="background:var(--surface-alt);padding:10px 12px;border-radius:var(--radius-sm);font-size:13px;white-space:pre-line;margin-bottom:14px;max-height:140px;overflow-y:auto;">
                            ${u.escapeHtml(m.preview_text)}
                          </div>

                          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                            <button type="button" class="btn btn-emerald btn-sm" data-action="mod-approve" data-id="${m.id}">✅ Tasdiqlash</button>
                            <div style="display:flex;flex:1;gap:6px;min-width:260px;">
                              <input type="text" class="form-control" id="reject-reason-${m.id}" placeholder="Rad etish sababi (masalan: plagiat, sifatsiz matn)..." />
                              <button type="button" class="btn btn-danger btn-sm" data-action="mod-reject" data-id="${m.id}">Rad etish</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>
      </div>
    `;
  }

  function renderAdminMaterialsTab() {
    const store = S();
    const u = U();
    const state = store.getState();

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 16px;font-family:var(--font-serif);font-size:24px;">Barcha materiallar (${state.materials.length})</h1>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>ID</th><th>Sarlavha</th><th>Muallif</th><th>Narx</th><th>Holat</th><th>Amallar</th></tr></thead>
              <tbody>
                ${state.materials
                  .map((m) => {
                    const seller = store.getUserById(m.seller_id);
                    return `
                      <tr>
                        <td>#${m.id}</td>
                        <td>
                          <a href="#/material/${u.escapeHtml(m.slug)}" style="font-weight:600;">${u.escapeHtml(m.title)}</a>
                          <div style="font-size:12px;color:var(--ink-muted);">${u.escapeHtml(m.type)} · ${m.downloads_count} yuklash</div>
                        </td>
                        <td>${seller ? u.escapeHtml(`${seller.first_name} ${seller.last_name}`) : ''}</td>
                        <td><strong>${u.formatSum(m.price)}</strong></td>
                        <td>${u.statusBadge(m.status)}</td>
                        <td>
                          <button type="button" class="btn btn-secondary btn-sm" data-action="archive-mat" data-id="${m.id}">
                            ${m.status === 'archived' ? 'Tiklash' : 'Arxivlash'}
                          </button>
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderReportsTab() {
    const store = S();
    const u = U();
    const state = store.getState();

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 16px;font-family:var(--font-serif);font-size:24px;">Shikoyatlar boshqaruvi (${state.reports.length})</h1>
          ${
            !state.reports.length
              ? `<p class="form-hint">Shikoyatlar mavjud emas.</p>`
              : `
                <div class="table-wrap">
                  <table class="data-table">
                    <thead><tr><th>Sana</th><th>Material</th><th>Sabab</th><th>Holat</th><th>Amal</th></tr></thead>
                    <tbody>
                      ${state.reports
                        .map((r) => {
                          const mat = state.materials.find((m) => m.id === r.material_id);
                          return `
                            <tr>
                              <td>${u.formatDateTime(r.created_at)}</td>
                              <td>${mat ? `<a href="#/material/${u.escapeHtml(mat.slug)}">${u.escapeHtml(mat.title)}</a>` : `#${r.material_id}`}</td>
                              <td><strong>${u.escapeHtml(r.category)}:</strong> ${u.escapeHtml(r.reason)}</td>
                              <td>${u.statusBadge(r.status)}</td>
                              <td>
                                ${
                                  r.status === 'open'
                                    ? `<button type="button" class="btn btn-emerald btn-sm" data-action="resolve-report" data-id="${r.id}">Hal qilindi</button>`
                                    : '—'
                                }
                              </td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                </div>
              `
          }
        </div>
      </div>
    `;
  }

  function renderUsersTab() {
    const store = S();
    const u = U();
    const state = store.getState();
    const current = store.getCurrentUser();

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 6px;font-family:var(--font-serif);font-size:24px;">Foydalanuvchilar (${state.users.length})</h1>
          <p class="form-hint" style="margin-bottom:14px;">Foydalanuvchi bloklansa uning materiallari katalogdan yashiriladi, lekin avval xarid qilganlar yuklab olish huquqini saqlab qoladi.</p>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Foydalanuvchi</th><th>Email</th><th>Rol</th><th>Holat</th><th>Amallar</th></tr></thead>
              <tbody>
                ${state.users
                  .map(
                    (usr) => `
                  <tr>
                    <td><strong>${u.escapeHtml(`${usr.first_name} ${usr.last_name}`)}</strong></td>
                    <td>${u.escapeHtml(usr.email)}</td>
                    <td>
                      <select class="form-control" style="padding:4px 8px;width:auto;" data-change-role="${usr.id}" ${usr.id === current.id ? 'disabled' : ''}>
                        ${['buyer', 'seller', 'moderator', 'admin']
                          .map((r) => `<option value="${r}" ${usr.role === r ? 'selected' : ''}>${r}</option>`)
                          .join('')}
                      </select>
                    </td>
                    <td>${u.statusBadge(usr.status)}</td>
                    <td>
                      ${
                        usr.id !== current.id
                          ? `<button type="button" class="btn ${usr.status === 'blocked' ? 'btn-emerald' : 'btn-danger'} btn-sm" data-action="toggle-block" data-id="${usr.id}">
                              ${usr.status === 'blocked' ? 'Blokdan chiqarish' : 'Bloklash'}
                            </button>`
                          : '<span class="form-hint">Siz</span>'
                      }
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderPaymentsTab() {
    const store = S();
    const u = U();
    const state = store.getState();

    return `
      <div class="card" style="margin-bottom:20px;">
        <div class="card-body">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
            <h1 style="margin:0;font-family:var(--font-serif);font-size:24px;">Tranzaksiyalar (${state.orders.length})</h1>
            <button type="button" class="btn btn-secondary btn-sm" id="export-payments-csv">⬇️ CSV eksport (ADM-05)</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>ID</th><th>Xaridor</th><th>Material</th><th>Provayder</th><th>Summa</th><th>Komissiya</th><th>Holat</th></tr></thead>
              <tbody>
                ${state.orders
                  .map((o) => {
                    const buyer = store.getUserById(o.buyer_id);
                    const mat = state.materials.find((m) => m.id === o.material_id);
                    return `
                      <tr>
                        <td>#${o.id}</td>
                        <td>${buyer ? u.escapeHtml(`${buyer.first_name} ${buyer.last_name}`) : ''}</td>
                        <td>${mat ? u.escapeHtml(mat.title.slice(0, 42)) : ''}</td>
                        <td>${u.escapeHtml(o.provider)}</td>
                        <td><strong>${u.formatSum(o.price)}</strong></td>
                        <td>${u.formatSum(o.commission_amount)}</td>
                        <td>${u.statusBadge(o.status)}</td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <h2 style="margin:0 0 12px;font-size:18px;">Pul qaytarish (Refund) so'rovlari (${state.refunds.length})</h2>
          ${
            !state.refunds.length
              ? `<p class="form-hint">Hozircha refund so'rovlari yo'q.</p>`
              : `
                <div class="table-wrap">
                  <table class="data-table">
                    <thead><tr><th>Buyurtma</th><th>Summa</th><th>Sabab</th><th>Holat</th><th>Amal</th></tr></thead>
                    <tbody>
                      ${state.refunds
                        .map(
                          (r) => `
                        <tr>
                          <td>#${r.order_id}</td>
                          <td><strong>${u.formatSum(r.amount)}</strong></td>
                          <td>${u.escapeHtml(r.reason)}</td>
                          <td>${u.statusBadge(r.status)}</td>
                          <td>
                            ${
                              r.status === 'requested'
                                ? `<div style="display:flex;gap:6px;">
                                    <button type="button" class="btn btn-emerald btn-sm" data-action="refund-approve" data-id="${r.id}">Tasdiqlash</button>
                                    <button type="button" class="btn btn-danger btn-sm" data-action="refund-reject" data-id="${r.id}">Rad etish</button>
                                  </div>`
                                : '—'
                            }
                          </td>
                        </tr>
                      `
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              `
          }
        </div>
      </div>
    `;
  }

  function renderPayoutsTab() {
    const store = S();
    const u = U();
    const state = store.getState();

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 16px;font-family:var(--font-serif);font-size:24px;">Pul yechish so'rovlari (${state.payouts.length})</h1>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Sana</th><th>Sotuvchi</th><th>Karta</th><th>Summa</th><th>Holat</th><th>Amallar</th></tr></thead>
              <tbody>
                ${state.payouts
                  .map((p) => {
                    const seller = store.getUserById(p.seller_id);
                    return `
                      <tr>
                        <td>${u.formatDateTime(p.created_at)}</td>
                        <td>${seller ? u.escapeHtml(`${seller.first_name} ${seller.last_name}`) : ''}</td>
                        <td>${u.escapeHtml(p.card_masked)}</td>
                        <td><strong>${u.formatSum(p.amount)}</strong></td>
                        <td>${u.statusBadge(p.status)}</td>
                        <td>
                          ${
                            p.status === 'requested'
                              ? `<div style="display:flex;gap:6px;">
                                  <button type="button" class="btn btn-emerald btn-sm" data-action="payout-approve" data-id="${p.id}">To'landi</button>
                                  <button type="button" class="btn btn-danger btn-sm" data-action="payout-reject" data-id="${p.id}">Rad etish</button>
                                </div>`
                              : u.escapeHtml(p.note || '—')
                          }
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderCategoriesTab() {
    const store = S();
    const u = U();
    const state = store.getState();

    return `
      <div class="card" style="margin-bottom:20px;">
        <div class="card-body">
          <h2 style="margin:0 0 12px;font-size:18px;">Yangi fan sohasi qo'shish (ADM-08)</h2>
          <form id="add-category-form" class="form-row" style="grid-template-columns:1.5fr 1fr 0.5fr auto;align-items:end;">
            <div>
              <label class="form-label" for="cat-name">Soha nomi</label>
              <input id="cat-name" name="name_uz" class="form-control" placeholder="Masalan: Kimyo va biotexnologiya" required />
            </div>
            <div>
              <label class="form-label" for="cat-parent">Ota kategoriya</label>
              <select id="cat-parent" name="parent_id" class="form-control">
                <option value="">Asosiy soha (Root)</option>
                ${state.categories.filter((c) => !c.parent_id).map((c) => `<option value="${c.id}">${u.escapeHtml(c.name_uz)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="form-label" for="cat-icon">Belgi</label>
              <input id="cat-icon" name="icon" class="form-control" value="📘" />
            </div>
            <button type="submit" class="btn btn-primary">Qo'shish</button>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 14px;font-family:var(--font-serif);font-size:24px;">Fan sohalari daraxti</h1>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>ID</th><th>Nomi</th><th>Slug</th><th>Amal</th></tr></thead>
              <tbody>
                ${state.categories
                  .map(
                    (c) => `
                  <tr>
                    <td>#${c.id}</td>
                    <td>${c.parent_id ? '&nbsp;&nbsp;&nbsp;↳ ' : ''}${u.escapeHtml(c.icon || '')} <strong>${u.escapeHtml(c.name_uz)}</strong></td>
                    <td><code>${u.escapeHtml(c.slug)}</code></td>
                    <td><button type="button" class="btn btn-ghost btn-sm" data-action="delete-cat" data-id="${c.id}">O'chirish</button></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderAuditTab() {
    const store = S();
    const u = U();
    const state = store.getState();

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 14px;font-family:var(--font-serif);font-size:24px;">Audit log (ADM-12)</h1>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Vaqt</th><th>Ijrochi</th><th>Harakat</th><th>Tafsilot</th></tr></thead>
              <tbody>
                ${state.audit_logs
                  .map((a) => {
                    const actor = store.getUserById(a.actor_id);
                    return `
                      <tr>
                        <td>${u.formatDateTime(a.created_at)}</td>
                        <td>${actor ? u.escapeHtml(`${actor.first_name} ${actor.last_name}`) : `#${a.actor_id}`}</td>
                        <td><code>${u.escapeHtml(a.action)}</code></td>
                        <td>${u.escapeHtml(a.meta)}</td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderSettingsTab() {
    const store = S();
    const state = store.getState();
    const s = state.settings;

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 6px;font-family:var(--font-serif);font-size:24px;">Platforma sozlamalari (ADM-09, US-04)</h1>
          <p class="form-hint" style="margin-bottom:18px;">Komissiya foizi o'zgartirilganda yangi foiz faqat yangi buyurtmalarga qo'llaniladi va audit logga yoziladi.</p>

          <form id="admin-settings-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="s-comm">Platforma komissiyasi (%)</label>
                <input id="s-comm" name="commission_percent" type="number" min="0" max="50" class="form-control" value="${s.commission_percent}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="s-file">Maksimal fayl hajmi (MB)</label>
                <input id="s-file" name="max_file_mb" type="number" min="1" max="200" class="form-control" value="${s.max_file_mb}" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="s-minp">Minimal narx (so'm)</label>
                <input id="s-minp" name="min_price" type="number" min="0" class="form-control" value="${s.min_price}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="s-maxp">Maksimal narx (so'm)</label>
                <input id="s-maxp" name="max_price" type="number" min="1000" class="form-control" value="${s.max_price}" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="s-payout">Minimal pul yechish summasi (so'm)</label>
                <input id="s-payout" name="min_payout" type="number" min="1000" class="form-control" value="${s.min_payout}" required />
              </div>
              <div class="form-group" style="display:flex;align-items:center;padding-top:24px;">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                  <input type="checkbox" name="allow_free" ${s.allow_free ? 'checked' : ''} />
                  <span>Bepul (0 so'm) materiallarga ruxsat berish (PRC-03)</span>
                </label>
              </div>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;flex-wrap:wrap;gap:10px;">
              <button type="submit" class="btn btn-primary">Sozlamalarni saqlash</button>
              <button type="button" class="btn btn-danger btn-sm" id="reset-demo-btn">Demo ma'lumotlarni boshlang'ich holatga qaytarish</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  window.SciPagesAdmin = {
    renderAdminPage
  };
})(window);
