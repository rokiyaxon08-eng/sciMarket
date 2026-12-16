(function (window) {
  'use strict';

  const STORAGE_KEY = 'scimarket_state_v1';
  const listeners = new Set();

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.users && parsed.materials && parsed.settings) {
          return parsed;
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    const seed = deepClone(window.SciMarketData);
    return {
      ...seed,
      session: {
        currentUserId: null,
        cart: [],
        loginAttempts: {}, // { email: { count, lockedUntil } }
        pendingVerifyEmail: null
      }
    };
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore quota errors
    }
  }

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (e) {
        console.error(e);
      }
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function nextId(arr) {
    if (!arr || !arr.length) return 1;
    return Math.max(...arr.map((x) => Number(x.id) || 0)) + 1;
  }

  function logAudit(actorId, action, entity, entityId, meta) {
    state.audit_logs.unshift({
      id: nextId(state.audit_logs),
      actor_id: actorId,
      action,
      entity,
      entity_id: entityId,
      meta,
      ip: '127.0.0.1',
      created_at: new Date().toISOString()
    });
  }

  function pushNotification(userId, type, title, message) {
    state.notifications.unshift({
      id: nextId(state.notifications),
      user_id: userId,
      type,
      title,
      message,
      read_at: null,
      created_at: new Date().toISOString()
    });
  }

  function getCurrentUser() {
    if (!state.session.currentUserId) return null;
    return state.users.find((u) => u.id === state.session.currentUserId) || null;
  }

  function getUserById(id) {
    return state.users.find((u) => u.id === Number(id)) || null;
  }

  function getSellerProfile(userId) {
    return state.seller_profiles.find((sp) => sp.user_id === Number(userId)) || null;
  }

  function getCategoryById(id) {
    return state.categories.find((c) => c.id === Number(id)) || null;
  }

  function getCategoryBreadcrumb(catId) {
    const cat = getCategoryById(catId);
    if (!cat) return [];
    if (cat.parent_id) {
      const parent = getCategoryById(cat.parent_id);
      return parent ? [parent, cat] : [cat];
    }
    return [cat];
  }

  function getChildCategoryIds(catId) {
    const id = Number(catId);
    const children = state.categories.filter((c) => c.parent_id === id).map((c) => c.id);
    return [id, ...children];
  }

  // AUTH
  function quickSwitchRole(roleKey) {
    const roleMap = {
      guest: null,
      buyer: 1,
      seller: 2,
      moderator: 3,
      admin: 4
    };
    state.session.currentUserId = roleMap[roleKey] ?? null;
    saveState();
    notify();
  }

  function register({ first_name, last_name, email, password, phone }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!first_name || !last_name || !cleanEmail || !password) {
      return { ok: false, error: "Barcha majburiy maydonlarni to'ldiring." };
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      return { ok: false, error: "Parol kamida 8 belgi, harf va raqamdan iborat bo'lishi kerak." };
    }
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: "Bu email allaqachon ro'yxatdan o'tgan." };
    }
    const newUser = {
      id: nextId(state.users),
      email: cleanEmail,
      phone: phone || '',
      password_hash: password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      role: 'buyer',
      status: 'active',
      email_verified_at: null,
      created_at: new Date().toISOString()
    };
    state.users.push(newUser);
    state.session.currentUserId = newUser.id;
    state.session.pendingVerifyEmail = cleanEmail;
    saveState();
    notify();
    return { ok: true, user: newUser, code: '123456' };
  }

  function verifyEmail(code) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Avval tizimga kiring.' };
    if (String(code).trim() !== '123456') {
      return { ok: false, error: "Tasdiqlash kodi noto'g'ri (demo kod: 123456)." };
    }
    user.email_verified_at = new Date().toISOString();
    state.session.pendingVerifyEmail = null;
    saveState();
    notify();
    return { ok: true };
  }

  function login(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const attempt = state.session.loginAttempts[cleanEmail] || { count: 0, lockedUntil: 0 };
    if (attempt.lockedUntil && Date.now() < attempt.lockedUntil) {
      const mins = Math.ceil((attempt.lockedUntil - Date.now()) / 60000);
      return { ok: false, error: `Juda ko'p xato urinish. ${mins} daqiqadan so'ng qayta urinib ko'ring.` };
    }

    const user = state.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user || user.password_hash !== password) {
      attempt.count = (attempt.count || 0) + 1;
      if (attempt.count >= 5) {
        attempt.lockedUntil = Date.now() + 15 * 60 * 1000;
        attempt.count = 0;
      }
      state.session.loginAttempts[cleanEmail] = attempt;
      saveState();
      return { ok: false, error: "Email yoki parol noto'g'ri." };
    }

    if (user.status === 'blocked') {
      return { ok: false, error: 'Akkauntingiz administrator tomonidan bloklangan.' };
    }

    delete state.session.loginAttempts[cleanEmail];
    state.session.currentUserId = user.id;
    saveState();
    notify();
    return { ok: true, user };
  }

  function logout() {
    state.session.currentUserId = null;
    saveState();
    notify();
  }

  function updateProfile(data) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Tizimga kirmagansiz.' };
    if (data.first_name) user.first_name = data.first_name.trim();
    if (data.last_name) user.last_name = data.last_name.trim();
    if (data.phone !== undefined) user.phone = data.phone.trim();

    if (data.new_password) {
      if (data.new_password.length < 8 || !/[A-Za-z]/.test(data.new_password) || !/[0-9]/.test(data.new_password)) {
        return { ok: false, error: "Yangi parol kamida 8 belgi, harf va raqamdan iborat bo'lishi kerak." };
      }
      user.password_hash = data.new_password;
    }

    if (data.become_seller || user.role === 'seller' || getSellerProfile(user.id)) {
      let sp = getSellerProfile(user.id);
      if (!sp) {
        sp = {
          user_id: user.id,
          academic_degree: '',
          organization: '',
          bio: '',
          payout_card_masked: '',
          balance: 0,
          total_earned: 0
        };
        state.seller_profiles.push(sp);
      }
      if (data.academic_degree !== undefined) sp.academic_degree = data.academic_degree.trim();
      if (data.organization !== undefined) sp.organization = data.organization.trim();
      if (data.bio !== undefined) sp.bio = data.bio.trim();
      if (data.payout_card) {
        const digits = data.payout_card.replace(/\D/g, '');
        if (digits.length === 16) {
          sp.payout_card_masked = `${digits.slice(0, 4)} **** **** ${digits.slice(-4)}`;
        }
      }
      if (user.role === 'buyer') {
        user.role = 'seller';
      }
    }

    saveState();
    notify();
    return { ok: true };
  }

  // CATALOG & SEARCH
  function getPublicMaterials(filters = {}) {
    let list = state.materials.filter((m) => {
      if (m.status !== 'approved') return false;
      const seller = getUserById(m.seller_id);
      if (!seller || seller.status === 'blocked') return false; // Page 9 rule
      return true;
    });

    if (filters.q) {
      list = list.filter((m) => {
        const seller = getUserById(m.seller_id);
        const sellerName = seller ? `${seller.first_name} ${seller.last_name}` : '';
        const catNames = getCategoryBreadcrumb(m.category_id)
          .map((c) => `${c.name_uz} ${c.name_ru} ${c.name_en}`)
          .join(' ');
        const hay = `${m.title} ${m.abstract} ${m.type} ${catNames} ${(m.keywords || []).join(' ')} ${sellerName}`;
        return window.SciUtils.matchesSearch(hay, filters.q);
      });
    }

    if (filters.categoryId) {
      const ids = getChildCategoryIds(filters.categoryId);
      list = list.filter((m) => ids.includes(m.category_id));
    }

    if (filters.type) {
      list = list.filter((m) => m.type === filters.type);
    }

    if (filters.language) {
      list = list.filter((m) => m.language === filters.language);
    }

    if (filters.year) {
      list = list.filter((m) => String(m.year) === String(filters.year));
    }

    if (filters.priceMin !== undefined && filters.priceMin !== '') {
      list = list.filter((m) => m.price >= Number(filters.priceMin));
    }
    if (filters.priceMax !== undefined && filters.priceMax !== '') {
      list = list.filter((m) => m.price <= Number(filters.priceMax));
    }

    switch (filters.sort) {
      case 'popular':
        list.sort((a, b) => b.downloads_count - a.downloads_count);
        break;
      case 'price_asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating_avg - a.rating_avg);
        break;
      case 'newest':
      default:
        list.sort((a, b) => new Date(b.published_at || b.created_at) - new Date(a.published_at || a.created_at));
        break;
    }

    return list;
  }

  function getMaterialBySlug(slug) {
    return state.materials.find((m) => m.slug === slug || String(m.id) === String(slug)) || null;
  }

  function incrementMaterialView(materialId) {
    const m = state.materials.find((x) => x.id === Number(materialId));
    if (m) {
      m.views_count = (m.views_count || 0) + 1;
      saveState();
    }
  }

  // FAVORITES
  function isFavorite(materialId) {
    const user = getCurrentUser();
    if (!user) return false;
    return state.favorites.some((f) => f.user_id === user.id && f.material_id === Number(materialId));
  }

  function toggleFavorite(materialId) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Sevimlilarga qo\'shish uchun tizimga kiring.' };
    const idx = state.favorites.findIndex((f) => f.user_id === user.id && f.material_id === Number(materialId));
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      saveState();
      notify();
      return { ok: true, added: false };
    }
    state.favorites.push({
      user_id: user.id,
      material_id: Number(materialId),
      created_at: new Date().toISOString()
    });
    saveState();
    notify();
    return { ok: true, added: true };
  }

  // CART & PURCHASES
  function hasPurchased(userId, materialId) {
    if (!userId) return false;
    return state.orders.some(
      (o) => o.buyer_id === Number(userId) && o.material_id === Number(materialId) && o.status === 'paid'
    );
  }

  function addToCart(materialId) {
    const user = getCurrentUser();
    const mat = state.materials.find((m) => m.id === Number(materialId));
    if (!mat || mat.status !== 'approved') return { ok: false, error: 'Material topilmadi.' };
    if (user && mat.seller_id === user.id) {
      return { ok: false, error: "O'z materialingizni sotib olish mumkin emas (PAY-08)." };
    }
    if (user && hasPurchased(user.id, mat.id)) {
      return { ok: false, error: 'Bu materialni allaqachon sotib olgansiz (PAY-09).' };
    }
    if (!state.session.cart.includes(mat.id)) {
      state.session.cart.push(mat.id);
      saveState();
      notify();
    }
    return { ok: true };
  }

  function removeFromCart(materialId) {
    state.session.cart = state.session.cart.filter((id) => id !== Number(materialId));
    saveState();
    notify();
  }

  function checkoutMaterials(materialIds, provider) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Xarid qilish uchun tizimga kiring.' };
    if (!user.email_verified_at) {
      return { ok: false, error: 'Email tasdiqlanmagan! Avval profilingizda emailni tasdiqlang (AUTH-02).' };
    }

    const createdOrders = [];
    const commPct = Number(state.settings.commission_percent) || 15;

    for (const mid of materialIds) {
      const mat = state.materials.find((m) => m.id === Number(mid));
      if (!mat || mat.status !== 'approved') continue;
      if (mat.seller_id === user.id) {
        return { ok: false, error: `"${mat.title}" — o'z materialingizni sotib olish mumkin emas.` };
      }
      if (hasPurchased(user.id, mat.id)) {
        return { ok: false, error: `"${mat.title}" — allaqachon sotib olingan.` };
      }

      const price = Number(mat.price) || 0;
      const commission = Math.round((price * commPct) / 100);
      const sellerAmount = price - commission;
      const orderId = nextId(state.orders);
      const now = new Date().toISOString();

      const order = {
        id: orderId,
        buyer_id: user.id,
        material_id: mat.id,
        price,
        commission_amount: commission,
        seller_amount: sellerAmount,
        status: 'paid',
        provider: price === 0 ? 'Bepul' : provider,
        created_at: now
      };
      state.orders.push(order);

      state.payments.push({
        id: nextId(state.payments),
        order_id: orderId,
        provider: order.provider,
        provider_tx_id: `${(provider || 'FREE').slice(0, 2).toUpperCase()}-${Math.floor(10000000 + Math.random() * 89999999)}`,
        amount: price,
        status: 'paid',
        created_at: now
      });

      // Credit seller balance
      let sp = getSellerProfile(mat.seller_id);
      if (!sp) {
        sp = {
          user_id: mat.seller_id,
          academic_degree: '',
          organization: '',
          bio: '',
          payout_card_masked: '',
          balance: 0,
          total_earned: 0
        };
        state.seller_profiles.push(sp);
      }
      sp.balance += sellerAmount;
      sp.total_earned += sellerAmount;

      pushNotification(
        user.id,
        'payment',
        'Xarid muvaffaqiyatli yakunlandi',
        `«${mat.title}» materiali kabinetingizda yuklab olish uchun tayyor.`
      );
      pushNotification(
        mat.seller_id,
        'sale',
        `Yangi sotuv! +${window.SciUtils.formatSum(sellerAmount)}`,
        `${user.first_name} ${user.last_name} «${mat.title}» materialingizni xarid qildi.`
      );

      createdOrders.push(order);
    }

    state.session.cart = state.session.cart.filter((id) => !materialIds.includes(id));
    saveState();
    notify();
    return { ok: true, orders: createdOrders };
  }

  // DOWNLOADS (DL-01..06)
  function getTodayDownloadCount(userId, materialId) {
    const today = new Date().toISOString().slice(0, 10);
    return state.downloads.filter(
      (d) =>
        d.user_id === Number(userId) &&
        d.material_id === Number(materialId) &&
        d.created_at.slice(0, 10) === today
    ).length;
  }

  function executeDownload(materialId) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Yuklab olish uchun tizimga kiring.' };
    const mat = state.materials.find((m) => m.id === Number(materialId));
    if (!mat) return { ok: false, error: 'Material topilmadi.' };

    const isOwner = mat.seller_id === user.id;
    const isAdminOrMod = user.role === 'admin' || user.role === 'moderator';
    const order = state.orders.find(
      (o) => o.buyer_id === user.id && o.material_id === mat.id && o.status === 'paid'
    );

    if (!isOwner && !isAdminOrMod && !order) {
      return { ok: false, error: 'Faqat xarid qilgan foydalanuvchi yuklab ola oladi (DL-01).' };
    }

    const limit = Number(state.settings.daily_download_limit) || 5;
    if (!isOwner && !isAdminOrMod && getTodayDownloadCount(user.id, mat.id) >= limit) {
      return { ok: false, error: `Kunlik yuklab olish limiti (${limit} marta/kun) tugadi (DL-03).` };
    }

    state.downloads.push({
      id: nextId(state.downloads),
      order_id: order ? order.id : null,
      material_id: mat.id,
      user_id: user.id,
      ip: '127.0.0.1',
      user_agent: navigator.userAgent.slice(0, 60),
      created_at: new Date().toISOString()
    });
    mat.downloads_count = (mat.downloads_count || 0) + 1;
    saveState();
    notify();

    window.SciUtils.downloadMaterialFile(mat, user);
    return {
      ok: true,
      signedToken: `sig_${mat.id}_${Math.random().toString(36).slice(2, 10)}`,
      expiresInMin: state.settings.signed_url_minutes || 10
    };
  }

  // REVIEWS & REPORTS & REFUNDS
  function addReview(materialId, rating, comment) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Sharh qoldirish uchun tizimga kiring.' };
    if (!hasPurchased(user.id, materialId)) {
      return { ok: false, error: 'Faqat materialni xarid qilganlar sharh qoldira oladi (CAT-08).' };
    }
    if (!comment || !comment.trim()) return { ok: false, error: 'Sharh matnini kiriting.' };

    const existing = state.reviews.find((r) => r.material_id === Number(materialId) && r.user_id === user.id);
    if (existing) {
      existing.rating = Number(rating);
      existing.comment = comment.trim();
      existing.created_at = new Date().toISOString();
    } else {
      state.reviews.push({
        id: nextId(state.reviews),
        material_id: Number(materialId),
        user_id: user.id,
        rating: Number(rating),
        comment: comment.trim(),
        status: 'approved',
        created_at: new Date().toISOString()
      });
    }

    const mat = state.materials.find((m) => m.id === Number(materialId));
    const matReviews = state.reviews.filter((r) => r.material_id === Number(materialId) && r.status === 'approved');
    if (mat && matReviews.length) {
      const avg = matReviews.reduce((s, r) => s + r.rating, 0) / matReviews.length;
      mat.rating_avg = Math.round(avg * 10) / 10;
    }

    saveState();
    notify();
    return { ok: true };
  }

  function submitReport(materialId, category, reason) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Shikoyat yuborish uchun tizimga kiring.' };
    if (!reason || !reason.trim()) return { ok: false, error: 'Shikoyat sababini kiriting.' };
    state.reports.unshift({
      id: nextId(state.reports),
      material_id: Number(materialId),
      reporter_id: user.id,
      category: category || 'Boshqa',
      reason: reason.trim(),
      status: 'open',
      resolved_by: null,
      created_at: new Date().toISOString()
    });
    saveState();
    notify();
    return { ok: true };
  }

  function requestRefund(orderId, reason) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Avval tizimga kiring.' };
    const order = state.orders.find((o) => o.id === Number(orderId) && o.buyer_id === user.id);
    if (!order) return { ok: false, error: 'Buyurtma topilmadi.' };
    if (state.refunds.some((r) => r.order_id === order.id && r.status === 'requested')) {
      return { ok: false, error: 'Bu buyurtma bo\'yicha so\'rov allaqachon yuborilgan.' };
    }
    state.refunds.unshift({
      id: nextId(state.refunds),
      order_id: order.id,
      buyer_id: user.id,
      material_id: order.material_id,
      amount: order.price,
      reason: reason.trim() || 'Texnik nosozlik / fayl ochilmadi',
      status: 'requested',
      admin_id: null,
      created_at: new Date().toISOString()
    });
    saveState();
    notify();
    return { ok: true };
  }

  // SELLER UPLOAD / EDIT / PAYOUT
  function saveMaterial(payload) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Avval tizimga kiring.' };
    if (!user.email_verified_at) {
      return { ok: false, error: 'Material yuklash uchun avval emailingizni tasdiqlang (AUTH-02).' };
    }
    if (!payload.copyrightConfirmed) {
      return { ok: false, error: 'Mualliflik huquqi tasdiqini belgilashingiz shart (UPL-10).' };
    }

    const price = Number(payload.price) || 0;
    const minP = Number(state.settings.min_price);
    const maxP = Number(state.settings.max_price);
    if (price === 0 && !state.settings.allow_free) {
      return { ok: false, error: 'Hozirda bepul material joylash o\'chirilgan.' };
    }
    if (price > 0 && (price < minP || price > maxP)) {
      return {
        ok: false,
        error: `Narx ${window.SciUtils.formatSum(minP)} dan ${window.SciUtils.formatSum(maxP)} gacha bo'lishi kerak.`
      };
    }

    // Ensure seller profile exists
    if (!getSellerProfile(user.id)) {
      state.seller_profiles.push({
        user_id: user.id,
        academic_degree: '',
        organization: '',
        bio: '',
        payout_card_masked: '',
        balance: 0,
        total_earned: 0
      });
      if (user.role === 'buyer') user.role = 'seller';
    }

    const now = new Date().toISOString();
    const keywords = Array.isArray(payload.keywords)
      ? payload.keywords
      : String(payload.keywords || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    if (payload.id) {
      const mat = state.materials.find((m) => m.id === Number(payload.id) && m.seller_id === user.id);
      if (!mat) return { ok: false, error: 'Material topilmadi.' };
      if (mat.price !== price) {
        mat.price_history = mat.price_history || [];
        mat.price_history.push({ price, date: now });
      }
      mat.title = payload.title.trim();
      mat.slug = window.SciUtils.slugify(payload.title) + '-' + mat.id;
      mat.abstract = payload.abstract.trim();
      mat.preview_text = payload.preview_text.trim() || mat.preview_text;
      mat.type = payload.type;
      mat.category_id = Number(payload.category_id);
      mat.language = payload.language;
      mat.year = Number(payload.year) || new Date().getFullYear();
      mat.pages_count = Number(payload.pages_count) || 10;
      mat.keywords = keywords;
      mat.price = price;
      if (payload.file_name) {
        mat.file_name = payload.file_name;
        mat.file_size = payload.file_size || mat.file_size;
        mat.file_mime = payload.file_mime || mat.file_mime;
      }
      mat.status = payload.asDraft ? 'draft' : 'pending';
      mat.rejection_reason = '';
      saveState();
      notify();
      return { ok: true, material: mat };
    }

    const id = nextId(state.materials);
    const mat = {
      id,
      seller_id: user.id,
      title: payload.title.trim(),
      slug: window.SciUtils.slugify(payload.title) + '-' + id,
      abstract: payload.abstract.trim(),
      preview_text:
        (payload.preview_text || '').trim() ||
        `ANNOTATSIYA VA KIRISH.\n${payload.abstract.trim()}\n\n[1–2 sahifali avtomatik preview namunasi.]`,
      type: payload.type,
      category_id: Number(payload.category_id),
      language: payload.language,
      year: Number(payload.year) || new Date().getFullYear(),
      pages_count: Number(payload.pages_count) || 12,
      keywords,
      price,
      status: payload.asDraft ? 'draft' : 'pending',
      rejection_reason: '',
      file_key: `mat_${id}_v1.pdf`,
      file_name: payload.file_name || `material_${id}.pdf`,
      file_size: payload.file_size || 1024000,
      file_mime: payload.file_mime || 'application/pdf',
      downloads_count: 0,
      views_count: 0,
      rating_avg: 0,
      created_at: now,
      published_at: null,
      price_history: [{ price, date: now }]
    };
    state.materials.unshift(mat);
    saveState();
    notify();
    return { ok: true, material: mat };
  }

  function archiveMaterial(materialId) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Avval tizimga kiring.' };
    const mat = state.materials.find(
      (m) => m.id === Number(materialId) && (m.seller_id === user.id || user.role === 'admin')
    );
    if (!mat) return { ok: false, error: 'Material topilmadi.' };
    mat.status = mat.status === 'archived' ? 'pending' : 'archived';
    saveState();
    notify();
    return { ok: true };
  }

  function requestPayout(amount, cardNumber) {
    const user = getCurrentUser();
    if (!user) return { ok: false, error: 'Avval tizimga kiring.' };
    const sp = getSellerProfile(user.id);
    if (!sp) return { ok: false, error: 'Sotuvchi profili topilmadi.' };

    const amt = Number(amount) || 0;
    const minPayout = Number(state.settings.min_payout) || 50000;
    if (amt < minPayout) {
      return { ok: false, error: `Minimal yechish summasi: ${window.SciUtils.formatSum(minPayout)}.` };
    }
    if (amt > sp.balance) {
      return { ok: false, error: 'Balansda yetarli mablag\' mavjud emas.' };
    }

    const digits = String(cardNumber || '').replace(/\D/g, '');
    const masked =
      digits.length === 16
        ? `${digits.slice(0, 4)} **** **** ${digits.slice(-4)}`
        : sp.payout_card_masked;
    if (!masked) {
      return { ok: false, error: '16 xonali Humo yoki Uzcard karta raqamini kiriting.' };
    }

    sp.balance -= amt;
    sp.payout_card_masked = masked;
    state.payouts.unshift({
      id: nextId(state.payouts),
      seller_id: user.id,
      amount: amt,
      card_masked: masked,
      status: 'requested',
      admin_id: null,
      note: '',
      created_at: new Date().toISOString()
    });
    saveState();
    notify();
    return { ok: true };
  }

  // MODERATOR & ADMIN ACTIONS
  function moderateMaterial(materialId, approve, reason) {
    const actor = getCurrentUser();
    if (!actor || (actor.role !== 'moderator' && actor.role !== 'admin')) {
      return { ok: false, error: 'Ruxsat yo\'q.' };
    }
    const mat = state.materials.find((m) => m.id === Number(materialId));
    if (!mat) return { ok: false, error: 'Material topilmadi.' };
    if (!approve && (!reason || !reason.trim())) {
      return { ok: false, error: 'Rad etishda sabab ko\'rsatish majburiy (US-03).' };
    }

    mat.status = approve ? 'approved' : 'rejected';
    mat.rejection_reason = approve ? '' : reason.trim();
    if (approve && !mat.published_at) {
      mat.published_at = new Date().toISOString();
    }

    pushNotification(
      mat.seller_id,
      'moderation',
      approve ? 'Materialingiz tasdiqlandi!' : 'Material rad etildi',
      approve
        ? `«${mat.title}» katalogga chiqarildi.`
        : `«${mat.title}» rad etildi. Sabab: ${mat.rejection_reason}`
    );

    logAudit(
      actor.id,
      approve ? 'material.approve' : 'material.reject',
      'material',
      mat.id,
      approve ? `«${mat.title}» tasdiqlandi` : `«${mat.title}» rad etildi: ${mat.rejection_reason}`
    );
    saveState();
    notify();
    return { ok: true };
  }

  function toggleUserBlock(userId) {
    const actor = getCurrentUser();
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Faqat admin ruxsati.' };
    const target = getUserById(userId);
    if (!target || target.id === actor.id) return { ok: false, error: 'Bajarib bo\'lmaydi.' };
    target.status = target.status === 'blocked' ? 'active' : 'blocked';
    logAudit(actor.id, `user.${target.status}`, 'user', target.id, `${target.email} -> ${target.status}`);
    saveState();
    notify();
    return { ok: true };
  }

  function changeUserRole(userId, newRole) {
    const actor = getCurrentUser();
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Faqat admin ruxsati.' };
    const target = getUserById(userId);
    if (!target) return { ok: false, error: 'Foydalanuvchi topilmadi.' };
    target.role = newRole;
    logAudit(actor.id, 'user.role', 'user', target.id, `${target.email} -> ${newRole}`);
    saveState();
    notify();
    return { ok: true };
  }

  function processPayout(payoutId, approve) {
    const actor = getCurrentUser();
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Faqat admin ruxsati.' };
    const p = state.payouts.find((x) => x.id === Number(payoutId));
    if (!p || p.status !== 'requested') return { ok: false, error: 'So\'rov topilmadi.' };

    p.status = approve ? 'paid' : 'rejected';
    p.admin_id = actor.id;
    p.note = approve ? 'Karta raqamiga o\'tkazildi' : 'Ma\'lumotlar mos kelmadi, balansga qaytarildi';
    if (!approve) {
      const sp = getSellerProfile(p.seller_id);
      if (sp) sp.balance += p.amount;
    }

    pushNotification(
      p.seller_id,
      'payout',
      approve ? 'Pul yechish tasdiqlandi' : 'Pul yechish rad etildi',
      `${window.SciUtils.formatSum(p.amount)} so'rovingiz ${approve ? "to'landi" : 'rad etildi'}.`
    );
    logAudit(actor.id, approve ? 'payout.paid' : 'payout.reject', 'payout', p.id, `${p.amount} so'm -> ${p.status}`);
    saveState();
    notify();
    return { ok: true };
  }

  function processRefund(refundId, approve) {
    const actor = getCurrentUser();
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Faqat admin ruxsati.' };
    const r = state.refunds.find((x) => x.id === Number(refundId));
    if (!r || r.status !== 'requested') return { ok: false, error: 'So\'rov topilmadi.' };
    r.status = approve ? 'approved' : 'rejected';
    r.admin_id = actor.id;
    if (approve) {
      const order = state.orders.find((o) => o.id === r.order_id);
      if (order) order.status = 'refunded';
    }
    logAudit(actor.id, approve ? 'refund.approve' : 'refund.reject', 'refund', r.id, `Buyurtma #${r.order_id}`);
    saveState();
    notify();
    return { ok: true };
  }

  function resolveReport(reportId) {
    const actor = getCurrentUser();
    if (!actor || (actor.role !== 'admin' && actor.role !== 'moderator')) {
      return { ok: false, error: 'Ruxsat yo\'q.' };
    }
    const rep = state.reports.find((x) => x.id === Number(reportId));
    if (!rep) return { ok: false, error: 'Shikoyat topilmadi.' };
    rep.status = 'resolved';
    rep.resolved_by = actor.id;
    logAudit(actor.id, 'report.resolve', 'report', rep.id, `Material #${rep.material_id} shikoyati yopildi`);
    saveState();
    notify();
    return { ok: true };
  }

  function addCategory(nameUz, parentId, icon) {
    const actor = getCurrentUser();
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Faqat admin ruxsati.' };
    if (!nameUz || !nameUz.trim()) return { ok: false, error: 'Kategoriya nomini kiriting.' };
    const cat = {
      id: nextId(state.categories),
      parent_id: parentId ? Number(parentId) : null,
      name_uz: nameUz.trim(),
      name_ru: nameUz.trim(),
      name_en: nameUz.trim(),
      slug: window.SciUtils.slugify(nameUz),
      icon: icon || '📁',
      is_active: true
    };
    state.categories.push(cat);
    logAudit(actor.id, 'category.create', 'category', cat.id, cat.name_uz);
    saveState();
    notify();
    return { ok: true };
  }

  function deleteCategory(catId) {
    const actor = getCurrentUser();
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Faqat admin ruxsati.' };
    const hasMats = state.materials.some((m) => m.category_id === Number(catId));
    if (hasMats) return { ok: false, error: 'Bu kategoriyada materiallar mavjud, avval ularni ko\'chiring.' };
    state.categories = state.categories.filter((c) => c.id !== Number(catId) && c.parent_id !== Number(catId));
    logAudit(actor.id, 'category.delete', 'category', catId, `Kategoriya #${catId} o'chirildi`);
    saveState();
    notify();
    return { ok: true };
  }

  function updateSettings(newSettings) {
    const actor = getCurrentUser();
    if (!actor || actor.role !== 'admin') return { ok: false, error: 'Faqat admin ruxsati.' };
    Object.assign(state.settings, {
      commission_percent: Number(newSettings.commission_percent),
      min_price: Number(newSettings.min_price),
      max_price: Number(newSettings.max_price),
      allow_free: Boolean(newSettings.allow_free),
      max_file_mb: Number(newSettings.max_file_mb),
      min_payout: Number(newSettings.min_payout)
    });
    logAudit(
      actor.id,
      'settings.update',
      'settings',
      0,
      `Komissiya: ${state.settings.commission_percent}%, Narx: ${state.settings.min_price}–${state.settings.max_price}`
    );
    saveState();
    notify();
    return { ok: true };
  }

  function markNotificationsRead() {
    const user = getCurrentUser();
    if (!user) return;
    const now = new Date().toISOString();
    state.notifications.forEach((n) => {
      if (n.user_id === user.id && !n.read_at) n.read_at = now;
    });
    saveState();
    notify();
  }

  function resetDemoData() {
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    saveState();
    notify();
  }

  window.SciStore = {
    getState: () => state,
    subscribe,
    getCurrentUser,
    getUserById,
    getSellerProfile,
    getCategoryById,
    getCategoryBreadcrumb,
    getChildCategoryIds,
    quickSwitchRole,
    register,
    verifyEmail,
    login,
    logout,
    updateProfile,
    getPublicMaterials,
    getMaterialBySlug,
    incrementMaterialView,
    isFavorite,
    toggleFavorite,
    hasPurchased,
    addToCart,
    removeFromCart,
    checkoutMaterials,
    getTodayDownloadCount,
    executeDownload,
    addReview,
    submitReport,
    requestRefund,
    saveMaterial,
    archiveMaterial,
    requestPayout,
    moderateMaterial,
    toggleUserBlock,
    changeUserRole,
    processPayout,
    processRefund,
    resolveReport,
    addCategory,
    deleteCategory,
    updateSettings,
    markNotificationsRead,
    resetDemoData
  };
})(window);
