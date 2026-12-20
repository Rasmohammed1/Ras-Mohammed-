/* ==========================================================================
   Ras Mohammed (@rasmohammed1) — Portal Application Logic
   Vanilla ES6 + Supabase JS v2 (CDN) · Zero Build Step · Per-Language Hub
   Strict separation: Amharic articles (language='am') and Afaan Oromo
   articles (language='om') are queried, cached, and managed independently.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. SUPABASE CONFIGURATION
     Replace these two placeholders with your Supabase Project URL and anon key.
     (Dashboard -> Settings -> API)
     ------------------------------------------------------------------------ */
  const SUPABASE_URL = 'YOUR_SUPABASE_URL';
  const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

  const CACHE_PREFIX = 'rm_articles_v2_';
  const LANG_KEY = 'rm_ui_lang_v1';
  const CACHE_TTL_MS = 5 * 60 * 1000;

  /* ------------------------------------------------------------------------
     2. THE 20 MAIN CATEGORIES (Exact Amharic Order + Oromo & English UI Labels)
     ------------------------------------------------------------------------ */
  const CATEGORIES = [
    {
      id: 1,
      am: 'አምላክ ማነው?',
      om: 'Waaqni Eenyu?',
      en: 'Who Is God?',
    },
    {
      id: 2,
      am: 'ኢስላም',
      om: 'Islaama',
      en: 'Islam',
    },
    {
      id: 3,
      am: 'ክርስትና',
      om: 'Kiristaanummaa',
      en: 'Christianity',
    },
    {
      id: 4,
      am: 'አይሁድነት',
      om: 'Yihudummaa',
      en: 'Judaism',
    },
    {
      id: 5,
      am: 'ነብዩ ሙሐመድ ﷺ',
      om: 'Nabiyyii Muhammad ﷺ',
      en: 'Prophet Muhammad ﷺ',
    },
    {
      id: 6,
      am: 'ቅዱሳን መጽሐፍት',
      om: 'Kitaabota Qulqulluu',
      en: 'Sacred Scriptures',
    },
    {
      id: 7,
      am: 'ኢየሱስ (ዒሳ ዐ.ሰ)',
      om: 'Iyyasuus (Iisaa A.S)',
      en: 'Jesus (Isa AS)',
    },
    {
      id: 8,
      am: 'ሌሎች ሃይማኖቶች (ሂንዱይዝም፣ ቡድሂዝም፣ ወዘተ)',
      om: 'Amantiilee Biroo (Hinduizimii, Budhizimii, kkf)',
      en: 'Other Religions (Hinduism, Buddhism, etc.)',
    },
    {
      id: 9,
      am: 'ንጽጽር ሃይማኖት',
      om: 'Amantiilee Wal-bira Qabuu',
      en: 'Comparative Religion',
    },
    {
      id: 10,
      am: 'ኤቲዝም (አምላክ የለሽነት)',
      om: 'Ateezimii (Waaqni Hin Jiru Jedhu)',
      en: 'Atheism',
    },
    {
      id: 11,
      am: 'ሳይንስና ሃይማኖት',
      om: 'Saayinsii fi Amantii',
      en: 'Science & Religion',
    },
    {
      id: 12,
      am: 'ፍልስፍና',
      om: 'Falasama',
      en: 'Philosophy',
    },
    {
      id: 13,
      am: 'ሎጂክና ክርክር',
      om: 'Loojikii fi Falmii',
      en: 'Logic & Debate',
    },
    {
      id: 14,
      am: 'ሞራልና ሥነ-ምግባር',
      om: 'Naamusaa fi Safuu',
      en: 'Morality & Ethics',
    },
    {
      id: 15,
      am: 'ክፋትና መከራ',
      om: 'Hammeenyaa fi Rakkina',
      en: 'Evil & Suffering',
    },
    {
      id: 16,
      am: 'ነፃ ምርጫና ቀደር',
      om: 'Filannoo Bilisaa fi Qadara',
      en: 'Free Will & Predestination',
    },
    {
      id: 17,
      am: 'ሞት፣ ትንሣኤና ሕይወት ከሞት በኋላ',
      om: 'Du’a, Ka’umsaa fi Jireenya Du’a Booda',
      en: 'Death, Resurrection & Afterlife',
    },
    {
      id: 18,
      am: 'ሴቶችና ሃይማኖት',
      om: 'Dubartootaa fi Amantii',
      en: 'Women & Religion',
    },
    {
      id: 19,
      am: 'ጥያቄና መልስ',
      om: 'Gaaffii fi Deebii',
      en: 'Q&A',
    },
    {
      id: 20,
      am: 'ቪዲዮዎችና መጽሐፍት',
      om: 'Viidiyoowwanii fi Kitaabota',
      en: 'Videos & Books',
    },
  ];

  /* ------------------------------------------------------------------------
     3. TRI-LINGUAL UI DICTIONARY
     Article content itself is strictly isolated by database language column.
     ------------------------------------------------------------------------ */
  const UI_STRINGS = {
    am: {
      tagline: 'እውነት በምክንያታዊነት',
      homeNav: 'ዋና ገጽ',
      heroCaption: 'የአምላክን ሕልውና በሎጂክ፣ በፍልስፍና እና በቅዱሳን መጽሐፍት ማረጋገጥ',
      aboutHeading: 'ስለ ራስ ሙሐመድ',
      missionText:
        'ይህ መድረክ የፈጣሪን ሕልውና በሎጂክ፣ በፍልስፍና፣ በንጽጽር ሃይማኖት እና በቅዱሳን መጽሐፍት ትንተና ለማረጋገጥ የተዘጋጀ ሲሆን፣ የተደራጁ ጽሑፎችን፣ ጥያቄና መልሶችን እና አስተማሪ ግብዓቶችን ያቀርባል።',
      credentialsText:
        'የትምህርት ዳራ፡ ሙስሊም ሙሐቂቅ (ተሟጋች) — በሸሪዓ፣ በንጽጽር ሃይማኖት፣ በ5 ቋንቋዎች፣ በክርስትና፣ በቁርዓን እና በመጽሐፍ ቅዱስ የተመረቁ።',
      hubLinkLabel: 'ቀጥተኛ ማዕከል፡ linkin1.com/Rasmohammed',
      allArticlesKicker: 'የአማርኛ ማህደር',
      categoryKicker: 'ምድብ',
      latestHeading: 'የታተሙ ጽሑፎች',
      showAllBtn: 'ሁሉም ምድቦች',
      allSubcategories: 'ሁሉም',
      readMore: 'ጽሑፉን አንብብ',
      backToArticles: 'ወደ ጽሑፎች ተመለስ',
      loadingTitle: 'ጽሑፎች በመጫን ላይ ናቸው...',
      emptyHomeTitleAm: 'ገና የታተመ የአማርኛ ጽሑፍ የለም',
      emptyHomeDescAm:
        'በአማርኛ ክፍል ውስጥ እስካሁን ምንም ጽሑፍ አልተጫነም። ጽሑፎች ሲታተሙ በዚህ ቦታ ይታያሉ።',
      emptyCategoryTitleAm: 'በዚህ ምድብ ውስጥ ገና የአማርኛ ጽሑፍ የለም',
      emptyCategoryDescAm:
        'በተመረጠው ምድብ ወይም ንዑስ ምድብ ስር እስካሁን የታተመ የአማርኛ ጽሑፍ የለም።',
      emptyHomeTitleOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      emptyHomeDescOm:
        'Kutaa Afaan Oromoo keessatti hanga ammaatti barreeffamni tokkollee hin fe’amne.',
      emptyCategoryTitleOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      emptyCategoryDescOm:
        'Gosa yookiin gosa xiqqaa filatame keessatti barreeffamni Afaan Oromoo hin jiru.',
      loadErrorTitle: 'ጽሑፎችን መጫን አልተቻለም',
      loadErrorDesc:
        'እባክዎ የኢንተርኔት ግንኙነትዎን ወይም የSupabase ቅንብሮችን ያረጋግጡና እንደገና ይሞክሩ።',
      unconfiguredTitle: 'የመረጃ ቋት ገና አልተገናኘም',
      unconfiguredDesc:
        'ጽሑፎችን ለማሳየትና ለማስተዳደር በapp.js ውስጥ SUPABASE_URL እና SUPABASE_ANON_KEY ያስገቡ።',
      footerAuthored: 'የተገነባውና የተጻፈው በራስ ሙሐመድ',
      adminFooterLink: 'አስተዳዳሪ',
      adminKicker: 'የተገደበ መዳረሻ',
      adminTitle: 'የአስተዳዳሪ ዳሽቦርድ',
      backToSite: 'ወደ ድረ-ገጹ ተመለስ',
      signOutBtn: 'ውጣ',
      supabaseSetupNotice:
        'የSupabase ግንኙነት ገና አልተዋቀረም። በapp.js አናት ላይ SUPABASE_URL እና SUPABASE_ANON_KEY በማስገባት እና supabase_setup.sql በSupabase SQL Editor በማስኬድ ይጀምሩ።',
      supabaseSqlHint: 'የመረጃ ቋት ፋይል፡ ',
      signInHeading: 'የአስተዳዳሪ መግቢያ',
      signInNote: 'ጽሑፎችን ለመጨመር፣ ለማስተካከል ወይም ለመሰረዝ በSupabase መለያዎ ይግቡ።',
      emailLabel: 'ኢሜይል',
      passwordLabel: 'የይለፍ ቃል',
      signInBtn: 'ግባ',
      signingInBtn: 'በመግባት ላይ...',
      signInFailed: 'መግባት አልተቻለም። እባክዎ ኢሜይልና የይለፍ ቃልዎን ያረጋግጡ።',
      signedInAs: 'የገቡት በ፡',
      refreshBtn: 'አድስ',
      newArticleHeading: 'አዲስ ጽሑፍ ያትሙ',
      editArticleHeading: 'ጽሑፉን ያስተካክሉ',
      cancelEditBtn: 'ማስተካከያ ሰርዝ',
      articleTitleLabel: 'ርዕስ',
      articleLanguageLabel: 'የጽሑፉ ቋንቋ',
      articleCategoryLabel: 'ምድብ (1–20)',
      articleSubcategoryLabel: 'ንዑስ ርዕስ (አማራጭ)',
      articleImageLabel: 'የምስል አድራሻ (አማራጭ፣ https://)',
      articleContentLabel: 'ይዘት',
      publishBtn: 'ጽሑፉን አትም',
      saveChangesBtn: 'ለውጦችን አስቀምጥ',
      savingBtn: 'በማስቀመጥ ላይ...',
      publishSuccess: 'ጽሑፉ በተሳካ ሁኔታ ታትሟል።',
      updateSuccess: 'ጽሑፉ በተሳካ ሁኔታ ተዘምኗል።',
      deleteSuccess: 'ጽሑፉ ተሰርዟል።',
      invalidImageUrl: 'የምስል አድራሻው በ http:// ወይም https:// መጀመር አለበት።',
      manageArticlesHeading: 'የታተሙ ጽሑፎችን ያስተዳድሩ',
      editBtn: 'አስተካክል',
      deleteBtn: 'ሰርዝ',
      confirmDeleteBtn: 'እርግጠኛ ነኝ፣ ሰርዝ',
      cancelBtn: 'ተወው',
      adminEmptyListAm: 'ገና የታተመ የአማርኛ ጽሑፍ የለም።',
      adminEmptyListOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      articleActionFailed: 'ክዋኔው አልተሳካም። እባክዎ እንደገና ይሞክሩ።',
      menuOpenLabel: 'የምድቦችን ዝርዝር ክፈት',
      menuCloseLabel: 'የምድቦችን ዝርዝር ዝጋ',
      feedLabelAm: 'አማርኛ',
      feedLabelOm: 'Afaan Oromo',
    },
    om: {
      tagline: 'Dhugaa Karaa Sababaatiin',
      homeNav: 'Fuula Duraa',
      heroCaption: 'Jiraachuu Waaqaa Loojikii, Falasamaa fi Kitaabota Qulqulluudhaan Mirkaneessuu',
      aboutHeading: 'Waa’ee Ras Mohammed',
      missionText:
        'Waltajjiin kun jiraachuu Uumaa loojikii, falasama, amantiilee wal-bira qabuu fi xiinxala kitaabota qulqulluutiin mirkaneessuuf kan qophaa’e yoo ta’u, barreeffamoota qindaa’oo, gaaffii fi deebii fi qabeenya barnootaa dhiyeessa.',
      credentialsText:
        'Seenaa Barnootaa: Dhiyeessa Deebii Amantii Islaamaa — Shari’aa, Amantiilee Wal-bira Qabuu, Afaanota 5, Kiristaanummaa, Qur’aanaa fi Macaafa Qulqulluudhaan kan eebbifaman.',
      hubLinkLabel: 'Wiirtuu Kallattii: linkin1.com/Rasmohammed',
      allArticlesKicker: 'Kuusaa Afaan Oromoo',
      categoryKicker: 'Gosa',
      latestHeading: 'Barreeffamoota Afaan Oromoo',
      showAllBtn: 'Gosoota Hunda',
      allSubcategories: 'Hunda',
      readMore: 'Barreeffama dubbisi',
      backToArticles: 'Gara barreeffamootaatti deebi’i',
      loadingTitle: 'Barreeffamoonni fe’amaa jiru...',
      emptyHomeTitleAm: 'ገና የታተመ የአማርኛ ጽሑፍ የለም',
      emptyHomeDescAm: 'Kutaa Afaan Amaaraa keessatti ammatti barreeffamni hin jiru.',
      emptyCategoryTitleAm: 'በዚህ ምድብ ውስጥ ገና የአማርኛ ጽሑፍ የለም',
      emptyCategoryDescAm: 'Gosa filatame keessatti barreeffamni Afaan Amaaraa hin jiru.',
      emptyHomeTitleOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      emptyHomeDescOm:
        'Kutaa Afaan Oromoo kana keessatti hanga ammaatti barreeffamni tokkollee hin fe’amne. Yeroo maxxanfaman asitti mul’atu.',
      emptyCategoryTitleOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      emptyCategoryDescOm:
        'Gosa yookiin gosa xiqqaa filatame keessatti hanga ammaatti barreeffamni Afaan Oromoo hin maxxanfamne.',
      loadErrorTitle: 'Barreeffamoota fe’uun hin danda’amne',
      loadErrorDesc:
        'Mee qunnamtii interneetii keessanii yookiin qindaa’ina Supabase mirkaneessatii irra deebi’aa yaalaa.',
      unconfiguredTitle: 'Kuusaan deetaa ammatti hin qindaa’ine',
      unconfiguredDesc:
        'Barreeffamoota agarsiisuu fi bulchuuf app.js keessatti SUPABASE_URL fi SUPABASE_ANON_KEY galchaa.',
      footerAuthored: 'Kan ijaaree fi barreesse Ras Mohammed',
      adminFooterLink: 'Bulchaa',
      adminKicker: 'Seensa Daangeffame',
      adminTitle: 'Gabatee Bulchaa',
      backToSite: 'Gara marsariitiitti deebi’i',
      signOutBtn: 'Ba’i',
      supabaseSetupNotice:
        'Qindaa’inni Supabase ammatti hin raawwatamne. Mataa app.js irratti SUPABASE_URL fi SUPABASE_ANON_KEY galchuudhaan fi supabase_setup.sql Supabase SQL Editor keessatti hojjechiisuun eegalaa.',
      supabaseSqlHint: 'Faayilii kuusaa deetaa: ',
      signInHeading: 'Seensa Bulchaa',
      signInNote: 'Barreeffamoota dabaluu, gulaaluu yookiin haquuf herrega Supabase keessaniin seenaa.',
      emailLabel: 'Imeelii',
      passwordLabel: 'Jecha Darbii',
      signInBtn: 'Seeni',
      signingInBtn: 'Seenaa jira...',
      signInFailed: 'Seenuun hin milkoofne. Mee imeelii fi jecha darbii keessan mirkaneessaa.',
      signedInAs: 'Kan seene:',
      refreshBtn: 'Haaromsi',
      newArticleHeading: 'Barreeffama Haaraa Maxxansi',
      editArticleHeading: 'Barreeffama Gulaali',
      cancelEditBtn: 'Gulaallii dhiisi',
      articleTitleLabel: 'Mata-duree',
      articleLanguageLabel: 'Afaan Barreeffamaa',
      articleCategoryLabel: 'Gosa (1–20)',
      articleSubcategoryLabel: 'Mata-duree xiqqaa (filannoo)',
      articleImageLabel: 'Teessoo Suuraa (filannoo, https://)',
      articleContentLabel: 'Qabiyyee',
      publishBtn: 'Barreeffama Maxxansi',
      saveChangesBtn: 'Jijjiiramoota Olkaa’i',
      savingBtn: 'Olkaa’amaa jira...',
      publishSuccess: 'Barreeffamni milkaa’inaan maxxanfameera.',
      updateSuccess: 'Barreeffamni milkaa’inaan haaromfameera.',
      deleteSuccess: 'Barreeffamni haqameera.',
      invalidImageUrl: 'Teessoon suuraa http:// yookiin https:// tiin jalqabuu qaba.',
      manageArticlesHeading: 'Barreeffamoota Maxxanfaman Bulchi',
      editBtn: 'Gulaali',
      deleteBtn: 'Haqi',
      confirmDeleteBtn: 'Mirkaneessi, haqi',
      cancelBtn: 'Dhiisi',
      adminEmptyListAm: 'ገና የታተመ የአማርኛ ጽሑፍ የለም።',
      adminEmptyListOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      articleActionFailed: 'Hojichi hin milkoofne. Mee irra deebi’aa yaalaa.',
      menuOpenLabel: 'Tarree gosootaa bani',
      menuCloseLabel: 'Tarree gosootaa cufi',
      feedLabelAm: 'አማርኛ',
      feedLabelOm: 'Afaan Oromo',
    },
    en: {
      tagline: 'Truth Through Reason',
      homeNav: 'Home',
      heroCaption: "Proving God's Existence through Logic, Philosophy & Scriptures",
      aboutHeading: 'About Ras Mohammed',
      missionText:
        'This platform is dedicated to establishing the existence of the Creator through logic, philosophy, comparative religion, and scriptural analysis, featuring structured articles, Q&A, and educational resources.',
      credentialsText:
        'Academic Background: Muslim apologist — Graduated in Sharia, Comparative Religion, 5 Languages, Christianity, the Quran & the Bible.',
      hubLinkLabel: 'Direct Hub: linkin1.com/Rasmohammed',
      allArticlesKicker: 'Archive',
      categoryKicker: 'Category',
      latestHeading: 'Published Articles',
      showAllBtn: 'All Categories',
      allSubcategories: 'All',
      readMore: 'Read article',
      backToArticles: 'Back to articles',
      loadingTitle: 'Loading articles...',
      emptyHomeTitleAm: 'No Amharic articles published yet',
      emptyHomeDescAm:
        'No Amharic articles have been uploaded yet. Once published, they will appear in this dedicated Amharic feed.',
      emptyCategoryTitleAm: 'No Amharic articles in this category yet',
      emptyCategoryDescAm:
        'There are currently no published Amharic articles under the selected category or sub-category.',
      emptyHomeTitleOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      emptyHomeDescOm:
        'No Afaan Oromo articles have been published yet. Amharic and Afaan Oromo feeds remain completely separated.',
      emptyCategoryTitleOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      emptyCategoryDescOm:
        'There are currently no published Afaan Oromo articles under the selected category or sub-category.',
      loadErrorTitle: 'Unable to load articles',
      loadErrorDesc:
        'Please verify your internet connection or Supabase configuration and try again.',
      unconfiguredTitle: 'Database not connected yet',
      unconfiguredDesc:
        'Add your SUPABASE_URL and SUPABASE_ANON_KEY inside app.js to display and manage published articles.',
      footerAuthored: 'Built and authored by Ras Mohammed',
      adminFooterLink: 'Admin',
      adminKicker: 'Restricted Access',
      adminTitle: 'Admin Dashboard',
      backToSite: 'Back to site',
      signOutBtn: 'Sign out',
      supabaseSetupNotice:
        'Supabase is not configured yet. Add your SUPABASE_URL and SUPABASE_ANON_KEY at the top of app.js and run supabase_setup.sql in your Supabase SQL Editor.',
      supabaseSqlHint: 'Database schema file: ',
      signInHeading: 'Administrator Sign In',
      signInNote: 'Sign in with your Supabase Auth account to publish, edit, or delete articles.',
      emailLabel: 'Email',
      passwordLabel: 'Password',
      signInBtn: 'Sign in',
      signingInBtn: 'Signing in...',
      signInFailed: 'Sign in failed. Please check your email and password.',
      signedInAs: 'Signed in as:',
      refreshBtn: 'Refresh',
      newArticleHeading: 'Publish New Article',
      editArticleHeading: 'Edit Article',
      cancelEditBtn: 'Cancel edit',
      articleTitleLabel: 'Title',
      articleLanguageLabel: 'Article Language',
      articleCategoryLabel: 'Category (1–20)',
      articleSubcategoryLabel: 'Sub-category (ንኡስ ርዕስ)',
      articleImageLabel: 'Image URL (optional, https://)',
      articleContentLabel: 'Content',
      publishBtn: 'Publish Article',
      saveChangesBtn: 'Save Changes',
      savingBtn: 'Saving...',
      publishSuccess: 'Article published successfully.',
      updateSuccess: 'Article updated successfully.',
      deleteSuccess: 'Article deleted.',
      invalidImageUrl: 'Image URL must start with http:// or https://.',
      manageArticlesHeading: 'Manage Published Articles',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      confirmDeleteBtn: 'Confirm delete',
      cancelBtn: 'Cancel',
      adminEmptyListAm: 'No Amharic articles published yet.',
      adminEmptyListOm: 'Barreeffamni Afaan Oromoo kanaan dura hin maxxanfamne.',
      articleActionFailed: 'Action failed. Please try again.',
      menuOpenLabel: 'Open categories menu',
      menuCloseLabel: 'Close categories menu',
      feedLabelAm: 'Amharic',
      feedLabelOm: 'Afaan Oromo',
    },
  };

  /* ------------------------------------------------------------------------
     4. APPLICATION STATE
     state.lang        = UI language ('am' | 'om' | 'en')
     state.articleLang = Active public article feed ('am' | 'om') — strictly separated!
     state.adminLang   = Active admin list filter ('am' | 'om')
     ------------------------------------------------------------------------ */
  const initialLang = loadSavedLang();
  const state = {
    lang: initialLang,
    articleLang: initialLang === 'om' ? 'om' : 'am',
    adminLang: initialLang === 'om' ? 'om' : 'am',
    selectedCategoryId: null,
    selectedSubcategory: null,
    activeArticleId: null,
    pendingDeleteId: null,
    view: 'portal', // 'portal' | 'reader' | 'admin'
    articles: [], // Articles for current (articleLang, categoryId, subCategory)
    categorySubcategories: [], // Sub-categories for current (articleLang, categoryId)
    activeArticle: null, // Loaded single article for reader view
    adminArticles: [], // Articles for adminLang filter
    isLoading: false,
    loadError: false,
    adminLoading: false,
    adminLoadError: false,
    session: null,
  };

  const supabaseClient = initSupabase();

  /* ------------------------------------------------------------------------
     5. DOM REFERENCES
     ------------------------------------------------------------------------ */
  const els = {
    sidebar: document.getElementById('sidebar'),
    drawerBackdrop: document.getElementById('drawer-backdrop'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    drawerCloseBtn: document.getElementById('drawer-close-btn'),
    sidebarHomeBtn: document.getElementById('sidebar-home-btn'),
    categoryNav: document.getElementById('category-nav'),
    mobileHomeLink: document.getElementById('mobile-home-link'),
    emblemHomeLink: document.getElementById('emblem-home-link'),
    portalTitleLink: document.getElementById('portal-title-link'),
    langButtons: Array.from(document.querySelectorAll('.lang-btn')),
    enFeedSwitcher: document.getElementById('en-feed-switcher'),
    enFeedButtons: Array.from(document.querySelectorAll('#en-feed-switcher .feed-switch-btn')),
    portalView: document.getElementById('portal-view'),
    showcaseKicker: document.getElementById('showcase-kicker'),
    showcaseHeading: document.getElementById('showcase-heading'),
    backToAllBtn: document.getElementById('back-to-all-btn'),
    subcategoryBar: document.getElementById('subcategory-bar'),
    showcaseBody: document.getElementById('showcase-body'),
    readerView: document.getElementById('reader-view'),
    readerCard: document.getElementById('reader-card'),
    readerBackBtn: document.getElementById('reader-back-btn'),
    adminView: document.getElementById('admin-view'),
    adminLogoutBtn: document.getElementById('admin-logout-btn'),
    adminConfigNotice: document.getElementById('admin-config-notice'),
    adminLoginForm: document.getElementById('admin-login-form'),
    loginEmail: document.getElementById('login-email'),
    loginPassword: document.getElementById('login-password'),
    loginError: document.getElementById('login-error'),
    loginSubmitBtn: document.getElementById('login-submit-btn'),
    adminWorkspace: document.getElementById('admin-workspace'),
    adminUserLabel: document.getElementById('admin-user-label'),
    adminRefreshBtn: document.getElementById('admin-refresh-btn'),
    adminLangButtons: Array.from(document.querySelectorAll('#admin-lang-filter .feed-switch-btn')),
    articleForm: document.getElementById('article-form'),
    articleFormTitle: document.getElementById('article-form-title'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    editArticleId: document.getElementById('edit-article-id'),
    articleTitle: document.getElementById('article-title'),
    articleLanguage: document.getElementById('article-language'),
    articleCategory: document.getElementById('article-category'),
    articleSubcategory: document.getElementById('article-subcategory'),
    subcategoryDatalist: document.getElementById('subcategory-datalist'),
    articleImage: document.getElementById('article-image'),
    articleContent: document.getElementById('article-content'),
    articleFormError: document.getElementById('article-form-error'),
    articleFormSuccess: document.getElementById('article-form-success'),
    articleSubmitBtn: document.getElementById('article-submit-btn'),
    adminArticlesList: document.getElementById('admin-articles-list'),
    emblemImg: document.getElementById('emblem-img'),
    heroImg: document.getElementById('hero-img'),
  };

  /* ------------------------------------------------------------------------
     6. HELPERS & SECURITY UTILITIES
     ------------------------------------------------------------------------ */
  function isSupabaseConfigured() {
    return (
      typeof SUPABASE_URL === 'string' &&
      typeof SUPABASE_ANON_KEY === 'string' &&
      SUPABASE_URL.startsWith('https://') &&
      !SUPABASE_URL.includes('YOUR_SUPABASE_URL') &&
      SUPABASE_ANON_KEY.length > 20 &&
      !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
    );
  }

  function initSupabase() {
    if (!isSupabaseConfigured()) return null;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }

  function loadSavedLang() {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      if (saved === 'am' || saved === 'om' || saved === 'en') return saved;
    } catch {
      // Ignore storage restrictions
    }
    return 'am';
  }

  function saveLang(lang) {
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage restrictions
    }
  }

  function normalizeArticleLang(value) {
    return value === 'om' ? 'om' : 'am';
  }

  function t(key) {
    const dict = UI_STRINGS[state.lang] || UI_STRINGS.am;
    return dict[key] || UI_STRINGS.en[key] || '';
  }

  function getCategoryLabel(categoryId) {
    const cat = CATEGORIES.find((c) => c.id === Number(categoryId));
    if (!cat) return '';
    return cat[state.lang] || cat.am;
  }

  function getArticleLangDisplay(langCode) {
    return langCode === 'om' ? t('feedLabelOm') : t('feedLabelAm');
  }

  function isSafeHttpUrl(raw) {
    if (!raw || typeof raw !== 'string') return false;
    const trimmed = raw.trim();
    if (!trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function formatDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    try {
      const locale = state.lang === 'en' ? 'en-US' : state.lang === 'om' ? 'om-ET' : 'am-ET';
      return date.toLocaleDateString(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }

  function createEl(tag, className, textContent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof textContent === 'string') node.textContent = textContent;
    return node;
  }

  /* ------------------------------------------------------------------------
     7. PER-LANGUAGE SESSION STORAGE CACHING
     Keyed strictly by `${lang}_${categoryId}_${subCategory}`
     ------------------------------------------------------------------------ */
  function buildCacheKey(lang, categoryId, subCategory) {
    const catPart = categoryId !== null && categoryId !== undefined ? String(categoryId) : 'all';
    const subPart = subCategory && subCategory.trim() ? subCategory.trim() : 'all';
    return `${CACHE_PREFIX}${lang}_${catPart}_${subPart}`;
  }

  function buildSubcatCacheKey(lang, categoryId) {
    return `${CACHE_PREFIX}subs_${lang}_${categoryId}`;
  }

  function readCacheKey(key) {
    try {
      const raw = window.sessionStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.data)) return null;
      if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
      return parsed.data;
    } catch {
      return null;
    }
  }

  function writeCacheKey(key, data) {
    try {
      window.sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // Ignore quota errors
    }
  }

  function clearAllArticleCaches() {
    try {
      const keysToRemove = [];
      for (let i = 0; i < window.sessionStorage.length; i += 1) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith(CACHE_PREFIX)) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => window.sessionStorage.removeItem(k));
    } catch {
      // Ignore storage errors
    }
  }

  /* ------------------------------------------------------------------------
     8. STRICT PER-LANGUAGE SUPABASE QUERIES (Zero Dummy Articles)
     ------------------------------------------------------------------------ */
  async function loadPublicFeed(options = { forceRefresh: false }) {
    const lang = normalizeArticleLang(state.articleLang);
    const catId = state.selectedCategoryId;
    const subCat = state.selectedSubcategory;

    if (!supabaseClient) {
      state.articles = [];
      state.categorySubcategories = [];
      state.isLoading = false;
      state.loadError = false;
      renderAll();
      return;
    }

    const cacheKey = buildCacheKey(lang, catId, subCat);
    const subCacheKey = catId !== null ? buildSubcatCacheKey(lang, catId) : null;

    if (!options.forceRefresh) {
      const cachedArticles = readCacheKey(cacheKey);
      const cachedSubs = subCacheKey ? readCacheKey(subCacheKey) : [];
      if (cachedArticles && cachedSubs) {
        state.articles = cachedArticles;
        state.categorySubcategories = cachedSubs;
        state.isLoading = false;
        state.loadError = false;
        renderAll();
        return;
      }
    }

    state.isLoading = true;
    state.loadError = false;
    renderShowcase();

    try {
      let query = supabaseClient
        .from('articles')
        .select('id, language, title, category_id, sub_category, content, image_url, created_at')
        .eq('language', lang)
        .order('created_at', { ascending: false });

      if (catId !== null) {
        query = query.eq('category_id', catId);
      }
      if (subCat) {
        query = query.eq('sub_category', subCat);
      }

      const { data, error } = await query;
      if (error) throw error;

      const rows = Array.isArray(data) ? data : [];
      state.articles = rows;
      writeCacheKey(cacheKey, rows);

      // Load distinct sub-categories strictly within (lang, catId)
      if (catId !== null) {
        const subRes = await supabaseClient
          .from('articles')
          .select('sub_category')
          .eq('language', lang)
          .eq('category_id', catId)
          .not('sub_category', 'is', null);

        if (!subRes.error && Array.isArray(subRes.data)) {
          const uniqueSubs = Array.from(
            new Set(
              subRes.data
                .map((item) => (item.sub_category || '').trim())
                .filter(Boolean)
            )
          ).sort();
          state.categorySubcategories = uniqueSubs;
          writeCacheKey(subCacheKey, uniqueSubs);
        } else {
          state.categorySubcategories = [];
        }
      } else {
        state.categorySubcategories = [];
      }
    } catch {
      state.loadError = true;
      state.articles = [];
    } finally {
      state.isLoading = false;
      renderAll();
    }
  }

  async function loadSingleArticleById(articleId) {
    const existing = state.articles.find((a) => String(a.id) === String(articleId));
    if (existing) {
      state.activeArticle = existing;
      state.articleLang = normalizeArticleLang(existing.language);
      renderAll();
      return;
    }

    if (!supabaseClient) {
      state.activeArticle = null;
      renderAll();
      return;
    }

    try {
      const { data, error } = await supabaseClient
        .from('articles')
        .select('id, language, title, category_id, sub_category, content, image_url, created_at')
        .eq('id', articleId)
        .maybeSingle();

      if (error || !data) {
        state.activeArticle = null;
      } else {
        state.activeArticle = data;
        state.articleLang = normalizeArticleLang(data.language);
      }
    } catch {
      state.activeArticle = null;
    }
    renderAll();
  }

  async function loadAdminArticles() {
    if (!supabaseClient || !state.session) {
      state.adminArticles = [];
      renderAdmin();
      return;
    }

    state.adminLoading = true;
    state.adminLoadError = false;
    renderAdminArticlesList();

    try {
      const { data, error } = await supabaseClient
        .from('articles')
        .select('id, language, title, category_id, sub_category, content, image_url, created_at')
        .eq('language', normalizeArticleLang(state.adminLang))
        .order('created_at', { ascending: false });

      if (error) throw error;
      state.adminArticles = Array.isArray(data) ? data : [];
    } catch {
      state.adminLoadError = true;
      state.adminArticles = [];
    } finally {
      state.adminLoading = false;
      renderAdminArticlesList();
      updateSubcategoryDatalist();
    }
  }

  async function updateSubcategoryDatalist() {
    const formLang = normalizeArticleLang(els.articleLanguage.value);
    const catId = Number(els.articleCategory.value);

    const uniqueSubs = new Set();
    state.adminArticles.forEach((art) => {
      if (
        normalizeArticleLang(art.language) === formLang &&
        Number(art.category_id) === catId &&
        art.sub_category &&
        art.sub_category.trim()
      ) {
        uniqueSubs.add(art.sub_category.trim());
      }
    });

    // If form language differs from current admin list filter, query distinct sub-categories for formLang
    if (supabaseClient && state.session && formLang !== state.adminLang) {
      try {
        const { data, error } = await supabaseClient
          .from('articles')
          .select('sub_category')
          .eq('language', formLang)
          .eq('category_id', catId)
          .not('sub_category', 'is', null);
        if (!error && Array.isArray(data)) {
          data.forEach((row) => {
            if (row.sub_category && row.sub_category.trim()) {
              uniqueSubs.add(row.sub_category.trim());
            }
          });
        }
      } catch {
        // Ignore autocomplete fetch errors
      }
    }

    const frag = document.createDocumentFragment();
    Array.from(uniqueSubs)
      .sort()
      .forEach((sub) => {
        const opt = document.createElement('option');
        opt.value = sub;
        frag.appendChild(opt);
      });
    els.subcategoryDatalist.replaceChildren(frag);
  }

  /* ------------------------------------------------------------------------
     9. IMAGE FALLBACK PROTECTION (Zero-Broken-Image Policy)
     ------------------------------------------------------------------------ */
  function attachImageFallback(imgEl) {
    if (!imgEl || !imgEl.parentElement) return;
    const markBroken = () => imgEl.parentElement.classList.add('is-broken');
    imgEl.addEventListener('error', markBroken);
    if (imgEl.complete && imgEl.naturalWidth === 0) {
      markBroken();
    }
  }

  /* ------------------------------------------------------------------------
     10. MOBILE DRAWER CONTROLS
     ------------------------------------------------------------------------ */
  function openDrawer() {
    els.sidebar.classList.add('is-open');
    els.drawerBackdrop.hidden = false;
    els.mobileMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    els.sidebar.classList.remove('is-open');
    els.drawerBackdrop.hidden = true;
    els.mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  /* ------------------------------------------------------------------------
     11. URL HASH ROUTING (#am, #om, #am/cat-N, #om/cat-N, #am/article-ID, #admin)
     ------------------------------------------------------------------------ */
  function buildCurrentPortalHash() {
    const prefix = state.articleLang === 'om' ? 'om' : 'am';
    if (state.view === 'reader' && state.activeArticleId) {
      return `#${prefix}/article-${encodeURIComponent(state.activeArticleId)}`;
    }
    if (state.selectedCategoryId !== null) {
      return `#${prefix}/cat-${state.selectedCategoryId}`;
    }
    return `#${prefix}`;
  }

  function updateHash(nextHash) {
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }

  async function syncRouteFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim();

    if (raw === 'admin') {
      state.view = 'admin';
      renderAll();
      if (state.session) await loadAdminArticles();
      return;
    }

    // Parse language-prefixed routes (#om, #am, #om/cat-3, #am/article-UUID)
    if (raw === 'om' || raw.startsWith('om/')) {
      state.lang = 'om';
      saveLang('om');
      state.articleLang = 'om';
      const subRoute = raw === 'om' ? '' : raw.slice(3);
      applySubRoute(subRoute);
      await loadRouteData();
      return;
    }

    if (raw === 'am' || raw.startsWith('am/')) {
      state.lang = 'am';
      saveLang('am');
      state.articleLang = 'am';
      const subRoute = raw === 'am' ? '' : raw.slice(3);
      applySubRoute(subRoute);
      await loadRouteData();
      return;
    }

    // Legacy hash support (#cat-N, #article-ID, #home)
    applySubRoute(raw);
    await loadRouteData();
  }

  function applySubRoute(subRoute) {
    if (subRoute.startsWith('cat-')) {
      const parsedId = Number(subRoute.slice(4));
      if (parsedId >= 1 && parsedId <= 20) {
        state.selectedCategoryId = parsedId;
        state.selectedSubcategory = null;
        state.activeArticleId = null;
        state.view = 'portal';
        return;
      }
    }

    if (subRoute.startsWith('article-')) {
      state.activeArticleId = decodeURIComponent(subRoute.slice(8));
      state.view = 'reader';
      return;
    }

    state.selectedCategoryId = null;
    state.selectedSubcategory = null;
    state.activeArticleId = null;
    state.view = 'portal';
  }

  async function loadRouteData() {
    if (state.view === 'reader' && state.activeArticleId) {
      await loadSingleArticleById(state.activeArticleId);
      return;
    }
    await loadPublicFeed({ forceRefresh: false });
  }

  /* ------------------------------------------------------------------------
     12. RENDERING FUNCTIONS
     ------------------------------------------------------------------------ */
  function applyStaticTranslations() {
    document.documentElement.lang = state.lang;
    els.mobileMenuBtn.setAttribute('aria-label', t('menuOpenLabel'));
    els.drawerCloseBtn.setAttribute('aria-label', t('menuCloseLabel'));

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (key) {
        node.textContent = t(key);
      }
    });

    els.langButtons.forEach((btn) => {
      const active = btn.getAttribute('data-lang') === state.lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // Show clean feed toggle ONLY in English UI mode so Amharic/Oromo feeds never mix
    els.enFeedSwitcher.hidden = state.lang !== 'en';
    els.enFeedButtons.forEach((btn) => {
      const active = btn.getAttribute('data-feed-lang') === state.articleLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function applyFormInputLanguage() {
    const formLang = normalizeArticleLang(els.articleLanguage.value);
    els.articleTitle.setAttribute('lang', formLang);
    els.articleSubcategory.setAttribute('lang', formLang);
    els.articleContent.setAttribute('lang', formLang);
  }

  function renderSidebarCategories() {
    els.sidebarHomeBtn.classList.toggle(
      'is-active',
      state.view === 'portal' && state.selectedCategoryId === null
    );

    const frag = document.createDocumentFragment();
    CATEGORIES.forEach((cat) => {
      const btn = createEl('button', 'cat-nav-btn');
      btn.type = 'button';
      if (state.view === 'portal' && state.selectedCategoryId === cat.id) {
        btn.classList.add('is-active');
      }
      btn.setAttribute('data-category-id', String(cat.id));

      const num = createEl('span', 'cat-num', `${cat.id}.`);
      const label = createEl('span', 'cat-label', cat[state.lang] || cat.am);
      btn.append(num, label);

      btn.addEventListener('click', () => {
        state.selectedCategoryId = cat.id;
        state.selectedSubcategory = null;
        state.activeArticleId = null;
        state.view = 'portal';
        updateHash(buildCurrentPortalHash());
        closeDrawer();
        loadPublicFeed({ forceRefresh: false });
        els.showcaseKicker.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      frag.appendChild(btn);
    });

    els.categoryNav.replaceChildren(frag);
  }

  function renderCategorySelectOptions() {
    const previousValue = els.articleCategory.value || '1';
    const frag = document.createDocumentFragment();
    CATEGORIES.forEach((cat) => {
      const opt = createEl('option', '', `${cat.id}. ${cat[state.lang] || cat.am}`);
      opt.value = String(cat.id);
      frag.appendChild(opt);
    });
    els.articleCategory.replaceChildren(frag);
    els.articleCategory.value = previousValue;
  }

  function renderEmptyState(titleText, descText, langAttr) {
    const box = createEl('div', 'empty-state');
    if (langAttr) box.setAttribute('lang', langAttr);
    box.append(
      createEl('p', 'empty-state-title', titleText),
      createEl('p', 'empty-state-desc', descText)
    );
    return box;
  }

  function renderShowcase() {
    const hasCategory = state.selectedCategoryId !== null;
    const isOromoFeed = state.articleLang === 'om';
    els.backToAllBtn.hidden = !hasCategory;

    const feedLabel = getArticleLangDisplay(state.articleLang);
    if (hasCategory) {
      els.showcaseKicker.textContent = `${feedLabel} · ${t('categoryKicker')} ${state.selectedCategoryId}`;
      els.showcaseHeading.textContent = getCategoryLabel(state.selectedCategoryId);
    } else {
      els.showcaseKicker.textContent =
        state.lang === 'en' ? `${feedLabel} Archive` : t('allArticlesKicker');
      els.showcaseHeading.textContent = t('latestHeading');
    }

    // Sub-category filter bar (strictly scoped to active language + category)
    if (hasCategory && state.categorySubcategories.length > 0) {
      els.subcategoryBar.hidden = false;
      const frag = document.createDocumentFragment();

      const allBtn = createEl('button', 'subcat-btn', t('allSubcategories'));
      allBtn.type = 'button';
      if (state.selectedSubcategory === null) allBtn.classList.add('is-active');
      allBtn.addEventListener('click', () => {
        state.selectedSubcategory = null;
        loadPublicFeed({ forceRefresh: false });
      });
      frag.appendChild(allBtn);

      state.categorySubcategories.forEach((sub) => {
        const btn = createEl('button', 'subcat-btn', sub);
        btn.type = 'button';
        btn.setAttribute('lang', state.articleLang);
        if (state.selectedSubcategory === sub) btn.classList.add('is-active');
        btn.addEventListener('click', () => {
          state.selectedSubcategory = sub;
          loadPublicFeed({ forceRefresh: false });
        });
        frag.appendChild(btn);
      });

      els.subcategoryBar.replaceChildren(frag);
    } else {
      els.subcategoryBar.hidden = true;
      els.subcategoryBar.replaceChildren();
    }

    if (!isSupabaseConfigured()) {
      els.showcaseBody.replaceChildren(
        renderEmptyState(t('unconfiguredTitle'), t('unconfiguredDesc'))
      );
      return;
    }

    if (state.isLoading) {
      els.showcaseBody.replaceChildren(renderEmptyState(t('loadingTitle'), ''));
      return;
    }

    if (state.loadError) {
      els.showcaseBody.replaceChildren(
        renderEmptyState(t('loadErrorTitle'), t('loadErrorDesc'))
      );
      return;
    }

    if (state.articles.length === 0) {
      const emptyTitle = isOromoFeed
        ? hasCategory
          ? t('emptyCategoryTitleOm')
          : t('emptyHomeTitleOm')
        : hasCategory
          ? t('emptyCategoryTitleAm')
          : t('emptyHomeTitleAm');
      const emptyDesc = isOromoFeed
        ? hasCategory
          ? t('emptyCategoryDescOm')
          : t('emptyHomeDescOm')
        : hasCategory
          ? t('emptyCategoryDescAm')
          : t('emptyHomeDescAm');
      els.showcaseBody.replaceChildren(
        renderEmptyState(emptyTitle, emptyDesc, state.articleLang)
      );
      return;
    }

    // Render published articles strictly belonging to state.articleLang
    const grid = createEl('div', 'articles-grid');
    state.articles.forEach((article) => {
      const artLang = normalizeArticleLang(article.language);
      const card = createEl('article', 'article-card');
      card.setAttribute('lang', artLang);

      if (isSafeHttpUrl(article.image_url)) {
        const media = createEl('div', 'article-card-media');
        const img = document.createElement('img');
        img.src = article.image_url.trim();
        img.alt = article.title || '';
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.addEventListener('error', () => {
          media.remove();
        });
        media.appendChild(img);
        card.appendChild(media);
      }

      const body = createEl('div', 'article-card-body');
      const meta = createEl('div', 'article-meta');
      meta.setAttribute('lang', state.lang);
      meta.appendChild(createEl('span', '', getCategoryLabel(article.category_id)));

      if (article.sub_category && article.sub_category.trim()) {
        meta.appendChild(createEl('span', 'meta-sep', '·'));
        const subSpan = createEl('span', '', article.sub_category.trim());
        subSpan.setAttribute('lang', artLang);
        meta.appendChild(subSpan);
      }

      const dateStr = formatDate(article.created_at);
      if (dateStr) {
        meta.appendChild(createEl('span', 'meta-sep', '·'));
        meta.appendChild(createEl('span', '', dateStr));
      }

      const title = createEl('h3', 'article-card-title', article.title || '');
      const excerpt = createEl(
        'p',
        'article-card-excerpt',
        (article.content || '').replace(/\s+/g, ' ').trim()
      );

      const readBtn = createEl('button', 'article-read-btn', t('readMore'));
      readBtn.type = 'button';
      readBtn.setAttribute('lang', state.lang);
      readBtn.addEventListener('click', () => {
        state.activeArticleId = article.id;
        state.activeArticle = article;
        state.articleLang = artLang;
        state.view = 'reader';
        updateHash(buildCurrentPortalHash());
        renderAll();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      body.append(meta, title, excerpt, readBtn);
      card.appendChild(body);
      grid.appendChild(card);
    });

    els.showcaseBody.replaceChildren(grid);
  }

  function renderReader() {
    const article =
      state.activeArticle ||
      state.articles.find((a) => String(a.id) === String(state.activeArticleId));

    if (!article) {
      const emptyTitle =
        state.articleLang === 'om' ? t('emptyCategoryTitleOm') : t('emptyCategoryTitleAm');
      const emptyDesc =
        state.articleLang === 'om' ? t('emptyCategoryDescOm') : t('emptyCategoryDescAm');
      els.readerCard.removeAttribute('lang');
      els.readerCard.replaceChildren(renderEmptyState(emptyTitle, emptyDesc, state.articleLang));
      return;
    }

    const artLang = normalizeArticleLang(article.language);
    els.readerCard.setAttribute('lang', artLang);

    const frag = document.createDocumentFragment();
    const meta = createEl('div', 'reader-meta');
    meta.setAttribute('lang', state.lang);
    meta.appendChild(createEl('span', '', getArticleLangDisplay(artLang)));
    meta.appendChild(createEl('span', 'meta-sep', '·'));
    meta.appendChild(
      createEl('span', '', `${article.category_id}. ${getCategoryLabel(article.category_id)}`)
    );
    if (article.sub_category && article.sub_category.trim()) {
      meta.appendChild(createEl('span', 'meta-sep', '·'));
      const subSpan = createEl('span', '', article.sub_category.trim());
      subSpan.setAttribute('lang', artLang);
      meta.appendChild(subSpan);
    }
    const dateStr = formatDate(article.created_at);
    if (dateStr) {
      meta.appendChild(createEl('span', 'meta-sep', '·'));
      meta.appendChild(createEl('span', '', dateStr));
    }

    const title = createEl('h2', 'reader-title', article.title || '');
    title.setAttribute('lang', artLang);
    frag.append(meta, title);

    if (isSafeHttpUrl(article.image_url)) {
      const img = document.createElement('img');
      img.className = 'reader-hero-img';
      img.src = article.image_url.trim();
      img.alt = article.title || '';
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', () => img.remove());
      frag.appendChild(img);
    }

    const content = createEl('div', 'reader-content', article.content || '');
    content.setAttribute('lang', artLang);
    frag.appendChild(content);

    els.readerCard.replaceChildren(frag);
  }

  function renderAdmin() {
    const configured = isSupabaseConfigured();
    els.adminConfigNotice.hidden = configured;

    if (!configured) {
      els.adminLoginForm.hidden = true;
      els.adminWorkspace.hidden = true;
      els.adminLogoutBtn.hidden = true;
      return;
    }

    const isAuthed = Boolean(state.session && state.session.user);
    els.adminLoginForm.hidden = isAuthed;
    els.adminWorkspace.hidden = !isAuthed;
    els.adminLogoutBtn.hidden = !isAuthed;

    if (!isAuthed) return;

    els.adminUserLabel.textContent = `${t('signedInAs')} ${state.session.user.email || ''}`;
    renderCategorySelectOptions();
    applyFormInputLanguage();

    els.adminLangButtons.forEach((btn) => {
      const active = btn.getAttribute('data-admin-lang') === state.adminLang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    renderAdminArticlesList();
  }

  function renderAdminArticlesList() {
    if (state.adminLoading) {
      els.adminArticlesList.replaceChildren(renderEmptyState(t('loadingTitle'), ''));
      return;
    }

    if (state.adminLoadError) {
      els.adminArticlesList.replaceChildren(
        renderEmptyState(t('loadErrorTitle'), t('loadErrorDesc'))
      );
      return;
    }

    if (state.adminArticles.length === 0) {
      const emptyMsg =
        state.adminLang === 'om' ? t('adminEmptyListOm') : t('adminEmptyListAm');
      els.adminArticlesList.replaceChildren(
        renderEmptyState(emptyMsg, '', state.adminLang)
      );
      return;
    }

    const frag = document.createDocumentFragment();
    state.adminArticles.forEach((article) => {
      const artLang = normalizeArticleLang(article.language);
      const row = createEl('div', 'admin-article-row');

      const info = createEl('div', 'admin-article-info');
      const title = createEl('p', 'admin-article-title', article.title || '');
      title.setAttribute('lang', artLang);

      const meta = createEl('div', 'article-meta');
      meta.appendChild(createEl('span', '', getArticleLangDisplay(artLang)));
      meta.appendChild(createEl('span', 'meta-sep', '·'));
      meta.appendChild(
        createEl('span', '', `${article.category_id}. ${getCategoryLabel(article.category_id)}`)
      );
      if (article.sub_category && article.sub_category.trim()) {
        meta.appendChild(createEl('span', 'meta-sep', '·'));
        const sub = createEl('span', '', article.sub_category.trim());
        sub.setAttribute('lang', artLang);
        meta.appendChild(sub);
      }
      const dateStr = formatDate(article.created_at);
      if (dateStr) {
        meta.appendChild(createEl('span', 'meta-sep', '·'));
        meta.appendChild(createEl('span', '', dateStr));
      }

      info.append(title, meta);

      const actions = createEl('div', 'admin-article-actions');
      const editBtn = createEl('button', 'btn-secondary btn-sm', t('editBtn'));
      editBtn.type = 'button';
      editBtn.addEventListener('click', () => startEditingArticle(article));
      actions.appendChild(editBtn);

      if (state.pendingDeleteId === article.id) {
        const confirmBtn = createEl('button', 'btn-danger-outline btn-sm', t('confirmDeleteBtn'));
        confirmBtn.type = 'button';
        confirmBtn.addEventListener('click', () => deleteArticle(article.id));

        const cancelBtn = createEl('button', 'btn-secondary btn-sm', t('cancelBtn'));
        cancelBtn.type = 'button';
        cancelBtn.addEventListener('click', () => {
          state.pendingDeleteId = null;
          renderAdminArticlesList();
        });
        actions.append(confirmBtn, cancelBtn);
      } else {
        const delBtn = createEl('button', 'btn-danger-outline btn-sm', t('deleteBtn'));
        delBtn.type = 'button';
        delBtn.addEventListener('click', () => {
          state.pendingDeleteId = article.id;
          renderAdminArticlesList();
        });
        actions.appendChild(delBtn);
      }

      row.append(info, actions);
      frag.appendChild(row);
    });

    els.adminArticlesList.replaceChildren(frag);
  }

  function renderAll() {
    applyStaticTranslations();
    renderSidebarCategories();

    els.portalView.hidden = state.view !== 'portal';
    els.readerView.hidden = state.view !== 'reader';
    els.adminView.hidden = state.view !== 'admin';

    if (state.view === 'portal') renderShowcase();
    if (state.view === 'reader') renderReader();
    if (state.view === 'admin') renderAdmin();
  }

  /* ------------------------------------------------------------------------
     13. ADMIN CRUD HANDLERS
     ------------------------------------------------------------------------ */
  function showFormFeedback(errorMsg, successMsg) {
    els.articleFormError.textContent = errorMsg || '';
    els.articleFormError.hidden = !errorMsg;
    els.articleFormSuccess.textContent = successMsg || '';
    els.articleFormSuccess.hidden = !successMsg;
  }

  function resetArticleForm() {
    els.editArticleId.value = '';
    els.articleTitle.value = '';
    els.articleLanguage.value = state.adminLang;
    els.articleCategory.value = '1';
    els.articleSubcategory.value = '';
    els.articleImage.value = '';
    els.articleContent.value = '';
    els.articleFormTitle.textContent = t('newArticleHeading');
    els.articleSubmitBtn.textContent = t('publishBtn');
    els.cancelEditBtn.hidden = true;
    applyFormInputLanguage();
    updateSubcategoryDatalist();
  }

  function startEditingArticle(article) {
    showFormFeedback('', '');
    const artLang = normalizeArticleLang(article.language);
    els.editArticleId.value = article.id;
    els.articleTitle.value = article.title || '';
    els.articleLanguage.value = artLang;
    els.articleCategory.value = String(article.category_id || 1);
    els.articleSubcategory.value = article.sub_category || '';
    els.articleImage.value = article.image_url || '';
    els.articleContent.value = article.content || '';
    els.articleFormTitle.textContent = t('editArticleHeading');
    els.articleSubmitBtn.textContent = t('saveChangesBtn');
    els.cancelEditBtn.hidden = false;
    applyFormInputLanguage();
    updateSubcategoryDatalist();
    els.articleForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function handleArticleSubmit(event) {
    event.preventDefault();
    if (!supabaseClient || !state.session) return;

    showFormFeedback('', '');

    const language = normalizeArticleLang(els.articleLanguage.value);
    const title = els.articleTitle.value.trim();
    const category_id = Number(els.articleCategory.value);
    const sub_category = els.articleSubcategory.value.trim() || null;
    const rawImageUrl = els.articleImage.value.trim();
    const content = els.articleContent.value.trim();

    if (!title || !content || category_id < 1 || category_id > 20) {
      showFormFeedback(t('articleActionFailed'), '');
      return;
    }

    if (rawImageUrl && !isSafeHttpUrl(rawImageUrl)) {
      showFormFeedback(t('invalidImageUrl'), '');
      return;
    }

    const payload = {
      language,
      title,
      category_id,
      sub_category,
      image_url: rawImageUrl || null,
      content,
    };

    const editingId = els.editArticleId.value.trim();
    els.articleSubmitBtn.disabled = true;
    els.articleSubmitBtn.textContent = t('savingBtn');

    try {
      if (editingId) {
        const { error } = await supabaseClient
          .from('articles')
          .update(payload)
          .eq('id', editingId);
        if (error) throw error;
        state.adminLang = language;
        resetArticleForm();
        showFormFeedback('', t('updateSuccess'));
      } else {
        const { error } = await supabaseClient
          .from('articles')
          .insert([payload]);
        if (error) throw error;
        state.adminLang = language;
        resetArticleForm();
        showFormFeedback('', t('publishSuccess'));
      }

      clearAllArticleCaches();
      await loadAdminArticles();
      renderAdmin();
    } catch {
      showFormFeedback(t('articleActionFailed'), '');
    } finally {
      els.articleSubmitBtn.disabled = false;
      els.articleSubmitBtn.textContent = els.editArticleId.value
        ? t('saveChangesBtn')
        : t('publishBtn');
    }
  }

  async function deleteArticle(id) {
    if (!supabaseClient || !state.session) return;
    showFormFeedback('', '');

    try {
      const { error } = await supabaseClient.from('articles').delete().eq('id', id);
      if (error) throw error;
      state.pendingDeleteId = null;
      if (els.editArticleId.value === id) resetArticleForm();
      clearAllArticleCaches();
      showFormFeedback('', t('deleteSuccess'));
      await loadAdminArticles();
    } catch {
      showFormFeedback(t('articleActionFailed'), '');
    }
  }

  /* ------------------------------------------------------------------------
     14. EVENT BINDINGS & BOOTSTRAP
     ------------------------------------------------------------------------ */
  function goHome(event) {
    if (event) event.preventDefault();
    state.selectedCategoryId = null;
    state.selectedSubcategory = null;
    state.activeArticleId = null;
    state.activeArticle = null;
    state.view = 'portal';
    updateHash(buildCurrentPortalHash());
    closeDrawer();
    loadPublicFeed({ forceRefresh: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function bindEvents() {
    attachImageFallback(els.emblemImg);
    attachImageFallback(els.heroImg);

    els.mobileMenuBtn.addEventListener('click', openDrawer);
    els.drawerCloseBtn.addEventListener('click', closeDrawer);
    els.drawerBackdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && els.sidebar.classList.contains('is-open')) {
        closeDrawer();
      }
    });

    els.sidebarHomeBtn.addEventListener('click', goHome);
    els.mobileHomeLink.addEventListener('click', goHome);
    els.emblemHomeLink.addEventListener('click', goHome);
    els.portalTitleLink.addEventListener('click', goHome);
    els.backToAllBtn.addEventListener('click', goHome);

    els.readerBackBtn.addEventListener('click', () => {
      state.view = 'portal';
      state.activeArticleId = null;
      state.activeArticle = null;
      updateHash(buildCurrentPortalHash());
      loadPublicFeed({ forceRefresh: false });
    });

    // Top UI language buttons:
    // am -> Amharic UI + strictly Amharic article feed (#am)
    // om -> Afaan Oromo UI + strictly Oromo article feed (#om)
    // en -> English UI only (keeps Amharic / Oromo article feeds separated)
    els.langButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.getAttribute('data-lang');
        if (nextLang !== 'am' && nextLang !== 'om' && nextLang !== 'en') return;

        state.lang = nextLang;
        saveLang(nextLang);

        if (nextLang === 'am' || nextLang === 'om') {
          const feedChanged = state.articleLang !== nextLang;
          state.articleLang = nextLang;
          state.adminLang = nextLang;
          if (feedChanged) {
            state.selectedSubcategory = null;
            state.activeArticleId = null;
            state.activeArticle = null;
            if (state.view === 'reader') state.view = 'portal';
          }
          if (state.view !== 'admin') {
            updateHash(buildCurrentPortalHash());
            loadPublicFeed({ forceRefresh: false });
          } else {
            renderAll();
            loadAdminArticles();
          }
          return;
        }

        // English UI only: keep active article feed untouched and strictly separated
        renderAll();
      });
    });

    // English UI mode segmented feed toggle (browse Amharic vs Afaan Oromo separately)
    els.enFeedButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const feedLang = normalizeArticleLang(btn.getAttribute('data-feed-lang'));
        if (state.articleLang === feedLang) return;
        state.articleLang = feedLang;
        state.selectedSubcategory = null;
        state.activeArticleId = null;
        state.activeArticle = null;
        loadPublicFeed({ forceRefresh: false });
      });
    });

    // Admin list language filter ('am' | 'om')
    els.adminLangButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextAdminLang = normalizeArticleLang(btn.getAttribute('data-admin-lang'));
        state.adminLang = nextAdminLang;
        state.pendingDeleteId = null;
        if (!els.editArticleId.value) {
          els.articleLanguage.value = nextAdminLang;
          applyFormInputLanguage();
        }
        renderAdmin();
        loadAdminArticles();
      });
    });

    window.addEventListener('hashchange', syncRouteFromHash);

    // Admin login
    els.adminLoginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!supabaseClient) return;

      els.loginError.hidden = true;
      els.loginError.textContent = '';
      els.loginSubmitBtn.disabled = true;
      els.loginSubmitBtn.textContent = t('signingInBtn');

      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: els.loginEmail.value.trim(),
          password: els.loginPassword.value,
        });
        if (error) throw error;
        state.session = data.session;
        els.loginPassword.value = '';
        els.articleLanguage.value = state.adminLang;
        renderAdmin();
        await loadAdminArticles();
      } catch {
        els.loginError.textContent = t('signInFailed');
        els.loginError.hidden = false;
      } finally {
        els.loginSubmitBtn.disabled = false;
        els.loginSubmitBtn.textContent = t('signInBtn');
      }
    });

    els.adminLogoutBtn.addEventListener('click', async () => {
      if (!supabaseClient) return;
      await supabaseClient.auth.signOut();
      state.session = null;
      state.adminArticles = [];
      state.pendingDeleteId = null;
      resetArticleForm();
      renderAdmin();
    });

    els.adminRefreshBtn.addEventListener('click', async () => {
      clearAllArticleCaches();
      await loadAdminArticles();
    });

    els.articleLanguage.addEventListener('change', () => {
      applyFormInputLanguage();
      updateSubcategoryDatalist();
    });

    els.articleCategory.addEventListener('change', updateSubcategoryDatalist);

    els.cancelEditBtn.addEventListener('click', () => {
      resetArticleForm();
      showFormFeedback('', '');
    });

    els.articleForm.addEventListener('submit', handleArticleSubmit);
  }

  async function bootstrap() {
    bindEvents();
    renderCategorySelectOptions();
    els.articleLanguage.value = state.adminLang;
    applyFormInputLanguage();

    if (supabaseClient) {
      const { data } = await supabaseClient.auth.getSession();
      state.session = data ? data.session : null;
      supabaseClient.auth.onAuthStateChange((_event, session) => {
        state.session = session;
        if (state.view === 'admin') {
          renderAdmin();
          if (session) loadAdminArticles();
        }
      });
    }

    await syncRouteFromHash();
  }

  bootstrap();
})();
