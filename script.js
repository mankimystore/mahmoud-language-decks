(() => {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.querySelector('#themeToggle');
  const themeLabel = themeButton?.querySelector('.theme-label');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const THEME_KEY = 'mahmoud-decks-theme-v2';

  // Dark is the first-visit default. Only this versioned preference is respected.
  let savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (_) {}
  const applyTheme = (theme) => {
    const dark = theme === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    themeButton?.setAttribute('aria-checked', String(dark));
    themeButton?.setAttribute('aria-label', dark ? 'الوضع الداكن مفعّل. التبديل إلى الوضع الفاتح' : 'الوضع الفاتح مفعّل. التبديل إلى الوضع الداكن');
    if (themeLabel) themeLabel.textContent = dark ? 'Light mode' : 'Dark mode';
    if (themeMeta) themeMeta.content = dark ? '#17191e' : '#f5f4ef';
  };
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');
  themeButton?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
  });

  // Count the library statistics up when the stats section enters the viewport.
  const statCounters = document.querySelectorAll('.stat-count');
  const formatStat = (value, format) => {
    if (format === 'compact' && value >= 1000) return Math.round(value / 1000) + 'K+';
    return String(value);
  };
  const animateStat = (element) => {
    if (element.dataset.counted === 'true') return;
    element.dataset.counted = 'true';
    const target = Number(element.dataset.count || 0);
    const format = element.dataset.format || 'plain';
    const isAutomatedOrCrawler = navigator.webdriver === true ||
      /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|twitterbot|whatsapp|telegrambot/i.test(navigator.userAgent);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || isAutomatedOrCrawler) {
      element.textContent = formatStat(target, format);
      return;
    }
    // Static HTML already contains the final value; only human visitors animate from zero.
    element.textContent = '0';
    const duration = 3200;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = formatStat(Math.round(target * eased), format);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const statsSection = document.querySelector('.stats');
  if (statsSection && statCounters.length) {
    if ('IntersectionObserver' in window) {
      const statsObserver = new IntersectionObserver((entries, observer) => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        statCounters.forEach(animateStat);
        observer.disconnect();
      }, { threshold: 0.35 });
      statsObserver.observe(statsSection);
    } else {
      statCounters.forEach(animateStat);
    }
  }

  // Reveal content as it enters the viewport; keep all content visible if unsupported.
  const motionTargets = document.querySelectorAll(
    '.section-head, .deck-card, .method > *, .about > *, .custom > *, .guide-card, .quiz-card, .cta > *'
  );
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('motion-ready');
    motionTargets.forEach((element) => element.classList.add('reveal-on-scroll'));
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    motionTargets.forEach((element) => revealObserver.observe(element));
  }


  // Demo records mirror the fields in the user's Anki card template.
  // They are illustrative examples, not imported from the shared deck file.
  const ankiDemoCards = {
    en:{deck:'American English · United States',cards:[
      {word:'Apple',translation:'تفاحة',meaning:'A round fruit with red, green, or yellow skin.',meaningTranslation:'فاكهة مستديرة ذات قشرة حمراء أو خضراء أو صفراء.',example:'I eat an apple every day.',exampleTranslation:'آكل تفاحة كل يوم.',image:'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=1200&q=85',imageFallback:'https://images.unsplash.com/photo-1565794104797-bdabb8e04ba6?auto=format&fit=crop&w=1200&q=85',imageAlt:'Real photograph of a fresh red apple',imageSource:'https://unsplash.com/photos/red-apple-fruit-I58f47LRQYM'},
      {word:'School bus',translation:'حافلة مدرسية',meaning:'A yellow bus that takes students to and from school.',meaningTranslation:'حافلة صفراء تنقل الطلاب من وإلى المدرسة.',example:'The school bus arrives at seven.',exampleTranslation:'تصل الحافلة المدرسية في الساعة السابعة.',image:'https://images.unsplash.com/photo-1714477136898-7db3f2088e1b?auto=format&fit=crop&w=1200&q=85',imageFallback:'https://images.unsplash.com/photo-1714477136898-7db3f2088e1b?auto=format&fit=crop&w=1200&q=85',imageAlt:'Real photograph of an American yellow school bus',imageSource:'https://unsplash.com/photos/a-yellow-school-bus-driving-down-a-city-street-7jnEJX3pQ5w'},
      {word:'Hamburger',translation:'هامبرجر',meaning:'A sandwich made with a cooked patty inside a bun.',meaningTranslation:'شطيرة تحتوي على قطعة لحم مطهية داخل خبز دائري.',example:'He ordered a hamburger and fries.',exampleTranslation:'طلب هامبرجر وبطاطس مقلية.',image:'https://images.unsplash.com/photo-1610970878459-a0e464d7592b?auto=format&fit=crop&w=1200&q=85',imageFallback:'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=1200&q=85',imageAlt:'Real photograph of an American-style hamburger',imageSource:'https://unsplash.com/photos/burger-with-lettuce-and-tomato-5ZR4DxAG3RQ'}
    ]},
    de:{deck:'Deutsch · Germany',cards:[
      {word:'Bratwurst',translation:'نقانق ألمانية مشوية',meaning:'A traditional German sausage, often grilled.',meaningTranslation:'نقانق ألمانية تقليدية، وغالبًا ما تكون مشوية.',example:'Bratwurst is popular at German markets.',exampleTranslation:'نقانق برات فورست مشهورة في الأسواق الألمانية.',image:'https://a.cdn-hotels.com/gdcs/production124/d128/075041f0-5e41-4aa0-aa8f-7bc74a6c15db.jpg',imageAlt:'German bratwurst served with sauerkraut and potatoes',imageSource:'https://www.hotels.com/go/germany/great-restaurants-nuremberg'},
      {word:'Brandenburger Tor',translation:'بوابة براندنبورغ في برلين',meaning:'A famous historic gate and symbol of Berlin.',meaningTranslation:'بوابة تاريخية شهيرة ورمز لمدينة برلين.',example:'Das Brandenburger Tor steht in Berlin.',exampleTranslation:'تقع بوابة براندنبورغ في برلين.',image:'https://www.reisroutes.nl/userfiles/fotos/brandenburger-tor_3094_xl.jpg',imageAlt:'Brandenburg Gate in Berlin',imageSource:'https://www.reisroutes.nl/blog/berlijn/bezienswaardigheden-berlijn/'},
      {word:'Schloss Neuschwanstein',translation:'قلعة نويشفانشتاين',meaning:'A famous fairytale-like castle in Bavaria.',meaningTranslation:'قلعة شهيرة في بافاريا تبدو كأنها من القصص الخيالية.',example:'Schloss Neuschwanstein liegt in Bayern.',exampleTranslation:'تقع قلعة نويشفانشتاين في بافاريا.',image:'https://www.sncf-connect.com/assets/styles/scale_max_width_961/public/media/2023-03/chateau-de-neuschwanstein-allemagne_0.jpg?itok=n732HQMv',imageAlt:'Neuschwanstein Castle in Bavaria',imageSource:'https://www.sncf-connect.com/fr-ch/article/top-10-des-plus-beaux-chateaux-d-allemagne'}
    ]},
    fr:{deck:'Français · France',cards:[
      {word:'Tour Eiffel',translation:'برج إيفل',meaning:'The famous iron tower in Paris.',meaningTranslation:'البرج الحديدي الشهير في باريس.',example:'La tour Eiffel se trouve à Paris.',exampleTranslation:'يقع برج إيفل في باريس.',image:'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/Eiffel_Tower_from_Champ-de-Mars_by_Thomas_Depenbusch.jpg/960px-Eiffel_Tower_from_Champ-de-Mars_by_Thomas_Depenbusch.jpg',imageAlt:'The Eiffel Tower in Paris',imageSource:'https://commons.wikimedia.org/wiki/File:Eiffel_Tower_from_Champ-de-Mars_by_Thomas_Depenbusch.jpg'},
      {word:'Croissant',translation:'كرواسون',meaning:'A buttery, crescent-shaped French pastry.',meaningTranslation:'معجنات فرنسية هلالية الشكل وغنية بالزبدة.',example:'Je mange un croissant au petit-déjeuner.',exampleTranslation:'أتناول كرواسون في الإفطار.',image:'https://www.recettes.com/wp-content/uploads/2025/05/croissant-au-beurre-2048x1454.jpg',imageAlt:'A traditional French butter croissant',imageSource:'https://www.recettes.com/recettes/recette-croissant-au-beurre-traditionnel/'},
      {word:'Musée du Louvre',translation:'متحف اللوفر',meaning:'One of the best-known art museums in Paris.',meaningTranslation:'أحد أشهر متاحف الفن في باريس.',example:'Le musée du Louvre est à Paris.',exampleTranslation:'يقع متحف اللوفر في باريس.',image:'https://img1.advisor.travel/fs1600x1200px-Louvre_Pyramid_30.jpg',imageAlt:'The Louvre pyramid in Paris',imageSource:'https://en.advisor.travel/poi/Louvre-Pyramid-128'}
    ]},
    it:{deck:'Italiano · Italy',cards:[
      {word:'Pizza',translation:'بيتزا',meaning:'A famous Italian dish made with dough, tomato and cheese.',meaningTranslation:'أكلة إيطالية شهيرة من العجين والطماطم والجبن.',example:'La pizza è famosa in tutto il mondo.',exampleTranslation:'البيتزا مشهورة في جميع أنحاء العالم.',image:'https://assets.thegreat.pizza/images/2022/01/FFD98018-E1FE-4473-86BE-5E7573BC0E4A-1080x1080.jpeg?h=1080&w=1080',imageAlt:'A classic Italian margherita pizza',imageSource:'https://thegreat.pizza/recensioni/le-migliori-pizzerie-a-due-passi-dalla-stazione-centrale-di-napoli/'},
      {word:'Colosseo',translation:'الكولوسيوم في روما',meaning:'The ancient amphitheatre in the city of Rome.',meaningTranslation:'مدرج روماني أثري في مدينة روما.',example:'Il Colosseo si trova a Roma.',exampleTranslation:'يقع الكولوسيوم في روما.',image:'https://cdn-imgix.headout.com/media/images/59d4ef22d864fbdb71574fe03f538195-7148-Rome-EntrytoColosseum-PalatineHill-RomanForum-17.jpg',imageAlt:'The Colosseum in Rome',imageSource:'https://www.tickets-rome.com/fr/colosseum/inside-colosseum/'},
      {word:'Torre di Pisa',translation:'برج بيزا المائل',meaning:'The famous leaning bell tower in Pisa.',meaningTranslation:'برج الأجراس الشهير المائل في مدينة بيزا.',example:'La Torre di Pisa è molto famosa.',exampleTranslation:'برج بيزا مشهور جدًا.',image:'https://upload.wikimedia.org/wikipedia/commons/c/c1/Pisa_-_Campo_Santo_-_Campanile_1_-_2005-08-08_10-15_4638.JPG',imageAlt:'The Leaning Tower of Pisa',imageSource:'https://commons.wikimedia.org/wiki/File:Pisa_-_Campo_Santo_-_Campanile_1_-_2005-08-08_10-15_4638.JPG'}
    ]},
    zh:{deck:'中文 · China',cards:[
      {word:'长城',pronunciation:'Chángchéng',translation:'سور الصين العظيم',meaning:'The famous historic wall that crosses northern China.',meaningTranslation:'السور التاريخي الشهير الذي يمتد عبر شمال الصين.',example:'长城是中国著名的古迹。',exampleTranslation:'سور الصين العظيم معلم تاريخي مشهور في الصين.',image:'https://plus-one.ru/files/news/2023/04/17056-rss.jpg',imageAlt:'The Great Wall of China across green mountains',imageSource:'https://plus-one.ru/news/2023/04/27/kitay-postroil-sistemu-krasnoy-linii-dlya-zashchity-prirody-na-30-svoey-territorii'},
      {word:'北京烤鸭',pronunciation:'Běijīng kǎoyā',translation:'بط بكين المشوي',meaning:'A famous roasted duck dish from Beijing.',meaningTranslation:'طبق بط مشوي شهير من مدينة بكين.',example:'北京烤鸭是北京的名菜。',exampleTranslation:'بط بكين المشوي من أشهر أطباق بكين.',image:'https://german.beijing.gov.cn/consuminginbeijing/onedayinbeijing/abiteofbeijing/updatesofabiteofbeijing/202504/W020250430507417440458.jpg',imageAlt:'Peking duck served with pancakes and vegetables',imageSource:'https://german.beijing.gov.cn/consuminginbeijing/onedayinbeijing/abiteofbeijing/updatesofabiteofbeijing/202504/t20250430_4079069.html'},
      {word:'大熊猫',pronunciation:'Dà xióngmāo',translation:'الباندا العملاقة',meaning:'The black-and-white bear native to China.',meaningTranslation:'الدب الأبيض والأسود الذي موطنه الأصلي الصين.',example:'大熊猫生活在中国。',exampleTranslation:'يعيش الباندا العملاق في الصين.',image:'https://i.natgeofe.com/n/9a9b7ab4-df80-4eae-a58a-92990ef4a2c2/95379.jpg',imageAlt:'A giant panda in a misty forest',imageSource:'https://www.nationalgeographic.com/photography/article/photo-of-the-day-best-of-august'}
    ]},
    ja:{deck:'日本語 · Japan',cards:[
      {word:'寿司',pronunciation:'sushi',translation:'سوشي',meaning:'A famous Japanese dish made with vinegared rice.',meaningTranslation:'أكلة يابانية شهيرة تُحضّر من الأرز المتبّل بالخل.',example:'寿司は日本の有名な料理です。',exampleTranslation:'السوشي أكلة يابانية مشهورة.',image:'https://bizweb.dktcdn.net/100/474/559/files/sushi-mon-an-quoc-dan-cua-nguoi-nhat-2-0e59dde6-1e17-4f76-8bda-bbe955d7c77f.jpg?v=1676000828399',imageAlt:'An assortment of Japanese sushi',imageSource:'https://vietchilltravel.com.vn/am-thuc-nhat-ban-top-15-mon-dac-san'},
      {word:'富士山',pronunciation:'Fujisan',translation:'جبل فوجي',meaning:'Japan’s famous volcanic mountain.',meaningTranslation:'الجبل البركاني الشهير في اليابان.',example:'富士山は日本で有名です。',exampleTranslation:'جبل فوجي مشهور في اليابان.',image:'https://i0.wp.com/aglobewelltravelled.com/wp-content/uploads/2025/06/Mt-Fuji-from-Kawaguchiko.jpg?fit=2200%2C1467&ssl=1',imageAlt:'Snow-capped Mount Fuji in Japan',imageSource:'https://aglobewelltravelled.com/2025/08/22/how-to-see-mt-fuji-from-tokyo/'},
      {word:'渋谷スクランブル交差点',pronunciation:'Shibuya sukuranburu kōsaten',translation:'تقاطع شيبويا الشهير في طوكيو',meaning:'The famous pedestrian crossing in Tokyo.',meaningTranslation:'ممر المشاة الشهير في مدينة طوكيو.',example:'渋谷の交差点はとても有名です。',exampleTranslation:'تقاطع شيبويا مشهور جدًا.',image:'https://www.datocms-assets.com/101439/1759150039-shibuya-crossing.jpg?dpr=0.75&fit=crop&fm=webp&h=920&w=1200',imageAlt:'Crowds crossing Shibuya Crossing in Tokyo',imageSource:'https://www.triptojapan.com/blog/japan-in-2026-new-tourist-rules-you-need-to-know-before-visiting'}
    ]},
    he:{deck:'עברית · Landmarks & food',cards:[
      {word:'כיפת הסלע',pronunciation:'Kippat ha-Sela',translation:'قبة الصخرة في القدس',meaning:'The golden-domed shrine in Jerusalem’s Old City.',meaningTranslation:'المبنى ذو القبة الذهبية في البلدة القديمة بالقدس.',example:'כיפת הסלע נמצאת בירושלים.',exampleTranslation:'تقع قبة الصخرة في القدس.',image:'https://st3.depositphotos.com/1915353/35932/i/450/depositphotos_359327192-stock-photo-dome-of-the-rock-temple.jpg',imageAlt:'The Dome of the Rock in Jerusalem',imageSource:'https://depositphotos.com/gr/photo/jerusalem-omar-mosque-141368602.html'},
      {word:'ים המלח',pronunciation:'Yam ha-Melaḥ',translation:'البحر الميت',meaning:'A very salty lake in the Jordan Rift Valley.',meaningTranslation:'بحيرة شديدة الملوحة في غور الأردن.',example:'ים המלח ידוע במים המלוחים שלו.',exampleTranslation:'يشتهر البحر الميت بمياهه شديدة الملوحة.',image:'https://www.sawadee.nl/media/ds0hih0j/main_shutterstock_457499104_dode_zee_israel.jpg?v=1dcc7ebbd998870&width=1024',imageAlt:'The Dead Sea and its salt-covered shoreline',imageSource:'https://www.sawadee.nl/groepsrondreizen/midden-oosten-en-noord-afrika/israel/joi-rondreis-israel-en-jordanie/'},
      {word:'פלאפל',pronunciation:'Falafel',translation:'فلافل',meaning:'Fried balls or patties made mainly from chickpeas or fava beans.',meaningTranslation:'كرات أو أقراص مقلية تُحضّر أساسًا من الحمص أو الفول.',example:'אני אוהב לאכול פלאפל בפיתה.',exampleTranslation:'أحب تناول الفلافل في خبز البيتا.',image:'https://static.wixstatic.com/media/79d34e_9b0419203f1448eea66f018acca30a33~mv2.jpg/v1/fill/w_560%2Ch_560%2Cal_c%2Cq_80%2Cusm_0.66_1.00_0.01%2Cenc_auto/79d34e_9b0419203f1448eea66f018acca30a33~mv2.jpg',imageAlt:'Falafel stuffed in pita bread',imageSource:'https://www.yossefslaffamilia.com/our-food?menu=yossefs-menu'}
    ]},
    es:{deck:'Español · Spain',cards:[
      {word:'Paella',translation:'باييّا · طبق أرز إسباني',meaning:'A famous rice dish from Valencia, Spain.',meaningTranslation:'طبق أرز إسباني شهير من منطقة فالنسيا.',example:'La paella es un plato típico de Valencia.',exampleTranslation:'الباييّا طبق تقليدي مشهور في فالنسيا.',image:'https://www.ciee.org/sites/default/files/styles/960w/public/blog/2019-12/paella_gettyimages-510244381.jpg?itok=RYcSgowm',imageAlt:'Spanish seafood paella with rice and shellfish',imageSource:'https://www.ciee.org/go-abroad/college-study-abroad/blog/eat-drink-explore-barcelona'},
      {word:'Sagrada Familia',translation:'كنيسة ساغرادا فاميليا في برشلونة',meaning:'The famous basilica designed by Antoni Gaudí.',meaningTranslation:'الكنيسة الشهيرة التي صممها أنطوني غاودي.',example:'La Sagrada Familia está en Barcelona.',exampleTranslation:'تقع ساغرادا فاميليا في برشلونة.',image:'https://www.espanafascinante.com/media/espanafascinante/images/2018/07/05/20180705094139241570.jpg',imageAlt:'The Sagrada Familia basilica in Barcelona',imageSource:'https://www.espanafascinante.com/articulo/lugares/las-catedrales-mas-espectaculares-de-espana/20200211114335273605.html'},
      {word:'Flamenco',translation:'فلامنكو · رقصة إسبانية تقليدية',meaning:'A traditional Spanish music and dance style from Andalusia.',meaningTranslation:'فن موسيقي ورقص إسباني تقليدي من الأندلس.',example:'El flamenco es muy popular en Andalucía.',exampleTranslation:'الفلامنكو مشهور جدًا في الأندلس.',image:'https://media.traveldepartment.co.uk/image/upload/g_auto%2Cf_auto%2Cq_auto%3Abest%2Cc_fill%2Cw_960%2Ch_636/v1748443449/Woman_dancing_flamenco_in_a_square_in_Seville_01317c0f0b',imageAlt:'A flamenco dancer in Seville, Spain',imageSource:'https://www.traveldepartment.co.uk/holiday/seville-city-break'}
    ]},
    tr:{deck:'Türkçe · Turkey',cards:[
      {word:'Döner kebap',pronunciation:'döner kebap',translation:'دونر كباب',meaning:'A popular Turkish dish made with seasoned meat cooked on a vertical spit.',meaningTranslation:'طبق تركي شهير من اللحم المتبّل والمطهو على سيخ رأسي دوّار.',example:'Döner kebap Türkiye’de çok sevilir.',exampleTranslation:'الدونر كباب محبوب جدًا في تركيا.',image:'https://menu.myqrcodemenu.com/files/products/a9400bbd-bfa8-41a6-8a44-424183e309f9.jpeg',imageAlt:'A Turkish doner kebab wrap',imageSource:'https://menu.myqrcodemenu.com/menu/ankara-sofrasi-ff6a22/en/categories/ee221e05-1c46-49ed-b735-4bcbc4d93ad5'},
      {word:'Türk çayı',pronunciation:'Türk çayı',translation:'الشاي التركي',meaning:'Strong black tea traditionally served in a small tulip-shaped glass.',meaningTranslation:'شاي أسود مركز يُقدّم عادة في كأس صغير على شكل زهرة التوليب.',example:'Türk çayı küçük bardaklarda servis edilir.',exampleTranslation:'يُقدّم الشاي التركي في أكواب صغيرة.',image:'https://images.prod.bumorca.cloud.fcse.io/PHPbE1WB3Vaq4vuSu6wIZjghoFs%3D/989x653/d13d0f5of5vzfo.cloudfront.net%2Fimages%2Fproducts%2F8a0092ff9a0f091e019a10a7ccec042c%2Flarge_8a0092ff95a76ebc0195a8d0352709ae-Tuerkei-Istanbul-Tee-.jpg',imageAlt:'Turkish tea served in a tulip-shaped glass',imageSource:'https://www.aldi-reisen.de/reisen/tuerkei-kultur-natur-und-straende-im-orient-erleben'},
      {word:'Sultanahmet Camii',translation:'جامع السلطان أحمد · الجامع الأزرق',meaning:'The famous Ottoman mosque in Istanbul.',meaningTranslation:'المسجد العثماني الشهير في إسطنبول.',example:'Sultanahmet Camii İstanbul’dadır.',exampleTranslation:'يقع جامع السلطان أحمد في إسطنبول.',image:'https://leger.imgix.net/Destinations/Turkey_D37/Istanbul_P433/BlueMosque_P646/blue-mosque-453.jpg?auto=compress&crop=edges&fit=crop&h=1080&w=1080',imageAlt:'The Blue Mosque in Istanbul',imageSource:'https://www.stitchtopia.co.uk/holiday/textiles-traditional-crafts-of-turkey'}
    ]}
  };

  const ankiFront = document.querySelector('#ankiFront');
  const ankiBack = document.querySelector('#ankiBack');
  const ankiInput = document.querySelector('#answerInput');
  const ankiResult = document.querySelector('#result');
  const ankiSubmit = document.querySelector('#ankiSubmit');
  const ankiFrontWord = document.querySelector('#ankiFrontWord');
  const ankiPronunciation = document.querySelector('#ankiPronunciation');
  const ankiBackWord = document.querySelector('#ankiBackWord');
  const ankiTranslation = document.querySelector('#ankiTranslation');
  const ankiMeaning = document.querySelector('#meaningText');
  const ankiMeaningTranslation = document.querySelector('#meaningTranslation');
  const ankiExample = document.querySelector('#exampleText');
  const ankiExampleTranslation = document.querySelector('#exampleTranslation');
  const ankiImageSection = document.querySelector('#ankiImageSection');
  const ankiImage = document.querySelector('#ankiImage');
  const ankiImageCredit = document.querySelector('#ankiImageCredit');

  const ankiOptionalTest = document.querySelector('#ankiOptionalTest');
  const ankiToggleTest = document.querySelector('#ankiToggleTest');
  const ankiCardCount = document.querySelector('#ankiCardCount');
  const ankiReviewState = document.querySelector('#ankiReviewState');
  const ankiReviewActions = document.querySelector('#ankiReviewActions');
  const ankiFinished = document.querySelector('#ankiFinished');
  let ankiQueue = [];
  let ankiPosition = 0;
  let ankiSubmitted = false;
  let ankiCompleted = 0;
  const ankiLanguageSelect = document.querySelector('#ankiLanguageSelect');
  const ankiDeckLabel = document.querySelector('#ankiDeckLabel');

  const appendCompareSpan = (parent, className, value) => {
    const span = document.createElement('span');
    span.className = className;
    span.textContent = value;
    parent.append(span);
  };

  // Character-by-character comparison with the same green/red/orange/blue
  // feedback used in the supplied template, without inserting user input as HTML.
  const colorCompare = (user, correct, parent) => {
    let i = 0;
    let j = 0;
    while (i < user.length || j < correct.length) {
      const u = user[i] || '';
      const c = correct[j] || '';
      if (u && c && u.toLocaleLowerCase() === c.toLocaleLowerCase()) {
        appendCompareSpan(parent, 'ok', u);
        i++; j++;
      } else if (u && correct[j + 1] && u.toLocaleLowerCase() === correct[j + 1].toLocaleLowerCase()) {
        appendCompareSpan(parent, 'missing', '_');
        j++;
      } else if (user[i + 1] && c && user[i + 1].toLocaleLowerCase() === c.toLocaleLowerCase()) {
        appendCompareSpan(parent, 'extra', u);
        i++;
      } else if (u && c) {
        appendCompareSpan(parent, 'wrong', u);
        i++; j++;
      } else if (u) {
        appendCompareSpan(parent, 'extra', u);
        i++;
      } else {
        appendCompareSpan(parent, 'missing', '_');
        j++;
      }
    }
  };

  const clearAnkiResult = () => { if (ankiResult) ankiResult.replaceChildren(); };

  const resetAnkiFront = () => {
    ankiSubmitted = false;
    if (ankiFront) ankiFront.hidden = false;
    if (ankiBack) ankiBack.hidden = true;
    if (ankiInput) { ankiInput.value = ''; ankiInput.disabled = false; }
    if (ankiSubmit) { ankiSubmit.hidden = false; ankiSubmit.textContent = 'تحقّق من الإجابة ↵'; }
    if (ankiOptionalTest) ankiOptionalTest.hidden = true;
    if (ankiToggleTest) { ankiToggleTest.textContent = 'اختبر نفسك (اختياري)'; ankiToggleTest.setAttribute('aria-expanded','false'); }
    clearAnkiResult();
    ankiReviewActions?.removeAttribute('hidden');
    ankiFinished?.setAttribute('hidden','');
    if (ankiReviewState) ankiReviewState.textContent = 'NEW · DEMO';

  };

  const highlightTargetWord = (text, target) => {
    const fragment = document.createDocumentFragment();
    const safeTarget = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matcher = new RegExp(safeTarget, 'ig');
    let lastIndex = 0;
    let match;
    while ((match = matcher.exec(text)) !== null) {
      fragment.append(document.createTextNode(text.slice(lastIndex, match.index)));
      const mark = document.createElement('span');
      mark.className = 'highlightWord';
      mark.textContent = match[0];
      fragment.append(mark);
      lastIndex = match.index + match[0].length;
      if (!match[0].length) matcher.lastIndex++;
    }
    fragment.append(document.createTextNode(text.slice(lastIndex)));
    return fragment;
  };

  const showAnkiBack = () => {
    const card = ankiQueue[0];
    if (!card) return;
    ankiSubmitted = true;
    if (ankiFront) ankiFront.hidden = true;
    if (ankiBack) ankiBack.hidden = false;
    if (ankiFrontWord) ankiFrontWord.textContent = card.word;
    if (ankiBackWord) ankiBackWord.textContent = card.word;
    if (ankiPronunciation) { ankiPronunciation.textContent = card.pronunciation || ''; ankiPronunciation.hidden = !card.pronunciation; }
    if (ankiTranslation) ankiTranslation.textContent = card.translation;
    if (ankiMeaning) ankiMeaning.textContent = card.meaning;
    if (ankiMeaningTranslation) {
      ankiMeaningTranslation.textContent = card.meaningTranslation;
      ankiMeaningTranslation.hidden = true;
    }
    if (ankiExample) ankiExample.replaceChildren(highlightTargetWord(card.example, card.word));
    if (ankiExample) ankiExample.dir = /[\\u0590-\\u05FF]/.test(card.example) ? 'rtl' : 'ltr';
    if (ankiExampleTranslation) {
      ankiExampleTranslation.textContent = card.exampleTranslation;
      ankiExampleTranslation.hidden = true;
    }
    if (ankiImageSection && ankiImage) {
      ankiImageSection.hidden = !card.image;
      ankiImage.hidden = false;
      ankiImage.style.display = 'block';
      ankiImage.dataset.fallbackUsed = '';
      ankiImage.alt = card.imageAlt || card.word;
      ankiImage.onerror = () => {
        if (card.imageFallback && ankiImage.dataset.fallbackUsed !== 'yes') {
          ankiImage.dataset.fallbackUsed = 'yes';
          ankiImage.src = card.imageFallback;
          return;
        }
        ankiImage.hidden = true;
        const note = ankiImageSection.querySelector('.anki-image-local-note');
        if (note) note.textContent = 'تعذّر تحميل الصورة من مصدرها.';
      };
      ankiImage.onload = () => {
        ankiImage.hidden = false;
        const note = ankiImageSection.querySelector('.anki-image-local-note');
        if (note) note.textContent = 'صورة فوتوغرافية';
      };
      ankiImage.src = card.image;
      if (ankiImageCredit) {
        ankiImageCredit.href = card.imageSource || card.image;
        ankiImageCredit.hidden = !card.imageSource;
      }
    }
    document.querySelector('#meaningToggle')?.setAttribute('aria-expanded','false');
    document.querySelector('#exampleToggle')?.setAttribute('aria-expanded','false');
    document.querySelector('#meaningToggle')?.replaceChildren(document.createTextNode('🌐'));
    document.querySelector('#exampleToggle')?.replaceChildren(document.createTextNode('🌐'));
    if (ankiReviewState) ankiReviewState.textContent = 'ANSWER · DEMO';
    ankiBack.scrollIntoView({behavior:root.dataset.theme==='dark'?'smooth':'smooth',block:'nearest'});
  };

  const submitAnkiAnswer = () => {
    if (ankiSubmitted) { showAnkiBack(); return; }
    const card = ankiQueue[0];
    if (!card || !ankiInput || !ankiResult) return;
    const userAnswer = ankiInput.value.trim();
    if (!userAnswer) {
      ankiResult.textContent = 'اكتب إجابتك أولًا، ثم اضغط Enter.';
      ankiInput.focus();
      return;
    }
    clearAnkiResult();
    if (userAnswer.toLocaleLowerCase() === card.word.toLocaleLowerCase()) {
      const correct = document.createElement('div');
      correct.className = 'correct';
      correct.textContent = '✔ Perfect';
      ankiResult.append(correct);
    } else {
      const compare = document.createElement('div');
      compare.className = 'compare';
      const typed = document.createElement('div');
      const answerDirection = /[\u0590-\u05FF]/.test(card.word) ? 'rtl' : 'ltr';
      typed.dir = answerDirection;
      colorCompare(userAnswer, card.word, typed);
      const answer = document.createElement('div');
      answer.className = 'answer';
      answer.dir = answerDirection;
      answer.textContent = card.word;
      compare.append(typed, answer);
      ankiResult.append(compare);
    }
    ankiSubmitted = true;
    ankiInput.select();
    if (ankiSubmit) ankiSubmit.textContent = 'عرض الوجه الخلفي ↵';
    if (ankiReviewState) ankiReviewState.textContent = 'CHECKED · DEMO';
  };

  const renderAnkiCard = () => {
    const card = ankiQueue[0];
    if (!card) {
      if (ankiFront) ankiFront.hidden = true;
      if (ankiBack) ankiBack.hidden = true;
      if (ankiFinished) ankiFinished.hidden = false;
      if (ankiCardCount) ankiCardCount.textContent = '3 / 3 completed';
      if (ankiReviewState) ankiReviewState.textContent = 'ROUND FINISHED';
      return;
    }
    if (ankiFinished) ankiFinished.hidden = true;
    if (ankiFrontWord) ankiFrontWord.textContent = card.word;
    if (ankiBackWord) ankiBackWord.textContent = card.word;
    if (ankiPronunciation) { ankiPronunciation.textContent = card.pronunciation || ''; ankiPronunciation.hidden = !card.pronunciation; }
    if (ankiInput) ankiInput.dir = /[\u0590-\u05FF]/.test(card.word) ? 'rtl' : 'ltr';
    if (ankiCardCount) ankiCardCount.textContent = 'Card ' + Math.min(ankiCompleted + 1, 3) + ' / 3';
    resetAnkiFront();
  };

  // Preload and decode the small demo set before the user flips cards.
  // This avoids a visible 1–2 second image wait between cards.
  const ankiImageCache = new Map();
  const warmAnkiImage = (url) => {
    if (!url || ankiImageCache.has(url)) return ankiImageCache.get(url);
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = 'high';
    image.src = url;
    const ready = typeof image.decode === 'function'
      ? image.decode().catch(() => image)
      : new Promise((resolve) => {
          image.onload = () => resolve(image);
          image.onerror = () => resolve(image);
        });
    ankiImageCache.set(url, ready);
    return ready;
  };
  const warmAnkiQueue = (cards) => {
    cards.forEach((card) => {
      warmAnkiImage(card.image);
      warmAnkiImage(card.imageFallback);
    });
  };

  const restartAnkiDemo = () => {
    const language = ankiDemoCards[ankiLanguageSelect?.value] ? ankiLanguageSelect.value : 'en';
    ankiQueue = ankiDemoCards[language].cards.map((card,index) => ({
      ...card,
      index,
      imageAlt:card.imageAlt || card.word
    }));
    ankiPosition = 0;
    ankiCompleted = 0;
    warmAnkiQueue(ankiQueue);
    if (ankiDeckLabel) ankiDeckLabel.textContent = ankiDemoCards[language].deck;
    if (ankiCardCount) ankiCardCount.textContent = 'Card 1 / ' + ankiQueue.length;
    renderAnkiCard();
  };

  ankiToggleTest?.addEventListener('click', () => {
    if (!ankiOptionalTest) return;
    ankiOptionalTest.hidden = !ankiOptionalTest.hidden;
    const expanded = !ankiOptionalTest.hidden;
    ankiToggleTest.setAttribute('aria-expanded',String(expanded));
    ankiToggleTest.textContent = expanded ? 'إخفاء الاختبار الاختياري' : 'اختبر نفسك (اختياري)';
    if (expanded) ankiInput?.focus();
  });
  document.querySelector('#ankiSkipTest')?.addEventListener('click',showAnkiBack);
  document.querySelector('#ankiSkipFromTest')?.addEventListener('click',showAnkiBack);
  ankiSubmit?.addEventListener('click', submitAnkiAnswer);
  ankiInput?.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (ankiSubmitted) { showAnkiBack(); }
    else { submitAnkiAnswer(); if (ankiSubmitted) ankiInput.select(); }
  });

  const bindTranslationToggle = (buttonId, boxId) => {
    const button = document.querySelector('#' + buttonId);
    const box = document.querySelector('#' + boxId);
    button?.addEventListener('click', () => {
      if (!box) return;
      const show = box.hidden;
      box.hidden = !show;
      button.textContent = show ? '×' : '🌐';
      button.setAttribute('aria-expanded',String(show));
      button.setAttribute('aria-label',show?'إخفاء الترجمة':'إظهار الترجمة العربية');
    });
  };
  bindTranslationToggle('meaningToggle','meaningTranslation');
  bindTranslationToggle('exampleToggle','exampleTranslation');

  const ankiDemoShell = document.querySelector('.anki-phone-shell');
  document.querySelectorAll('[data-anki-rating]').forEach((button) => {
    button.addEventListener('click', () => {
      // Keep the simulator at the same viewport position when a tall answer
      // is replaced by the shorter front of the next card.
      const shellTopBefore = ankiDemoShell?.getBoundingClientRect().top ?? null;
      const current = ankiQueue.shift();
      if (!current) return;
      if (button.dataset.ankiRating === 'again') ankiQueue.push(current);
      else ankiCompleted++;
      ankiPosition++;
      renderAnkiCard();
      if (shellTopBefore !== null) {
        requestAnimationFrame(() => {
          const shellTopAfter = ankiDemoShell.getBoundingClientRect().top;
          const shift = shellTopAfter - shellTopBefore;
          if (Math.abs(shift) > 1) window.scrollBy({top:shift,left:0,behavior:'instant'});
        });
      }
    });
  });


  document.querySelector('#ankiRestart')?.addEventListener('click',restartAnkiDemo);
  ankiLanguageSelect?.addEventListener('change',restartAnkiDemo);
  restartAnkiDemo();

  // Switch platform-specific installation instructions accessibly.
  const deviceTabs=[...document.querySelectorAll('.device-tab')];
  const devicePanels=[...document.querySelectorAll('[data-device-panel]')];
  deviceTabs.forEach((tab,index) => {
    tab.addEventListener('click',() => {
      const target=tab.dataset.device;
      deviceTabs.forEach((item) => {
        const selected=item===tab;
        item.classList.toggle('active',selected);
        item.setAttribute('aria-selected',String(selected));
        item.tabIndex=selected?0:-1;
      });
      devicePanels.forEach((panel) => { panel.hidden=panel.dataset.devicePanel!==target; });
    });
    tab.addEventListener('keydown',(event) => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      let next=index;
      if (event.key==='Home') next=0;
      else if (event.key==='End') next=deviceTabs.length-1;
      else next=(index+(event.key==='ArrowRight'?1:-1)+deviceTabs.length)%deviceTabs.length;
      deviceTabs[next].focus();
      deviceTabs[next].click();
    });
    tab.tabIndex=index===0?0:-1;
  });

  const demoFlip = document.querySelector('#demoFlip');
  const flipHint = document.querySelector('#flipHint');
  demoFlip?.addEventListener('click', () => {
    const flipped = demoFlip.classList.toggle('is-flipped');
    demoFlip.setAttribute('aria-pressed', String(flipped));
    demoFlip.setAttribute('aria-label', flipped ? 'البطاقة مقلوبة. اضغط للعودة إلى السؤال' : 'اقلب البطاقة لإظهار الإجابة');
    if (flipHint) flipHint.textContent = flipped ? 'ظهرت الإجابة. حاول تذكّرها قبل العودة إلى السؤال.' : 'اضغط على البطاقة لإظهار الإجابة، ثم اضغط مرة أخرى للعودة.';
  });

  const quizSelect = document.querySelector('#quizLanguage');
  const quizResult = document.querySelector('#quizResult');
  const quizLink = document.querySelector('#quizLink');
  const deckUrls = {
    '1115481770':'https://ankiweb.net/shared/info/1115481770',
    '57267425':'https://ankiweb.net/shared/info/57267425',
    '803145688':'https://ankiweb.net/shared/info/803145688',
    '1751612886':'https://ankiweb.net/shared/info/1751612886',
    '2045023921':'https://ankiweb.net/shared/info/2045023921',
    '1703948842':'https://ankiweb.net/shared/info/1703948842',
    '405197750':'https://ankiweb.net/shared/info/405197750',
    '313064593':'https://ankiweb.net/shared/info/313064593',
    '8485821':'https://ankiweb.net/shared/info/8485821'
  };
  quizSelect?.addEventListener('change', () => {
    const id = quizSelect.value;
    const option = quizSelect.selectedOptions[0];
    if (!id || !deckUrls[id]) {
      if (quizResult) quizResult.textContent = 'ستظهر الرزمة المناسبة هنا بعد اختيار اللغة.';
      if (quizLink) quizLink.hidden = true;
      return;
    }
    if (quizResult) quizResult.textContent = 'الرزمة المقترحة: ' + option.textContent + '.';
    if (quizLink) { quizLink.href = deckUrls[id]; quizLink.hidden = false; }
  });

  const carousel = document.querySelector('.deck-carousel');
  const cardsContainer = document.querySelector('#deckCards');
  const cloneContainer = document.querySelector('#deckClones');
  const allCards = [...cardsContainer.querySelectorAll('.deck-card')];
  let visibleDeckOrder = [...allCards];
  const filterButtons = [...document.querySelectorAll('.filter')];
  const deckSearchInput = document.querySelector('#deckSearch');
  const deckSortSelect = document.querySelector('#deckSort');
  const deckResults = document.querySelector('#deckResults');
  const deckEmptyState = document.querySelector('#deckEmptyState');
  let activeFilter = 'all';

  const normalizeCatalogText = (value) => String(value || '')
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g,'')
    .replace(/\s+/g,' ')
    .trim();

  const rebuildClones = () => {
    cloneContainer.replaceChildren(...visibleDeckOrder.filter((card) => !card.hidden).map((card) => {
      const clone = card.cloneNode(true);
      clone.classList.add('deck-card-clone');
      clone.setAttribute('aria-hidden','true');
      clone.querySelectorAll('a,button').forEach((el) => {
        el.tabIndex = -1;
        el.setAttribute('aria-hidden','true');
      });
      return clone;
    }));
  };

  const updateDepth = () => {
    if (!carousel) return;
    const center = carousel.scrollLeft + carousel.clientWidth / 2;
    const radius = Math.max(1,carousel.clientWidth * .78);
    carousel.querySelectorAll('.deck-card').forEach((card) => {
      if (card.hidden) return;
      const cardRect = card.getBoundingClientRect();
      const carouselRect = carousel.getBoundingClientRect();
      const cardCenter = cardRect.left - carouselRect.left + carousel.scrollLeft + cardRect.width / 2;
      const distance = Math.min(1, Math.abs(cardCenter - center) / radius);
      const scale = 1 - distance * .19;
      const rotate = (cardCenter < center ? 1 : -1) * distance * 13;
      const depth = -distance * 115;
      card.style.transform = `perspective(1100px) translateZ(${depth}px) rotateY(${rotate}deg) scale(${scale})`;
      card.style.opacity = String(1 - distance * .28);
      card.style.zIndex = String(Math.round((1 - distance) * 10));
    });
  };

  const applyCatalog = () => {
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === activeFilter;
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });

    const query = normalizeCatalogText(deckSearchInput?.value || '');
    const sortMode = deckSortSelect?.value || 'downloads';
    const orderedCards = [...allCards].sort((a,b) => {
      if (sortMode === 'name') {
        const aName = normalizeCatalogText(a.querySelector('h3')?.textContent);
        const bName = normalizeCatalogText(b.querySelector('h3')?.textContent);
        return aName.localeCompare(bName);
      }
      return Number(b.dataset.downloads || 0) - Number(a.dataset.downloads || 0);
    });

    orderedCards.forEach((card) => cardsContainer.append(card));
    let visibleCount = 0;
    allCards.forEach((card) => {
      const groups = (card.dataset.group || '').split(/\s+/);
      const categoryMatch = activeFilter === 'all' || groups.includes(activeFilter);
      const searchable = normalizeCatalogText(
        (card.textContent || '') + ' ' +
        (card.dataset.search || '') + ' ' +
        (card.querySelector('.lang')?.getAttribute('aria-label') || '')
      );
      const queryMatch = !query || searchable.includes(query);
      card.hidden = !(categoryMatch && queryMatch);
      if (!card.hidden) visibleCount++;
    });
    visibleDeckOrder = orderedCards.filter((card) => !card.hidden);

    if (deckResults) {
      deckResults.textContent = `يعرض ${visibleCount} من أصل ${allCards.length} رزم`;
    }
    if (deckEmptyState) deckEmptyState.hidden = visibleCount > 0;
    if (carousel) carousel.scrollLeft = 0;
    rebuildClones();
    requestAnimationFrame(updateDepth);
  };

  applyCatalog();
  filterButtons.forEach((button) => {
    button.addEventListener('click',() => {
      activeFilter = button.dataset.filter || 'all';
      applyCatalog();
    });
  });
  deckSearchInput?.addEventListener('input',applyCatalog);
  deckSortSelect?.addEventListener('change',applyCatalog);

  // Auto-glide through the deck ribbon. Do not capture a pointer on pointerdown:
  // capturing immediately retargets link clicks to the carousel, making deck links unusable.
  let dragCandidate = false, dragActive = false, pointerStart = 0, pointerStartY = 0, scrollStart = 0;
  let activePointerId = null, suppressClick = false;
  let suppressClickTimer = 0, resumeTimer = 0, lastFrame = 0, autoFrame = 0, autoPaused = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pauseAuto = () => { autoPaused = true; lastFrame = 0; };
  const resumeAuto = () => {
    window.clearTimeout(resumeTimer);
    if (!reducedMotion) resumeTimer = window.setTimeout(() => { autoPaused = false; lastFrame = 0; }, 1800);
  };

  carousel?.addEventListener('pointerdown', (event) => {
    // Never start a carousel drag from a link, button, form control, or label.
    // This keeps small hand movements from swallowing an intended click.
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('a, button, input, select, textarea, summary, label, [role="button"], [contenteditable="true"]')) return;

    // Let touchscreens use the browser's native horizontal scrolling.
    // Only implement mouse dragging, and capture only after a deliberate horizontal drag.
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragCandidate = true;
    dragActive = false;
    activePointerId = event.pointerId;
    pointerStart = event.clientX;
    pointerStartY = event.clientY;
    scrollStart = carousel.scrollLeft;
    pauseAuto();
    window.clearTimeout(resumeTimer);
  });

  carousel?.addEventListener('pointermove', (event) => {
    if (!dragCandidate || event.pointerId !== activePointerId) return;
    const delta = event.clientX - pointerStart;
    const verticalDelta = event.clientY - pointerStartY;
    // A real horizontal gesture is required; vertical movement and click jitter do not drag.
    if (!dragActive && Math.abs(delta) > 10 && Math.abs(delta) > Math.abs(verticalDelta) * 1.25) {
      dragActive = true;
      suppressClick = true;
      window.clearTimeout(suppressClickTimer);
      carousel.setPointerCapture(event.pointerId);
    }
    if (!dragActive) return;
    event.preventDefault();
    carousel.scrollLeft = scrollStart - delta;
    updateDepth();
  });

  const finishDrag = (event) => {
    if (!dragCandidate || (activePointerId !== null && event.pointerId !== activePointerId)) return;
    dragCandidate = false;
    if (dragActive && carousel.hasPointerCapture(event.pointerId)) {
      carousel.releasePointerCapture(event.pointerId);
    }
    dragActive = false;
    activePointerId = null;
    resumeAuto();
    if (suppressClick) {
      window.clearTimeout(suppressClickTimer);
      suppressClickTimer = window.setTimeout(() => { suppressClick = false; }, 450);
    }
  };
  carousel?.addEventListener('pointerup', finishDrag);
  carousel?.addEventListener('pointercancel', finishDrag);
  carousel?.addEventListener('click', (event) => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick = false;
    window.clearTimeout(suppressClickTimer);
  }, true);
  carousel?.addEventListener('scroll', updateDepth, {passive:true});

  const autoGlide = (time) => {
    if (document.hidden) { autoFrame = 0; lastFrame = 0; return; }
    if (!lastFrame) lastFrame = time;
    const delta = Math.min(40,time - lastFrame);
    lastFrame = time;
    if (!dragCandidate && !dragActive && !autoPaused && document.activeElement !== deckSearchInput && document.activeElement !== deckSortSelect && !carousel.matches(':hover') && !carousel.contains(document.activeElement)) {
      const halfWidth = cardsContainer.scrollWidth;
      if (halfWidth > 0) {
        carousel.scrollLeft += delta * .022;
        if (carousel.scrollLeft >= halfWidth) carousel.scrollLeft -= halfWidth;
      }
    }
    autoFrame = requestAnimationFrame(autoGlide);
  };
  if (carousel && !reducedMotion) autoFrame = requestAnimationFrame(autoGlide);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) {
      if (autoFrame) cancelAnimationFrame(autoFrame);
      autoFrame = 0;
      lastFrame = 0;
    } else if (carousel && !reducedMotion && !autoFrame) {
      autoFrame = requestAnimationFrame(autoGlide);
    }
  });

  const modal = document.querySelector('#sampleModal');
  const modalDialog = modal?.querySelector('.sample-dialog');
  const modalTitle = modal?.querySelector('#sampleDeckName');
  const status = modal?.querySelector('.sample-status');
  const content = modal?.querySelector('.sample-content');
  const closeButton = modal?.querySelector('.sample-close');
  let previousFocus = null;

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    content?.replaceChildren();
    if (previousFocus?.isConnected) previousFocus.focus();
  };
  allCards.forEach((card) => {
    const trigger = card.querySelector('.sample-trigger');
    const imageUrl = card.dataset.sampleImage;
    const audioUrl = card.dataset.sampleAudio;
    if (!trigger || (!imageUrl && !audioUrl)) return;
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      previousFocus = trigger;
      if (modalTitle) modalTitle.textContent = card.querySelector('h3')?.textContent || 'عينة من البطاقات';
      if (status) status.textContent = 'جارٍ تحميل العينة…';
      content?.replaceChildren();
      modal.hidden = false;
      document.body.classList.add('modal-open');
      closeButton?.focus();

      if (imageUrl) {
        const img = document.createElement('img');
        img.alt = 'عينة من بطاقات ' + (card.querySelector('h3')?.textContent || 'الرزمة');
        img.decoding = 'async';
        img.addEventListener('load', () => { if (status) status.textContent = ''; });
        img.addEventListener('error', () => { if (status) status.textContent = 'تعذّر تحميل العينة. تحقق من اتصالك وحاول مرة أخرى.'; });
        img.src = imageUrl;
        content?.append(img);
      }
      if (audioUrl) {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.preload = 'none';
        audio.src = audioUrl;
        content?.append(audio);
        if (status) status.textContent = '';
      }
    });
  });
  closeButton?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', (event) => {
    if (!modal || modal.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeModal(); return; }
    if (event.key === 'Tab' && modalDialog) {
      const focusable = [...modalDialog.querySelectorAll('button:not([disabled]), a[href], audio[controls], [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
})();