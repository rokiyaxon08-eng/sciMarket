(function (window) {
  'use strict';

  const U = () => window.SciUtils;
  const S = () => window.SciStore;

  function renderCabinetPage(tab = 'profile', editId = null) {
    const store = S();
    const u = U();
    const state = store.getState();
    const user = store.getCurrentUser();

    if (!user) {
      return `
        <section class="section"><div class="container" style="max-width:600px;">
          <div class="empty-state">
            <div style="font-size:38px;margin-bottom:8px;">🔐</div>
            <h2>Shaxsiy kabinetga kirish</h2>
            <p style="color:var(--ink-muted);margin-bottom:16px;">Kabinetdan foydalanish uchun tizimga kiring yoki yuqoridagi Demo rol tanlagichdan foydalaning.</p>
            <button type="button" class="btn btn-primary" data-action="open-auth" data-mode="login">Kirish / Ro'yxatdan o'tish</button>
          </div>
        </div></section>
      `;
    }

    const unreadNotifs = state.notifications.filter((n) => n.user_id === user.id && !n.read_at).length;
    const sp = store.getSellerProfile(user.id);

    const tabs = [
      { id: 'profile', label: '👤 Profil' },
      { id: 'purchases', label: '🛍️ Xaridlarim' },
      { id: 'upload', label: '⬆️ Material yuklash' },
      { id: 'materials', label: '📄 Mening materiallarim' },
      { id: 'sales', label: '💹 Sotuvlarim' },
      { id: 'balance', label: "💳 Balans va to'lovlar" },
      { id: 'stats', label: '📊 Statistika' },
      { id: 'favorites', label: '❤️ Sevimlilar' },
      { id: 'notifications', label: '🔔 Bildirishnomalar', badge: unreadNotifs }
    ];

    let contentHtml = '';
    switch (tab) {
      case 'purchases':
        contentHtml = renderPurchasesTab(user);
        break;
      case 'upload':
      case 'edit':
        contentHtml = renderUploadTab(user, editId);
        break;
      case 'materials':
        contentHtml = renderMyMaterialsTab(user);
        break;
      case 'sales':
        contentHtml = renderSalesTab(user);
        break;
      case 'balance':
        contentHtml = renderBalanceTab(user, sp);
        break;
      case 'stats':
        contentHtml = renderStatsTab(user, sp);
        break;
      case 'favorites':
        contentHtml = renderFavoritesTab(user);
        break;
      case 'notifications':
        contentHtml = renderNotificationsTab(user);
        break;
      case 'profile':
      default:
        contentHtml = renderProfileTab(user, sp);
        break;
    }

    return `
      <section class="section" style="padding-top:26px;">
        <div class="container">
          <div class="breadcrumbs"><a href="#/">Bosh sahifa</a> <span>/</span> <span>Shaxsiy kabinet</span></div>
          <div class="dash-layout">
            <aside class="dash-nav" aria-label="Kabinet bo'limlari">
              <div style="padding:10px 12px 14px;border-bottom:1px solid var(--border);margin-bottom:8px;">
                <div style="font-weight:800;">${u.escapeHtml(`${user.first_name} ${user.last_name}`)}</div>
                <div style="font-size:12px;color:var(--ink-muted);">${u.escapeHtml(user.email)}</div>
                <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">
                  <span class="badge badge-blue">${u.escapeHtml(user.role)}</span>
                  ${user.email_verified_at ? '<span class="badge badge-emerald">Tasdiqlangan</span>' : '<span class="badge badge-amber">Email tasdiqlanmagan</span>'}
                </div>
              </div>
              ${tabs
                .map(
                  (t) => `
                <a href="#/cabinet/${t.id}" class="dash-nav__btn ${tab === t.id || (tab === 'edit' && t.id === 'upload') ? 'active' : ''}" style="text-decoration:none;">
                  <span>${t.label}</span>
                  ${t.badge ? `<span class="badge badge-rose">${t.badge}</span>` : ''}
                </a>
              `
                )
                .join('')}
            </aside>

            <div>${contentHtml}</div>
          </div>
        </div>
      </section>
    `;
  }

  function renderProfileTab(user, sp) {
    const u = U();
    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 16px;font-family:var(--font-serif);font-size:24px;">Profil ma'lumotlari</h1>

          ${
            !user.email_verified_at
              ? `
                <div class="alert alert-amber" style="margin-bottom:16px;">
                  <span>✉️</span>
                  <div style="flex:1;">
                    <strong>Email tasdiqlanmagan:</strong> Xarid qilish va material yuklash uchun emailingizni tasdiqlang.
                    <button type="button" class="btn btn-primary btn-sm" style="margin-left:10px;" data-action="open-auth" data-mode="verify">Tasdiqlash (kod: 123456)</button>
                  </div>
                </div>
              `
              : ''
          }

          <form id="profile-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="p-fn">Ism</label>
                <input id="p-fn" name="first_name" class="form-control" value="${u.escapeHtml(user.first_name)}" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="p-ln">Familiya</label>
                <input id="p-ln" name="last_name" class="form-control" value="${u.escapeHtml(user.last_name)}" required />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="p-phone">Telefon raqam</label>
                <input id="p-phone" name="phone" class="form-control" value="${u.escapeHtml(user.phone || '')}" placeholder="+998901234567" />
              </div>
              <div class="form-group">
                <label class="form-label" for="p-pass">Yangi parol (ixtiyoriy)</label>
                <input id="p-pass" name="new_password" type="password" class="form-control" placeholder="Kamida 8 belgi, harf va raqam" />
              </div>
            </div>

            <hr style="border:none;border-top:1px solid var(--border);margin:16px 0;" />
            <h3 style="margin:0 0 10px;font-size:17px;">Sotuvchi / Muallif profili</h3>
            <p class="form-hint" style="margin-bottom:12px;">Bitta akkaunt ham xaridor, ham sotuvchi bo'la oladi. Sotuvchi profilini to'ldirib material joylashingiz mumkin.</p>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="p-deg">Ilmiy daraja / Unvon</label>
                <input id="p-deg" name="academic_degree" class="form-control" value="${sp ? u.escapeHtml(sp.academic_degree) : ''}" placeholder="Masalan: PhD, Magistr, Dotsent" />
              </div>
              <div class="form-group">
                <label class="form-label" for="p-org">Tashkilot / OTM</label>
                <input id="p-org" name="organization" class="form-control" value="${sp ? u.escapeHtml(sp.organization) : ''}" placeholder="Masalan: TATU, O'zMU" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="p-bio">Qisqa biografiya (Bio)</label>
              <textarea id="p-bio" name="bio" class="form-control" rows="3" placeholder="Ilmiy qiziqishlaringiz va tajribangiz...">${sp ? u.escapeHtml(sp.bio) : ''}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="p-card">Pul yechish kartasi (16 xonali Humo / Uzcard)</label>
              <input id="p-card" name="payout_card" class="form-control" placeholder="${sp && sp.payout_card_masked ? u.escapeHtml(sp.payout_card_masked) : '8600 1234 5678 9012'}" />
            </div>

            <button type="submit" class="btn btn-primary">Saqlash</button>
          </form>
        </div>
      </div>
    `;
  }

  function renderPurchasesTab(user) {
    const store = S();
    const u = U();
    const state = store.getState();
    const myOrders = state.orders
      .filter((o) => o.buyer_id === user.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 16px;font-family:var(--font-serif);font-size:24px;">Xaridlarim</h1>
          ${
            !myOrders.length
              ? `<div class="empty-state"><p>Hozircha xaridlar yo'q.</p><a href="#/catalog" class="btn btn-primary btn-sm">Katalogga o'tish</a></div>`
              : `
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Chek</th>
                        <th>Material</th>
                        <th>Sana</th>
                        <th>Summa</th>
                        <th>Holat</th>
                        <th>Amallar</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${myOrders
                        .map((o) => {
                          const mat = state.materials.find((m) => m.id === o.material_id);
                          const dlCount = store.getTodayDownloadCount(user.id, o.material_id);
                          const hasRefund = state.refunds.some((r) => r.order_id === o.id);
                          return `
                            <tr>
                              <td><strong>#${o.id}</strong><br/><span style="font-size:11.5px;color:var(--ink-muted);">${u.escapeHtml(o.provider)}</span></td>
                              <td>
                                ${
                                  mat
                                    ? `<a href="#/material/${u.escapeHtml(mat.slug)}" style="font-weight:600;">${u.escapeHtml(mat.title)}</a>`
                                    : 'Material'
                                }
                              </td>
                              <td>${u.formatDateTime(o.created_at)}</td>
                              <td><strong>${u.formatSum(o.price)}</strong></td>
                              <td>${u.statusBadge(o.status)}</td>
                              <td>
                                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                  ${
                                    o.status === 'paid' && mat
                                      ? `<button type="button" class="btn btn-emerald btn-sm" data-action="download-mat" data-id="${mat.id}" title="Bugun ${dlCount}/${state.settings.daily_download_limit} yuklandi">⬇️ Yuklab olish</button>`
                                      : ''
                                  }
                                  <button type="button" class="btn btn-secondary btn-sm" data-action="view-receipt" data-order="${o.id}">🧾 Chek</button>
                                  ${
                                    o.status === 'paid' && o.price > 0 && !hasRefund
                                      ? `<button type="button" class="btn btn-ghost btn-sm" data-action="open-refund" data-order="${o.id}">Qaytarish</button>`
                                      : ''
                                  }
                                </div>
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

  function renderUploadTab(user, editId) {
    const store = S();
    const u = U();
    const state = store.getState();
    const mat = editId ? state.materials.find((m) => m.id === Number(editId) && m.seller_id === user.id) : null;
    const types = ['Ilmiy maqola', 'Tezis', 'Referat', 'Kurs ishi', 'Dissertatsiya bobi', 'Boshqa'];
    const langs = ["O'zbek", 'Rus', 'Ingliz'];
    const comm = state.settings.commission_percent;
    const initialPrice = mat ? mat.price : 30000;
    const initialNet = initialPrice - Math.round((initialPrice * comm) / 100);

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 6px;font-family:var(--font-serif);font-size:24px;">
            ${mat ? 'Materialni tahrirlash va qayta yuborish' : 'Yangi ilmiy material yuklash'}
          </h1>
          <p class="form-hint" style="margin-bottom:18px;">
            Qo'llab-quvvatlanadigan formatlar: PDF, DOC, DOCX · Maksimal hajm: ${state.settings.max_file_mb} MB (UPL-01, UPL-02).
          </p>

          ${
            mat && mat.status === 'rejected' && mat.rejection_reason
              ? `<div class="alert alert-rose" style="margin-bottom:16px;"><span>❌</span><div><strong>Moderator rad etish sababi:</strong> ${u.escapeHtml(mat.rejection_reason)}</div></div>`
              : ''
          }

          <div class="stepper" id="upload-stepper">
            <span class="step-item active" data-step-pill="1">1. Fayl va metadata</span>
            <span class="step-item" data-step-pill="2">2. Annotatsiya va Preview</span>
            <span class="step-item" data-step-pill="3">3. Narx va huquqiy tasdiq</span>
          </div>

          <form id="upload-material-form" novalidate onsubmit="return false;">
            <input type="hidden" name="id" value="${mat ? mat.id : ''}" />

            <div data-upload-step="1">
              <div class="form-group">
                <label class="form-label" for="u-file">Material fayli (PDF, DOC, DOCX)</label>
                <input id="u-file" name="file" type="file" accept=".pdf,.doc,.docx" class="form-control" />
                <div class="form-hint" id="u-file-info">
                  ${mat ? `Joriy fayl: ${u.escapeHtml(mat.file_name)} (${u.formatBytes(mat.file_size)})` : "Yoki fayl tanlamasangiz ham demo rejimda PDF fayl biriktiriladi."}
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="u-title">Material sarlavhasi *</label>
                <input id="u-title" name="title" class="form-control" value="${mat ? u.escapeHtml(mat.title) : ''}" placeholder="Masalan: O'zbekiston bank tizimida raqamli transformatsiya..." required />
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="u-type">Material turi *</label>
                  <select id="u-type" name="type" class="form-control">
                    ${types.map((t) => `<option value="${u.escapeHtml(t)}" ${mat && mat.type === t ? 'selected' : ''}>${u.escapeHtml(t)}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="u-cat">Fan sohasi *</label>
                  <select id="u-cat" name="category_id" class="form-control">
                    ${state.categories.map((c) => `<option value="${c.id}" ${mat && mat.category_id === c.id ? 'selected' : ''}>${c.parent_id ? '↳ ' : ''}${u.escapeHtml(c.name_uz)}</option>`).join('')}
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label" for="u-lang">Til</label>
                  <select id="u-lang" name="language" class="form-control">
                    ${langs.map((l) => `<option value="${u.escapeHtml(l)}" ${mat && mat.language === l ? 'selected' : ''}>${u.escapeHtml(l)}</option>`).join('')}
                  </select>
                </div>
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label" for="u-pages">Sahifalar soni</label>
                    <input id="u-pages" name="pages_count" type="number" min="1" max="1000" class="form-control" value="${mat ? mat.pages_count : 14}" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="u-year">Yil</label>
                    <input id="u-year" name="year" type="number" min="2000" max="2030" class="form-control" value="${mat ? mat.year : 2026}" />
                  </div>
                </div>
              </div>

              <div style="display:flex;justify-content:flex-end;">
                <button type="button" class="btn btn-primary" data-step-next="2">Keyingi bosqich →</button>
              </div>
            </div>

            <div data-upload-step="2" style="display:none;">
              <div class="form-group">
                <label class="form-label" for="u-abs">Qisqa annotatsiya *</label>
                <textarea id="u-abs" name="abstract" class="form-control" rows="4" placeholder="Tadqiqot maqsadi, metodologiyasi va asosiy natijalarini yozing..." required>${mat ? u.escapeHtml(mat.abstract) : ''}</textarea>
              </div>

              <div class="form-group">
                <label class="form-label" for="u-kw">Kalit so'zlar (vergul bilan ajrating)</label>
                <input id="u-kw" name="keywords" class="form-control" value="${mat ? u.escapeHtml((mat.keywords || []).join(', ')) : ''}" placeholder="AI, NLP, Iqtisodiyot, Ekonometrika" />
              </div>

              <div class="form-group">
                <label class="form-label" for="u-prev">1–2 sahifali Preview matni</label>
                <textarea id="u-prev" name="preview_text" class="form-control" rows="5" placeholder="Xaridorlar sotib olishdan oldin ko'radigan dastlabki kirish qismi...">${mat ? u.escapeHtml(mat.preview_text) : ''}</textarea>
              </div>

              <div style="display:flex;justify-content:space-between;">
                <button type="button" class="btn btn-secondary" data-step-prev="1">← Orqaga</button>
                <button type="button" class="btn btn-primary" data-step-next="3">Keyingi bosqich →</button>
              </div>
            </div>

            <div data-upload-step="3" style="display:none;">
              <div class="form-group">
                <label class="form-label" for="u-price">Narx (so'mda) — ${u.formatSum(state.settings.min_price)} dan ${u.formatSum(state.settings.max_price)} gacha</label>
                <input id="u-price" name="price" type="number" step="1000" min="0" max="${state.settings.max_price}" class="form-control" value="${initialPrice}" />
                <div class="form-hint">${state.settings.allow_free ? 'Bepul ulashish uchun 0 kiriting.' : ''}</div>
              </div>

              <div class="alert alert-blue" style="margin-bottom:16px;" id="seller-net-preview">
                <span>💰</span>
                <div>
                  Platforma komissiyasi: <strong>${comm}%</strong><br/>
                  <strong>Siz oladigan summa: <span id="net-amount-val">${u.formatSum(initialNet)}</span></strong> (PRC-04, US-02)
                </div>
              </div>

              <div class="form-group" style="background:var(--surface-alt);padding:12px;border-radius:var(--radius-md);">
                <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;font-size:13.5px;">
                  <input type="checkbox" name="copyrightConfirmed" ${mat ? 'checked' : ''} required style="margin-top:3px;" />
                  <span><strong>Mualliflik huquqi tasdiqi (UPL-10):</strong> Men ushbu ishning muallifiman yoki uni qonuniy sotish huquqiga egaman. Plagiat aniqlansa javobgarlikni zimmamga olaman.</span>
                </label>
              </div>

              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                <button type="button" class="btn btn-secondary" data-step-prev="2">← Orqaga</button>
                <div style="display:flex;gap:8px;">
                  <button type="button" data-upload-submit="draft" class="btn btn-secondary">Qoralama saqlash</button>
                  <button type="button" data-upload-submit="submit" class="btn btn-emerald">Moderatsiyaga yuborish ✓</button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderMyMaterialsTab(user) {
    const store = S();
    const u = U();
    const state = store.getState();
    const list = state.materials.filter((m) => m.seller_id === user.id);

    return `
      <div class="card">
        <div class="card-body">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
            <h1 style="margin:0;font-family:var(--font-serif);font-size:24px;">Mening materiallarim (${list.length})</h1>
            <a href="#/cabinet/upload" class="btn btn-primary btn-sm">+ Yangi material yuklash</a>
          </div>

          ${
            !list.length
              ? `<div class="empty-state"><p>Hozircha material yuklamagansiz.</p><a href="#/cabinet/upload" class="btn btn-primary btn-sm">Birinchi materialni yuklash</a></div>`
              : `
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Sarlavha</th>
                        <th>Narx</th>
                        <th>Holat</th>
                        <th>Ko'rish / Yuklash</th>
                        <th>Amallar</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${list
                        .map(
                          (m) => `
                        <tr>
                          <td>
                            <a href="#/material/${u.escapeHtml(m.slug)}" style="font-weight:600;">${u.escapeHtml(m.title)}</a>
                            <div style="font-size:12px;color:var(--ink-muted);">${u.escapeHtml(m.type)} · ${m.pages_count} sahifa</div>
                            ${m.status === 'rejected' && m.rejection_reason ? `<div style="font-size:12px;color:var(--rose);margin-top:3px;">Sabab: ${u.escapeHtml(m.rejection_reason)}</div>` : ''}
                          </td>
                          <td><strong>${u.formatSum(m.price)}</strong></td>
                          <td>${u.statusBadge(m.status)}</td>
                          <td>👁️ ${m.views_count} · ⬇️ ${m.downloads_count}</td>
                          <td>
                            <div style="display:flex;gap:6px;">
                              <a href="#/cabinet/edit/${m.id}" class="btn btn-secondary btn-sm">Tahrirlash</a>
                              <button type="button" class="btn btn-ghost btn-sm" data-action="archive-mat" data-id="${m.id}">
                                ${m.status === 'archived' ? 'Tiklash' : 'Arxivlash'}
                              </button>
                            </div>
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

  function renderSalesTab(user) {
    const store = S();
    const u = U();
    const state = store.getState();
    const myMatIds = new Set(state.materials.filter((m) => m.seller_id === user.id).map((m) => m.id));
    const mySales = state.orders
      .filter((o) => myMatIds.has(o.material_id) && o.status === 'paid')
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 16px;font-family:var(--font-serif);font-size:24px;">Sotuvlarim (${mySales.length})</h1>
          ${
            !mySales.length
              ? `<div class="empty-state"><p>Hozircha sotuvlar qayd etilmagan.</p></div>`
              : `
                <div class="table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Sana</th>
                        <th>Material</th>
                        <th>Xaridor</th>
                        <th>Narx</th>
                        <th>Komissiya</th>
                        <th>Sof daromad</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${mySales
                        .map((o) => {
                          const mat = state.materials.find((m) => m.id === o.material_id);
                          const buyer = store.getUserById(o.buyer_id);
                          return `
                            <tr>
                              <td>${u.formatDateTime(o.created_at)}</td>
                              <td>${mat ? u.escapeHtml(mat.title) : ''}</td>
                              <td>${buyer ? u.escapeHtml(`${buyer.first_name} ${buyer.last_name}`) : 'Xaridor'}</td>
                              <td>${u.formatSum(o.price)}</td>
                              <td style="color:var(--ink-muted);">${u.formatSum(o.commission_amount)}</td>
                              <td style="color:var(--emerald);font-weight:700;">+${u.formatSum(o.seller_amount)}</td>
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

  function renderBalanceTab(user, sp) {
    const store = S();
    const u = U();
    const state = store.getState();
    const payouts = state.payouts.filter((p) => p.seller_id === user.id);
    const balance = sp ? sp.balance : 0;
    const totalEarned = sp ? sp.total_earned : 0;

    return `
      <div class="kpi-grid" style="grid-template-columns:repeat(2, minmax(0,1fr));">
        <div class="card kpi-card">
          <div class="kpi-card__label">Joriy yechib olish mumkin bo'lgan balans</div>
          <div class="kpi-card__value" style="color:var(--emerald);">${u.formatSum(balance)}</div>
        </div>
        <div class="card kpi-card">
          <div class="kpi-card__label">Jami ishlab topilgan daromad</div>
          <div class="kpi-card__value">${u.formatSum(totalEarned)}</div>
        </div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="card-body">
          <h2 style="margin:0 0 12px;font-size:18px;">Pul yechish so'rovi (PAY-12)</h2>
          <form id="payout-form" class="form-row" style="align-items:end;">
            <div class="form-group" style="margin:0;">
              <label class="form-label" for="po-amount">Summa (min ${u.formatSum(state.settings.min_payout)})</label>
              <input id="po-amount" name="amount" type="number" min="${state.settings.min_payout}" max="${balance}" class="form-control" value="${balance >= state.settings.min_payout ? balance : state.settings.min_payout}" required />
            </div>
            <div class="form-group" style="margin:0;">
              <label class="form-label" for="po-card">Karta raqami (16 xona)</label>
              <input id="po-card" name="card" class="form-control" placeholder="${sp && sp.payout_card_masked ? u.escapeHtml(sp.payout_card_masked) : '8600 1234 5678 9012'}" />
            </div>
            <div>
              <button type="submit" class="btn btn-primary" ${balance < state.settings.min_payout ? 'disabled' : ''}>So'rov yuborish</button>
            </div>
          </form>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <h2 style="margin:0 0 12px;font-size:18px;">Pul yechish so'rovlari tarixi (PAY-13)</h2>
          ${
            !payouts.length
              ? `<p class="form-hint">Hozircha so'rovlar yo'q.</p>`
              : `
                <div class="table-wrap">
                  <table class="data-table">
                    <thead><tr><th>Sana</th><th>Karta</th><th>Summa</th><th>Holat</th><th>Izoh</th></tr></thead>
                    <tbody>
                      ${payouts
                        .map(
                          (p) => `
                        <tr>
                          <td>${u.formatDateTime(p.created_at)}</td>
                          <td>${u.escapeHtml(p.card_masked)}</td>
                          <td><strong>${u.formatSum(p.amount)}</strong></td>
                          <td>${u.statusBadge(p.status)}</td>
                          <td style="color:var(--ink-muted);">${u.escapeHtml(p.note || '—')}</td>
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

  function renderStatsTab(user, sp) {
    const store = S();
    const u = U();
    const state = store.getState();
    const myMats = state.materials.filter((m) => m.seller_id === user.id);
    const totalViews = myMats.reduce((s, m) => s + (m.views_count || 0), 0);
    const totalDownloads = myMats.reduce((s, m) => s + (m.downloads_count || 0), 0);

    const chartData = myMats.slice(0, 6).map((m) => ({
      label: m.title.slice(0, 10) + '…',
      value: m.downloads_count,
      display: `${m.downloads_count}`
    }));

    return `
      <div class="kpi-grid" style="grid-template-columns:repeat(3, minmax(0,1fr));">
        <div class="card kpi-card"><div class="kpi-card__label">Jami ko'rishlar</div><div class="kpi-card__value">${u.formatNumber(totalViews)}</div></div>
        <div class="card kpi-card"><div class="kpi-card__label">Jami yuklab olishlar</div><div class="kpi-card__value">${u.formatNumber(totalDownloads)}</div></div>
        <div class="card kpi-card"><div class="kpi-card__label">Jami daromad</div><div class="kpi-card__value" style="color:var(--emerald);">${u.formatSum(sp ? sp.total_earned : 0)}</div></div>
      </div>
      <div class="card">
        <div class="card-body">
          <h2 style="margin:0 0 12px;font-size:18px;">Materiallar bo'yicha yuklab olishlar grafigi</h2>
          ${u.renderBarChartSvg(chartData)}
        </div>
      </div>
    `;
  }

  function renderFavoritesTab(user) {
    const store = S();
    const state = store.getState();
    const favMats = state.favorites
      .filter((f) => f.user_id === user.id)
      .map((f) => state.materials.find((m) => m.id === f.material_id))
      .filter(Boolean);

    return `
      <div class="card">
        <div class="card-body">
          <h1 style="margin:0 0 16px;font-family:var(--font-serif);font-size:24px;">Sevimlilar (${favMats.length})</h1>
          ${
            !favMats.length
              ? `<div class="empty-state"><p>Sevimlilar ro'yxati bo'sh.</p><a href="#/catalog" class="btn btn-primary btn-sm">Katalogni ko'rish</a></div>`
              : `<div class="grid-2">${favMats.map((m) => window.SciPagesPublic.renderMaterialCard(m)).join('')}</div>`
          }
        </div>
      </div>
    `;
  }

  function renderNotificationsTab(user) {
    const store = S();
    const u = U();
    const state = store.getState();
    const list = state.notifications.filter((n) => n.user_id === user.id);

    return `
      <div class="card">
        <div class="card-body">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h1 style="margin:0;font-family:var(--font-serif);font-size:24px;">Bildirishnomalar</h1>
            <button type="button" class="btn btn-secondary btn-sm" id="mark-notifs-read">Hammasini o'qilgan qilish</button>
          </div>
          ${
            !list.length
              ? `<p class="form-hint">Bildirishnomalar yo'q.</p>`
              : list
                  .map(
                    (n) => `
                <div style="padding:12px 14px;border:1px solid var(--border);border-radius:var(--radius-md);margin-bottom:10px;background:${n.read_at ? 'var(--surface)' : 'var(--primary-soft)'};">
                  <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                    <strong>${u.escapeHtml(n.title)}</strong>
                    <span style="font-size:12px;color:var(--ink-muted);">${u.formatDateTime(n.created_at)}</span>
                  </div>
                  <div style="font-size:13.5px;color:var(--ink-secondary);">${u.escapeHtml(n.message)}</div>
                </div>
              `
                  )
                  .join('')
          }
        </div>
      </div>
    `;
  }

  window.SciPagesCabinet = {
    renderCabinetPage
  };
})(window);
