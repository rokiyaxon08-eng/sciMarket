(function (window) {
  'use strict';

  const U = () => window.SciUtils;
  const S = () => window.SciStore;

  function renderMaterialCard(mat, query = '') {
    const store = S();
    const u = U();
    const cat = store.getCategoryById(mat.category_id);
    const seller = store.getUserById(mat.seller_id);
    const fav = store.isFavorite(mat.id);
    const current = store.getCurrentUser();
    const purchased = current ? store.hasPurchased(current.id, mat.id) : false;
    const isOwner = current && current.id === mat.seller_id;
    const initials = seller ? `${seller.first_name[0] || ''}${seller.last_name[0] || ''}` : 'SM';

    return `
      <article class="card card--hover material-card">
        <div class="card-body" style="display:flex;flex-direction:column;height:100%;">
          <div class="material-card__top">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="badge badge-blue">${u.escapeHtml(mat.type)}</span>
              ${cat ? `<span class="badge badge-slate">${u.escapeHtml(cat.name_uz)}</span>` : ''}
            </div>
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              style="padding:4px 8px;font-size:15px;"
              data-action="toggle-fav"
              data-id="${mat.id}"
              title="${fav ? "Sevimlilardan o'chirish" : "Sevimlilarga qo'shish"}"
              aria-label="Sevimlilarga qo'shish"
            >${fav ? '❤️' : '🤍'}</button>
          </div>

          <h3 class="material-card__title">
            <a href="#/material/${u.escapeHtml(mat.slug)}">${u.highlightText(mat.title, query)}</a>
          </h3>

          <p class="material-card__abstract">${u.highlightText(mat.abstract, query)}</p>

          <div class="material-card__meta">
            <span>📄 ${mat.pages_count} sahifa</span>
            <span>🌐 ${u.escapeHtml(mat.language)}</span>
            <span>📅 ${mat.year}</span>
            <span>⬇️ ${mat.downloads_count}</span>
            ${mat.rating_avg ? `<span>⭐ ${mat.rating_avg}</span>` : ''}
          </div>

          <div class="material-card__author">
            <span class="avatar-sm">${u.escapeHtml(initials)}</span>
            <a href="#/author/${mat.seller_id}" style="color:var(--ink-secondary);font-weight:600;">
              ${seller ? u.highlightText(`${seller.first_name} ${seller.last_name}`, query) : 'Muallif'}
            </a>
          </div>

          <div class="material-card__footer">
            <div>
              <div class="price-tag ${mat.price === 0 ? 'price-tag--free' : ''}">${u.formatSum(mat.price)}</div>
            </div>
            <div style="display:flex;gap:6px;">
              ${
                purchased || isOwner
                  ? `<a href="#/material/${u.escapeHtml(mat.slug)}" class="btn btn-emerald btn-sm">Yuklab olish</a>`
                  : `<a href="#/material/${u.escapeHtml(mat.slug)}" class="btn btn-secondary btn-sm">Ko'rish</a>
                     <button type="button" class="btn btn-primary btn-sm" data-action="quick-buy" data-id="${mat.id}">Sotib olish</button>`
              }
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderHomePage() {
    const store = S();
    const u = U();
    const state = store.getState();
    const approved = store.getPublicMaterials({ sort: 'popular' });
    const newest = store.getPublicMaterials({ sort: 'newest' });
    const topCategories = state.categories.filter((c) => !c.parent_id && c.is_active);

    const catCounts = {};
    approved.forEach((m) => {
      const bc = store.getCategoryBreadcrumb(m.category_id);
      const rootId = bc[0] ? bc[0].id : m.category_id;
      catCounts[rootId] = (catCounts[rootId] || 0) + 1;
    });

    return `
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <div class="hero__eyebrow">🎓 O'zbekiston tadqiqotchilari va talabalari uchun ishonchli platforma</div>
            <h1 class="hero__title">Ilmiy maqola, tezis va dissertatsiyalarni toping hamda daromad oling</h1>
            <p class="hero__subtitle">
              Lotin va kirill alifbosida tezkor qidiruv, xarid oldidan 1–2 sahifali bepul preview, Payme/Click/Uzum Pay orqali xavfsiz to'lov va darhol yuklab olish.
            </p>
            <form class="hero-search" id="hero-search-form">
              <input
                type="search"
                id="hero-search-input"
                placeholder="Masalan: sun'iy intellekt, сунъий интеллект, OWASP, iqtisodiyot..."
                aria-label="Ilmiy materiallarni qidirish"
              />
              <button type="submit" class="btn btn-primary btn-lg">Qidirish</button>
            </form>
            <div class="hero-pills">
              <span style="font-size:12.5px;color:#94a3b8;align-self:center;">Ommabop:</span>
              <a href="#/catalog?q=sun'iy%20intellekt" class="hero-pill">Sun'iy intellekt</a>
              <a href="#/catalog?q=Open%20Banking" class="hero-pill">Open Banking</a>
              <a href="#/catalog?q=OWASP" class="hero-pill">Kiberxavfsizlik</a>
              <a href="#/catalog?type=Tezis" class="hero-pill">Tezislar</a>
              <a href="#/catalog?type=Dissertatsiya%20bobi" class="hero-pill">Dissertatsiya boblari</a>
            </div>
          </div>

          <div class="hero-card">
            <div class="hero-stats">
              <div class="hero-stat">
                <div class="hero-stat__value">${approved.length}+</div>
                <div class="hero-stat__label">Tasdiqlangan materiallar</div>
              </div>
              <div class="hero-stat">
                <div class="hero-stat__value">${state.seller_profiles.length * 250}+</div>
                <div class="hero-stat__label">Faol tadqiqotchilar</div>
              </div>
              <div class="hero-stat">
                <div class="hero-stat__value">${100 - state.settings.commission_percent}%</div>
                <div class="hero-stat__label">Muallif ulushi</div>
              </div>
              <div class="hero-stat">
                <div class="hero-stat__value">24 soat</div>
                <div class="hero-stat__label">Moderatsiya tezligi</div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <a href="#/catalog" class="btn btn-primary" style="width:100%;">Katalogni ko'rish →</a>
              <a href="#/cabinet/upload" class="btn btn-secondary" style="width:100%;background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.22);">
                Material yuklash va sotish
              </a>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title">Fan sohalari bo'yicha katalog</h2>
              <p class="section-subtitle">Yo'nalishni tanlab kerakli ilmiy ishlarni tezkor filtrlang</p>
            </div>
            <a href="#/catalog" class="btn btn-secondary btn-sm">Barcha sohalar →</a>
          </div>
          <div class="grid-4">
            ${topCategories
              .map(
                (cat) => `
              <a href="#/catalog?cat=${cat.id}" class="card card--hover subject-tile" style="text-decoration:none;">
                <div class="subject-tile__icon">${cat.icon || '📚'}</div>
                <div class="subject-tile__name">${u.escapeHtml(cat.name_uz)}</div>
                <div class="subject-tile__count">${catCounts[cat.id] || 0} ta material</div>
              </a>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="section section--alt">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title">Eng mashhur ilmiy ishlar</h2>
              <p class="section-subtitle">Tadqiqotchilar tomonidan eng ko'p yuklab olingan maqola va tezislar</p>
            </div>
            <a href="#/catalog?sort=popular" class="btn btn-secondary btn-sm">Hammasi →</a>
          </div>
          <div class="grid-cards">
            ${approved.slice(0, 6).map((m) => renderMaterialCard(m)).join('')}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title">Yangi qo'shilgan materiallar</h2>
              <p class="section-subtitle">Moderator tekshiruvidan muvaffaqiyatli o'tgan so'nggi ishlar</p>
            </div>
            <a href="#/catalog?sort=newest" class="btn btn-secondary btn-sm">Yangilari →</a>
          </div>
          <div class="grid-cards">
            ${newest.slice(0, 3).map((m) => renderMaterialCard(m)).join('')}
          </div>
        </div>
      </section>

      <section class="section section--alt">
        <div class="container">
          <div class="section-header">
            <div>
              <h2 class="section-title">Platforma qanday ishlaydi?</h2>
              <p class="section-subtitle">Xaridorlar va mualliflar uchun shaffof va xavfsiz jarayon</p>
            </div>
          </div>
          <div class="grid-2">
            <div class="card">
              <div class="card-body">
                <span class="badge badge-blue" style="margin-bottom:10px;">Xaridor oqimi</span>
                <h3 style="margin:0 0 12px;">3 qadamda xavfsiz xarid va yuklab olish</h3>
                <ol style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;color:var(--ink-secondary);">
                  <li><strong>Qidiruv va Preview:</strong> Katalogda filtrlang va xarid oldidan dastlabki 1–2 sahifani bepul o'qing.</li>
                  <li><strong>Xavfsiz to'lov:</strong> Payme, Click, Uzum Pay yoki Humo/Uzcard kartasi orqali to'lang.</li>
                  <li><strong>Darhol yuklab olish:</strong> To'lov tasdiqlangach, 10 daqiqalik shaxsiy imzolangan havola va chek taqdim etiladi.</li>
                </ol>
              </div>
            </div>
            <div class="card">
              <div class="card-body">
                <span class="badge badge-emerald" style="margin-bottom:10px;">Sotuvchi / Muallif oqimi</span>
                <h3 style="margin:0 0 12px;">Ilmiy mehnatingizdan barqaror daromad</h3>
                <ol style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;color:var(--ink-secondary);">
                  <li><strong>Oson yuklash:</strong> PDF/DOCX fayl va annotatsiyani yuklang, narxni o'zingiz belgilang (komissiya ${state.settings.commission_percent}%).</li>
                  <li><strong>Tezkor moderatsiya:</strong> Moderator tekshiruvidan so'ng materialingiz katalogda nashr qilinadi.</li>
                  <li><strong>Balans va pul yechish:</strong> Har bir sotuvdan sof daromad balansingizga tushadi va istalgan payt kartaga yechib olasiz.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderCatalogPage(queryParams) {
    const store = S();
    const u = U();
    const state = store.getState();

    const filters = {
      q: queryParams.get('q') || '',
      categoryId: queryParams.get('cat') || '',
      type: queryParams.get('type') || '',
      language: queryParams.get('lang') || '',
      year: queryParams.get('year') || '',
      priceMin: queryParams.get('min') || '',
      priceMax: queryParams.get('max') || '',
      sort: queryParams.get('sort') || 'newest'
    };

    const page = Math.max(1, Number(queryParams.get('page')) || 1);
    const perPage = 6;

    const allMatched = store.getPublicMaterials(filters);
    const totalPages = Math.max(1, Math.ceil(allMatched.length / perPage));
    const safePage = Math.min(page, totalPages);
    const pagedItems = allMatched.slice((safePage - 1) * perPage, safePage * perPage);

    const similarItems =
      allMatched.length === 0 ? store.getPublicMaterials({ sort: 'popular' }).slice(0, 3) : [];

    const types = ['Ilmiy maqola', 'Tezis', 'Referat', 'Kurs ishi', 'Dissertatsiya bobi', 'Boshqa'];
    const langs = ["O'zbek", 'Rus', 'Ingliz'];

    return `
      <section class="section" style="padding-top:28px;">
        <div class="container">
          <div class="breadcrumbs">
            <a href="#/">Bosh sahifa</a> <span>/</span> <span>Katalog</span>
          </div>

          <div class="catalog-layout">
            <aside class="card filter-panel" aria-label="Qidiruv filtrlari">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
                <h2 style="margin:0;font-size:17px;">Filtrlar</h2>
                <a href="#/catalog" class="btn btn-ghost btn-sm">Tozalash</a>
              </div>

              <form id="catalog-filter-form">
                <div class="filter-group">
                  <label for="f-q">Qidiruv so'zi (lotin/kirill)</label>
                  <input id="f-q" name="q" type="search" class="form-control" value="${u.escapeHtml(filters.q)}" placeholder="Sarlavha, muallif, kalit so'z..." />
                </div>

                <div class="filter-group">
                  <label for="f-cat">Fan sohasi</label>
                  <select id="f-cat" name="cat" class="form-control">
                    <option value="">Barcha sohalar</option>
                    ${state.categories
                      .map((c) => {
                        const prefix = c.parent_id ? '↳ ' : '';
                        return `<option value="${c.id}" ${String(filters.categoryId) === String(c.id) ? 'selected' : ''}>${prefix}${u.escapeHtml(c.name_uz)}</option>`;
                      })
                      .join('')}
                  </select>
                </div>

                <div class="filter-group">
                  <label for="f-type">Material turi</label>
                  <select id="f-type" name="type" class="form-control">
                    <option value="">Barcha turlar</option>
                    ${types
                      .map((t) => `<option value="${u.escapeHtml(t)}" ${filters.type === t ? 'selected' : ''}>${u.escapeHtml(t)}</option>`)
                      .join('')}
                  </select>
                </div>

                <div class="filter-group">
                  <label for="f-lang">Til</label>
                  <select id="f-lang" name="lang" class="form-control">
                    <option value="">Barcha tillar</option>
                    ${langs
                      .map((l) => `<option value="${u.escapeHtml(l)}" ${filters.language === l ? 'selected' : ''}>${u.escapeHtml(l)}</option>`)
                      .join('')}
                  </select>
                </div>

                <div class="filter-group">
                  <label>Narx oralig'i (so'm)</label>
                  <div class="form-row">
                    <input type="number" name="min" class="form-control" placeholder="Dan" value="${u.escapeHtml(filters.priceMin)}" min="0" />
                    <input type="number" name="max" class="form-control" placeholder="Gacha" value="${u.escapeHtml(filters.priceMax)}" min="0" />
                  </div>
                </div>

                <div class="filter-group">
                  <label for="f-year">Yil</label>
                  <select id="f-year" name="year" class="form-control">
                    <option value="">Barcha yillar</option>
                    <option value="2026" ${filters.year === '2026' ? 'selected' : ''}>2026</option>
                    <option value="2025" ${filters.year === '2025' ? 'selected' : ''}>2025</option>
                  </select>
                </div>

                <button type="submit" class="btn btn-primary" style="width:100%;">Filtrlash</button>
              </form>
            </aside>

            <div>
              <div class="catalog-toolbar">
                <div>
                  <h1 style="margin:0;font-family:var(--font-serif);font-size:26px;">Ilmiy materiallar katalogi</h1>
                  <div class="form-hint" style="margin-top:2px;">
                    Topildi: <strong>${allMatched.length}</strong> ta material
                    ${filters.q ? `· So'rov: «<strong>${u.escapeHtml(filters.q)}</strong>»` : ''}
                  </div>
                </div>

                <div style="display:flex;align-items:center;gap:8px;">
                  <label for="catalog-sort" style="font-size:13px;color:var(--ink-muted);font-weight:600;">Saralash:</label>
                  <select id="catalog-sort" class="form-control" style="width:auto;">
                    <option value="newest" ${filters.sort === 'newest' ? 'selected' : ''}>Yangilar</option>
                    <option value="popular" ${filters.sort === 'popular' ? 'selected' : ''}>Mashhurlar</option>
                    <option value="price_asc" ${filters.sort === 'price_asc' ? 'selected' : ''}>Arzon → Qimmat</option>
                    <option value="price_desc" ${filters.sort === 'price_desc' ? 'selected' : ''}>Qimmat → Arzon</option>
                    <option value="rating" ${filters.sort === 'rating' ? 'selected' : ''}>Yuqori reyting</option>
                  </select>
                </div>
              </div>

              ${
                pagedItems.length
                  ? `
                    <div class="grid-cards" style="grid-template-columns:repeat(2, minmax(0, 1fr));">
                      ${pagedItems.map((m) => renderMaterialCard(m, filters.q)).join('')}
                    </div>
                    ${
                      totalPages > 1
                        ? `
                      <div class="pagination" aria-label="Sahifalar">
                        ${Array.from({ length: totalPages }, (_, i) => i + 1)
                          .map(
                            (p) => `
                          <button type="button" class="page-btn ${p === safePage ? 'active' : ''}" data-catalog-page="${p}">${p}</button>
                        `
                          )
                          .join('')}
                      </div>
                    `
                        : ''
                    }
                  `
                  : `
                    <div class="empty-state">
                      <div style="font-size:34px;margin-bottom:8px;">🔍</div>
                      <h3 style="margin:0 0 6px;">So'rovingiz bo'yicha material topilmadi</h3>
                      <p style="color:var(--ink-muted);margin:0 0 16px;">Filtrlarni yumshating yoki quyidagi o'xshash ommabop materiallarni ko'ring (SRCH-07):</p>
                      <a href="#/catalog" class="btn btn-secondary btn-sm">Barcha materiallarni ko'rish</a>
                    </div>
                    <h3 style="margin:26px 0 14px;">O'xshash va mashhur takliflar</h3>
                    <div class="grid-cards">
                      ${similarItems.map((m) => renderMaterialCard(m)).join('')}
                    </div>
                  `
              }
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderMaterialDetailPage(slug) {
    const store = S();
    const u = U();
    const state = store.getState();
    const mat = store.getMaterialBySlug(slug);

    if (!mat) {
      return `
        <section class="section"><div class="container">
          <div class="empty-state">
            <h2>Material topilmadi</h2>
            <p>Ushbu material o'chirilgan yoki havola noto'g'ri bo'lishi mumkin.</p>
            <a href="#/catalog" class="btn btn-primary">Katalogga qaytish</a>
          </div>
        </div></section>
      `;
    }

    const current = store.getCurrentUser();
    const seller = store.getUserById(mat.seller_id);
    const sp = store.getSellerProfile(mat.seller_id);
    const breadcrumb = store.getCategoryBreadcrumb(mat.category_id);
    const isOwner = current && current.id === mat.seller_id;
    const isAdminOrMod = current && (current.role === 'admin' || current.role === 'moderator');
    const purchased = current ? store.hasPurchased(current.id, mat.id) : false;
    const sellerBlocked = seller && seller.status === 'blocked';

    if ((mat.status !== 'approved' || sellerBlocked) && !isOwner && !isAdminOrMod && !purchased) {
      return `
        <section class="section"><div class="container">
          <div class="empty-state">
            <h2>Material katalogda mavjud emas</h2>
            <p>Ushbu material moderatsiyada, arxivlangan yoki muallif profili vaqtincha cheklangan.</p>
            <a href="#/catalog" class="btn btn-primary">Katalogga qaytish</a>
          </div>
        </div></section>
      `;
    }

    const fav = store.isFavorite(mat.id);
    const reviews = state.reviews.filter((r) => r.material_id === mat.id && r.status === 'approved');
    const inCart = state.session.cart.includes(mat.id);
    const todayDownloads = current ? store.getTodayDownloadCount(current.id, mat.id) : 0;
    const limit = state.settings.daily_download_limit || 5;

    return `
      <section class="section" style="padding-top:26px;">
        <div class="container">
          <div class="breadcrumbs">
            <a href="#/">Bosh sahifa</a> <span>/</span>
            <a href="#/catalog">Katalog</a>
            ${breadcrumb.map((c) => `<span>/</span> <a href="#/catalog?cat=${c.id}">${u.escapeHtml(c.name_uz)}</a>`).join('')}
          </div>

          <div class="detail-layout">
            <div>
              <div class="card" style="margin-bottom:20px;">
                <div class="card-body">
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                    <span class="badge badge-blue">${u.escapeHtml(mat.type)}</span>
                    ${mat.status !== 'approved' ? u.statusBadge(mat.status) : ''}
                    <span class="badge badge-slate">🌐 ${u.escapeHtml(mat.language)}</span>
                    <span class="badge badge-slate">📄 ${mat.pages_count} sahifa</span>
                    <span class="badge badge-slate">📅 ${mat.year}-yil</span>
                  </div>

                  <h1 style="font-family:var(--font-serif);font-size:28px;line-height:1.25;margin:0 0 12px;">
                    ${u.escapeHtml(mat.title)}
                  </h1>

                  <div style="display:flex;flex-wrap:wrap;gap:16px;font-size:13.5px;color:var(--ink-muted);margin-bottom:18px;">
                    <span>⭐ <strong>${mat.rating_avg || 'Yangi'}</strong> (${reviews.length} sharh)</span>
                    <span>⬇️ <strong>${mat.downloads_count}</strong> yuklab olish</span>
                    <span>👁️ <strong>${mat.views_count}</strong> ko'rish</span>
                    <span>🗓️ Yuklangan: ${u.formatDate(mat.created_at)}</span>
                  </div>

                  <h3 style="margin:0 0 8px;font-size:16px;">Annotatsiya</h3>
                  <p style="margin:0 0 16px;color:var(--ink-secondary);">${u.escapeHtml(mat.abstract)}</p>

                  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;">
                    ${(mat.keywords || []).map((k) => `<a href="#/catalog?q=${encodeURIComponent(k)}" class="badge badge-slate">#${u.escapeHtml(k)}</a>`).join('')}
                  </div>

                  <div class="alert alert-amber">
                    <span>⚠️</span>
                    <div>
                      <strong>Akademik halollik eslatmasi:</strong> SciMarket materiallari namuna, metodologik tayanch va o'rganish maqsadida taqdim etiladi.
                      <em>Materialni o'z nomingizdan topshirish akademik qoidalarni buzishi mumkin.</em>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 1-2 Sahifa Preview (CAT-04, US-05) -->
              <div class="card" style="margin-bottom:20px;">
                <div class="card-body">
                  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px;">
                    <h2 style="margin:0;font-size:19px;">📄 Dastlabki 1–2 sahifa ko'rinishi (Preview)</h2>
                    <span class="badge badge-emerald">Bepul tanishish</span>
                  </div>
                  <div class="paper-preview">
                    <div class="paper-preview__header">
                      <div style="font-size:12px;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.06em;">
                        ${u.escapeHtml(mat.type)} · ${u.escapeHtml(mat.language)} · ${mat.year}
                      </div>
                      <div style="font-size:20px;font-weight:700;margin-top:4px;">${u.escapeHtml(mat.title)}</div>
                      <div style="font-size:14px;color:var(--ink-secondary);margin-top:4px;">
                        Muallif: ${seller ? u.escapeHtml(`${seller.first_name} ${seller.last_name}`) : ''}
                      </div>
                    </div>
                    <div style="white-space:pre-line;font-size:15.5px;line-height:1.7;color:var(--ink);">
                      ${u.escapeHtml(mat.preview_text)}
                    </div>
                    ${
                      !purchased && !isOwner && mat.price > 0
                        ? `
                      <div class="paper-preview__fade">
                        <strong>Qolgan ${Math.max(1, mat.pages_count - 2)} sahifa yopiq</strong> — to'liq faylni (${u.escapeHtml(mat.file_name)}, ${u.formatBytes(mat.file_size)}) yuklab olish uchun xarid qiling.
                      </div>
                    `
                        : ''
                    }
                  </div>
                </div>
              </div>

              <!-- Sharhlar (CAT-08) -->
              <div class="card" id="reviews-section">
                <div class="card-body">
                  <h2 style="margin:0 0 14px;font-size:19px;">💬 Xaridorlar sharhlari (${reviews.length})</h2>
                  ${
                    purchased
                      ? `
                    <form id="review-form" style="background:var(--surface-alt);padding:14px;border-radius:var(--radius-md);margin-bottom:18px;">
                      <input type="hidden" name="material_id" value="${mat.id}" />
                      <div class="form-row" style="margin-bottom:10px;">
                        <div>
                          <label class="form-label" for="rev-rating">Baho (1–5 yulduz)</label>
                          <select id="rev-rating" name="rating" class="form-control">
                            <option value="5">★★★★★ (5 - A'lo)</option>
                            <option value="4">★★★★☆ (4 - Yaxshi)</option>
                            <option value="3">★★★☆☆ (3 - Qoniqarli)</option>
                            <option value="2">★★☆☆☆ (2 - Past)</option>
                            <option value="1">★☆☆☆☆ (1 - Yomon)</option>
                          </select>
                        </div>
                      </div>
                      <div class="form-group" style="margin-bottom:10px;">
                        <label class="form-label" for="rev-comment">Sizning sharhingiz</label>
                        <textarea id="rev-comment" name="comment" class="form-control" rows="2" placeholder="Material sifati haqida fikringizni yozing..." required></textarea>
                      </div>
                      <button type="submit" class="btn btn-primary btn-sm">Sharh qoldirish</button>
                    </form>
                  `
                      : `<p class="form-hint" style="margin-bottom:14px;">Sharh va baho faqat ushbu materialni xarid qilgan foydalanuvchilar tomonidan qoldiriladi (CAT-08).</p>`
                  }

                  ${
                    reviews.length
                      ? reviews
                          .map((r) => {
                            const reviewer = store.getUserById(r.user_id);
                            return `
                              <div style="border-top:1px solid var(--border);padding:12px 0;">
                                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                                  <strong>${reviewer ? u.escapeHtml(`${reviewer.first_name} ${reviewer.last_name}`) : 'Foydalanuvchi'}</strong>
                                  <span style="font-size:12px;color:var(--ink-muted);">${u.formatDate(r.created_at)}</span>
                                </div>
                                <div style="margin-bottom:4px;">${u.renderStars(r.rating)}</div>
                                <p style="margin:0;color:var(--ink-secondary);font-size:14px;">${u.escapeHtml(r.comment)}</p>
                              </div>
                            `;
                          })
                          .join('')
                      : '<p class="form-hint">Hozircha sharhlar yo\'q.</p>'
                  }
                </div>
              </div>
            </div>

            <!-- Right Sticky Action Box -->
            <aside class="detail-sticky">
              <div class="card" style="margin-bottom:16px;">
                <div class="card-body">
                  <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:14px;">
                    <span style="font-size:13px;color:var(--ink-muted);font-weight:600;">Material narxi</span>
                    <span class="price-tag ${mat.price === 0 ? 'price-tag--free' : ''}" style="font-size:24px;">
                      ${u.formatSum(mat.price)}
                    </span>
                  </div>

                  <div style="font-size:13px;color:var(--ink-secondary);display:flex;flex-direction:column;gap:6px;margin-bottom:16px;padding:12px;background:var(--surface-alt);border-radius:var(--radius-sm);">
                    <div>📎 Fayl: <strong>${u.escapeHtml(mat.file_name)}</strong> (${u.formatBytes(mat.file_size)})</div>
                    <div>🔒 Yopiq saqlash (Signed URL, ${state.settings.signed_url_minutes} daqiqa)</div>
                    <div>🧾 Elektron chek va kabinetda saqlash</div>
                  </div>

                  ${
                    purchased || isOwner || isAdminOrMod
                      ? `
                        <div class="alert alert-emerald" style="margin-bottom:12px;">
                          <span>✅</span>
                          <div>${isOwner ? 'Siz ushbu material muallifisiz.' : 'Material sizning xaridlaringiz ro\'yxatida mavjud.'}</div>
                        </div>
                        <button type="button" class="btn btn-emerald btn-lg" style="width:100%;margin-bottom:8px;" data-action="download-mat" data-id="${mat.id}">
                          ⬇️ Faylni yuklab olish
                        </button>
                        ${
                          purchased && !isOwner
                            ? `<div class="form-hint" style="text-align:center;">Bugungi limit: ${todayDownloads} / ${limit} marta (DL-03)</div>`
                            : ''
                        }
                      `
                      : `
                        <button type="button" class="btn btn-primary btn-lg" style="width:100%;margin-bottom:8px;" data-action="quick-buy" data-id="${mat.id}">
                          ${mat.price === 0 ? 'Bepul olish' : 'Hozir sotib olish'}
                        </button>
                        ${
                          mat.price > 0
                            ? `<button type="button" class="btn btn-secondary" style="width:100%;margin-bottom:10px;" data-action="add-cart" data-id="${mat.id}">
                                ${inCart ? "✓ Savatda bor (Savatga o'tish)" : "🛒 Savatga qo'shish"}
                              </button>`
                            : ''
                        }
                      `
                  }

                  <div style="display:flex;gap:8px;margin-top:8px;">
                    <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-action="toggle-fav" data-id="${mat.id}">
                      ${fav ? '❤️ Sevimlilarda' : '🤍 Saqlash'}
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm" style="flex:1;" data-action="open-report" data-id="${mat.id}">
                      🚩 Shikoyat qilish
                    </button>
                  </div>
                </div>
              </div>

              <!-- Author Card -->
              ${
                seller
                  ? `
                <div class="card">
                  <div class="card-body">
                    <div style="font-size:12px;text-transform:uppercase;color:var(--ink-muted);font-weight:700;margin-bottom:10px;">Muallif haqida</div>
                    <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                      <span class="avatar-sm" style="width:42px;height:42px;font-size:15px;">${u.escapeHtml(seller.first_name[0] + seller.last_name[0])}</span>
                      <div>
                        <a href="#/author/${seller.id}" style="font-weight:700;font-size:15px;color:var(--ink);">${u.escapeHtml(`${seller.first_name} ${seller.last_name}`)}</a>
                        <div style="font-size:12.5px;color:var(--ink-muted);">${sp ? u.escapeHtml(sp.academic_degree) : 'Tadqiqotchi'}</div>
                      </div>
                    </div>
                    ${sp && sp.organization ? `<div style="font-size:13px;color:var(--ink-secondary);margin-bottom:8px;">🏛️ ${u.escapeHtml(sp.organization)}</div>` : ''}
                    ${sp && sp.bio ? `<p style="font-size:13px;color:var(--ink-muted);margin:0 0 12px;">${u.escapeHtml(sp.bio)}</p>` : ''}
                    <a href="#/author/${seller.id}" class="btn btn-secondary btn-sm" style="width:100%;">Muallifning barcha ishlari</a>
                  </div>
                </div>
              `
                  : ''
              }
            </aside>
          </div>
        </div>
      </section>
    `;
  }

  function renderAuthorProfilePage(userId) {
    const store = S();
    const u = U();
    const author = store.getUserById(userId);
    if (!author) {
      return `<section class="section"><div class="container"><div class="empty-state"><h2>Muallif topilmadi</h2><a href="#/catalog" class="btn btn-primary">Katalogga qaytish</a></div></div></section>`;
    }
    const sp = store.getSellerProfile(author.id);
    const mats = store.getPublicMaterials({}).filter((m) => m.seller_id === author.id);
    const totalDl = mats.reduce((s, m) => s + m.downloads_count, 0);

    return `
      <section class="section" style="padding-top:28px;">
        <div class="container">
          <div class="card" style="margin-bottom:24px;">
            <div class="card-body" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:18px;">
              <div style="display:flex;align-items:center;gap:16px;">
                <span class="avatar-sm" style="width:64px;height:64px;font-size:22px;">${u.escapeHtml(author.first_name[0] + author.last_name[0])}</span>
                <div>
                  <h1 style="margin:0 0 4px;font-family:var(--font-serif);font-size:26px;">${u.escapeHtml(`${author.first_name} ${author.last_name}`)}</h1>
                  <div style="color:var(--ink-secondary);font-weight:600;">${sp ? u.escapeHtml(sp.academic_degree) : 'Muallif'} · ${sp ? u.escapeHtml(sp.organization) : ''}</div>
                  ${sp && sp.bio ? `<p style="margin:8px 0 0;color:var(--ink-muted);max-width:660px;">${u.escapeHtml(sp.bio)}</p>` : ''}
                </div>
              </div>
              <div style="display:flex;gap:16px;">
                <div style="text-align:center;padding:10px 16px;background:var(--surface-alt);border-radius:var(--radius-md);">
                  <div style="font-size:20px;font-weight:800;">${mats.length}</div>
                  <div style="font-size:12px;color:var(--ink-muted);">Materiallar</div>
                </div>
                <div style="text-align:center;padding:10px 16px;background:var(--surface-alt);border-radius:var(--radius-md);">
                  <div style="font-size:20px;font-weight:800;">${totalDl}</div>
                  <div style="font-size:12px;color:var(--ink-muted);">Yuklab olishlar</div>
                </div>
              </div>
            </div>
          </div>

          <h2 style="margin:0 0 16px;font-family:var(--font-serif);">Muallifning nashr etilgan materiallari</h2>
          ${
            mats.length
              ? `<div class="grid-cards">${mats.map((m) => renderMaterialCard(m)).join('')}</div>`
              : `<div class="empty-state"><p>Hozircha tasdiqlangan materiallar mavjud emas.</p></div>`
          }
        </div>
      </section>
    `;
  }

  function renderStaticPage(slug) {
    const pages = {
      'biz-haqimizda': {
        title: 'Biz haqimizda — SciMarket',
        body: `
          <p><strong>SciMarket</strong> — talabalar, magistrantlar, doktorantlar va o'qituvchilar uchun ilmiy maqolalar, konferensiya tezislari, dissertatsiya boblari hamda metodik qo'llanmalarni qonuniy va xavfsiz almashish platformasi.</p>
          <h3>Missiyamiz</h3>
          <p>Tarqoq Telegram kanallari va norasmiy manbalardagi tartibsizlikka chek qo'yib, mualliflarning intellektual mehnatini munosib rag'batlantiradigan va tadqiqotchilarga sifatli materiallarni tezkor topish imkonini beradigan yagona ilmiy ekotizim yaratish.</p>
        `
      },
      shartlar: {
        title: 'Foydalanish shartlari (Ommaviy offerta)',
        body: `
          <p>1. Sotuvchi platformaga yuklanayotgan har bir materialning muallifi ekanini yoki uni sotish huquqiga egaligini tasdiqlaydi.</p>
          <p>2. Platforma har bir muvaffaqiyatli tranzaksiyadan belgilangan komissiyani ushlab qoladi (sozlamalar admin panel orqali boshqariladi).</p>
          <p>3. <strong>Akademik halollik:</strong> Materiallar faqat o'rganish, tahlil qilish va ilmiy namuna sifatida foydalanish uchun taqdim etiladi.</p>
        `
      },
      maxfiylik: {
        title: 'Maxfiylik siyosati',
        body: `
          <p>Foydalanuvchilarning shaxsiy ma'lumotlari O'zbekiston Respublikasining «Shaxsga doir ma'lumotlar to'g'risida»gi qonuniga muvofiq qayta ishlanadi.</p>
          <p>Bank kartasi ma'lumotlari platforma serverlarida saqlanmaydi; to'lovlar sertifikatlangan to'lov tizimlari (Payme, Click, Uzum Pay) himoyalangan sahifalari orqali amalga oshiriladi.</p>
        `
      },
      qaytarish: {
        title: 'To\'lovni qaytarish (Refund) siyosati',
        body: `
          <p>Xarid qilingan faylda texnik nosozlik aniqlansa (fayl ochilmasa yoki ko'rsatilgan tavsifga umuman mos kelmasa), xaridor xarid qilingan paytdan boshlab <strong>24 soat ichida</strong> «Xaridlarim» bo'limidan qaytarish so'rovi yuborishi mumkin.</p>
          <p>Barcha refund so'rovlari platforma administratori tomonidan 24 soat ichida ko'rib chiqiladi.</p>
        `
      },
      yordam: {
        title: 'Ko\'p beriladigan savollar (FAQ)',
        body: `
          <p><strong>Materialni xarid qilgandan so'ng necha marta yuklab olish mumkin?</strong><br/>Kuniga 5 martagacha shaxsiy kabinetdagi «Xaridlarim» bo'limidan imzolangan vaqtinchalik havola orqali yuklab olish mumkin.</p>
          <p><strong>Sotuvchi sifatida qanday pul yechib olaman?</strong><br/>Shaxsiy kabinetdagi «Balans va to'lovlar» bo'limida 16 xonali Humo/Uzcard kartangizni ko'rsatib so'rov yuboring.</p>
          <p><strong>Demo tizimda email tasdiqlash kodi nima?</strong><br/>Yangi ro'yxatdan o'tganda demo tasdiqlash kodi sifatida <code>123456</code> dan foydalaning.</p>
        `
      },
      aloqa: {
        title: 'Aloqa va qo\'llab-quvvatlash',
        body: `
          <p>Texnik yordam va hamkorlik masalalari bo'yicha murojaat qiling:</p>
          <ul>
            <li>Email: support@scimarket.uz</li>
            <li>Telefon: +998 (71) 200-00-00</li>
            <li>Manzil: Toshkent shahri, Amir Temur shoh ko'chasi, 108</li>
          </ul>
        `
      }
    };
    const p = pages[slug] || pages['biz-haqimizda'];
    return `
      <section class="section" style="padding-top:28px;">
        <div class="container" style="max-width:860px;">
          <div class="breadcrumbs"><a href="#/">Bosh sahifa</a> <span>/</span> <span>${p.title}</span></div>
          <div class="card">
            <div class="card-body" style="padding:28px;">
              <h1 style="font-family:var(--font-serif);margin:0 0 16px;">${p.title}</h1>
              <div style="color:var(--ink-secondary);line-height:1.7;">${p.body}</div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  window.SciPagesPublic = {
    renderMaterialCard,
    renderHomePage,
    renderCatalogPage,
    renderMaterialDetailPage,
    renderAuthorProfilePage,
    renderStaticPage
  };
})(window);
