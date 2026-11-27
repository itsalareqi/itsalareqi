/* ==========================================================================
   صديق المزارع الذكي — Yemen Open-Field Tomato & Potato PWA Logic
   100% In-App Custom Date Picker (Past & Today Only), Custom Option Sheets,
   Strict Crop-First Guard for Agricultural Log, Zero Browser Popups
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Storage Keys & Yemeni Governorates Reference Data
  // --------------------------------------------------------------------------
  const STORAGE_KEYS = {
    ONBOARDING_DONE: 'yemen_agri_onboarding_v5',
    LOCATION: 'yemen_agri_location_v5',
    WEATHER: 'yemen_agri_weather_v5',
    CROP: 'yemen_agri_crop_v5',
    LOGS: 'yemen_agri_logs_v5',
    CHAT: 'yemen_agri_chat_v5',
    FONT_PX: 'yemen_agri_font_px_v1',
    SESSION_ID: 'yemen_agri_session_id_v1',
    AI_INSIGHTS: 'yemen_agri_ai_insights_v1'
  };

  const YEMEN_GOVERNORATES = [
    { id: 'sanaa', name: 'صنعاء', zone: 'مرتفعات وسطى (2250م)', lat: 15.3694, lon: 44.1910 },
    { id: 'dhamar', name: 'ذمار', zone: 'قاع جهران (2400م)', lat: 14.5426, lon: 44.4051 },
    { id: 'ibb', name: 'إب', zone: 'مرتفعات رطبة (2050م)', lat: 13.9759, lon: 44.1709 },
    { id: 'amran', name: 'عمران', zone: 'أحواض مرتفعة (2300م)', lat: 15.6594, lon: 43.9439 },
    { id: 'saada', name: 'صعدة', zone: 'أحواض شمالية (1850م)', lat: 16.9402, lon: 43.7639 },
    { id: 'taiz', name: 'تعز', zone: 'مرتفعات وأودية (1400م)', lat: 13.5789, lon: 44.0219 },
    { id: 'hudaydah', name: 'الحديدة', zone: 'سهل تهامة الساحلي', lat: 14.7979, lon: 42.9540 }
  ];

  const CROP_VARIETIES = {
    tomato: ['هجين 448', 'إليسا', 'توباز', 'سوبر رد', 'صنف محلي'],
    potato: ['سبونتا', 'أجريا', 'مونديال', 'ديزيريه', 'أريزونا']
  };

  // In-App Option Lists (Replaces All Native <select> Menus)
  const OPTION_CATALOGS = {
    pesticide: {
      title: 'اختر المبيد / المرض المستهدف',
      hiddenInputId: 'pesticideNameValue',
      displaySpanId: 'pesticideNameDisplay',
      items: [
        'مبيد فطري للندوة المتأخرة (مانكوزيب / ميتالاكسيل)',
        'مبيد فطري للندوة المبكرة (أزوكسيستروبين)',
        'مبيد حشري للذبابة البيضاء والمن (إيميداكلوبريد)',
        'مبيد حشري لحافرة أنفاق الطماطم (توتا أبسلوتا)',
        'مبيد عناكب وحلم (أبامكتين)',
        'مبيد نحاسي وقائي (أوكسي كلورور النحاس)'
      ]
    },
    fertilizer: {
      title: 'اختر نوع السماد',
      hiddenInputId: 'fertilizerTypeValue',
      displaySpanId: 'fertilizerTypeDisplay',
      items: [
        'السماد الأبيض يوريا',
        'السماد المركب NPK',
        'عالي البوتاسيوم',
        'عالي الفسفور',
        'كالسيوم وبورون',
        'كاسرات ملوحة'
      ]
    },
    fieldWork: {
      title: 'اختر نوع العملية الحقلية',
      hiddenInputId: 'fieldWorkValue',
      displaySpanId: 'fieldWorkDisplay',
      items: [
        'ترديم',
        'تقليم',
        'تربيط دعامات',
        'إزالة نباتات مصابة'
      ]
    }
  };

  const ARABIC_MONTHS = [
    'يناير',
    'فبراير',
    'مارس',
    'أبريل',
    'مايو',
    'يونيو',
    'يوليو',
    'أغسطس',
    'سبتمبر',
    'أكتوبر',
    'نوفمبر',
    'ديسمبر'
  ];

  // --------------------------------------------------------------------------
  // 2. Yemeni Agricultural Dialect Dictionary & Proactive Field Rules
  // --------------------------------------------------------------------------
  const YEMENI_DIALECT_TERMS = [
    {
      keys: ['اللفحة', 'لفحة', 'لفحه'],
      scientific: 'الندوة المتأخرة أو المبكرة (Late / Early Blight) — مرض فطري ينشط مع الرطوبة العالية وندى الصباح.'
    },
    {
      keys: ['الدبس', 'دبس', 'ندوة عسلية'],
      scientific: 'إفرازات عسلية ناتجة عن حشرة المنّ أو الذبابة البيضاء وتجذب العفن الهبابي.'
    },
    {
      keys: ['الرمد', 'رمد'],
      scientific: 'البياض الدقيقي (Powdery Mildew) أو تبقع الأوراق الفطري.'
    },
    {
      keys: ['السّافي', 'السافي', 'سافي'],
      scientific: 'الرياح الجافة المحملة بالغبار التي تسبب جفاف حواف الأوراق وتساقط الأزهار.'
    },
    {
      keys: ['الترديم', 'ترديم'],
      scientific: 'تحضين التربة حول سيقان البطاطس والطماطم لحماية الدرنات من الاخضرار وتقوية الجذور.'
    },
    {
      keys: ['السقيا', 'سقيا'],
      scientific: 'جدولة الري الحقلي وتوازن الرطوبة الأرضية.'
    },
    {
      keys: ['الناموسة البيضاء', 'الذبابة البيضاء', 'ذبابة بيضاء'],
      scientific: 'الذبابة البيضاء (Bemisia tabaci) — ناقلة فيروس تجعد واصفرار أوراق الطماطم (TYLCV).'
    },
    {
      keys: ['الضريب', 'الصقيع', 'صقيع'],
      scientific: 'انخفاض الحرارة الليلية دون 4 درجات مئوية مما يسبب تجمد العصارة النباتية وتلف الأنسجة.'
    }
  ];

  const AGRI_RULES = [
    {
      id: 'frost_danger',
      severity: 'high',
      title: 'تحذير صقيع (ضريب) ليلي محتمل',
      condition: (ctx) => ctx.weather && ctx.weather.minTemp <= 4,
      message: (ctx) =>
        `صغرى الليلة المتوقعة ${ctx.weather.minTemp}°م في ${ctx.location.name}. يُنصح بإعطاء رية خفيفة قبل الغروب لتدفئة التربة وتقليل أثر الصقيع على ${ctx.cropLabel}.`
    },
    {
      id: 'late_blight_risk',
      severity: 'high',
      title: 'خطر مرتفع للندوة المتأخرة (اللفحة)',
      condition: (ctx) =>
        ctx.weather && ctx.weather.humidity >= 75 && ctx.weather.temp >= 11 && ctx.weather.temp <= 23,
      message: (ctx) =>
        `الرطوبة الحالية ${ctx.weather.humidity}% مع حرارة معتدلة (${ctx.weather.temp}°م) تهيئ بيئة مثالية للفحة. افحص السطح السفلي للأوراق وتجنب الري المسائي.`
    },
    {
      id: 'wind_spray_halt',
      severity: 'medium',
      title: 'رياح نشطة — أوقف الرش الورقي',
      condition: (ctx) => ctx.weather && ctx.weather.wind >= 18,
      message: (ctx) =>
        `سرعة الرياح ${ctx.weather.wind} كم/س. يُمنع رش المبيدات أو المغذيات الورقية حالياً لتفادي انجراف المحلول وفقدان الفعالية.`
    },
    {
      id: 'heat_whitefly_alert',
      severity: 'medium',
      title: 'إجهاد حراري ونشاط الذبابة البيضاء',
      condition: (ctx) => ctx.weather && ctx.weather.temp >= 32,
      message: (ctx) =>
        `الحرارة مرتفعة (${ctx.weather.temp}°م). قسّم الري إلى فترات صباحية مبكرة وراقب الذبابة البيضاء (الناموسة البيضاء) والعناكب.`
    },
    {
      id: 'salinity_management',
      severity: 'medium',
      title: 'تنبيه إدارة الملوحة في الحقل',
      condition: (ctx) => ctx.crop && ctx.crop.salinity === true,
      message: () =>
        'بسبب وجود ملوحة في الماء أو التربة: أضف كاسرات ملوحة (هيوميك أسيد + كالسيوم) بانتظام وتجنب تعطيش النبات لئلا تتركز الأملاح حول الجذور.'
    },
    {
      id: 'potato_earthing_up',
      severity: 'low',
      title: 'موعد الترديم وتغطية الدرنات',
      condition: (ctx) => ctx.crop && ctx.crop.type === 'potato' && ctx.ageDays >= 25 && ctx.ageDays <= 45,
      message: (ctx) =>
        `عمر البطاطس ${ctx.ageDays} يوماً: نفّذ عملية الترديم (التحضين) جيداً لمنع تعرض الدرنات للشمس واخضرارها وحمايتها من فراشة درنات البطاطس.`
    },
    {
      id: 'tomato_calcium_boron',
      severity: 'low',
      title: 'دعم العقد ومنع عفن الطرف الزهري',
      condition: (ctx) => ctx.crop && ctx.crop.type === 'tomato' && ctx.ageDays >= 35 && ctx.ageDays <= 75,
      message: (ctx) =>
        `عمر الطماطم ${ctx.ageDays} يوماً (مرحلة التزهير والعقد): احرص على رش الكالسيوم والبورون صباحاً وانتظام السقيا لمنع عفن الطرف الزهري.`
    }
  ];

  // --------------------------------------------------------------------------
  // 3. Application State
  // --------------------------------------------------------------------------
  let state = {
    location: loadJSON(STORAGE_KEYS.LOCATION, null),
    weather: loadJSON(STORAGE_KEYS.WEATHER, null),
    crop: loadJSON(STORAGE_KEYS.CROP, null),
    logs: loadJSON(STORAGE_KEYS.LOGS, []),
    chatHistory: [],
    aiInsights: loadJSON(STORAGE_KEYS.AI_INSIGHTS, null),
    aiInsightsLoading: false,
    pendingImageBase64: null,
    pendingImageMime: 'image/jpeg',
    isEditingCrop: false,
    confirmCallback: null,
    onboardingIndex: 0,
    isRecording: false,
    recognitionInstance: null,
    committedText: '',
    livePhraseText: '',
    activeSpeakingBtn: null,
    activeDateTarget: null,
    calViewYear: new Date().getFullYear(),
    calViewMonth: new Date().getMonth(),
    alertFilter: 'all',
    lastMainTab: 'farm'
  };

  // --------------------------------------------------------------------------
  // 4. Safe Storage Helpers & SVG Icon Bank (ZERO Emojis)
  // --------------------------------------------------------------------------
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showToast('تعذر حفظ البيانات محلياً بسبب امتلاء الذاكرة', 'warn');
    }
  }

  function getSvgIcon(name) {
    const icons = {
      tomato: `<svg width="26" height="26" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="20" r="11" fill="#C93B2B"/><path d="M18 9C16 6 12 6 10 8C13 9 15 10 18 11C21 10 23 9 26 8C24 6 20 6 18 9Z" fill="#236454"/><path d="M18 6V11" stroke="#236454" stroke-width="2" stroke-linecap="round"/></svg>`,
      potato: `<svg width="26" height="26" viewBox="0 0 36 36" fill="none"><path d="M10 19C9 13 14 9 20 10C26 11 29 16 27 22C25 27 18 28 13 26C10 24.5 10.5 22 10 19Z" fill="#DF7A35"/><circle cx="16" cy="16" r="1.2" fill="#8C4718"/><circle cx="22" cy="19" r="1.2" fill="#8C4718"/><circle cx="18" cy="23" r="1.1" fill="#8C4718"/></svg>`,
      safe: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      danger: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
      pesticide: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v4M14 2v4M8 6h8l2 4v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V10l2-4z"/><path d="M18 11h3M18 14h2"/></svg>`,
      fertilizer: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22V12"/><path d="M12 12c-4 0-7-2.5-7-6.5 4 0 7 2.5 7 6.5Z"/><path d="M12 12c4 0 7-2.5 7-6.5-4 0-7 2.5-7 6.5Z"/></svg>`,
      irrigation: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
      field: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
      trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
      share: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`,
      speaker: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
      stopSquare: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2.5"/></svg>`,
      checkSmall: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
      sparkle: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/></svg>`,
      chatMini: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
    };
    return icons[name] || '';
  }

  // --------------------------------------------------------------------------
  // 5. Local Date Utilities (Strict Past & Today Only Enforcement)
  // --------------------------------------------------------------------------
  function getTodayIsoLocal() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDaysToIso(isoStr, deltaDays) {
    const [y, m, d] = isoStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  }

  function formatArabicDateLabel(isoStr) {
    if (!isoStr || !isoStr.includes('-')) return 'اختر التاريخ';
    const [y, m, d] = isoStr.split('-').map(Number);
    const todayIso = getTodayIsoLocal();
    const yesterdayIso = addDaysToIso(todayIso, -1);
    const monthName = ARABIC_MONTHS[m - 1] || '';

    if (isoStr === todayIso) {
      return `اليوم — ${d} ${monthName} ${y}`;
    }
    if (isoStr === yesterdayIso) {
      return `أمس — ${d} ${monthName} ${y}`;
    }
    return `${d} ${monthName} ${y}`;
  }

  function isFutureDateIso(isoStr) {
    return isoStr > getTodayIsoLocal();
  }

  // --------------------------------------------------------------------------
  // 6. Custom Toast Notification System
  // --------------------------------------------------------------------------
  function showToast(message, type = 'success', durationMs = 3600) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;
    const iconSvg = type === 'success' ? getSvgIcon('safe') : getSvgIcon('danger');
    toast.innerHTML = `${iconSvg}<span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-8px)';
      toast.style.transition = 'all 0.22s ease';
      setTimeout(() => toast.remove(), 240);
    }, durationMs);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // --------------------------------------------------------------------------
  // 7. Splash Screen & Full-Width Swipeable Onboarding Carousel
  // --------------------------------------------------------------------------
  function runSplashAndStartupFlow() {
    const splash = document.getElementById('splashScreen');
    const onboardingSeen = localStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE) === '1';

    setTimeout(() => {
      if (splash) {
        splash.classList.add('fade-out');
        setTimeout(() => splash.classList.add('hidden'), 380);
      }

      if (!onboardingSeen) {
        openOnboardingCarousel(false);
      } else {
        startWeatherAndLocation();
      }
    }, 1500);
  }

  function openOnboardingCarousel(isReplay = false) {
    const overlay = document.getElementById('onboardingOverlay');
    if (!overlay) return;

    overlay.dataset.isReplay = isReplay ? '1' : '0';
    overlay.classList.remove('hidden');
    goToOnboardingSlide(0, false);
  }

  function goToOnboardingSlide(index, animate = true) {
    const clamped = Math.min(2, Math.max(0, index));
    state.onboardingIndex = clamped;

    const track = document.getElementById('onboardingTrack');
    const dots = document.querySelectorAll('#onboardingDots .ob-dot');
    const nextBtn = document.getElementById('onboardingNextBtn');
    const stepLabel = document.getElementById('onboardingStepLabel');

    if (track) {
      track.style.transition = animate ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
      track.style.transform = `translateX(${clamped * 100}%)`;
    }

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === clamped);
    });

    if (stepLabel) {
      stepLabel.textContent = `${clamped + 1} من 3`;
    }

    if (nextBtn) {
      nextBtn.querySelector('span').textContent =
        clamped === 2 ? 'ابدأ استخدام التطبيق' : 'التالي';
    }
  }

  function completeOnboarding() {
    const overlay = document.getElementById('onboardingOverlay');
    const isReplay = overlay && overlay.dataset.isReplay === '1';
    localStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, '1');
    if (overlay) overlay.classList.add('hidden');

    if (!isReplay || !state.location) {
      startWeatherAndLocation();
    }
  }

  function setupOnboardingEvents() {
    const viewport = document.getElementById('onboardingViewport');
    const nextBtn = document.getElementById('onboardingNextBtn');
    const skipBtn = document.getElementById('skipOnboardingBtn');
    const reopenBtn = document.getElementById('reopenOnboardingBtn');

    if (viewport) {
      let touchStartX = 0;
      let touchStartY = 0;

      viewport.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches && e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
          }
        },
        { passive: true }
      );

      viewport.addEventListener(
        'touchend',
        (e) => {
          if (!e.changedTouches || e.changedTouches.length === 0) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          const dy = e.changedTouches[0].clientY - touchStartY;

          if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
            if (dx > 0 && state.onboardingIndex < 2) {
              goToOnboardingSlide(state.onboardingIndex + 1, true);
            } else if (dx < 0 && state.onboardingIndex > 0) {
              goToOnboardingSlide(state.onboardingIndex - 1, true);
            }
          }
        },
        { passive: true }
      );
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.onboardingIndex < 2) {
          goToOnboardingSlide(state.onboardingIndex + 1, true);
        } else {
          completeOnboarding();
        }
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', completeOnboarding);
    }

    if (reopenBtn) {
      reopenBtn.addEventListener('click', () => openOnboardingCarousel(true));
    }
  }

  function startWeatherAndLocation() {
    if (state.location) {
      renderWeatherUI();
      setLocationAndFetchWeather(state.location);
    } else {
      detectGpsLocation(false);
    }
  }

  // --------------------------------------------------------------------------
  // 8. Natural Arabic Voice TTS via Gemini TTS API (Cached + Browser Fallback)
  // --------------------------------------------------------------------------
  const ttsAudioCache = new Map();
  let activeTtsAudio = null;
  let activeTtsFetchController = null;

  function resetAudioButtonUI(btnEl) {
    if (!btnEl) return;
    btnEl.classList.remove('speaking', 'loading-audio');
    btnEl.innerHTML = `${getSvgIcon('speaker')}<span>استماع للرد</span>`;
  }

  function stopActiveSpeech() {
    if (activeTtsFetchController) {
      try {
        activeTtsFetchController.abort();
      } catch (_) {}
      activeTtsFetchController = null;
    }
    if (activeTtsAudio) {
      try {
        activeTtsAudio.pause();
        activeTtsAudio.currentTime = 0;
        activeTtsAudio.onended = null;
        activeTtsAudio.onerror = null;
      } catch (_) {}
      activeTtsAudio = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    if (state.activeSpeakingBtn) {
      resetAudioButtonUI(state.activeSpeakingBtn);
      state.activeSpeakingBtn = null;
    }
  }

  function base64ToBlobUrl(base64Str, mimeType) {
    const binary = atob(base64Str);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
    return URL.createObjectURL(blob);
  }

  function playBrowserSpeechFallback(cleanSpeechText, buttonEl) {
    if (!('speechSynthesis' in window)) {
      resetAudioButtonUI(buttonEl);
      state.activeSpeakingBtn = null;
      showToast('تعذر تشغيل الصوت حالياً، يرجى المحاولة لاحقاً.', 'warn');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) utterance.voice = arabicVoice;

    state.activeSpeakingBtn = buttonEl;
    buttonEl.classList.remove('loading-audio');
    buttonEl.classList.add('speaking');
    buttonEl.innerHTML = `${getSvgIcon('stopSquare')}<span>إيقاف الصوت</span>`;

    utterance.onend = () => {
      if (state.activeSpeakingBtn === buttonEl) stopActiveSpeech();
    };
    utterance.onerror = () => {
      if (state.activeSpeakingBtn === buttonEl) stopActiveSpeech();
    };
    window.speechSynthesis.speak(utterance);
  }

  async function toggleSpeakAiReply(rawText, buttonEl) {
    const wasSameButton = state.activeSpeakingBtn === buttonEl;
    stopActiveSpeech();
    if (wasSameButton) return;

    const cleanSpeechText = String(rawText)
      .replace(/[#*`>_~-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanSpeechText) return;

    const cacheKey = cleanSpeechText.slice(0, 720);

    // Pre-create Audio element inside user gesture so mobile browsers allow playback
    const audioEl = new Audio();
    audioEl.preload = 'auto';

    const playBlobUrl = async (blobUrl) => {
      activeTtsAudio = audioEl;
      audioEl.src = blobUrl;
      state.activeSpeakingBtn = buttonEl;
      buttonEl.classList.remove('loading-audio');
      buttonEl.classList.add('speaking');
      buttonEl.innerHTML = `${getSvgIcon('stopSquare')}<span>إيقاف الصوت</span>`;

      audioEl.onended = () => {
        if (state.activeSpeakingBtn === buttonEl) stopActiveSpeech();
      };
      audioEl.onerror = () => {
        if (state.activeSpeakingBtn === buttonEl) {
          stopActiveSpeech();
          playBrowserSpeechFallback(cleanSpeechText, buttonEl);
        }
      };

      try {
        await audioEl.play();
      } catch (_) {
        // Autoplay restriction after async fetch: keep cached so second tap plays instantly
        if (state.activeSpeakingBtn === buttonEl) {
          buttonEl.classList.remove('speaking', 'loading-audio');
          buttonEl.innerHTML = `${getSvgIcon('speaker')}<span>تشغيل الصوت</span>`;
          state.activeSpeakingBtn = null;
          showToast('الصوت جاهز — اضغط «تشغيل الصوت» للاستماع.', 'success', 2600);
        }
      }
    };

    // 1. Instant playback from in-memory or persistent browser Cache API (0 API calls!)
    if (ttsAudioCache.has(cacheKey)) {
      await playBlobUrl(ttsAudioCache.get(cacheKey));
      return;
    }
    const persistKey = `https://sadiq-tts.local/${encodeURIComponent(cacheKey.slice(0, 160))}`;
    if ('caches' in window) {
      try {
        const cache = await caches.open('sadiq-tts-v1');
        const cachedResp = await cache.match(persistKey);
        if (cachedResp) {
          const cachedBlob = await cachedResp.blob();
          const blobUrl = URL.createObjectURL(cachedBlob);
          ttsAudioCache.set(cacheKey, blobUrl);
          await playBlobUrl(blobUrl);
          return;
        }
      } catch (_) {}
    }

    // 2. Request natural Arabic TTS from Google Gemini TTS API
    state.activeSpeakingBtn = buttonEl;
    buttonEl.classList.add('loading-audio');
    buttonEl.innerHTML = `${getSvgIcon('sparkle')}<span>جاري تجهيز الصوت...</span>`;

    const controller = new AbortController();
    activeTtsFetchController = controller;

    try {
      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: 'tts',
          text: cleanSpeechText
        })
      });

      if (state.activeSpeakingBtn !== buttonEl) return;

      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && data.audioBase64) {
          const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
          ttsAudioCache.set(cacheKey, blobUrl);
          if ('caches' in window) {
            fetch(blobUrl)
              .then((r) => caches.open('sadiq-tts-v1').then((c) => c.put(persistKey, r)))
              .catch(() => {});
          }
          activeTtsFetchController = null;
          await playBlobUrl(blobUrl);
          return;
        }
      }

      // Fallback to device TTS only if all 4 Gemini TTS models reached daily quota
      activeTtsFetchController = null;
      showToast('تم استهلاك حصة النطق الذكي لهذا اليوم؛ جاري التشغيل بالصوت الاحتياطي.', 'warn', 3200);
      playBrowserSpeechFallback(cleanSpeechText, buttonEl);
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (state.activeSpeakingBtn === buttonEl) {
        activeTtsFetchController = null;
        playBrowserSpeechFallback(cleanSpeechText, buttonEl);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 9. Share Case Report with Agricultural Engineer
  // --------------------------------------------------------------------------
  async function shareCaseWithEngineer(subjectTitle, detailsBody) {
    const locText = state.location ? `${state.location.name} (${state.location.zone})` : 'غير محددة';
    const weatherText = state.weather
      ? `الحرارة ${state.weather.temp}°م | الرطوبة ${state.weather.humidity}% | الرياح ${state.weather.wind} كم/س | صغرى الليلة ${state.weather.minTemp}°م (${state.weather.desc})`
      : 'غير متوفر';

    let cropText = 'لم يُحدد محصول بعد';
    if (state.crop) {
      const cLabel = state.crop.type === 'tomato' ? 'طماطم' : 'بطاطس';
      const age = calculateDaysBetween(state.crop.plantingDate);
      const stage = getCropStageDetails(state.crop.type, age).name;
      cropText = `${cLabel} (${state.crop.variety}) — العمر: ${age} يوم (${stage}) — المساحة: ${state.crop.area} لبنة — الري: ${state.crop.irrigationType}`;
    }

    const reportText = [
      'استشارة زراعية — صديق المزارع الذكي (اليمن)',
      `الموضوع: ${subjectTitle}`,
      `المنطقة: ${locText}`,
      `المحصول: ${cropText}`,
      `الطقس الحي: ${weatherText}`,
      '--- تفاصيل الحالة والتشخيص ---',
      detailsBody.trim()
    ].join('\n');

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'استشارة زراعية - صديق المزارع الذكي',
          text: reportText
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(reportText);
      showToast('تم نسخ تقرير الحالة لمشاركته مع المهندس الزراعي', 'success');
    } catch {
      showToast('تعذر النسخ التلقائي، يرجى المحاولة يدوياً', 'warn');
    }
  }

  // --------------------------------------------------------------------------
  // 10. Custom Bottom Sheets Manager + In-App Date & Option Pickers
  // --------------------------------------------------------------------------
  function openSheet(sheetId, keepParentSheet = false) {
    if (!keepParentSheet) {
      closeAllSheets(true);
    }
    const backdrop = document.getElementById('sheetBackdrop');
    const sheet = document.getElementById(sheetId);
    if (!backdrop || !sheet) return;

    backdrop.classList.remove('hidden');
    sheet.classList.remove('hidden');
    requestAnimationFrame(() => {
      backdrop.classList.add('visible');
      sheet.classList.add('open');
    });
  }

  function closeSingleSheet(sheetId) {
    const sheet = document.getElementById(sheetId);
    if (!sheet) return;
    sheet.classList.remove('open');
    setTimeout(() => {
      sheet.classList.add('hidden');
      const anyOpen = document.querySelector('.bottom-sheet.open');
      if (!anyOpen) {
        const backdrop = document.getElementById('sheetBackdrop');
        if (backdrop) {
          backdrop.classList.remove('visible');
          backdrop.classList.add('hidden');
        }
      }
    }, 260);
  }

  function closeAllSheets(immediate = false) {
    const backdrop = document.getElementById('sheetBackdrop');
    const sheets = document.querySelectorAll('.bottom-sheet');

    if (immediate) {
      if (backdrop) {
        backdrop.classList.remove('visible');
        backdrop.classList.add('hidden');
      }
      sheets.forEach((s) => {
        s.classList.remove('open');
        s.classList.add('hidden');
      });
      return;
    }

    if (backdrop) backdrop.classList.remove('visible');
    sheets.forEach((s) => s.classList.remove('open'));

    setTimeout(() => {
      if (backdrop) backdrop.classList.add('hidden');
      sheets.forEach((s) => s.classList.add('hidden'));
    }, 280);
  }

  function openConfirmSheet({ title, message, confirmLabel, onConfirm }) {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    const actionBtn = document.getElementById('confirmActionBtn');
    actionBtn.textContent = confirmLabel || 'تأكيد';
    state.confirmCallback = onConfirm;
    openSheet('confirmSheet');
  }

  // Custom In-App Option Selector Sheet
  function openCustomOptionPicker(catalogKey) {
    const catalog = OPTION_CATALOGS[catalogKey];
    if (!catalog) return;

    const titleEl = document.getElementById('customOptionSheetTitle');
    const listEl = document.getElementById('customOptionList');
    const hiddenInput = document.getElementById(catalog.hiddenInputId);
    const displaySpan = document.getElementById(catalog.displaySpanId);

    titleEl.textContent = catalog.title;
    const currentVal = hiddenInput.value;

    listEl.innerHTML = catalog.items
      .map((itemText) => {
        const isSel = itemText === currentVal;
        return `
          <button type="button" class="option-choice-row ${isSel ? 'selected' : ''}" data-opt-val="${escapeHtml(itemText)}">
            <span>${escapeHtml(itemText)}</span>
            <span class="option-radio-dot">${isSel ? getSvgIcon('checkSmall') : ''}</span>
          </button>
        `;
      })
      .join('');

    listEl.querySelectorAll('.option-choice-row').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.optVal;
        hiddenInput.value = chosen;
        displaySpan.textContent = chosen;
        closeSingleSheet('customOptionSheet');
      });
    });

    openSheet('customOptionSheet', true);
  }

  // Custom In-App Calendar Date Picker (Past & Today Only)
  function setDateFieldValue(targetKey, isoStr) {
    const safeIso = isFutureDateIso(isoStr) ? getTodayIsoLocal() : isoStr;
    if (targetKey === 'crop') {
      document.getElementById('cropDateInput').value = safeIso;
      document.getElementById('cropDateDisplay').textContent = formatArabicDateLabel(safeIso);
    } else if (targetKey === 'log') {
      document.getElementById('logDateInput').value = safeIso;
      document.getElementById('logDateDisplay').textContent = formatArabicDateLabel(safeIso);
    }
  }

  function openCustomDatePicker(targetKey) {
    state.activeDateTarget = targetKey;
    const currentIso =
      targetKey === 'crop'
        ? document.getElementById('cropDateInput').value || getTodayIsoLocal()
        : document.getElementById('logDateInput').value || getTodayIsoLocal();

    const [y, m] = currentIso.split('-').map(Number);
    state.calViewYear = y;
    state.calViewMonth = m - 1;

    renderCalendarGrid();
    openSheet('customDateSheet', true);
  }

  function renderCalendarGrid() {
    const todayIso = getTodayIsoLocal();
    const [todayY, todayM] = todayIso.split('-').map(Number);

    const selectedIso =
      state.activeDateTarget === 'crop'
        ? document.getElementById('cropDateInput').value
        : document.getElementById('logDateInput').value;

    const year = state.calViewYear;
    const month = state.calViewMonth;

    document.getElementById('calMonthYearLabel').textContent = `${ARABIC_MONTHS[month]} ${year}`;

    // Disable Next Month button if already on current year/month (prevents browsing future months)
    const nextBtn = document.getElementById('calNextMonthBtn');
    const isCurrentMonthOrLater = year > todayY || (year === todayY && month >= todayM - 1);
    nextBtn.disabled = isCurrentMonthOrLater;

    const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const grid = document.getElementById('calDaysGrid');
    let cellsHtml = '';

    for (let blank = 0; blank < firstDayOfWeek; blank += 1) {
      cellsHtml += '<span class="cal-day-empty"></span>';
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isFuture = isFutureDateIso(iso);
      const isToday = iso === todayIso;
      const isSelected = iso === selectedIso;

      const classes = [
        'cal-day-btn',
        isToday ? 'today' : '',
        isSelected ? 'selected' : '',
        isFuture ? 'disabled-future' : ''
      ]
        .filter(Boolean)
        .join(' ');

      cellsHtml += `<button type="button" class="${classes}" data-cal-iso="${iso}" ${isFuture ? 'disabled' : ''}>${day}</button>`;
    }

    grid.innerHTML = cellsHtml;

    grid.querySelectorAll('.cal-day-btn:not(.disabled-future)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosenIso = btn.dataset.calIso;
        setDateFieldValue(state.activeDateTarget, chosenIso);
        closeSingleSheet('customDateSheet');
      });
    });
  }

  // --------------------------------------------------------------------------
  // 11. Bottom Navigation & Sliding Active Pill
  // --------------------------------------------------------------------------
  function switchTab(tabName) {
    stopActiveSpeech();
    const tabs = document.querySelectorAll('.nav-tab');
    const views = document.querySelectorAll('.view-screen');
    const pill = document.getElementById('navActivePill');
    const notifBtn = document.getElementById('openAlertsViewBtn');

    const isAlertsView = tabName === 'alerts';
    if (!isAlertsView) {
      state.lastMainTab = tabName;
    }

    let activeIndex = -1;
    tabs.forEach((btn, idx) => {
      const isMatch = !isAlertsView && btn.dataset.tab === tabName;
      btn.classList.toggle('active', isMatch);
      if (isMatch) activeIndex = idx;
    });

    if (pill) {
      if (activeIndex >= 0) {
        pill.style.opacity = '1';
        pill.style.transform = `translateX(${-activeIndex * 100}%)`;
      } else {
        pill.style.opacity = '0';
      }
    }

    if (notifBtn) {
      notifBtn.classList.toggle('active-alerts-view', isAlertsView);
    }

    views.forEach((view) => {
      view.classList.toggle('active', view.dataset.view === tabName);
    });
    document.body.classList.toggle('chat-tab-active', tabName === 'chat');
    syncFixedBarHeights();

    if (tabName === 'chat') {
      const list = document.getElementById('chatMessagesList');
      if (list) list.scrollTop = list.scrollHeight;
    } else if (tabName === 'log') {
      renderLogScreen();
    } else if (tabName === 'alerts') {
      renderAlertsCenter();
    }
  }

  // --------------------------------------------------------------------------
  // 12. Explicit Geolocation Permissions & Accurate Arabic Time Periods
  // --------------------------------------------------------------------------
  function renderGovernorateGrid() {
    const grid = document.getElementById('governorateGrid');
    if (!grid) return;

    grid.innerHTML = YEMEN_GOVERNORATES.map((gov) => {
      const isSelected = state.location && state.location.id === gov.id;
      return `
        <button type="button" class="gov-card-btn ${isSelected ? 'selected' : ''}" data-gov-id="${gov.id}">
          <strong>${gov.name}</strong>
          <span>${gov.zone}</span>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.gov-card-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gov = YEMEN_GOVERNORATES.find((g) => g.id === btn.dataset.govId);
        if (gov) {
          setLocationAndFetchWeather({
            id: gov.id,
            name: gov.name,
            zone: gov.zone,
            lat: gov.lat,
            lon: gov.lon,
            source: 'manual'
          });
          closeAllSheets();
        }
      });
    });
  }

  function findNearestGovernorate(lat, lon) {
    let closest = YEMEN_GOVERNORATES[0];
    let minDist = Infinity;

    YEMEN_GOVERNORATES.forEach((gov) => {
      const dLat = lat - gov.lat;
      const dLon = lon - gov.lon;
      const dist = dLat * dLat + dLon * dLon;
      if (dist < minDist) {
        minDist = dist;
        closest = gov;
      }
    });
    return closest;
  }

  async function reverseGeocodeExactLocation(lat, lon) {
    // 1. Primary: BigDataCloud free client reverse geocoding (Arabic, CORS-enabled, no key)
    try {
      const r = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=ar`
      );
      if (r.ok) {
        const d = await r.json();
        const locality = (d.locality || d.city || '').trim();
        const admin = (d.principalSubdivision || '').trim();
        const country = (d.countryName || '').trim();
        const primaryName = locality || admin || country;
        if (primaryName) {
          const zoneLabel = [admin && admin !== primaryName ? admin : '', country].filter(Boolean).join(' • ') || 'موقعك الفعلي الدقيق';
          return { name: primaryName, zone: zoneLabel };
        }
      }
    } catch (_) {}

    // 2. Secondary: OpenStreetMap Nominatim reverse geocoding in Arabic
    try {
      const r2 = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&accept-language=ar`
      );
      if (r2.ok) {
        const d2 = await r2.json();
        const addr = d2.address || {};
        const name = addr.suburb || addr.town || addr.city || addr.county || addr.state || '';
        const zone = [addr.state, addr.country].filter(Boolean).join(' • ');
        if (name) {
          return { name, zone: zone || 'موقعك الفعلي الدقيق' };
        }
      }
    } catch (_) {}

    const nearest = findNearestGovernorate(lat, lon);
    return { name: nearest.name, zone: `إحداثيات (${Number(lat).toFixed(3)}, ${Number(lon).toFixed(3)})` };
  }

  async function detectIpLocationFallback() {
    try {
      const resp = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=ar');
      if (!resp.ok) return null;
      const d = await resp.json();
      if (typeof d.latitude === 'number' && typeof d.longitude === 'number') {
        const name = (d.locality || d.city || d.principalSubdivision || '').trim();
        const admin = (d.principalSubdivision || '').trim();
        const country = (d.countryName || '').trim();
        if (name) {
          return {
            id: `ip_${Math.round(d.latitude * 100)}_${Math.round(d.longitude * 100)}`,
            name,
            zone: [admin && admin !== name ? admin : '', country, 'تحديد عبر الشبكة'].filter(Boolean).join(' • '),
            lat: Number(d.latitude.toFixed(4)),
            lon: Number(d.longitude.toFixed(4)),
            source: 'ip'
          };
        }
      }
    } catch (_) {}
    return null;
  }

  function detectGpsLocation(silent = false) {
    const handleFallbackToIpOrManual = async (deniedMsg) => {
      const ipLoc = await detectIpLocationFallback();
      if (ipLoc) {
        setLocationAndFetchWeather(ipLoc);
        showToast(`تم تحديد منطقتك التقريبية: ${ipLoc.name}`, 'success');
        return;
      }
      if (!state.location) {
        document.getElementById('headerLocationName').textContent = 'اختر المنطقة';
        document.getElementById('weatherRegionTitle').textContent = 'اختر محافظتك لعرض الطقس';
        document.getElementById('weatherConditionDesc').textContent =
          'اضغط على زر الموقع بالأعلى للتحديد التلقائي أو اليدوي';
      } else {
        renderWeatherUI();
      }
      if (!silent) {
        showToast(deniedMsg, 'warn', 4500);
        renderGovernorateGrid();
        openSheet('locationSheet');
      }
    };

    if (!('geolocation' in navigator)) {
      handleFallbackToIpOrManual('تعذر التحديد المباشر للموقع — اختر منطقتك يدوياً من القائمة.');
      return;
    }

    document.getElementById('headerLocationName').textContent = 'تحديد الموقع';

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const resolved = await reverseGeocodeExactLocation(latitude, longitude);
        const locObj = {
          id: `gps_${Math.round(latitude * 1000)}_${Math.round(longitude * 1000)}`,
          name: resolved.name,
          zone: resolved.zone,
          lat: Number(latitude.toFixed(5)),
          lon: Number(longitude.toFixed(5)),
          source: 'gps'
        };
        setLocationAndFetchWeather(locObj);
        showToast(`تم تحديد موقعك بدقة في ${resolved.name}`, 'success');
      },
      (error) => {
        const msg =
          error && error.code === 1
            ? 'تم رفض صلاحية الموقع الجغرافي — تم التحويل للتحديد التلقائي عبر الشبكة أو يمكنك اختيار محافظتك يدوياً.'
            : 'تعذر قراءة إشارة الموقع المباشر — جاري التحديد البديل أو يمكنك اختيار منطقتك يدوياً.';
        handleFallbackToIpOrManual(msg);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  function getArabicTimeInfo(isoTimeString, timeZone = 'Asia/Aden') {
    let hour24 = 0;
    let minute = 0;

    try {
      if (isoTimeString && isoTimeString.includes('T')) {
        const timePart = isoTimeString.split('T')[1];
        const parts = timePart.split(':');
        hour24 = parseInt(parts[0], 10);
        minute = parseInt(parts[1], 10);
      } else {
        const now = new Date();
        const tzParts = new Intl.DateTimeFormat('en-GB', {
          timeZone: timeZone || 'Asia/Aden',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).formatToParts(now);
        hour24 = parseInt(tzParts.find((p) => p.type === 'hour').value, 10);
        minute = parseInt(tzParts.find((p) => p.type === 'minute').value, 10);
      }
    } catch {
      const now = new Date();
      hour24 = now.getHours();
      minute = now.getMinutes();
    }

    let periodLabel = 'ليلاً';
    if (hour24 >= 3 && hour24 <= 5) {
      periodLabel = 'فجراً';
    } else if (hour24 >= 6 && hour24 <= 8) {
      periodLabel = 'صبحاً';
    } else if (hour24 >= 9 && hour24 <= 11) {
      periodLabel = 'صباحاً';
    } else if (hour24 >= 12 && hour24 <= 14) {
      periodLabel = 'ظهراً';
    } else if (hour24 >= 15 && hour24 <= 17) {
      periodLabel = 'عصراً';
    } else if (hour24 >= 18 && hour24 <= 20) {
      periodLabel = 'مساءً';
    } else {
      periodLabel = 'ليلاً';
    }

    const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const hh = String(hour12).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');

    return {
      hour24,
      periodLabel,
      formattedTime: `${hh}:${mm} ${periodLabel}`
    };
  }

  function translateWmoWeatherCode(code, isDay, humidity = 50, hour24 = 12) {
    const isDarkPeriod = Number(isDay) === 0 || hour24 >= 21 || hour24 <= 5;

    if (code === 0) {
      return isDarkPeriod ? 'سماء صافية' : 'سماء صافية ومشمسة';
    }
    if (code === 1 || code === 2) {
      return 'غائم جزئياً';
    }
    if (code === 3) {
      return 'غائم كلياً';
    }
    if (code === 45 || code === 48 || humidity >= 88) {
      return 'ضباب / رطوبة عالية';
    }
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
      return 'زخات مطر متفرقة';
    }
    if (code >= 71 && code <= 77) {
      return 'أجواء شديدة البرودة وصقيع';
    }
    if (code >= 95) {
      return 'عاصفة رعدية محتملة';
    }
    return 'أجواء مستقرة للزراعة المكشوفة';
  }

  async function setLocationAndFetchWeather(locObj) {
    state.location = locObj;
    saveJSON(STORAGE_KEYS.LOCATION, locObj);
    renderGovernorateGrid();

    document.getElementById('headerLocationName').textContent = locObj.name;
    document.getElementById('weatherRegionTitle').textContent = `${locObj.name} — ${locObj.zone}`;
    document.getElementById('weatherConditionDesc').textContent = 'جاري جلب بيانات الطقس الحية...';

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${locObj.lat}&longitude=${locObj.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,is_day,weather_code&daily=temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_max&timezone=auto&forecast_days=3`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Weather API failed');

      const data = await response.json();
      const tz = data.timezone || 'Asia/Aden';
      const isDay = Number(data.current.is_day);
      const humidity = Math.round(data.current.relative_humidity_2m);
      const code = Number(data.current.weather_code);
      const timeInfo = getArabicTimeInfo(data.current.time, tz);
      const skyDesc = translateWmoWeatherCode(code, isDay, humidity, timeInfo.hour24);

      const dailyForecast = [];
      if (data.daily && Array.isArray(data.daily.time)) {
        for (let i = 0; i < data.daily.time.length; i += 1) {
          dailyForecast.push({
            date: data.daily.time[i],
            minTemp: Math.round(data.daily.temperature_2m_min[i]),
            maxTemp: Math.round(data.daily.temperature_2m_max[i]),
            precipProb: data.daily.precipitation_probability_max ? Math.round(data.daily.precipitation_probability_max[i]) : 0,
            windMax: data.daily.wind_speed_10m_max ? Math.round(data.daily.wind_speed_10m_max[i]) : 0,
            humidityMax: data.daily.relative_humidity_2m_max ? Math.round(data.daily.relative_humidity_2m_max[i]) : 0
          });
        }
      }

      const weatherObj = {
        temp: Math.round(data.current.temperature_2m),
        humidity,
        wind: Math.round(data.current.wind_speed_10m),
        isDay,
        code,
        timezone: tz,
        desc: `الساعة ${timeInfo.formattedTime} • ${skyDesc}`,
        minTemp: Math.round(data.daily.temperature_2m_min[0]),
        maxTemp: Math.round(data.daily.temperature_2m_max[0]),
        precipProb: data.daily.precipitation_probability_max ? data.daily.precipitation_probability_max[0] : 0,
        dailyForecast,
        updatedAt: new Date().toISOString()
      };

      state.weather = weatherObj;
      saveJSON(STORAGE_KEYS.WEATHER, weatherObj);
      renderWeatherUI();
      renderCropAndAlerts();
      if (state.crop) {
        fetchAiFarmInsights(false);
      }
    } catch {
      document.getElementById('weatherConditionDesc').textContent =
        state.weather ? `${state.weather.desc} (آخر قراءة محفوظة)` : 'تعذر الاتصال بخدمة الطقس حالياً';
      if (state.weather) renderWeatherUI();
    }
  }

  function renderWeatherUI() {
    if (!state.location) return;
    document.getElementById('headerLocationName').textContent = state.location.name;
    document.getElementById('weatherRegionTitle').textContent = `${state.location.name} — ${state.location.zone}`;

    if (!state.weather) return;
    document.getElementById('weatherConditionDesc').textContent = state.weather.desc;
    document.getElementById('weatherTemp').textContent = `${state.weather.temp}°`;
    document.getElementById('weatherHumidity').textContent = `${state.weather.humidity}%`;
    document.getElementById('weatherWind').textContent = `${state.weather.wind} كم/س`;
    document.getElementById('weatherMinTemp').textContent = `${state.weather.minTemp}°`;
  }

  // --------------------------------------------------------------------------
  // 13. Crop Management, Dynamic Varieties, Growth Stages, PHI & Alerts
  // --------------------------------------------------------------------------
  function renderVarietyChipsForCrop(cropType) {
    const container = document.getElementById('varietyChipsContainer');
    const input = document.getElementById('cropVarietyInput');
    if (!container) return;

    const varieties = CROP_VARIETIES[cropType] || CROP_VARIETIES.tomato;
    if (input) {
      input.placeholder =
        cropType === 'tomato' ? 'مثل: هجين 448 أو إليسا' : 'مثل: سبونتا أو أجريا';
    }

    container.innerHTML = varieties
      .map((v) => `<button type="button" class="mini-pill-btn" data-variety="${escapeHtml(v)}">${escapeHtml(v)}</button>`)
      .join('');

    container.querySelectorAll('[data-variety]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (input) input.value = btn.dataset.variety;
      });
    });
  }

  function calculateDaysBetween(startDateStr, endDate = new Date()) {
    if (!startDateStr || !startDateStr.includes('-')) return 0;
    const [y, m, d] = startDateStr.split('-').map(Number);
    const start = new Date(y, m - 1, d);
    if (Number.isNaN(start.getTime())) return 0;
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    const diff = Math.floor((end - start) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }

  function getCropStageDetails(cropType, ageDays) {
    if (cropType === 'tomato') {
      if (ageDays <= 20) {
        return {
          name: 'التأسيس وتجذير الشتلات',
          advice: [
            'انتظام الري الخفيف لتشجيع انتشار المجموع الجذري دون إغراق.',
            'إضافة جرعة عالي الفسفور لتنشيط الجذور في التربة.',
            'مراقبة الحفار والدودة القارضة حول سيقان الشتلات الصغيرة.'
          ]
        };
      }
      if (ageDays <= 45) {
        return {
          name: 'النمو الخضري وبداية التزهير',
          advice: [
            'توازن التسميد بالسماد المركب NPK لدعم المجموع الخضري.',
            'البدء بتربيط الدعامات وإزالة الأوراق السفلية الملامسة للتربة.',
            'الوقاية المبكرة من الذبابة البيضاء وحافرة الأنفاق.'
          ]
        };
      }
      if (ageDays <= 75) {
        return {
          name: 'التزهير وعقد الثمار',
          advice: [
            'رش الكالسيوم والبورون لتثبيت الأزهار ومنع عفن الطرف الزهري.',
            'تجنب التذبذب الحاد في الري لمنع تشقق الثمار.',
            'فحص الحقل دورياً ضد الندوة المتأخرة عند ارتفاع الرطوبة.'
          ]
        };
      }
      return {
        name: 'التحجيم والنضج والحصاد',
        advice: [
          'التركيز على سماد عالي البوتاسيوم لزيادة صلابة وجودة الثمار.',
          'الالتزام الصارم بفترة الأمان (PHI) لأي مبيد قبل القطف.',
          'جمع الثمار الناضجة صباحاً قبل اشتداد حرارة الشمس.'
        ]
      };
    }

    if (ageDays <= 25) {
      return {
        name: 'الإنبات وتأسيس المجموع الجذري',
        advice: [
          'الحفاظ على رطوبة معتدلة دون تشبع مائي لتفادي عفن التقاوي.',
          'تجهيز التربة للترديم الأول عند اكتمال الإنبات.',
          'مراقبة ديدان التربة القارضة.'
        ]
      };
    }
    if (ageDays <= 50) {
      return {
        name: 'النمو الخضري وتكوين المدادات',
        advice: [
          'تنفيذ الترديم (التحضين) الجيد لتغطية منطقة تكوّن الدرنات.',
          'التسميد بالمركب المتوازن واليوريا باعتدال لبناء عرش قوي.',
          'الرش الوقائي ضد الندوة المبكرة والمتأخرة في المرتفعات.'
        ]
      };
    }
    if (ageDays <= 85) {
      return {
        name: 'صب وتحجيم الدرنات',
        advice: [
          'التسميد بعالي البوتاسيوم لزيادة وزن وحجم الدرنات.',
          'انتظام السقيا لمنع تشوه الدرنات أو القلب الأجوف.',
          'سد أي تشققات في التربة لحماية الدرنات من فراشة البطاطس.'
        ]
      };
    }
    return {
      name: 'النضج وتصلب القشرة للحصاد',
      advice: [
        'تقليل الري تدريجياً قبل القلع بـ 10 أيام لتصلب قشرة الدرنات.',
        'التحقق من انتهاء فترة أمان المبيدات قبل الحصاد.',
        'القلع في طقس جاف وتجفيف الدرنات في الظل قبل التعبئة.'
      ]
    };
  }

  function getActivePhiStatus() {
    const pesticideLogs = state.logs.filter((item) => item.category === 'pesticide' && Number(item.phiDays) > 0);
    if (pesticideLogs.length === 0) {
      return { isBlocked: false, remainingDays: 0, pesticideName: '' };
    }

    let maxRemaining = 0;
    let activePesticide = '';

    pesticideLogs.forEach((log) => {
      const elapsed = calculateDaysBetween(log.date);
      const remaining = Number(log.phiDays) - elapsed;
      if (remaining > maxRemaining) {
        maxRemaining = remaining;
        activePesticide = log.title;
      }
    });

    return {
      isBlocked: maxRemaining > 0,
      remainingDays: maxRemaining,
      pesticideName: activePesticide
    };
  }

  function renderCropAndAlerts() {
    const emptyCard = document.getElementById('emptyCropState');
    const dashboard = document.getElementById('activeCropDashboard');

    if (!state.crop) {
      emptyCard.classList.remove('hidden');
      dashboard.classList.add('hidden');
      renderAlertsCenter();
      return;
    }

    emptyCard.classList.add('hidden');
    dashboard.classList.remove('hidden');

    const phi = getActivePhiStatus();
    const phiBanner = document.getElementById('phiBanner');
    const phiIcon = document.getElementById('phiBannerIcon');
    const phiTitle = document.getElementById('phiBannerTitle');
    const phiSub = document.getElementById('phiBannerSub');

    if (phi.isBlocked) {
      phiBanner.className = 'phi-banner phi-danger';
      phiIcon.innerHTML = getSvgIcon('danger');
      phiTitle.textContent = `ممنوع القطف لمتبقي ${phi.remainingDays} ${phi.remainingDays === 1 ? 'يوم' : 'أيام'}`;
      phiSub.textContent = `بسبب رش: ${phi.pesticideName}`;
    } else {
      phiBanner.className = 'phi-banner phi-safe';
      phiIcon.innerHTML = getSvgIcon('safe');
      phiTitle.textContent = 'المحصول آمن للحصاد';
      phiSub.textContent = 'لا توجد فترة تحريم نشطة لأي مبيد مرشوش';
    }

    const cropLabel = state.crop.type === 'tomato' ? 'طماطم' : 'بطاطس';
    const ageDays = calculateDaysBetween(state.crop.plantingDate);
    const stage = getCropStageDetails(state.crop.type, ageDays);

    document.getElementById('cropIconBox').innerHTML = getSvgIcon(state.crop.type);
    document.getElementById('cropTitleText').textContent = cropLabel;
    document.getElementById('cropVarietyBadge').textContent = state.crop.variety;
    document.getElementById('cropAreaBadge').textContent = `${state.crop.area} لبنة`;
    document.getElementById('cropAgeDays').textContent = `${ageDays} يوم`;
    document.getElementById('cropStageName').textContent = stage.name;

    const tagsRow = document.getElementById('cropSoilWaterTags');
    tagsRow.innerHTML = `
      <span class="badge badge-neutral">تربة ${escapeHtml(state.crop.soilType)}</span>
      <span class="badge badge-green">ري ${escapeHtml(state.crop.irrigationType)}</span>
      <span class="badge ${state.crop.salinity ? 'badge-amber' : 'badge-neutral'}">
        ${state.crop.salinity ? 'توجد ملوحة' : 'بدون ملوحة'}
      </span>
      <span class="badge badge-neutral">زراعة: ${escapeHtml(state.crop.plantingDate)}</span>
    `;

    const adviceList = document.getElementById('cropStageAdviceList');
    adviceList.innerHTML = stage.advice.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('');

    renderAlertsCenter();
  }

  function buildCombinedAlertsList() {
    const cropLabel = state.crop ? (state.crop.type === 'tomato' ? 'طماطم' : 'بطاطس') : 'محاصيل الطماطم والبطاطس';
    const ageDays = state.crop ? calculateDaysBetween(state.crop.plantingDate) : 0;
    const ctx = {
      location: state.location || { name: 'منطقتك' },
      weather: state.weather,
      crop: state.crop,
      cropLabel,
      ageDays
    };

    const phi = state.crop ? getActivePhiStatus() : { isBlocked: false, remainingDays: 0, pesticideName: '' };
    const phiAlerts = phi.isBlocked
      ? [
          {
            severity: 'high',
            tag: 'فترة الأمان',
            title: `ممنوع القطف لمتبقي ${phi.remainingDays} ${phi.remainingDays === 1 ? 'يوم' : 'أيام'}`,
            desc: `بسبب رش: ${phi.pesticideName}. التزم بانتهاء فترة الأمان حفاظاً على سلامة المستهلك.`,
            followUpPrompt: `متى يصبح الحصاد آمناً بعد رش ${phi.pesticideName} وما الاحتياطات المطلوبة؟`,
            isAi: false
          }
        ]
      : [];

    const matchedAlerts = AGRI_RULES.filter((rule) => {
      try {
        return rule.condition(ctx);
      } catch {
        return false;
      }
    });

    const aiAlerts =
      state.crop && state.aiInsights && Array.isArray(state.aiInsights.alerts) ? state.aiInsights.alerts : [];

    return [
      ...phiAlerts,
      ...aiAlerts.map((a) => ({
        severity: a.severity || 'medium',
        tag: a.tag || 'تنبؤ ذكي',
        title: a.title,
        desc: a.message,
        followUpPrompt: a.followUpPrompt || `اشرح لي أكثر عن: ${a.title}`,
        isAi: true
      })),
      ...matchedAlerts.map((r) => ({
        severity: r.severity,
        tag: 'رصد فوري',
        title: r.title,
        desc: r.message(ctx),
        followUpPrompt: `كيف أتعامل عملياً مع هذا التنبيه في حقلي: ${r.title}؟`,
        isAi: false
      }))
    ];
  }

  function renderAlertsCenter() {
    const combinedAlerts = buildCombinedAlertsList();
    const totalCount = combinedAlerts.length;
    const hasUrgent = combinedAlerts.some((a) => a.severity === 'high');

    // Update Top Bar Notification Bell Counter Badge
    const topBadge = document.getElementById('topAlertsBadge');
    const topBtn = document.getElementById('openAlertsViewBtn');
    if (topBadge) {
      if (totalCount > 0) {
        topBadge.textContent = totalCount > 9 ? '+9' : String(totalCount);
        topBadge.classList.remove('hidden');
        topBadge.classList.toggle('badge-urgent', hasUrgent);
      } else {
        topBadge.classList.add('hidden');
        topBadge.classList.remove('badge-urgent');
      }
    }
    if (topBtn) {
      topBtn.classList.toggle('has-alerts', totalCount > 0);
    }

    const countBadge = document.getElementById('alertsCountBadge');
    if (countBadge) countBadge.textContent = String(totalCount);

    const aiBanner = document.getElementById('aiFarmSummaryBanner');
    if (aiBanner) {
      if (state.aiInsightsLoading) {
        aiBanner.textContent = 'جاري تحليل بيانات حقلك والطقس وسجلاتك بالذكاء الاصطناعي...';
        aiBanner.classList.remove('hidden');
      } else if (state.crop && state.aiInsights && state.aiInsights.summary) {
        aiBanner.textContent = `ملخص الذكاء الاصطناعي لحقلك اليوم: ${state.aiInsights.summary}`;
        aiBanner.classList.remove('hidden');
      } else {
        aiBanner.classList.add('hidden');
      }
    }

    const alertsList = document.getElementById('proactiveAlertsList');
    if (!alertsList) return;

    const filtered = combinedAlerts.filter((a) => {
      if (state.alertFilter === 'high') return a.severity === 'high';
      if (state.alertFilter === 'other') return a.severity !== 'high';
      return true;
    });

    const locName = state.location ? state.location.name : 'منطقتك';

    if (filtered.length === 0) {
      const emptyMsg =
        state.alertFilter === 'high'
          ? `لا توجد تنبيهات عاجلة حالياً في ${locName}.`
          : state.crop
          ? `لا توجد مخاطر صقيع أو رطوبة حرجة حالياً في ${locName}. استمر بجدول المتابعة المعتاد.`
          : `الطقس مستقر حالياً في ${locName}. أضف محصول الطماطم أو البطاطس لتفعيل التنبيهات الاستباقية المخصصة لعمر حقلك.`;
      alertsList.innerHTML = `
        <div class="alert-item">
          <div class="alert-item-body">
            <strong class="alert-item-title">الوضع المناخي والحقلي مستقر</strong>
            <p class="alert-item-desc">${escapeHtml(emptyMsg)}</p>
          </div>
        </div>
      `;
      return;
    }

    alertsList.innerHTML = filtered
      .map((alert) => {
        return `
          <div class="alert-item severity-${alert.severity}">
            <div class="alert-item-body">
              <div class="alert-meta-top">
                <strong class="alert-item-title">${escapeHtml(alert.title)}</strong>
                <span class="badge ${alert.severity === 'high' ? 'badge-red' : alert.isAi ? 'badge-green' : 'badge-amber'}">${escapeHtml(alert.tag)}</span>
              </div>
              <p class="alert-item-desc">${escapeHtml(alert.desc)}</p>
            </div>
            <div class="alert-actions-row">
              <button type="button" class="ask-alert-btn" data-ask-prompt="${escapeHtml(alert.followUpPrompt)}">
                ${getSvgIcon('chatMini')}
                <span>اسأل الصديق الذكي</span>
              </button>
              <button type="button" class="share-consult-btn" data-share-title="${escapeHtml(alert.title)}" data-share-body="${escapeHtml(alert.desc)}">
                ${getSvgIcon('share')}
                <span>مشاركة مع مهندس</span>
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    alertsList.querySelectorAll('.share-consult-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        shareCaseWithEngineer(btn.dataset.shareTitle, btn.dataset.shareBody);
      });
    });

    alertsList.querySelectorAll('.ask-alert-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prompt = btn.dataset.askPrompt;
        switchTab('chat');
        const inp = document.getElementById('chatTextInput');
        if (inp) {
          inp.value = prompt;
          detectYemeniTerms(inp.value);
          document.getElementById('chatInputForm').dispatchEvent(new Event('submit'));
        }
      });
    });
  }

  function buildFarmInsightsFingerprint() {
    if (!state.crop) return '';
    const latestLogId = state.logs.length > 0 ? state.logs[0].id : 'none';
    const w = state.weather || {};
    const l = state.location || {};
    return [
      state.crop.type,
      state.crop.variety,
      state.crop.plantingDate,
      state.crop.soilType,
      state.crop.irrigationType,
      state.crop.salinity ? '1' : '0',
      l.name || '',
      w.temp ?? '',
      w.humidity ?? '',
      w.minTemp ?? '',
      state.logs.length,
      latestLogId
    ].join('|');
  }

  async function fetchAiFarmInsights(forceRefresh = false) {
    if (!state.crop) return;
    const fp = buildFarmInsightsFingerprint();
    if (!forceRefresh && state.aiInsights && state.aiInsights.fingerprint === fp && Array.isArray(state.aiInsights.alerts) && state.aiInsights.alerts.length > 0) {
      return;
    }
    if (state.aiInsightsLoading) return;

    state.aiInsightsLoading = true;
    const refreshBtn = document.getElementById('refreshAiInsightsBtn');
    if (refreshBtn) refreshBtn.classList.add('loading');
    renderCropAndAlerts();

    try {
      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'farm_insights',
          sessionId: getOrCreateUserSessionId(),
          context: {
            location: state.location,
            weather: state.weather,
            crop: {
              ...state.crop,
              ageDays: calculateDaysBetween(state.crop.plantingDate)
            },
            phiStatus: getActivePhiStatus(),
            recentLogs: state.logs.slice(0, 6)
          }
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && (data.summary || (Array.isArray(data.alerts) && data.alerts.length > 0))) {
          state.aiInsights = {
            fingerprint: fp,
            summary: data.summary || '',
            alerts: Array.isArray(data.alerts) ? data.alerts : [],
            updatedAt: new Date().toISOString()
          };
          saveJSON(STORAGE_KEYS.AI_INSIGHTS, state.aiInsights);
          const highAlert = state.aiInsights.alerts.find((a) => a.severity === 'high');
          if (highAlert && forceRefresh) {
            showToast(`تنبيه استباقي مهم: ${highAlert.title}`, 'warn', 4500);
          } else if (forceRefresh) {
            showToast('تم تحديث التحليل الذكي لحقلك بنجاح', 'success');
          }
        }
      }
    } catch (_) {
      if (forceRefresh) {
        showToast('تعذر تحديث التحليل الذكي حالياً، يتم عرض التنبيهات الحقلية الفورية.', 'warn');
      }
    } finally {
      state.aiInsightsLoading = false;
      if (refreshBtn) refreshBtn.classList.remove('loading');
      renderCropAndAlerts();
    }
  }

  function openCropModalForCreate() {
    state.isEditingCrop = false;
    document.getElementById('addCropSheetTitle').textContent = 'إضافة محصول للمراقبة';
    document.getElementById('saveCropBtn').querySelector('span').textContent = 'حفظ وبدء المراقبة';

    document.getElementById('cropForm').reset();
    setDateFieldValue('crop', getTodayIsoLocal());
    document.getElementById('salinityStatusLabel').textContent = 'لا توجد ملوحة ملحوظة';
    renderVarietyChipsForCrop('tomato');
    openSheet('addCropSheet');
  }

  function openCropModalForEdit() {
    if (!state.crop) return;
    state.isEditingCrop = true;
    document.getElementById('addCropSheetTitle').textContent = 'تعديل بيانات المحصول';
    document.getElementById('saveCropBtn').querySelector('span').textContent = 'حفظ التعديلات';

    const typeRadio = document.querySelector(`input[name="cropType"][value="${state.crop.type}"]`);
    if (typeRadio) typeRadio.checked = true;
    renderVarietyChipsForCrop(state.crop.type);

    document.getElementById('cropVarietyInput').value = state.crop.variety;
    setDateFieldValue('crop', state.crop.plantingDate);
    document.getElementById('cropAreaInput').value = state.crop.area;

    const soilRadio = document.querySelector(`input[name="soilType"][value="${state.crop.soilType}"]`);
    if (soilRadio) soilRadio.checked = true;

    const irrRadio = document.querySelector(`input[name="irrigationType"][value="${state.crop.irrigationType}"]`);
    if (irrRadio) irrRadio.checked = true;

    const salToggle = document.getElementById('cropSalinityToggle');
    salToggle.checked = Boolean(state.crop.salinity);
    document.getElementById('salinityStatusLabel').textContent = salToggle.checked
      ? 'نعم — توجد ملوحة في الماء أو التربة'
      : 'لا توجد ملوحة ملحوظة';

    openSheet('addCropSheet');
  }

  // --------------------------------------------------------------------------
  // 14. Screen 2: Server-Only Smart Advisor Chat, Image Compression & Progress
  // --------------------------------------------------------------------------
  const SERVER_UNAVAILABLE_MSG =
    'لا يوجد رد حالياً — تعذر الاتصال بخادم الذكاء الاصطناعي، يرجى المحاولة لاحقاً.';

  function detectYemeniTerms(text) {
    const banner = document.getElementById('dialectBanner');
    const bannerText = document.getElementById('dialectBannerText');
    if (!banner || !bannerText) return;

    const normalized = text.trim();
    if (!normalized) {
      banner.classList.add('hidden');
      return;
    }

    const found = YEMENI_DIALECT_TERMS.find((item) => item.keys.some((k) => normalized.includes(k)));
    if (found) {
      const matchedWord = found.keys.find((k) => normalized.includes(k));
      bannerText.textContent = `مصطلح محلي (${matchedWord}): ${found.scientific}`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function renderChatHistory() {
    const list = document.getElementById('chatMessagesList');
    if (!list) return;

    const existingBubbles = list.querySelectorAll('.msg-bubble');
    existingBubbles.forEach((b) => b.remove());

    state.chatHistory.forEach((msg) => {
      appendMessageBubbleToDOM(msg, false);
    });
    list.scrollTop = list.scrollHeight;
  }

  function formatAiTextToHtml(text) {
    const lines = escapeHtml(text).split('\n').filter((l) => l.trim() !== '');
    let html = '';
    let inList = false;

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\./.test(trimmed)) {
        if (!inList) {
          html += '<ul>';
          inList = true;
        }
        const cleanItem = trimmed.replace(/^(-|\*|\d+\.)\s*/, '');
        html += `<li>${cleanItem.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</li>`;
      } else {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
          html += `<h4>${trimmed.replace(/^#+\s*/, '')}</h4>`;
        } else {
          html += `<p>${trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>`;
        }
      }
    });

    if (inList) html += '</ul>';
    return html || `<p>${escapeHtml(text)}</p>`;
  }

  function appendMessageBubbleToDOM(msg, shouldScroll = true, withUploadOverlay = false) {
    const list = document.getElementById('chatMessagesList');
    if (!list) return null;

    const div = document.createElement('div');
    const isError = Boolean(msg.isError);
    div.className = `msg-bubble ${msg.role === 'user' ? 'msg-user' : `msg-ai${isError ? ' msg-error' : ''}`}`;

    if (msg.role === 'user') {
      let inner = '';
      if (msg.imageUrl) {
        inner += `
          <div class="msg-img-wrapper">
            <img src="${msg.imageUrl}" alt="صورة مرفقة" class="msg-attached-img" />
            ${
              withUploadOverlay
                ? `<div class="img-upload-overlay">
                     <span class="upload-percent-text">0%</span>
                     <div class="upload-progress-track">
                       <div class="upload-progress-fill"></div>
                     </div>
                   </div>`
                : ''
            }
          </div>
        `;
      }
      if (msg.text) {
        inner += `<div>${escapeHtml(msg.text)}</div>`;
      }
      div.innerHTML = inner;
    } else {
      const groundedHtml = msg.grounded
        ? `<span class="grounded-badge">${getSvgIcon('sparkle')}<span>تحليل موثّق بالقاعدة والمصادر</span></span>`
        : '';
      div.innerHTML = `${groundedHtml}<div>${formatAiTextToHtml(msg.text)}</div>`;
      if (!isError) {
        const actionsRow = document.createElement('div');
        actionsRow.className = 'msg-actions-row';

        const audioBtn = document.createElement('button');
        audioBtn.type = 'button';
        audioBtn.className = 'msg-audio-btn';
        audioBtn.setAttribute('aria-label', 'قراءة الرد صوتياً');
        audioBtn.innerHTML = `${getSvgIcon('speaker')}<span>استماع للرد</span>`;
        audioBtn.addEventListener('click', () => {
          toggleSpeakAiReply(msg.text, audioBtn);
        });

        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'share-consult-btn';
        shareBtn.innerHTML = `${getSvgIcon('share')}<span>استشارة المهندس الزراعي</span>`;
        shareBtn.addEventListener('click', () => {
          shareCaseWithEngineer('تشخيص وتوصية المستشار الذكي', msg.text);
        });

        actionsRow.appendChild(audioBtn);
        actionsRow.appendChild(shareBtn);
        div.appendChild(actionsRow);

        const followUpRow = document.createElement('div');
        followUpRow.className = 'msg-followup-row';
        const followUpOptions = [
          { label: 'اشرح لي أكثر', prompt: 'اشرح لي هذا الموضوع بشكل أكثر تفصيلاً ووضوحاً.' },
          { label: 'علمني أكثر عن الوقاية', prompt: 'علمني أكثر عن طرق الوقاية والاحتياطات الحقلية لهذه الحالة.' },
          { label: 'تفاصيل العلاج والأمان', prompt: 'فصّل لي العلاج والمواد الفعالة وفترة الأمان وتنبيهات الخلط.' }
        ];
        followUpOptions.forEach((opt) => {
          const fBtn = document.createElement('button');
          fBtn.type = 'button';
          fBtn.className = 'msg-followup-btn';
          fBtn.textContent = opt.label;
          fBtn.addEventListener('click', () => {
            const inp = document.getElementById('chatTextInput');
            if (inp) {
              inp.value = opt.prompt;
              detectYemeniTerms(inp.value);
              document.getElementById('chatInputForm').dispatchEvent(new Event('submit'));
            }
          });
          followUpRow.appendChild(fBtn);
        });
        div.appendChild(followUpRow);
      }
    }

    list.appendChild(div);
    if (shouldScroll) {
      if (msg.role === 'ai') {
        requestAnimationFrame(() => {
          const topPos = Math.max(0, div.offsetTop - list.offsetTop - 10);
          list.scrollTo({ top: topPos, behavior: 'smooth' });
        });
      } else {
        list.scrollTop = list.scrollHeight;
      }
    }
    return div;
  }

  function showTypingIndicator() {
    const list = document.getElementById('chatMessagesList');
    if (!list || document.getElementById('typingIndicator')) return;

    const el = document.createElement('div');
    el.id = 'typingIndicator';
    el.className = 'typing-bubble';
    el.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
    list.appendChild(el);
    list.scrollTop = list.scrollHeight;
  }

  function hideTypingIndicator() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
  }

  function compressLeafImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('File read failed'));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error('Image load failed'));
        img.onload = () => {
          const MAX_DIM = 1280;
          let { width, height } = img;

          if (width > MAX_DIM || height > MAX_DIM) {
            if (width >= height) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            } else {
              width = Math.round((width * MAX_DIM) / height);
              height = MAX_DIM;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          let quality = 0.86;
          let dataUrl = canvas.toDataURL('image/jpeg', quality);

          while (dataUrl.length * 0.75 > 360 * 1024 && quality > 0.62) {
            quality -= 0.08;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          const sizeKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
          resolve({ dataUrl, sizeKb });
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function postToGeminiServer(payloadObj, onUploadProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/gemini', true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.timeout = 45000;

      if (xhr.upload && typeof onUploadProgress === 'function') {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable && e.total > 0) {
            const pct = Math.min(100, Math.round((e.loaded / e.total) * 100));
            onUploadProgress(pct);
          }
        };
        xhr.upload.onload = () => {
          onUploadProgress(100);
        };
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const parsed = JSON.parse(xhr.responseText);
            if (parsed && parsed.reply) {
              resolve({ reply: parsed.reply, grounded: Boolean(parsed.grounded) });
            } else {
              reject(new Error('Invalid server payload'));
            }
          } catch {
            reject(new Error('JSON parse failed'));
          }
        } else {
          reject(new Error(`Server error ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Network error'));
      xhr.ontimeout = () => reject(new Error('Request timeout'));

      xhr.send(JSON.stringify(payloadObj));
    });
  }

  async function handleChatSubmit(event) {
    event.preventDefault();
    if (state.isRecording) {
      stopVoiceModal(true);
    }

    const input = document.getElementById('chatTextInput');
    const text = input.value.trim();
    const attachedImg = state.pendingImageBase64;
    const attachedMime = state.pendingImageMime;

    if (!text && !attachedImg) {
      showToast('اكتب سؤالك أو أرفق صورة للورقة أولاً', 'warn');
      return;
    }

    const userMsg = {
      role: 'user',
      text,
      imageUrl: attachedImg || null,
      timestamp: new Date().toISOString()
    };
    state.chatHistory.push(userMsg);
    saveUserChatHistory(state.chatHistory);

    const userBubbleEl = appendMessageBubbleToDOM(userMsg, true, Boolean(attachedImg));

    input.value = '';
    input.style.height = 'auto';
    document.getElementById('dialectBanner').classList.add('hidden');
    clearAttachedImage();

    showTypingIndicator();

    const contextPayload = {
      location: state.location,
      weather: state.weather,
      crop: state.crop
        ? {
            ...state.crop,
            ageDays: calculateDaysBetween(state.crop.plantingDate)
          }
        : null,
      phiStatus: getActivePhiStatus(),
      recentLogs: state.logs.slice(0, 6)
    };

    const overlayEl = userBubbleEl ? userBubbleEl.querySelector('.img-upload-overlay') : null;
    const percentTextEl = overlayEl ? overlayEl.querySelector('.upload-percent-text') : null;
    const fillBarEl = overlayEl ? overlayEl.querySelector('.upload-progress-fill') : null;

    let replyText = '';
    let isGrounded = false;
    let isServerError = false;

    try {
      const recentTurns = state.chatHistory
        .slice(-9, -1)
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          text: String(m.text || '').slice(0, 800),
          hasImage: Boolean(m.imageUrl)
        }));

      const serverResp = await postToGeminiServer(
        {
          mode: 'chat',
          sessionId: getOrCreateUserSessionId(),
          message: text || 'افحص هذه الصورة بدقة: حدد أولاً هل هي طماطم أم بطاطس وما الجزء الظاهر، ثم أعطني التشخيص والعلاج المباشر باختصار.',
          imageBase64: attachedImg ? attachedImg.split(',')[1] : null,
          imageMimeType: attachedMime,
          context: {
            ...contextPayload,
            recentTurns
          }
        },
        (pct) => {
          if (percentTextEl) percentTextEl.textContent = `${pct}%`;
          if (fillBarEl) fillBarEl.style.width = `${pct}%`;
          if (pct >= 100 && overlayEl) {
            overlayEl.classList.add('upload-done');
            if (percentTextEl) percentTextEl.textContent = '100%';
          }
        }
      );
      replyText = serverResp.reply;
      isGrounded = Boolean(serverResp.grounded);
    } catch (err) {
      isServerError = true;
      replyText = `${SERVER_UNAVAILABLE_MSG} تأكد من اتصالك بالإنترنت وحاول مجدداً.`;
      if (overlayEl) {
        overlayEl.remove();
      }
    }

    if (overlayEl && !isServerError) {
      setTimeout(() => {
        overlayEl.style.opacity = '0';
        setTimeout(() => overlayEl.remove(), 300);
      }, 650);
    }

    hideTypingIndicator();

    const aiMsg = {
      role: 'ai',
      text: replyText,
      grounded: isGrounded,
      isError: isServerError,
      timestamp: new Date().toISOString()
    };

    if (!isServerError) {
      state.chatHistory.push(aiMsg);
      saveUserChatHistory(state.chatHistory);
    }

    appendMessageBubbleToDOM(aiMsg, true);
  }

  function clearAttachedImage() {
    state.pendingImageBase64 = null;
    document.getElementById('cameraInput').value = '';
    document.getElementById('imagePreviewBar').classList.add('hidden');
    document.getElementById('imagePreviewThumb').src = '';
  }

  // --------------------------------------------------------------------------
  // 15. Centered Voice Modal — Gemini Audio Transcribe API + Browser Fallback
  // --------------------------------------------------------------------------
  let mediaRecorderInstance = null;
  let mediaStreamInstance = null;
  let recordedAudioChunks = [];
  let voiceTimerInterval = null;
  let voiceElapsedSeconds = 0;
  let voiceModeActive = 'none'; // 'api' | 'browser' | 'none'

  function mergeWithoutOverlap(baseStr, additionStr) {
    const base = baseStr.replace(/\s+/g, ' ').trim();
    const add = additionStr.replace(/\s+/g, ' ').trim();
    if (!add) return base;
    if (!base) return add;

    if (base === add || base.endsWith(add)) return base;
    if (add.startsWith(base)) return add;

    const baseWords = base.split(' ');
    const addWords = add.split(' ');
    const maxCheck = Math.min(baseWords.length, addWords.length);

    let overlapCount = 0;
    for (let k = maxCheck; k >= 1; k -= 1) {
      const tail = baseWords.slice(-k).join(' ');
      const head = addWords.slice(0, k).join(' ');
      if (tail === head) {
        overlapCount = k;
        break;
      }
    }

    const uniqueRemainder = addWords.slice(overlapCount).join(' ');
    return uniqueRemainder ? `${base} ${uniqueRemainder}` : base;
  }

  function insertTranscribedTextIntoChat(finalText) {
    const clean = String(finalText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const input = document.getElementById('chatTextInput');
    if (!input) return;
    const existing = input.value.trim();
    input.value = existing ? `${existing} ${clean}` : clean;
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
    detectYemeniTerms(input.value);
  }

  function renderVoiceTranscriptBox() {
    const box = document.getElementById('voiceTranscriptBox');
    if (!box) return;

    if (voiceModeActive === 'api') {
      const mm = String(Math.floor(voiceElapsedSeconds / 60)).padStart(2, '0');
      const ss = String(voiceElapsedSeconds % 60).padStart(2, '0');
      box.innerHTML = `
        <div class="voice-api-recording-ui">
          <div class="voice-wave-bars" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span>
          </div>
          <strong class="voice-timer-label">${mm}:${ss}</strong>
          <span class="voice-placeholder">تحدث بلهجتك بحرية، ثم اضغط «إيقاف وإدراج النص»</span>
        </div>
      `;
      return;
    }

    const combinedDisplay = mergeWithoutOverlap(state.committedText, state.livePhraseText);
    if (!combinedDisplay) {
      box.innerHTML = '<span class="voice-placeholder">ابدأ الكلام وسيظهر النص هنا مباشرة...</span>';
    } else {
      box.textContent = combinedDisplay;
      box.scrollTop = box.scrollHeight;
    }
  }

  function cleanupMediaStream() {
    if (voiceTimerInterval) {
      clearInterval(voiceTimerInterval);
      voiceTimerInterval = null;
    }
    if (mediaStreamInstance) {
      try {
        mediaStreamInstance.getTracks().forEach((t) => t.stop());
      } catch (_) {}
      mediaStreamInstance = null;
    }
    mediaRecorderInstance = null;
  }

  function blobToBase64Data(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read audio failed'));
      reader.onloadend = () => {
        const res = String(reader.result || '');
        const idx = res.indexOf(',');
        resolve(idx !== -1 ? res.slice(idx + 1) : res);
      };
      reader.readAsDataURL(blob);
    });
  }

  async function transcribeRecordedAudioViaApi(audioBlob) {
    const modal = document.getElementById('voiceModal');
    const titleEl = document.getElementById('voiceModalTitle');
    const box = document.getElementById('voiceTranscriptBox');
    const stopBtn = document.getElementById('stopVoiceBtn');
    const cancelBtn = document.getElementById('cancelVoiceBtn');

    if (titleEl) titleEl.textContent = 'جاري تحويل صوتك إلى نص بدقة...';
    if (box) {
      box.innerHTML = '<span class="voice-placeholder">يتم الآن تفريغ التسجيل الصوتي بلهجتك عبر الذكاء الاصطناعي...</span>';
    }
    if (stopBtn) stopBtn.disabled = true;
    if (cancelBtn) cancelBtn.disabled = true;

    try {
      const base64Audio = await blobToBase64Data(audioBlob);
      const mimeType = (audioBlob.type || 'audio/webm').split(';')[0];

      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'transcribe',
          audioBase64: base64Audio,
          audioMimeType: mimeType
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && data.transcript) {
          insertTranscribedTextIntoChat(data.transcript);
          showToast('تم تحويل صوتك إلى نص بنجاح', 'success', 2400);
        } else {
          showToast('لم نلتقط كلاماً واضحاً، حاول التحدث بصوت أوضح.', 'warn', 3400);
        }
      } else {
        showToast('تعذر تفريغ الصوت الآن، حاول مرة أخرى أو اكتب سؤالك.', 'warn', 3600);
      }
    } catch (_) {
      showToast('تعذر الاتصال بخدمة التفريغ الصوتي؛ تحقق من الإنترنت.', 'warn', 3600);
    } finally {
      if (stopBtn) stopBtn.disabled = false;
      if (cancelBtn) cancelBtn.disabled = false;
      if (titleEl) titleEl.textContent = 'جاري الاستماع... تحدث بلهجتك';
      if (modal) modal.classList.add('hidden');
      voiceModeActive = 'none';
      recordedAudioChunks = [];
    }
  }

  function stopVoiceModal(applyTextToChat = true) {
    state.isRecording = false;

    if (voiceModeActive === 'api') {
      const recorder = mediaRecorderInstance;
      if (recorder && recorder.state !== 'inactive') {
        recorder.onstop = () => {
          const chunksCopy = recordedAudioChunks.slice();
          const mimeType = recorder.mimeType || 'audio/webm';
          cleanupMediaStream();
          if (applyTextToChat && chunksCopy.length > 0) {
            const audioBlob = new Blob(chunksCopy, { type: mimeType });
            if (audioBlob.size > 800) {
              transcribeRecordedAudioViaApi(audioBlob);
              return;
            }
          }
          const modal = document.getElementById('voiceModal');
          if (modal) modal.classList.add('hidden');
          voiceModeActive = 'none';
          recordedAudioChunks = [];
        };
        try {
          recorder.stop();
        } catch (_) {
          cleanupMediaStream();
          const modal = document.getElementById('voiceModal');
          if (modal) modal.classList.add('hidden');
          voiceModeActive = 'none';
        }
      } else {
        cleanupMediaStream();
        const modal = document.getElementById('voiceModal');
        if (modal) modal.classList.add('hidden');
        voiceModeActive = 'none';
      }
      return;
    }

    if (state.recognitionInstance) {
      try {
        state.recognitionInstance.onresult = null;
        state.recognitionInstance.onerror = null;
        state.recognitionInstance.onend = null;
        state.recognitionInstance.abort();
      } catch (_) {}
      state.recognitionInstance = null;
    }

    const modal = document.getElementById('voiceModal');
    if (modal) modal.classList.add('hidden');

    if (applyTextToChat) {
      const finalCombined = mergeWithoutOverlap(state.committedText, state.livePhraseText);
      if (finalCombined) {
        insertTranscribedTextIntoChat(finalCombined);
      }
    }

    state.committedText = '';
    state.livePhraseText = '';
    voiceModeActive = 'none';
  }

  function startBrowserSpeechFallback(SpeechRecognition, voiceModal) {
    voiceModeActive = 'browser';
    state.isRecording = true;
    state.committedText = '';
    state.livePhraseText = '';
    const titleEl = document.getElementById('voiceModalTitle');
    if (titleEl) titleEl.textContent = 'جاري الاستماع... تحدث بلهجتك';
    renderVoiceTranscriptBox();
    voiceModal.classList.remove('hidden');

    const spawnSingleUtteranceSession = () => {
      if (!state.isRecording) return;

      const recognition = new SpeechRecognition();
      recognition.lang = 'ar-YE';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      state.recognitionInstance = recognition;

      recognition.onresult = (event) => {
        if (!state.isRecording) return;
        const latestIdx = event.results.length - 1;
        const transcript = event.results[latestIdx][0].transcript.replace(/\s+/g, ' ').trim();
        state.livePhraseText = transcript;
        renderVoiceTranscriptBox();
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          stopVoiceModal(false);
          showToast(
            'يرجى السماح بصلاحية الميكروفون للمتصفح لاستخدام الإدخال الصوتي.',
            'error',
            4800
          );
        } else if (event.error === 'audio-capture') {
          stopVoiceModal(false);
          showToast('تعذر الوصول إلى ميكروفون الهاتف — تأكد أنه غير مستخدم في تطبيق آخر.', 'error', 4600);
        }
      };

      recognition.onend = () => {
        if (!state.isRecording) return;
        if (state.livePhraseText) {
          state.committedText = mergeWithoutOverlap(state.committedText, state.livePhraseText);
          state.livePhraseText = '';
          renderVoiceTranscriptBox();
        }
        setTimeout(() => {
          if (state.isRecording) {
            try {
              spawnSingleUtteranceSession();
            } catch (_) {
              stopVoiceModal(true);
            }
          }
        }, 90);
      };

      try {
        recognition.start();
      } catch (_) {
        stopVoiceModal(false);
        showToast('تعذر الوصول إلى ميكروفون الهاتف.', 'error', 4400);
      }
    };

    spawnSingleUtteranceSession();
  }

  function setupVoiceRecognition() {
    const micBtn = document.getElementById('micBtn');
    const stopBtn = document.getElementById('stopVoiceBtn');
    const cancelBtn = document.getElementById('cancelVoiceBtn');
    const voiceModal = document.getElementById('voiceModal');
    if (!micBtn || !voiceModal) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    micBtn.addEventListener('click', async () => {
      if (state.isRecording) return;
      stopActiveSpeech();

      const canUseMediaRecorder =
        navigator.mediaDevices &&
        typeof navigator.mediaDevices.getUserMedia === 'function' &&
        typeof window.MediaRecorder !== 'undefined';

      if (canUseMediaRecorder) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaStreamInstance = stream;
          recordedAudioChunks = [];

          const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
          const chosenType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
          const recOptions = chosenType
            ? { mimeType: chosenType, audioBitsPerSecond: 32000 }
            : { audioBitsPerSecond: 32000 };

          const recorder = new MediaRecorder(stream, recOptions);
          mediaRecorderInstance = recorder;

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              recordedAudioChunks.push(ev.data);
            }
          };

          voiceModeActive = 'api';
          state.isRecording = true;
          voiceElapsedSeconds = 0;

          const titleEl = document.getElementById('voiceModalTitle');
          if (titleEl) titleEl.textContent = 'جاري التسجيل الصوتي... تحدث بلهجتك';
          const stopLabel = stopBtn ? stopBtn.querySelector('span') : null;
          if (stopLabel) stopLabel.textContent = 'إيقاف وإدراج النص';

          renderVoiceTranscriptBox();
          voiceModal.classList.remove('hidden');

          recorder.start(250);
          voiceTimerInterval = setInterval(() => {
            voiceElapsedSeconds += 1;
            renderVoiceTranscriptBox();
            if (voiceElapsedSeconds >= 45) {
              stopVoiceModal(true);
            }
          }, 1000);
          return;
        } catch (err) {
          cleanupMediaStream();
          if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
            showToast(
              'يرجى السماح بصلاحية الميكروفون للمتصفح لاستخدام الإدخال الصوتي.',
              'error',
              4800
            );
            return;
          }
          // Fall through to browser SpeechRecognition if MediaRecorder fails
        }
      }

      if (SpeechRecognition) {
        startBrowserSpeechFallback(SpeechRecognition, voiceModal);
      } else {
        showToast(
          'يرجى السماح بصلاحية الميكروفون للمتصفح أو فتح التطبيق عبر رابط آمن.',
          'warn',
          4800
        );
      }
    });

    if (stopBtn) {
      stopBtn.addEventListener('click', () => stopVoiceModal(true));
    }

    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => stopVoiceModal(false));
    }
  }

  // --------------------------------------------------------------------------
  // 16. Screen 3: Seasonal Agricultural Log (Strict Crop Prerequisite + CSV)
  // --------------------------------------------------------------------------
  function updateLogDynamicFields(category) {
    document.querySelectorAll('.dynamic-op-fields').forEach((el) => el.classList.add('hidden'));
    const target = document.getElementById(`logFields-${category}`);
    if (target) target.classList.remove('hidden');
  }

  function renderLogScreen() {
    const guardCard = document.getElementById('logNoCropGuard');
    const activeSection = document.getElementById('logActiveSection');
    const exportBtn = document.getElementById('exportCsvBtn');

    // Enforce Crop Prerequisite: User CANNOT add operations before adding a crop
    if (!state.crop) {
      if (guardCard) guardCard.classList.remove('hidden');
      if (activeSection) activeSection.classList.add('hidden');
      if (exportBtn) exportBtn.classList.add('hidden');
      return;
    }

    if (guardCard) guardCard.classList.add('hidden');
    if (activeSection) activeSection.classList.remove('hidden');
    if (exportBtn) exportBtn.classList.remove('hidden');

    const list = document.getElementById('logTimelineList');
    const totalEl = document.getElementById('totalOpsCount');
    const phiEl = document.getElementById('logPhiStatusText');

    totalEl.textContent = String(state.logs.length);

    const phi = getActivePhiStatus();
    if (phi.isBlocked) {
      phiEl.textContent = `ممنوع القطف (${phi.remainingDays} يوم)`;
      phiEl.className = 'summary-num text-red';
    } else {
      phiEl.textContent = 'آمن للحصاد';
      phiEl.className = 'summary-num text-green';
    }

    if (state.logs.length === 0) {
      list.innerHTML = `
        <div class="card empty-state-card">
          <h3 class="card-title">لا توجد عمليات مسجلة بعد</h3>
          <p class="body-text muted-text">ابدأ بتسجيل عمليات الرش والتسميد والسقيا لحساب فترة الأمان تلقائياً.</p>
        </div>
      `;
      return;
    }

    const sorted = [...state.logs].sort((a, b) => new Date(b.date) - new Date(a.date));

    const categoryLabels = {
      pesticide: 'رش مبيد',
      fertilizer: 'تسميد',
      irrigation: 'ري (سقيا)',
      field: 'عملية حقلية'
    };

    list.innerHTML = sorted
      .map((item) => {
        let phiBadgeHtml = '';
        if (item.category === 'pesticide') {
          const elapsed = calculateDaysBetween(item.date);
          const rem = Number(item.phiDays) - elapsed;
          if (rem > 0) {
            phiBadgeHtml = `<span class="badge badge-red">فترة أمان نشطة: متبقي ${rem} يوم</span>`;
          } else {
            phiBadgeHtml = `<span class="badge badge-green">انتهت فترة الأمان (${item.phiDays} يوم)</span>`;
          }
        }

        return `
          <article class="log-entry-card">
            <div class="log-cat-icon cat-${item.category}">
              ${getSvgIcon(item.category)}
            </div>
            <div class="log-entry-body">
              <div class="log-entry-top">
                <strong class="log-entry-title">${escapeHtml(item.title)}</strong>
                <button type="button" class="icon-btn-soft icon-btn-danger delete-log-btn" data-log-id="${item.id}" aria-label="حذف العملية">
                  ${getSvgIcon('trash')}
                </button>
              </div>
              <p class="log-entry-detail">${escapeHtml(item.detail)}</p>
              <div class="log-entry-meta">
                <span class="badge badge-neutral">${categoryLabels[item.category]}</span>
                <span class="badge badge-neutral">${escapeHtml(item.date)}</span>
                ${phiBadgeHtml}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    list.querySelectorAll('.delete-log-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const logId = btn.dataset.logId;
        openConfirmSheet({
          title: 'حذف العملية الزراعية',
          message: 'سيتم حذف هذه العملية وتحديث حالة فترة الأمان الغذائي فوراً. هل تريد المتابعة؟',
          confirmLabel: 'حذف العملية',
          onConfirm: () => {
            state.logs = state.logs.filter((l) => l.id !== logId);
            saveJSON(STORAGE_KEYS.LOGS, state.logs);
            renderLogScreen();
            renderCropAndAlerts();
            fetchAiFarmInsights(false);
            showToast('تم حذف العملية من السجل', 'success');
          }
        });
      });
    });
  }

  function exportLogsToCsv() {
    if (!state.crop) {
      showToast('أضف محصولاً أولاً قبل تصدير السجل', 'warn');
      return;
    }

    if (state.logs.length === 0) {
      showToast('السجل فارغ حالياً، أضف عملية أولاً للتصدير', 'warn');
      return;
    }

    const categoryNames = {
      pesticide: 'رش مبيد',
      fertilizer: 'تسميد',
      irrigation: 'ري',
      field: 'عملية حقلية'
    };

    const headers = ['التاريخ', 'نوع العملية', 'البيان', 'التفاصيل والملاحظات', 'فترة الأمان (يوم)'];
    const rows = state.logs.map((l) => [
      l.date,
      categoryNames[l.category] || l.category,
      `"${String(l.title).replace(/"/g, '""')}"`,
      `"${String(l.detail).replace(/"/g, '""')}"`,
      l.category === 'pesticide' ? l.phiDays : '0'
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `سجل-المزرعة-${getTodayIsoLocal()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('تم تصدير السجل الزراعي بصيغة CSV', 'success');
  }


  // --------------------------------------------------------------------------
  // 16B. Full-Screen Live Voice & Camera Plant Consultant (Dual Engine)
  //      Engine A: Gemini Live Bidirectional WebSocket via Ephemeral Token
  //      Engine B: Automatic Live Voice + Camera Frame Turn Mode (Zero Failure)
  // --------------------------------------------------------------------------
  const liveState = {
    isOpen: false,
    engine: 'turn', // 'ws' | 'turn'
    ws: null,
    audioCtx: null,
    micStream: null,
    micProcessor: null,
    camStream: null,
    camFacing: 'environment',
    camInterval: null,
    isMicMuted: false,
    isRecordingTurn: false,
    turnRecorder: null,
    turnChunks: [],
    nextPlayTime: 0,
    activeAudio: null,
    recentTurns: []
  };

  function setLiveUIState({ statusTitle, engineSub, dotMode, orbMode, promptText, micLabel, isRecording }) {
    const titleEl = document.getElementById('liveStatusBadge');
    const subEl = document.getElementById('liveEngineSubtitle');
    const dotEl = document.getElementById('liveStatusDot');
    const orbEl = document.getElementById('liveAudioOrb');
    const promptEl = document.getElementById('liveStagePrompt');
    const micBtn = document.getElementById('liveMicBtn');
    const micLabelEl = document.getElementById('liveMicLabel');

    if (titleEl && statusTitle !== undefined) titleEl.textContent = statusTitle;
    if (subEl && engineSub !== undefined) subEl.textContent = engineSub;
    if (dotEl && dotMode !== undefined) {
      dotEl.className = `live-status-dot ${dotMode}`;
    }
    if (orbEl && orbMode !== undefined) {
      orbEl.className = `live-audio-orb ${orbMode}`;
    }
    if (promptEl && promptText !== undefined) promptEl.textContent = promptText;
    if (micLabelEl && micLabel !== undefined) micLabelEl.textContent = micLabel;
    if (micBtn && isRecording !== undefined) {
      micBtn.classList.toggle('is-recording', Boolean(isRecording));
    }
  }

  function showLiveCaption(text) {
    const card = document.getElementById('liveCaptionCard');
    const txt = document.getElementById('liveCaptionText');
    if (!card || !txt) return;
    const clean = String(text || '').trim();
    if (!clean) {
      card.classList.add('hidden');
      return;
    }
    txt.textContent = clean;
    card.classList.remove('hidden');
  }

  function captureLiveVideoFrameBase64() {
    const video = document.getElementById('liveCameraVideo');
    if (!video || video.classList.contains('hidden') || !video.videoWidth || !video.videoHeight) {
      return null;
    }
    const maxDim = 768;
    let w = video.videoWidth;
    let h = video.videoHeight;
    if (w > maxDim || h > maxDim) {
      if (w >= h) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    return dataUrl.split(',')[1] || null;
  }

  async function toggleLiveCamera(forceOff = false) {
    const video = document.getElementById('liveCameraVideo');
    const reticle = document.getElementById('liveScanReticle');
    const orbStage = document.getElementById('liveOrbStage');
    const camBtn = document.getElementById('liveToggleCamBtn');
    const flipBtn = document.getElementById('liveFlipCamBtn');

    if (liveState.camStream || forceOff) {
      if (liveState.camInterval) {
        clearInterval(liveState.camInterval);
        liveState.camInterval = null;
      }
      if (liveState.camStream) {
        liveState.camStream.getTracks().forEach((t) => t.stop());
        liveState.camStream = null;
      }
      if (video) {
        video.srcObject = null;
        video.classList.add('hidden');
      }
      if (reticle) reticle.classList.add('hidden');
      if (orbStage) orbStage.classList.remove('hidden');
      if (camBtn) camBtn.classList.remove('active-cam');
      if (flipBtn) flipBtn.classList.add('hidden');
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast('الكاميرا المباشرة غير مدعومة في هذا المتصفح.', 'warn');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: liveState.camFacing }, width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false
      });
      liveState.camStream = stream;
      if (video) {
        video.srcObject = stream;
        video.classList.remove('hidden');
      }
      if (reticle) reticle.classList.remove('hidden');
      if (orbStage) orbStage.classList.add('hidden');
      if (camBtn) camBtn.classList.add('active-cam');
      if (flipBtn) flipBtn.classList.remove('hidden');

      // In WebSocket Live mode, stream 1 plant frame every 2 seconds
      if (liveState.engine === 'ws') {
        startLiveWsVideoFramePump();
      }
    } catch (_) {
      showToast('تعذر فتح الكاميرا — يرجى السماح بصلاحية الكاميرا للمتصفح.', 'error', 4200);
    }
  }

  function startLiveWsVideoFramePump() {
    if (liveState.camInterval) clearInterval(liveState.camInterval);
    liveState.camInterval = setInterval(() => {
      if (!liveState.isOpen || liveState.engine !== 'ws' || !liveState.ws || liveState.ws.readyState !== WebSocket.OPEN) {
        return;
      }
      const frameB64 = captureLiveVideoFrameBase64();
      if (frameB64) {
        try {
          liveState.ws.send(
            JSON.stringify({
              realtimeInput: {
                mediaChunks: [{ mimeType: 'image/jpeg', data: frameB64 }]
              }
            })
          );
        } catch (_) {}
      }
    }, 2000);
  }

  function downsampleBufferTo16kPcmBase64(float32Arr, inputSampleRate) {
    const ratio = inputSampleRate / 16000;
    const outLen = Math.max(1, Math.floor(float32Arr.length / ratio));
    const pcm16 = new Int16Array(outLen);
    for (let i = 0; i < outLen; i += 1) {
      const s = Math.max(-1, Math.min(1, float32Arr[Math.floor(i * ratio)] || 0));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(pcm16.buffer);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  function queuePcm24kAudioChunk(base64Pcm) {
    try {
      if (!liveState.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        liveState.audioCtx = new AudioCtx();
      }
      if (liveState.audioCtx.state === 'suspended') {
        liveState.audioCtx.resume();
      }
      const binary = atob(base64Pcm);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i += 1) bytes[i] = binary.charCodeAt(i);
      const int16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i += 1) float32[i] = int16[i] / 32768;

      const audioBuf = liveState.audioCtx.createBuffer(1, float32.length, 24000);
      audioBuf.getChannelData(0).set(float32);

      const src = liveState.audioCtx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(liveState.audioCtx.destination);
      const now = liveState.audioCtx.currentTime;
      const startAt = Math.max(now + 0.02, liveState.nextPlayTime);
      src.start(startAt);
      liveState.nextPlayTime = startAt + audioBuf.duration;

      setLiveUIState({
        statusTitle: 'صديق المزارع يتحدث...',
        orbMode: 'state-speaking'
      });
      src.onended = () => {
        if (liveState.isOpen && liveState.audioCtx && liveState.audioCtx.currentTime >= liveState.nextPlayTime - 0.08) {
          setLiveUIState({
            statusTitle: 'مباشر • يستمع إليك',
            orbMode: 'state-listening'
          });
        }
      };
    } catch (_) {}
  }

  async function startLiveWsMicCapture() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      liveState.micStream = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!liveState.audioCtx) liveState.audioCtx = new AudioCtx();
      if (liveState.audioCtx.state === 'suspended') await liveState.audioCtx.resume();

      const src = liveState.audioCtx.createMediaStreamSource(stream);
      const proc = liveState.audioCtx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = (ev) => {
        if (!liveState.isOpen || liveState.isMicMuted || !liveState.ws || liveState.ws.readyState !== WebSocket.OPEN) {
          return;
        }
        const input = ev.inputBuffer.getChannelData(0);
        const pcmB64 = downsampleBufferTo16kPcmBase64(input, liveState.audioCtx.sampleRate);
        try {
          liveState.ws.send(
            JSON.stringify({
              realtimeInput: {
                mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: pcmB64 }]
              }
            })
          );
        } catch (_) {}
      };
      src.connect(proc);
      proc.connect(liveState.audioCtx.destination);
      liveState.micProcessor = proc;
      return true;
    } catch (_) {
      return false;
    }
  }

  function switchLiveToTurnMode(reasonMsg) {
    if (liveState.ws) {
      try {
        liveState.ws.close();
      } catch (_) {}
      liveState.ws = null;
    }
    if (liveState.micProcessor) {
      try {
        liveState.micProcessor.disconnect();
      } catch (_) {}
      liveState.micProcessor = null;
    }
    if (liveState.micStream) {
      liveState.micStream.getTracks().forEach((t) => t.stop());
      liveState.micStream = null;
    }
    liveState.engine = 'turn';
    setLiveUIState({
      statusTitle: 'مباشر • جاهز للاستماع',
      engineSub: reasonMsg || 'تحدث وافتح الكاميرا لفحص نباتك فوراً',
      dotMode: 'connected',
      orbMode: '',
      promptText: 'اضغط «تحدث الآن» واسأل عن نباتك، ويمكنك فتح الكاميرا لتشخيص الورقة مباشرة',
      micLabel: 'تحدث الآن',
      isRecording: false
    });
  }

  async function tryConnectGeminiLiveWs(tokenData) {
    return new Promise((resolve) => {
      let setupDone = false;
      const wsUrl =
        'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained?access_token=' +
        encodeURIComponent(tokenData.token);

      const failTimeout = setTimeout(() => {
        if (!setupDone) {
          try {
            if (ws) ws.close();
          } catch (_) {}
          resolve(false);
        }
      }, 4500);

      let ws;
      try {
        ws = new WebSocket(wsUrl);
      } catch (_) {
        clearTimeout(failTimeout);
        resolve(false);
        return;
      }

      liveState.ws = ws;
      let currentCaptionAcc = '';

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            setup: {
              model: `models/${tokenData.model}`,
              generationConfig: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Charon' }
                  }
                }
              },
              outputAudioTranscription: {},
              systemInstruction: {
                parts: [{ text: tokenData.systemInstruction }]
              }
            }
          })
        );
      };

      ws.onmessage = async (event) => {
        try {
          const textData = typeof event.data === 'string' ? event.data : await event.data.text();
          const msg = JSON.parse(textData);

          if (msg.setupComplete) {
            setupDone = true;
            clearTimeout(failTimeout);
            liveState.engine = 'ws';
            const micOk = await startLiveWsMicCapture();
            if (!micOk) {
              switchLiveToTurnMode('اضغط «تحدث الآن» ومنح صلاحية الميكروفون');
              resolve(false);
              return;
            }
            if (liveState.camStream) startLiveWsVideoFramePump();
            setLiveUIState({
              statusTitle: 'مباشر • صوت حي متصل',
              engineSub: 'تحدث بحرية ووجّه الكاميرا نحو النبات',
              dotMode: 'connected',
              orbMode: 'state-listening',
              promptText: 'المستشار يستمع إليك مباشرة الآن — تحدث بلهجتك أو افتح الكاميرا',
              micLabel: 'كتم الصوت',
              isRecording: false
            });
            resolve(true);
            return;
          }

          const sc = msg.serverContent;
          if (sc) {
            if (sc.outputTranscription && sc.outputTranscription.text) {
              currentCaptionAcc += sc.outputTranscription.text;
              showLiveCaption(currentCaptionAcc);
            }
            if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
              for (const part of sc.modelTurn.parts) {
                if (part && part.inlineData && part.inlineData.data) {
                  queuePcm24kAudioChunk(part.inlineData.data);
                }
                if (part && part.text) {
                  currentCaptionAcc += part.text;
                  showLiveCaption(currentCaptionAcc);
                }
              }
            }
            if (sc.turnComplete) {
              currentCaptionAcc = '';
            }
          }
        } catch (_) {}
      };

      ws.onerror = () => {
        clearTimeout(failTimeout);
        if (!setupDone) {
          resolve(false);
        } else if (liveState.isOpen) {
          switchLiveToTurnMode('تم التبديل تلقائياً لوضع التفاعل الفوري');
        }
      };

      ws.onclose = () => {
        clearTimeout(failTimeout);
        if (!setupDone) {
          resolve(false);
        } else if (liveState.isOpen && liveState.engine === 'ws') {
          switchLiveToTurnMode('تم التبديل لوضع التفاعل المباشر');
        }
      };
    });
  }

  async function speakLiveTurnReply(replyText) {
    if (!liveState.isOpen) return;
    if (liveState.activeAudio) {
      try {
        liveState.activeAudio.pause();
      } catch (_) {}
      liveState.activeAudio = null;
    }

    setLiveUIState({
      statusTitle: 'صديق المزارع يتحدث...',
      dotMode: 'connected',
      orbMode: 'state-speaking',
      micLabel: 'تحدث الآن',
      isRecording: false
    });

    try {
      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'tts', text: replyText })
      });
      if (!liveState.isOpen) return;
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && data.audioBase64) {
          const blobUrl = base64ToBlobUrl(data.audioBase64, data.mimeType || 'audio/wav');
          const audio = new Audio(blobUrl);
          liveState.activeAudio = audio;
          audio.onended = () => {
            if (liveState.isOpen) {
              setLiveUIState({
                statusTitle: 'مباشر • جاهز للاستماع',
                orbMode: '',
                micLabel: 'تحدث الآن',
                isRecording: false
              });
            }
          };
          await audio.play().catch(() => {});
          return;
        }
      }
    } catch (_) {}

    // Fallback to device speech if TTS unavailable
    if ('speechSynthesis' in window && liveState.isOpen) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(replyText);
        u.lang = 'ar-SA';
        u.onend = () => {
          if (liveState.isOpen) {
            setLiveUIState({ statusTitle: 'مباشر • جاهز للاستماع', orbMode: '' });
          }
        };
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  async function sendLiveTurnToServer(audioBlob) {
    const frameB64 = captureLiveVideoFrameBase64();
    setLiveUIState({
      statusTitle: frameB64 ? 'جاري فحص النبات وسماعك...' : 'جاري تحليل سؤالك...',
      dotMode: 'connected',
      orbMode: 'state-listening',
      micLabel: 'جاري التحليل...',
      isRecording: false
    });

    try {
      const audioB64 = audioBlob ? await blobToBase64Data(audioBlob) : null;
      const audioMime = audioBlob ? (audioBlob.type || 'audio/webm').split(';')[0] : 'audio/webm';

      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'live_turn',
          sessionId: getOrCreateUserSessionId(),
          audioBase64: audioB64,
          audioMimeType: audioMime,
          imageBase64: frameB64,
          imageMimeType: 'image/jpeg',
          context: {
            location: state.location,
            weather: state.weather,
            crop: state.crop ? { ...state.crop, ageDays: calculateDaysBetween(state.crop.plantingDate) } : null,
            phiStatus: getActivePhiStatus()
          }
        })
      });

      if (!liveState.isOpen) return;

      if (resp.ok) {
        const data = await resp.json();
        const reply = (data && data.reply) || 'لم ألتقط الصوت بوضوح، حاول مرة أخرى.';
        showLiveCaption(reply);
        await speakLiveTurnReply(reply);
      } else {
        showLiveCaption('تعذر الاتصال بالمستشار حالياً، حاول التحدث مرة أخرى.');
        setLiveUIState({ statusTitle: 'مباشر • جاهز للاستماع', orbMode: '', micLabel: 'تحدث الآن' });
      }
    } catch (_) {
      if (liveState.isOpen) {
        showLiveCaption('تأكد من الاتصال بالإنترنت وحاول التحدث مجدداً.');
        setLiveUIState({ statusTitle: 'مباشر • جاهز للاستماع', orbMode: '', micLabel: 'تحدث الآن' });
      }
    }
  }

  async function handleLiveMicClick() {
    if (!liveState.isOpen) return;

    // Engine A (WebSocket Live): Toggle Mute/Unmute
    if (liveState.engine === 'ws') {
      liveState.isMicMuted = !liveState.isMicMuted;
      setLiveUIState({
        statusTitle: liveState.isMicMuted ? 'الميكروفون مكتوم' : 'مباشر • يستمع إليك',
        dotMode: liveState.isMicMuted ? '' : 'connected',
        orbMode: liveState.isMicMuted ? '' : 'state-listening',
        micLabel: liveState.isMicMuted ? 'إلغاء الكتم' : 'كتم الصوت',
        isRecording: liveState.isMicMuted
      });
      return;
    }

    // Engine B (Interactive Turn Live): Tap to Speak -> Tap to Send (with Live Camera Frame!)
    if (liveState.isRecordingTurn) {
      liveState.isRecordingTurn = false;
      const rec = liveState.turnRecorder;
      if (rec && rec.state !== 'inactive') {
        rec.onstop = () => {
          const chunks = liveState.turnChunks.slice();
          const mime = rec.mimeType || 'audio/webm';
          if (liveState.micStream) {
            liveState.micStream.getTracks().forEach((t) => t.stop());
            liveState.micStream = null;
          }
          liveState.turnRecorder = null;
          liveState.turnChunks = [];
          const blob = new Blob(chunks, { type: mime });
          if (blob.size > 600) {
            sendLiveTurnToServer(blob);
          } else {
            setLiveUIState({ statusTitle: 'مباشر • جاهز للاستماع', orbMode: '', micLabel: 'تحدث الآن', isRecording: false });
          }
        };
        try {
          rec.stop();
        } catch (_) {}
      }
      return;
    }

    // Stop any playing audio before recording
    if (liveState.activeAudio) {
      try {
        liveState.activeAudio.pause();
      } catch (_) {}
      liveState.activeAudio = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof window.MediaRecorder === 'undefined') {
      showToast('الميكروفون غير مدعوم في هذا المتصفح.', 'warn');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      liveState.micStream = stream;
      liveState.turnChunks = [];
      const pref = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosen = pref.find((t) => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(stream, chosen ? { mimeType: chosen, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
      liveState.turnRecorder = rec;
      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) liveState.turnChunks.push(ev.data);
      };
      liveState.isRecordingTurn = true;
      rec.start(250);
      setLiveUIState({
        statusTitle: 'يستمع إليك الآن...',
        dotMode: 'recording',
        orbMode: 'state-listening',
        micLabel: 'إرسال الآن',
        isRecording: true
      });
    } catch (_) {
      showToast('يرجى السماح بصلاحية الميكروفون للتحدث المباشر.', 'error', 4200);
    }
  }

  async function openLiveConsultant() {
    stopActiveSpeech();
    closeAllSheets(true);
    const overlay = document.getElementById('liveOverlay');
    if (!overlay) return;

    liveState.isOpen = true;
    liveState.isMicMuted = false;
    liveState.isRecordingTurn = false;
    liveState.nextPlayTime = 0;
    showLiveCaption('');
    overlay.classList.remove('hidden');

    setLiveUIState({
      statusTitle: 'جاري الاتصال المباشر...',
      engineSub: 'يتم تهيئة قناة الصوت والكاميرا الحية',
      dotMode: '',
      orbMode: 'state-listening',
      promptText: 'لحظات ونبدأ الجلسة المباشرة مع صديق المزارع الذكي...',
      micLabel: 'جاري الاتصال...',
      isRecording: false
    });

    try {
      const resp = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'live_token',
          sessionId: getOrCreateUserSessionId(),
          context: {
            location: state.location,
            weather: state.weather,
            crop: state.crop ? { ...state.crop, ageDays: calculateDaysBetween(state.crop.plantingDate) } : null,
            phiStatus: getActivePhiStatus()
          }
        })
      });

      if (!liveState.isOpen) return;

      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ok && data.token && data.model) {
          const connected = await tryConnectGeminiLiveWs(data);
          if (connected) return;
        }
      }
    } catch (_) {}

    if (liveState.isOpen) {
      switchLiveToTurnMode('صوت وكاميرا مباشرة لفحص نباتك فوراً');
    }
  }

  function closeLiveConsultant() {
    liveState.isOpen = false;
    liveState.isRecordingTurn = false;
    toggleLiveCamera(true);

    if (liveState.ws) {
      try {
        liveState.ws.close();
      } catch (_) {}
      liveState.ws = null;
    }
    if (liveState.turnRecorder && liveState.turnRecorder.state !== 'inactive') {
      try {
        liveState.turnRecorder.stop();
      } catch (_) {}
    }
    liveState.turnRecorder = null;
    if (liveState.micProcessor) {
      try {
        liveState.micProcessor.disconnect();
      } catch (_) {}
      liveState.micProcessor = null;
    }
    if (liveState.micStream) {
      liveState.micStream.getTracks().forEach((t) => t.stop());
      liveState.micStream = null;
    }
    if (liveState.activeAudio) {
      try {
        liveState.activeAudio.pause();
      } catch (_) {}
      liveState.activeAudio = null;
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }

    const overlay = document.getElementById('liveOverlay');
    if (overlay) overlay.classList.add('hidden');
  }

  // --------------------------------------------------------------------------
  // 17. Event Bindings & Bootstrap
  // --------------------------------------------------------------------------
  function bindEvents() {
    setupOnboardingEvents();

    // Bottom Navigation Tabs
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Dedicated Alerts Page Navigation & Filters
    const openAlertsBtn = document.getElementById('openAlertsViewBtn');
    if (openAlertsBtn) {
      openAlertsBtn.addEventListener('click', () => {
        const isCurrentlyAlerts = document.getElementById('view-alerts').classList.contains('active');
        switchTab(isCurrentlyAlerts ? (state.lastMainTab || 'farm') : 'alerts');
      });
    }
    const backAlertsBtn = document.getElementById('backFromAlertsBtn');
    if (backAlertsBtn) {
      backAlertsBtn.addEventListener('click', () => switchTab(state.lastMainTab || 'farm'));
    }
    document.querySelectorAll('.alert-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.alertFilter = btn.dataset.alertFilter || 'all';
        document.querySelectorAll('.alert-filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderAlertsCenter();
      });
    });

    // Floating Live Button & Live Overlay Controls
    const liveFab = document.getElementById('openLiveFab');
    if (liveFab) liveFab.addEventListener('click', openLiveConsultant);
    const closeLiveBtn = document.getElementById('closeLiveBtn');
    if (closeLiveBtn) closeLiveBtn.addEventListener('click', closeLiveConsultant);
    const liveEndCallBtn = document.getElementById('liveEndCallBtn');
    if (liveEndCallBtn) liveEndCallBtn.addEventListener('click', closeLiveConsultant);
    const liveMicBtn = document.getElementById('liveMicBtn');
    if (liveMicBtn) liveMicBtn.addEventListener('click', handleLiveMicClick);
    const liveCamBtn = document.getElementById('liveToggleCamBtn');
    if (liveCamBtn) liveCamBtn.addEventListener('click', () => toggleLiveCamera(false));
    const liveFlipBtn = document.getElementById('liveFlipCamBtn');
    if (liveFlipBtn) {
      liveFlipBtn.addEventListener('click', async () => {
        liveState.camFacing = liveState.camFacing === 'environment' ? 'user' : 'environment';
        await toggleLiveCamera(true);
        await toggleLiveCamera(false);
      });
    }

    // Header Location Capsule
    document.getElementById('locationPillBtn').addEventListener('click', () => {
      renderGovernorateGrid();
      openSheet('locationSheet');
    });

    document.getElementById('refreshWeatherBtn').addEventListener('click', () => {
      if (state.location) {
        setLocationAndFetchWeather(state.location);
        showToast('تم تحديث بيانات الطقس الحية', 'success');
      } else {
        openSheet('locationSheet');
      }
    });

    document.getElementById('detectGpsBtn').addEventListener('click', () => {
      closeAllSheets();
      detectGpsLocation(false);
    });

    // Close Bottom Sheets
    document.getElementById('sheetBackdrop').addEventListener('click', () => closeAllSheets());
    document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
      btn.addEventListener('click', () => closeAllSheets());
    });

    // Nested Custom Date Picker & Custom Option Picker Sheet Controls
    document.getElementById('cropDateTriggerBtn').addEventListener('click', () => openCustomDatePicker('crop'));
    document.getElementById('logDateTriggerBtn').addEventListener('click', () => openCustomDatePicker('log'));

    document.getElementById('closeDateSheetBtn').addEventListener('click', () => closeSingleSheet('customDateSheet'));
    document.getElementById('closeOptionSheetBtn').addEventListener('click', () => closeSingleSheet('customOptionSheet'));

    document.getElementById('calPrevMonthBtn').addEventListener('click', () => {
      state.calViewMonth -= 1;
      if (state.calViewMonth < 0) {
        state.calViewMonth = 11;
        state.calViewYear -= 1;
      }
      renderCalendarGrid();
    });

    document.getElementById('calNextMonthBtn').addEventListener('click', () => {
      const [todayY, todayM] = getTodayIsoLocal().split('-').map(Number);
      if (state.calViewYear > todayY || (state.calViewYear === todayY && state.calViewMonth >= todayM - 1)) {
        return;
      }
      state.calViewMonth += 1;
      if (state.calViewMonth > 11) {
        state.calViewMonth = 0;
        state.calViewYear += 1;
      }
      renderCalendarGrid();
    });

    document.querySelectorAll('[data-date-offset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const offset = Number(btn.dataset.dateOffset) || 0;
        const targetIso = addDaysToIso(getTodayIsoLocal(), Math.min(0, offset));
        setDateFieldValue(state.activeDateTarget, targetIso);
        closeSingleSheet('customDateSheet');
      });
    });

    document.querySelectorAll('[data-open-option-picker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openCustomOptionPicker(btn.dataset.openOptionPicker);
      });
    });

    // Add / Edit / Delete Crop Actions
    document.getElementById('openAddCropBtn').addEventListener('click', openCropModalForCreate);
    document.getElementById('logGoAddCropBtn').addEventListener('click', openCropModalForCreate);
    document.getElementById('editCropBtn').addEventListener('click', openCropModalForEdit);

    document.getElementById('deleteCropBtn').addEventListener('click', () => {
      openConfirmSheet({
        title: 'حذف المحصول المراقَب',
        message: 'هل تريد إزالة المحصول الحالي من لوحة المراقبة والعودة للشاشة الفارغة؟',
        confirmLabel: 'حذف المحصول',
        onConfirm: () => {
          state.crop = null;
          state.aiInsights = null;
          localStorage.removeItem(STORAGE_KEYS.CROP);
          localStorage.removeItem(STORAGE_KEYS.AI_INSIGHTS);
          renderCropAndAlerts();
          renderLogScreen();
          showToast('تم حذف المحصول بنجاح', 'success');
        }
      });
    });

    // Dynamic Commercial Varieties when switching Tomato / Potato
    document.querySelectorAll('input[name="cropType"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        document.getElementById('cropVarietyInput').value = '';
        renderVarietyChipsForCrop(e.target.value);
      });
    });

    // Salinity Switch Label Toggle
    document.getElementById('cropSalinityToggle').addEventListener('change', (e) => {
      document.getElementById('salinityStatusLabel').textContent = e.target.checked
        ? 'نعم — توجد ملوحة في الماء أو التربة'
        : 'لا توجد ملوحة ملحوظة';
    });

    // Save Crop Form (Strict Past/Today Date Check)
    document.getElementById('cropForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.querySelector('input[name="cropType"]:checked').value;
      const variety = document.getElementById('cropVarietyInput').value.trim();
      const plantingDate = document.getElementById('cropDateInput').value;
      const area = Number(document.getElementById('cropAreaInput').value);
      const soilType = document.querySelector('input[name="soilType"]:checked').value;
      const irrigationType = document.querySelector('input[name="irrigationType"]:checked').value;
      const salinity = document.getElementById('cropSalinityToggle').checked;

      if (!variety || !plantingDate || !area || area <= 0) {
        showToast('يرجى إكمال جميع حقول المحصول بشكل صحيح', 'warn');
        return;
      }

      if (isFutureDateIso(plantingDate)) {
        showToast('لا يمكن اختيار تاريخ زراعة مستقبلي، اختر اليوم أو تاريخاً سابقاً', 'error');
        return;
      }

      state.crop = {
        type,
        variety,
        plantingDate,
        area,
        soilType,
        irrigationType,
        salinity
      };

      saveJSON(STORAGE_KEYS.CROP, state.crop);
      closeAllSheets();
      renderCropAndAlerts();
      renderLogScreen();
      fetchAiFarmInsights(true);
      showToast(state.isEditingCrop ? 'تم تحديث بيانات المحصول' : 'تمت إضافة المحصول وبدأت المراقبة', 'success');
    });

    // Chat Interactions
    const chatInput = document.getElementById('chatTextInput');
    chatInput.addEventListener('input', () => {
      chatInput.style.height = 'auto';
      chatInput.style.height = `${Math.min(chatInput.scrollHeight, 92)}px`;
      detectYemeniTerms(chatInput.value);
    });

    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        document.getElementById('chatInputForm').dispatchEvent(new Event('submit'));
      }
    });

    document.getElementById('chatInputForm').addEventListener('submit', handleChatSubmit);

    // Quick Question Chips
    document.querySelectorAll('.quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        chatInput.value = chip.dataset.prompt;
        detectYemeniTerms(chatInput.value);
        document.getElementById('chatInputForm').dispatchEvent(new Event('submit'));
      });
    });

    // Camera Leaf Upload with Permission Feedback & Canvas Compression
    const cameraInput = document.getElementById('cameraInput');
    document.getElementById('cameraBtn').addEventListener('click', () => {
      try {
        if (!cameraInput) throw new Error('Camera input missing');
        cameraInput.click();
      } catch {
        showToast(
          'تعذر الوصول إلى الكاميرا — يرجى منح إذن الكاميرا للمتصفح أو اختيار صورة من الاستوديو.',
          'error',
          4800
        );
      }
    });

    cameraInput.addEventListener('error', () => {
      showToast(
        'تعذر الوصول إلى الكاميرا — يرجى منح إذن الكاميرا للمتصفح أو اختيار صورة من الاستوديو.',
        'error',
        4800
      );
    });

    cameraInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      if (!file.type || !file.type.startsWith('image/')) {
        showToast(
          'تعذر الوصول إلى الكاميرا — يرجى منح إذن الكاميرا للمتصفح أو اختيار صورة من الاستوديو.',
          'error',
          4800
        );
        return;
      }

      try {
        const { dataUrl, sizeKb } = await compressLeafImage(file);
        state.pendingImageBase64 = dataUrl;
        state.pendingImageMime = 'image/jpeg';
        document.getElementById('imagePreviewThumb').src = dataUrl;
        document.getElementById('compressedSizeLabel').textContent = `الحجم المضغوط: ${sizeKb} كيلوبايت`;
        document.getElementById('imagePreviewBar').classList.remove('hidden');
      } catch {
        showToast(
          'تعذر الوصول إلى الكاميرا — يرجى منح إذن الكاميرا للمتصفح أو اختيار صورة من الاستوديو.',
          'error',
          4800
        );
      }
    });

    document.getElementById('removeImageBtn').addEventListener('click', clearAttachedImage);

    // Centered Deduplicated Voice Recognition
    setupVoiceRecognition();

    // Agricultural Log Screen Actions (Strict Crop Prerequisite Guard)
    document.getElementById('openAddLogBtn').addEventListener('click', () => {
      if (!state.crop) {
        showToast('يجب إضافة محصول أولاً قبل تسجيل أي عملية زراعية', 'warn');
        openCropModalForCreate();
        return;
      }

      document.getElementById('logForm').reset();
      // Reset custom option pickers to defaults
      Object.keys(OPTION_CATALOGS).forEach((key) => {
        const cat = OPTION_CATALOGS[key];
        const firstVal = cat.items[0];
        document.getElementById(cat.hiddenInputId).value = firstVal;
        document.getElementById(cat.displaySpanId).textContent = firstVal;
      });

      setDateFieldValue('log', getTodayIsoLocal());
      updateLogDynamicFields('pesticide');
      openSheet('addLogSheet');
    });

    document.querySelectorAll('input[name="opCategory"]').forEach((radio) => {
      radio.addEventListener('change', (e) => updateLogDynamicFields(e.target.value));
    });

    document.querySelectorAll('[data-phi]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById('phiDaysInput').value = btn.dataset.phi;
      });
    });

    document.getElementById('logForm').addEventListener('submit', (e) => {
      e.preventDefault();

      if (!state.crop) {
        showToast('يجب إضافة محصول أولاً قبل تسجيل أي عملية زراعية', 'warn');
        closeAllSheets();
        openCropModalForCreate();
        return;
      }

      const category = document.querySelector('input[name="opCategory"]:checked').value;
      const date = document.getElementById('logDateInput').value;
      const notes = document.getElementById('logNotesInput').value.trim();

      if (!date || isFutureDateIso(date)) {
        showToast('لا يمكن تسجيل عملية بتاريخ مستقبلي، اختر اليوم أو تاريخاً سابقاً', 'error');
        return;
      }

      let title = '';
      let detail = '';
      let phiDays = 0;

      if (category === 'pesticide') {
        title = document.getElementById('pesticideNameValue').value;
        phiDays = Math.max(0, Number(document.getElementById('phiDaysInput').value) || 0);
        detail = `فترة الأمان المحددة: ${phiDays} يوم${notes ? ` — ${notes}` : ''}`;
      } else if (category === 'fertilizer') {
        title = document.getElementById('fertilizerTypeValue').value;
        const qty = document.getElementById('fertilizerQtyInput').value.trim();
        detail = `${qty ? `الكمية: ${qty}` : 'إضافة سمادية'}${notes ? ` — ${notes}` : ''}`;
      } else if (category === 'irrigation') {
        const moisture = document.querySelector('input[name="soilMoisture"]:checked').value;
        const amt = document.getElementById('irrigationAmountInput').value.trim();
        title = `سقيا حقلية (رطوبة التربة: ${moisture})`;
        detail = `${amt ? `المدة/الكمية: ${amt}` : 'ري اعتيادي'}${notes ? ` — ${notes}` : ''}`;
      } else {
        title = document.getElementById('fieldWorkValue').value;
        detail = notes || 'تم تنفيذ العملية الحقلية';
      }

      const newEntry = {
        id: `op_${Date.now()}`,
        category,
        title,
        detail,
        phiDays,
        date
      };

      state.logs.unshift(newEntry);
      saveJSON(STORAGE_KEYS.LOGS, state.logs);
      closeAllSheets();
      renderLogScreen();
      renderCropAndAlerts();
      fetchAiFarmInsights(false);

      if (category === 'pesticide' && phiDays > 0) {
        showToast(`تم تسجيل الرش وتفعيل منع القطف لمدة ${phiDays} يوم`, 'warn');
      } else {
        showToast('تم حفظ العملية في السجل الزراعي', 'success');
      }
    });

    document.getElementById('exportCsvBtn').addEventListener('click', exportLogsToCsv);


    // AI Insights Manual Refresh
    const refreshAiBtn = document.getElementById('refreshAiInsightsBtn');
    if (refreshAiBtn) {
      refreshAiBtn.addEventListener('click', () => fetchAiFarmInsights(true));
    }

    // New Isolated Chat Session Button
    const newChatBtn = document.getElementById('newChatBtn');
    if (newChatBtn) {
      newChatBtn.addEventListener('click', () => {
        openConfirmSheet({
          title: 'بدء محادثة جديدة',
          message: 'سيتم فتح محادثة جديدة نظيفة مع الاحتفاظ بملف مزرعتك وسجلاتك بالكامل. هل تريد المتابعة؟',
          confirmLabel: 'محادثة جديدة',
          onConfirm: () => {
            stopActiveSpeech();
            const newSid = 'farmer_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
            try {
              localStorage.setItem(STORAGE_KEYS.SESSION_ID, newSid);
            } catch (_) {}
            state.chatHistory = [];
            saveUserChatHistory([]);
            renderChatHistory();
            showToast('تم بدء محادثة جديدة خاصة بك', 'success');
          }
        });
      });
    }

    // Font Size Settings Sheet & Controls (100% -> 500% + Slider + Presets)
    document.getElementById('openFontSettingsBtn').addEventListener('click', () => {
      applyFontScalePx(getSavedFontPx());
    syncFixedBarHeights();
    window.addEventListener('resize', syncFixedBarHeights);
      openSheet('fontSizeSheet');
    });
    document.getElementById('fontIncreaseBtn').addEventListener('click', () => {
      applyFontScalePx(getSavedFontPx() + 3.375);
    });
    document.getElementById('fontDecreaseBtn').addEventListener('click', () => {
      applyFontScalePx(getSavedFontPx() - 3.375);
    });
    document.getElementById('fontResetBtn').addEventListener('click', () => {
      applyFontScalePx(13.5);
      showToast('تمت استعادة حجم الخط والأيقونات الافتراضي', 'success');
    });
    const fontRange = document.getElementById('fontRangeInput');
    if (fontRange) {
      fontRange.addEventListener('input', (e) => {
        const pct = Number(e.target.value) || 100;
        applyFontScalePx((pct / 100) * 13.5);
      });
    }
    document.querySelectorAll('.font-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pct = Number(btn.dataset.fontPct) || 100;
        applyFontScalePx((pct / 100) * 13.5);
      });
    });

    // Confirmation Sheet Buttons
    document.getElementById('cancelConfirmBtn').addEventListener('click', () => closeAllSheets());
    document.getElementById('cancelConfirmSecondaryBtn').addEventListener('click', () => closeAllSheets());
    document.getElementById('confirmActionBtn').addEventListener('click', () => {
      const fn = state.confirmCallback;
      state.confirmCallback = null;
      closeAllSheets();
      if (typeof fn === 'function') fn();
    });
  }

  // --------------------------------------------------------------------------
  // 18. App Initialization
  // --------------------------------------------------------------------------


  function getOrCreateUserSessionId() {
    try {
      let sid = localStorage.getItem(STORAGE_KEYS.SESSION_ID);
      if (!sid || typeof sid !== 'string' || sid.length < 6) {
        sid = 'farmer_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
        localStorage.setItem(STORAGE_KEYS.SESSION_ID, sid);
      }
      return sid;
    } catch (_) {
      return 'farmer_guest_session';
    }
  }

  function getUserChatStorageKey() {
    return `${STORAGE_KEYS.CHAT}_${getOrCreateUserSessionId()}`;
  }

  function loadUserChatHistory() {
    const perUserKey = getUserChatStorageKey();
    const existing = loadJSON(perUserKey, null);
    if (Array.isArray(existing)) return existing;
    const legacy = loadJSON(STORAGE_KEYS.CHAT, []);
    if (Array.isArray(legacy) && legacy.length > 0) {
      saveJSON(perUserKey, legacy.slice(-30));
      return legacy.slice(-30);
    }
    return [];
  }

  function saveUserChatHistory(historyArr) {
    const trimmed = Array.isArray(historyArr) ? historyArr.slice(-30) : [];
    saveJSON(getUserChatStorageKey(), trimmed);
  }

  function getSavedFontPx() {
    const raw = Number(localStorage.getItem(STORAGE_KEYS.FONT_PX));
    if (!Number.isNaN(raw) && raw >= 10.8 && raw <= 67.5) {
      return raw;
    }
    return 13.5;
  }

  function applyFontScalePx(pxVal) {
    const clamped = Math.min(67.5, Math.max(10.8, Number(pxVal) || 13.5));
    const mult = Math.min(5, Math.max(0.8, clamped / 13.5));
    const iconMult = Math.min(2.6, Math.max(0.9, 1 + (mult - 1) * 0.42));
    const barMult = Math.min(1.4, Math.max(0.9, 1 + (mult - 1) * 0.14));
    const pct = Math.min(500, Math.max(80, Math.round(mult * 100)));

    let tier = 'normal';
    if (mult >= 3.5) tier = 'huge';
    else if (mult >= 2.25) tier = 'xlarge';
    else if (mult >= 1.45) tier = 'large';

    const root = document.documentElement;
    root.style.setProperty('--app-font-scale', `${clamped}px`);
    root.style.setProperty('--text-mult', String(mult.toFixed(3)));
    root.style.setProperty('--icon-mult', String(iconMult.toFixed(3)));
    root.style.setProperty('--bar-mult', String(barMult.toFixed(3)));
    root.dataset.scaleTier = tier;
    requestAnimationFrame(syncFixedBarHeights);

    try {
      localStorage.setItem(STORAGE_KEYS.FONT_PX, String(clamped));
    } catch (_) {}

    const badge = document.getElementById('fontScaleBadge');
    if (badge) badge.textContent = `${pct}%`;

    const rangeEl = document.getElementById('fontRangeInput');
    if (rangeEl) rangeEl.value = String(Math.min(500, Math.max(100, Math.round(pct / 25) * 25)));

    document.querySelectorAll('.font-preset-btn').forEach((btn) => {
      const btnPct = Number(btn.dataset.fontPct);
      btn.classList.toggle('active', Math.abs(btnPct - pct) <= 12);
    });
  }


  function syncFixedBarHeights() {
    const topBar = document.querySelector('.top-bar');
    const bottomNav = document.querySelector('.bottom-nav');
    const root = document.documentElement;
    if (topBar) {
      const h = Math.ceil(topBar.getBoundingClientRect().height);
      if (h > 30) root.style.setProperty('--actual-topbar-h', `${h}px`);
    }
    if (bottomNav) {
      const h = Math.ceil(bottomNav.getBoundingClientRect().height);
      if (h > 30) root.style.setProperty('--actual-bottomnav-h', `${h}px`);
    }
  }

  function init() {
    state.chatHistory = loadUserChatHistory();
    applyFontScalePx(getSavedFontPx());
    syncFixedBarHeights();
    window.addEventListener('resize', syncFixedBarHeights);
    bindEvents();
    renderGovernorateGrid();
    renderVarietyChipsForCrop('tomato');
    renderCropAndAlerts();
    renderLogScreen();
    renderChatHistory();

    if (state.location) {
      renderWeatherUI();
    }

    runSplashAndStartupFlow();
    if (state.crop) {
      setTimeout(() => fetchAiFarmInsights(false), 1800);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
