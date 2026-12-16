(function (window) {
  'use strict';

  const SEED_DATA = {
    settings: {
      commission_percent: 15,
      min_price: 5000,
      max_price: 2000000,
      allow_free: true,
      max_file_mb: 25,
      min_payout: 50000,
      daily_download_limit: 5,
      signed_url_minutes: 10
    },

    categories: [
      { id: 1, parent_id: null, name_uz: "Axborot texnologiyalari", name_ru: "Информационные технологии", name_en: "Information Technology", slug: "axborot-texnologiyalari", icon: "💻", is_active: true },
      { id: 2, parent_id: 1, name_uz: "Sun'iy intellekt va ML", name_ru: "Искусственный интеллект", name_en: "AI & Machine Learning", slug: "suniy-intellekt", icon: "🤖", is_active: true },
      { id: 3, parent_id: 1, name_uz: "Kiberxavfsizlik", name_ru: "Кибербезопасность", name_en: "Cybersecurity", slug: "kiberxavfsizlik", icon: "🛡️", is_active: true },
      { id: 4, parent_id: null, name_uz: "Iqtisodiyot va moliya", name_ru: "Экономика и финансы", name_en: "Economics & Finance", slug: "iqtisodiyot-va-moliya", icon: "📊", is_active: true },
      { id: 5, parent_id: 4, name_uz: "Raqamli iqtisodiyot", name_ru: "Цифровая экономика", name_en: "Digital Economy", slug: "raqamli-iqtisodiyot", icon: "💳", is_active: true },
      { id: 6, parent_id: 4, name_uz: "Moliya va bank ishi", name_ru: "Финансы и банковское дело", name_en: "Banking & Finance", slug: "moliya-va-bank", icon: "🏦", is_active: true },
      { id: 7, parent_id: null, name_uz: "Tibbiyot va biologiya", name_ru: "Медицина и биология", name_en: "Medicine & Biology", slug: "tibbiyot-va-biologiya", icon: "🧬", is_active: true },
      { id: 8, parent_id: null, name_uz: "Huquqshunoslik", name_ru: "Юриспруденция", name_en: "Law", slug: "huquqshunoslik", icon: "⚖️", is_active: true },
      { id: 9, parent_id: null, name_uz: "Pedagogika va filologiya", name_ru: "Педагогика и филология", name_en: "Pedagogy & Philology", slug: "pedagogika-va-filologiya", icon: "📚", is_active: true },
      { id: 10, parent_id: null, name_uz: "Muhandislik va energetika", name_ru: "Инженерия и энергетика", name_en: "Engineering & Energy", slug: "muhandislik-va-energetika", icon: "⚡", is_active: true }
    ],

    users: [
      {
        id: 1,
        email: "aziza@scimarket.uz",
        phone: "+998901234567",
        password_hash: "Test1234",
        first_name: "Aziza",
        last_name: "Karimova",
        role: "buyer",
        status: "active",
        email_verified_at: "2026-09-10T10:00:00Z",
        created_at: "2026-09-10T10:00:00Z"
      },
      {
        id: 2,
        email: "dilshod@scimarket.uz",
        phone: "+998902345678",
        password_hash: "Test1234",
        first_name: "Dilshod",
        last_name: "Rahimov",
        role: "seller",
        status: "active",
        email_verified_at: "2026-08-15T09:00:00Z",
        created_at: "2026-08-15T09:00:00Z"
      },
      {
        id: 3,
        email: "nodira@scimarket.uz",
        phone: "+998903456789",
        password_hash: "Test1234",
        first_name: "Nodira",
        last_name: "Alimova",
        role: "moderator",
        status: "active",
        email_verified_at: "2026-08-01T08:00:00Z",
        created_at: "2026-08-01T08:00:00Z"
      },
      {
        id: 4,
        email: "admin@scimarket.uz",
        phone: "+998904567890",
        password_hash: "Admin1234",
        first_name: "Jahongir",
        last_name: "Tursunov",
        role: "admin",
        status: "active",
        email_verified_at: "2026-08-01T08:00:00Z",
        created_at: "2026-08-01T08:00:00Z"
      },
      {
        id: 5,
        email: "sardor@scimarket.uz",
        phone: "+998905678901",
        password_hash: "Test1234",
        first_name: "Sardor",
        last_name: "Mirzayev",
        role: "seller",
        status: "active",
        email_verified_at: "2026-09-02T11:20:00Z",
        created_at: "2026-09-02T11:20:00Z"
      }
    ],

    seller_profiles: [
      {
        user_id: 2,
        academic_degree: "PhD, Dotsent",
        organization: "TATU — Toshkent axborot texnologiyalari universiteti",
        bio: "Sun'iy intellekt, tabiiy tilni qayta ishlash (NLP) va kiberxavfsizlik yo'nalishlarida 25 dan ortiq ilmiy maqolalar muallifi.",
        payout_card_masked: "8600 **** **** 4512",
        balance: 382500,
        total_earned: 1122000
      },
      {
        user_id: 5,
        academic_degree: "Iqtisodiyot fanlari nomzodi",
        organization: "TDIU — Toshkent davlat iqtisodiyot universiteti",
        bio: "Raqamli moliya, fintex ekotizimlari va makroiqtisodiy modellashtirish bo'yicha tadqiqotchi.",
        payout_card_masked: "9860 **** **** 1984",
        balance: 212500,
        total_earned: 637500
      }
    ],

    materials: [
      {
        id: 101,
        seller_id: 2,
        title: "O'zbek tilidagi matnlarni transformer modellari asosida tasniflash metodikasi",
        slug: "ozbek-tilidagi-matnlarni-transformer-modellari-asosida-tasniflash",
        abstract: "Mazkur ilmiy maqolada o'zbek tilining aglyutinativ xususiyatlarini hisobga olgan holda BERT va RoBERTa arxitekturalarini moslashtirish (fine-tuning) usullari tadqiq etilgan. Tajribalar 45 000 ta yangilik va ilmiy annotatsiya korpusida o'tkazilib, F1-ko'rsatkich 92.4% ga yetkazilgan.",
        preview_text: "KIRISH. So'nggi yillarda tabiiy tilni qayta ishlash (NLP) sohasida transformer arxitekturasi asosidagi modellar yuqori natijalar bermoqda. Biroq kam resursli tillar, xususan o'zbek tili uchun morfologik tahlil va tokenizatsiya masalalari alohida yondashuvni talab qiladi.\n\n1. TADQIQOT METODOLOGIYASI\nMaqolada BPE va SentencePiece tokenizatorlari qiyosiy tahlil qilindi. O'zbek tilidagi qo'shimchalarning ko'p qatlamli tuzilishi sababli subword lug'at hajmi 32 000 dan 48 000 gacha kengaytirildi...\n\n[1–2 sahifa preview yakuni. To'liq PDF fayl 18 sahifadan iborat.]",
        type: "Ilmiy maqola",
        category_id: 2,
        language: "O'zbek",
        year: 2026,
        pages_count: 18,
        keywords: ["Sun'iy intellekt", "NLP", "Transformer", "O'zbek tili", "BERT", "Matn tasniflash"],
        price: 45000,
        status: "approved",
        rejection_reason: "",
        file_key: "mat_101_v1.pdf",
        file_name: "uzbek_nlp_transformer_2026.pdf",
        file_size: 2450000,
        file_mime: "application/pdf",
        downloads_count: 34,
        views_count: 412,
        rating_avg: 4.9,
        created_at: "2026-10-05T10:00:00Z",
        published_at: "2026-10-06T09:15:00Z",
        price_history: [{ price: 45000, date: "2026-10-05T10:00:00Z" }]
      },
      {
        id: 102,
        seller_id: 5,
        title: "O'zbekistonda raqamli bank xizmatlari va ochiq banking (Open Banking) rivojlanish istiqbollari",
        slug: "ozbekistonda-raqamli-bank-xizmatlari-va-open-banking",
        abstract: "Dissertatsiya bobida O'zbekiston tijorat banklarida API ekotizimi, Payme/Click/Uzum kabi to'lov tashkilotlari bilan integratsiya hamda mijozlar xavfsizligi (PSD2 standartlari) tahlil qilingan.",
        preview_text: "2.1-BO'LIM. RAQAMLI BANKING VA API EKOTIZIMI\nMarkaziy bank statistik ma'lumotlariga ko'ra, masofaviy bank xizmatlaridan foydalanuvchilar soni so'nggi 3 yilda 2.4 barobar oshdi. Fintex kompaniyalari va an'anaviy banklar o'rtasidagi hamkorlik Open API protokollari orqali yangi bosqichga chiqmoqda...\n\n[1–2 sahifa preview yakuni. To'liq DOCX fayl 32 sahifadan iborat.]",
        type: "Dissertatsiya bobi",
        category_id: 6,
        language: "O'zbek",
        year: 2026,
        pages_count: 32,
        keywords: ["Open Banking", "Fintex", "Raqamli iqtisodiyot", "Bank API", "To'lov tizimlari"],
        price: 75000,
        status: "approved",
        rejection_reason: "",
        file_key: "mat_102_v1.docx",
        file_name: "open_banking_uzbekistan_bob2.docx",
        file_size: 1840000,
        file_mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        downloads_count: 21,
        views_count: 295,
        rating_avg: 4.8,
        created_at: "2026-10-12T14:30:00Z",
        published_at: "2026-10-13T11:00:00Z",
        price_history: [{ price: 75000, date: "2026-10-12T14:30:00Z" }]
      },
      {
        id: 103,
        seller_id: 2,
        title: "Korporativ veb-ilovalarda OWASP Top-10 zaifliklarini aniqlash va bartaraf etish tizimi",
        slug: "korporativ-veb-ilovalarda-owasp-top-10-zaifliklari",
        abstract: "SQL injection, XSS, CSRF va IDOR hujumlaridan himoyalanishning amaliy arxitekturaviy yechimlari, avtomatlashtirilgan SAST/DAST skanerlar qiyosiy tahlili keltirilgan.",
        preview_text: "ANNOTATSIYA VA KIRISH. Veb-ilovalarning murakkablashuvi bilan birga API va autentifikatsiya qatlamlaridagi xavfsizlik xatolari eng ko'p uchraydigan muammoga aylandi. Ushbu tezisda JWT tokenlarni boshqarish, rate-limiting va RBAC nazorat mexanizmlari ko'rib chiqiladi...",
        type: "Tezis",
        category_id: 3,
        language: "O'zbek",
        year: 2026,
        pages_count: 8,
        keywords: ["OWASP", "Kiberxavfsizlik", "XSS", "SQL Injection", "RBAC"],
        price: 25000,
        status: "approved",
        rejection_reason: "",
        file_key: "mat_103_v1.pdf",
        file_name: "owasp_top10_tezis.pdf",
        file_size: 980000,
        file_mime: "application/pdf",
        downloads_count: 48,
        views_count: 520,
        rating_avg: 4.7,
        created_at: "2026-09-22T09:00:00Z",
        published_at: "2026-09-22T15:40:00Z",
        price_history: [{ price: 25000, date: "2026-09-22T09:00:00Z" }]
      },
      {
        id: 104,
        seller_id: 5,
        title: "Kichik biznes subyektlarida soliq yukini optimallashtirishning ekonometrik modeli",
        slug: "kichik-biznes-soliq-yuki-ekonometrik-model",
        abstract: "2020–2025 yillar panel ma'lumotlari asosida QQS va aylanmadan olinadigan soliq stavkalarining kichik korxonalar rentabelligiga ta'siri Stata/Python muhitida modellashtirilgan.",
        preview_text: "KIRISH. Soliq siyosatining samaradorligi tadbirkorlik faolligi bilan bevosita bog'liq. Tadqiqotda 1 200 ta kichik korxonaning moliyaviy hisobotlari asosida regressiya tenglamasi tuzildi...",
        type: "Ilmiy maqola",
        category_id: 5,
        language: "O'zbek",
        year: 2025,
        pages_count: 14,
        keywords: ["Ekonometrika", "Soliq tizimi", "Kichik biznes", "Regressiya", "Rentabellik"],
        price: 35000,
        status: "approved",
        rejection_reason: "",
        file_key: "mat_104_v1.pdf",
        file_name: "soliq_ekonometrika_2025.pdf",
        file_size: 1320000,
        file_mime: "application/pdf",
        downloads_count: 19,
        views_count: 230,
        rating_avg: 4.6,
        created_at: "2026-09-18T11:00:00Z",
        published_at: "2026-09-19T10:15:00Z",
        price_history: [{ price: 35000, date: "2026-09-18T11:00:00Z" }]
      },
      {
        id: 105,
        seller_id: 2,
        title: "Tibbiy tasvirlarni konvolyutsion neyron tarmoqlar yordamida segmentatsiya qilish (U-Net asosida)",
        slug: "tibbiy-tasvirlarni-unet-asosida-segmentatsiya",
        abstract: "Rentgen va MRT tasvirlarida patologik sohalarni avtomatik ajratib olish uchun modifikatsiyalangan Attention U-Net arxitekturasi taklif qilingan. Dice koeffitsiyenti 0.91 ga yetkazilgan.",
        preview_text: "ABSTRACT & INTRODUCTION. Automated segmentation of medical imaging plays a decisive role in early clinical diagnostics. In this study, an Attention-gated U-Net pipeline is evaluated on pulmonary radiograph datasets...",
        type: "Ilmiy maqola",
        category_id: 7,
        language: "Ingliz",
        year: 2026,
        pages_count: 16,
        keywords: ["Medical Imaging", "U-Net", "Deep Learning", "Segmentation", "CNN"],
        price: 60000,
        status: "approved",
        rejection_reason: "",
        file_key: "mat_105_v1.pdf",
        file_name: "medical_unet_segmentation.pdf",
        file_size: 3150000,
        file_mime: "application/pdf",
        downloads_count: 27,
        views_count: 340,
        rating_avg: 5.0,
        created_at: "2026-10-20T08:45:00Z",
        published_at: "2026-10-20T16:00:00Z",
        price_history: [{ price: 60000, date: "2026-10-20T08:45:00Z" }]
      },
      {
        id: 106,
        seller_id: 5,
        title: "Elektron tijoratda iste'molchilar huquqlarini himoya qilishning huquqiy mexanizmlari",
        slug: "elektron-tijoratda-istemolchilar-huquqlarini-himoya-qilish",
        abstract: "O'zbekiston Respublikasi 'Elektron tijorat to'g'risida'gi qonuni va raqamli marketpleyslardagi ommaviy offerta shartnomalari, pul qaytarish (refund) hamda shaxsiy ma'lumotlar himoyasi tahlil qilingan.",
        preview_text: "KIRISH. Raqamli savdo platformalarining jadal rivojlanishi iste'molchi va sotuvchi o'rtasidagi huquqiy munosabatlarni qayta ko'rib chiqishni taqozo etmoqda. Maqolada ommaviy offerta va eskrou to'lov mexanizmlari yoritilgan...",
        type: "Kurs ishi",
        category_id: 8,
        language: "O'zbek",
        year: 2026,
        pages_count: 28,
        keywords: ["Elektron tijorat", "Offerta", "Shaxsiy ma'lumotlar", "Huquq", "Refund"],
        price: 20000,
        status: "approved",
        rejection_reason: "",
        file_key: "mat_106_v1.docx",
        file_name: "ecommerce_huquq_kurs_ishi.docx",
        file_size: 760000,
        file_mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        downloads_count: 42,
        views_count: 490,
        rating_avg: 4.5,
        created_at: "2026-11-01T12:00:00Z",
        published_at: "2026-11-02T09:30:00Z",
        price_history: [{ price: 20000, date: "2026-11-01T12:00:00Z" }]
      },
      {
        id: 107,
        seller_id: 2,
        title: "Oliy ta'limda aralash ta'lim (Blended Learning) texnologiyalarini joriy etish metodikasi",
        slug: "oliy-talimda-blended-learning-metodikasi",
        abstract: "LMS platformalari va interaktiv laboratoriya mashg'ulotlarini uyg'unlashtirish orqali talabalarning o'zlashtirish darajasini oshirish bo'yicha metodik qo'llanma va eksperiment natijalari.",
        preview_text: "ВВЕДЕНИЕ. Современное высшее образование требует гибких подходов к организации учебного процесса. Модель смешанного обучения (Blended Learning) позволяет эффективно сочетать очные семинары и цифровые симуляции...",
        type: "Referat",
        category_id: 9,
        language: "Rus",
        year: 2025,
        pages_count: 22,
        keywords: ["Blended Learning", "LMS", "Pedagogika", "Oliy ta'lim", "Metodika"],
        price: 0,
        status: "approved",
        rejection_reason: "",
        file_key: "mat_107_v1.pdf",
        file_name: "blended_learning_metodika.pdf",
        file_size: 1120000,
        file_mime: "application/pdf",
        downloads_count: 89,
        views_count: 780,
        rating_avg: 4.7,
        created_at: "2026-09-14T10:00:00Z",
        published_at: "2026-09-14T14:00:00Z",
        price_history: [{ price: 0, date: "2026-09-14T10:00:00Z" }]
      },
      {
        id: 108,
        seller_id: 5,
        title: "Quyosh fotoelektr stansiyalarini taqsimlangan elektr tarmoqlariga integratsiya qilishda quvvat sifati tahlili",
        slug: "quyosh-fotoelektr-stansiyalari-quvvat-sifati",
        abstract: "MATLAB/Simulink muhitida 1 MVt quvvatli quyosh stansiyasining kuchlanish tebranishlari va garmonik buzilishlarga (THD) ta'siri modellashtirilgan.",
        preview_text: "KIRISH. Qayta tiklanuvchi energiya manbalarining ulushi ortib borishi elektr tarmoqlarida chastota va kuchlanish barqarorligini ta'minlashni dolzarb vazifaga aylantirmoqda...",
        type: "Ilmiy maqola",
        category_id: 10,
        language: "O'zbek",
        year: 2026,
        pages_count: 15,
        keywords: ["Quyosh energiyasi", "Simulink", "THD", "Elektr tarmog'i", "Energetika"],
        price: 40000,
        status: "approved",
        rejection_reason: "",
        file_key: "mat_108_v1.pdf",
        file_name: "quyosh_fess_quvvat_sifati.pdf",
        file_size: 2050000,
        file_mime: "application/pdf",
        downloads_count: 15,
        views_count: 185,
        rating_avg: 4.9,
        created_at: "2026-11-10T09:20:00Z",
        published_at: "2026-11-11T10:05:00Z",
        price_history: [{ price: 40000, date: "2026-11-10T09:20:00Z" }]
      },
      {
        id: 109,
        seller_id: 2,
        title: "Mikroservis arxitekturasida xabar navbatlari (BullMQ va RabbitMQ) unumdorlik qiyosiy tahlili",
        slug: "mikroservis-xabar-navbatlari-bullmq-rabbitmq",
        abstract: "Yuqori yuklamali tizimlarda asinxron vazifalarni qayta ishlash, idempotentlik va qayta urinish (retry) strategiyalarining amaliy benchmark natijalari.",
        preview_text: "KIRISH. Zamonaviy veb-platformalarda fayllarni skanerlash, PDF preview yaratish va to'lov webhooklarini qayta ishlash asosiy API oqimini bloklamasligi lozim...",
        type: "Tezis",
        category_id: 1,
        language: "O'zbek",
        year: 2026,
        pages_count: 9,
        keywords: ["Mikroservis", "BullMQ", "RabbitMQ", "Redis", "Arxitektura"],
        price: 30000,
        status: "pending",
        rejection_reason: "",
        file_key: "mat_109_v1.pdf",
        file_name: "mikroservis_navbatlar_2026.pdf",
        file_size: 890000,
        file_mime: "application/pdf",
        downloads_count: 0,
        views_count: 12,
        rating_avg: 0,
        created_at: "2026-12-08T11:30:00Z",
        published_at: null,
        price_history: [{ price: 30000, date: "2026-12-08T11:30:00Z" }]
      },
      {
        id: 110,
        seller_id: 5,
        title: "Markaziy Osiyo mamlakatlarida yashil obligatsiyalar (Green Bonds) bozori shakllanishi",
        slug: "yashil-obligatsiyalar-bozori-markaziy-osiyo",
        abstract: "ESG standartlari asosida ekologik loyihalarni moliyalashtirish vositalari va O'zbekiston fond birjasidagi istiqbollar tahlili.",
        preview_text: "KIRISH. Yashil iqtisodiyotga o'tish jarayonida uzoq muddatli investitsiyalarni jalb qilish uchun yashil obligatsiyalar muhim moliyaviy instrument hisoblanadi...",
        type: "Ilmiy maqola",
        category_id: 6,
        language: "O'zbek",
        year: 2026,
        pages_count: 12,
        keywords: ["Green Bonds", "ESG", "Moliya bozori", "Investitsiya"],
        price: 35000,
        status: "pending",
        rejection_reason: "",
        file_key: "mat_110_v1.docx",
        file_name: "green_bonds_uz_2026.docx",
        file_size: 1050000,
        file_mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        downloads_count: 0,
        views_count: 5,
        rating_avg: 0,
        created_at: "2026-12-10T08:15:00Z",
        published_at: null,
        price_history: [{ price: 35000, date: "2026-12-10T08:15:00Z" }]
      }
    ],

    orders: [
      {
        id: 5001,
        buyer_id: 1,
        material_id: 101,
        price: 45000,
        commission_amount: 6750,
        seller_amount: 38250,
        status: "paid",
        provider: "Payme",
        created_at: "2026-11-20T14:20:00Z"
      },
      {
        id: 5002,
        buyer_id: 1,
        material_id: 103,
        price: 25000,
        commission_amount: 3750,
        seller_amount: 21250,
        status: "paid",
        provider: "Click",
        created_at: "2026-12-01T09:10:00Z"
      }
    ],

    payments: [
      {
        id: 7001,
        order_id: 5001,
        provider: "Payme",
        provider_tx_id: "PM-88492011",
        amount: 45000,
        status: "paid",
        created_at: "2026-11-20T14:20:05Z"
      },
      {
        id: 7002,
        order_id: 5002,
        provider: "Click",
        provider_tx_id: "CL-33910422",
        amount: 25000,
        status: "paid",
        created_at: "2026-12-01T09:10:04Z"
      }
    ],

    downloads: [
      {
        id: 9001,
        order_id: 5001,
        material_id: 101,
        user_id: 1,
        ip: "185.139.138.42",
        user_agent: "Chrome/Windows",
        created_at: "2026-11-20T14:22:10Z"
      }
    ],

    reviews: [
      {
        id: 301,
        material_id: 101,
        user_id: 1,
        rating: 5,
        comment: "Juda sifatli va amaliy maqola. Tokenizatsiya va jadval ko'rsatkichlari dissertatsiyam uchun foydali bo'ldi.",
        status: "approved",
        created_at: "2026-11-21T16:00:00Z"
      },
      {
        id: 302,
        material_id: 103,
        user_id: 1,
        rating: 5,
        comment: "OWASP Top-10 bo'yicha eng tushunarli o'zbekcha tezis ekan. Rahmat!",
        status: "approved",
        created_at: "2026-12-02T11:30:00Z"
      }
    ],

    favorites: [
      { user_id: 1, material_id: 102, created_at: "2026-12-05T10:00:00Z" },
      { user_id: 1, material_id: 105, created_at: "2026-12-06T12:00:00Z" }
    ],

    payouts: [
      {
        id: 801,
        seller_id: 2,
        amount: 500000,
        card_masked: "8600 **** **** 4512",
        status: "paid",
        admin_id: 4,
        note: "Noyabr oyi uchun to'lov o'tkazildi",
        created_at: "2026-11-30T15:00:00Z"
      },
      {
        id: 802,
        seller_id: 5,
        amount: 180000,
        card_masked: "9860 **** **** 1984",
        status: "requested",
        admin_id: null,
        note: "",
        created_at: "2026-12-09T17:10:00Z"
      }
    ],

    reports: [
      {
        id: 401,
        material_id: 106,
        reporter_id: 1,
        reason: "Adabiyotlar ro'yxatidagi 4-manba sanasi eskiroq ko'rsatilgan",
        category: "Kontent aniqligi",
        status: "open",
        resolved_by: null,
        created_at: "2026-12-09T13:00:00Z"
      }
    ],

    refunds: [],

    notifications: [
      {
        id: 601,
        user_id: 1,
        type: "payment",
        title: "Xarid muvaffaqiyatli yakunlandi",
        message: "«Korporativ veb-ilovalarda OWASP Top-10 zaifliklari» materiali endi yuklab olish uchun ochiq.",
        read_at: null,
        created_at: "2026-12-01T09:10:05Z"
      },
      {
        id: 602,
        user_id: 2,
        type: "sale",
        title: "Yangi sotuv! +21 250 so'm",
        message: "Aziza Karimova sizning OWASP Top-10 tezisingizni xarid qildi.",
        read_at: null,
        created_at: "2026-12-01T09:10:05Z"
      }
    ],

    audit_logs: [
      {
        id: 1,
        actor_id: 3,
        action: "material.approve",
        entity: "material",
        entity_id: 108,
        meta: "Quyosh fotoelektr stansiyalari maqolasi tasdiqlandi",
        ip: "127.0.0.1",
        created_at: "2026-11-11T10:05:00Z"
      },
      {
        id: 2,
        actor_id: 4,
        action: "payout.paid",
        entity: "payout",
        entity_id: 801,
        meta: "Sotuvchi #2 ga 500 000 so'm pul yechish tasdiqlandi",
        ip: "127.0.0.1",
        created_at: "2026-11-30T15:00:00Z"
      }
    ]
  };

  window.SciMarketData = SEED_DATA;
})(window);
