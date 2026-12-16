(function (window) {
  'use strict';

  const U = () => window.SciUtils;
  const S = () => window.SciStore;

  let selectedProvider = 'Payme';

  function renderCheckoutPage(buyNowId) {
    const store = S();
    const u = U();
    const state = store.getState();
    const current = store.getCurrentUser();

    const targetIds = buyNowId
      ? [Number(buyNowId)]
      : state.session.cart.slice();

    const items = targetIds
      .map((id) => state.materials.find((m) => m.id === id))
      .filter(Boolean);

    const total = items.reduce((s, m) => s + (Number(m.price) || 0), 0);

    return `
      <section class="section" style="padding-top:28px;">
        <div class="container" style="max-width:960px;">
          <div class="breadcrumbs">
            <a href="#/">Bosh sahifa</a> <span>/</span> <span>Savat va to'lov</span>
          </div>

          <h1 style="font-family:var(--font-serif);margin:0 0 20px;">Buyurtmani rasmiylashtirish</h1>

          ${
            !items.length
              ? `
                <div class="empty-state">
                  <div style="font-size:36px;margin-bottom:8px;">🛒</div>
                  <h3 style="margin:0 0 6px;">Savatingiz bo'sh</h3>
                  <p style="color:var(--ink-muted);margin:0 0 16px;">Katalogdan kerakli ilmiy maqola yoki tezisni tanlang.</p>
                  <a href="#/catalog" class="btn btn-primary">Katalogga o'tish</a>
                </div>
              `
              : `
                <div class="grid-2" style="grid-template-columns:1.35fr 0.9fr;align-items:start;">
                  <div class="card">
                    <div class="card-body">
                      <h2 style="margin:0 0 14px;font-size:18px;">1. Tanlangan materiallar (${items.length})</h2>
                      <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:20px;">
                        ${items
                          .map((m) => {
                            const seller = store.getUserById(m.seller_id);
                            return `
                              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px;border:1px solid var(--border);border-radius:var(--radius-md);">
                                <div>
                                  <a href="#/material/${u.escapeHtml(m.slug)}" style="font-weight:700;color:var(--ink);">${u.escapeHtml(m.title)}</a>
                                  <div style="font-size:12.5px;color:var(--ink-muted);">
                                    ${u.escapeHtml(m.type)} · ${m.pages_count} sahifa · Muallif: ${seller ? u.escapeHtml(`${seller.first_name} ${seller.last_name}`) : ''}
                                  </div>
                                </div>
                                <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
                                  <strong>${u.formatSum(m.price)}</strong>
                                  ${
                                    !buyNowId
                                      ? `<button type="button" class="btn btn-ghost btn-sm" data-action="remove-cart" data-id="${m.id}" title="O'chirish">✕</button>`
                                      : ''
                                  }
                                </div>
                              </div>
                            `;
                          })
                          .join('')}
                      </div>

                      <h2 style="margin:0 0 12px;font-size:18px;">2. To'lov usulini tanlang (PAY-02, PAY-03)</h2>
                      ${
                        total === 0
                          ? `<div class="alert alert-emerald">Tanlangan material bepul! To'lovsiz darhol yuklab olishingiz mumkin.</div>`
                          : `
                            <div class="pay-providers" id="pay-provider-list">
                              ${[
                                { id: 'Payme', color: '#00cccc', label: 'Payme', sub: 'Ilova yoki QR orqali' },
                                { id: 'Click', color: '#0073ff', label: 'Click Up', sub: 'Tezkor to\'lov' },
                                { id: 'Uzum Pay', color: '#7000ff', label: 'Uzum Pay', sub: 'Keshbek bilan' },
                                { id: 'Humo / Uzcard', color: '#0f1e36', label: 'Bank kartasi', sub: 'Humo / Uzcard agregator' }
                              ]
                                .map(
                                  (p) => `
                                <button type="button" class="pay-card ${selectedProvider === p.id ? 'selected' : ''}" data-select-provider="${p.id}">
                                  <span class="pay-logo" style="background:${p.color};">${p.id.slice(0, 5).toUpperCase()}</span>
                                  <div>
                                    <div style="font-weight:700;font-size:14px;color:var(--ink);">${p.label}</div>
                                    <div style="font-size:12px;color:var(--ink-muted);">${p.sub}</div>
                                  </div>
                                </button>
                              `
                                )
                                .join('')}
                            </div>
                          `
                      }
                    </div>
                  </div>

                  <aside class="card">
                    <div class="card-body">
                      <h2 style="margin:0 0 14px;font-size:18px;">Buyurtma xulosasi</h2>
                      <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px;">
                        <span>Materiallar soni:</span>
                        <strong>${items.length} ta</strong>
                      </div>
                      <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:14px;">
                        <span>To'lov usuli:</span>
                        <strong>${total === 0 ? 'Bepul' : u.escapeHtml(selectedProvider)}</strong>
                      </div>
                      <hr style="border:none;border-top:1px solid var(--border);margin:12px 0;" />
                      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px;">
                        <span style="font-weight:700;">Jami to'lov:</span>
                        <span style="font-size:22px;font-weight:800;color:var(--ink);">${u.formatSum(total)}</span>
                      </div>

                      ${
                        !current
                          ? `
                            <div class="alert alert-amber" style="margin-bottom:12px;">
                              <span>🔐</span>
                              <div>To'lovni yakunlash uchun tizimga kiring yoki ro'yxatdan o'ting.</div>
                            </div>
                            <button type="button" class="btn btn-primary btn-lg" style="width:100%;" data-action="open-auth" data-mode="login">
                              Kirish / Ro'yxatdan o'tish
                            </button>
                          `
                          : !current.email_verified_at
                          ? `
                            <div class="alert alert-rose" style="margin-bottom:12px;">
                              <span>✉️</span>
                              <div>Email tasdiqlanmagan! Xarid qilish uchun avval emailni tasdiqlang (AUTH-02).</div>
                            </div>
                            <button type="button" class="btn btn-primary btn-lg" style="width:100%;" data-action="open-auth" data-mode="verify">
                              Emailni tasdiqlash (kod: 123456)
                            </button>
                          `
                          : `
                            <button
                              type="button"
                              class="btn btn-emerald btn-lg"
                              style="width:100%;"
                              id="confirm-checkout-btn"
                              data-ids="${items.map((i) => i.id).join(',')}"
                            >
                              ${total === 0 ? 'Tasdiqlash va olish' : `${u.escapeHtml(selectedProvider)} orqali to'lash`}
                            </button>
                            <p class="form-hint" style="text-align:center;margin-top:10px;">
                              🔒 Karta ma'lumotlari SciMarket serverida saqlanmaydi.
                            </p>
                          `
                      }
                    </div>
                  </aside>
                </div>
              `
          }
        </div>
      </section>
    `;
  }

  function renderOrderSuccessModal(orders) {
    const store = S();
    const u = U();
    const state = store.getState();

    return `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="success-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 class="modal-title" id="success-title">✅ To'lov muvaffaqiyatli amalga oshirildi!</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-close-modal>✕</button>
          </div>
          <div class="modal-body">
            <div class="alert alert-emerald" style="margin-bottom:16px;">
              <span>🎉</span>
              <div>Webhook tasdiqlandi! Xarid qilingan materiallar kabinetingizga qo'shildi va yuklab olish tugmasi faollashdi (US-01).</div>
            </div>
            ${orders
              .map((o) => {
                const mat = state.materials.find((m) => m.id === o.material_id);
                const pay = state.payments.find((p) => p.order_id === o.id);
                return `
                  <div style="border:1px solid var(--border);border-radius:var(--radius-md);padding:14px;margin-bottom:10px;">
                    <div style="font-weight:700;margin-bottom:4px;">${mat ? u.escapeHtml(mat.title) : ''}</div>
                    <div style="font-size:12.5px;color:var(--ink-muted);margin-bottom:10px;">
                      Chek #${o.id} · Tranzaksiya: ${pay ? u.escapeHtml(pay.provider_tx_id) : '—'} · Summa: <strong>${u.formatSum(o.price)}</strong>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" data-action="download-mat" data-id="${o.material_id}">
                      ⬇️ Darhol yuklab olish
                    </button>
                  </div>
                `;
              })
              .join('')}
          </div>
          <div class="modal-footer">
            <a href="#/cabinet/purchases" class="btn btn-secondary" data-close-modal>Xaridlarimga o'tish</a>
            <button type="button" class="btn btn-primary" data-close-modal>Yopish</button>
          </div>
        </div>
      </div>
    `;
  }

  function getSelectedProvider() {
    return selectedProvider;
  }

  function setSelectedProvider(p) {
    selectedProvider = p;
  }

  window.SciPagesCheckout = {
    renderCheckoutPage,
    renderOrderSuccessModal,
    getSelectedProvider,
    setSelectedProvider
  };
})(window);
