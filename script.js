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


  // Demonstration vocabulary: clearly illustrative, not extracted from the published decks.
  const demoVocab = {
    en:{label:'ENGLISH',locale:'en-US',cards:[
      {word:'apple',meaning:'تفاحة',example:'This is an apple.',exampleAr:'هذه تفاحة.'},
      {word:'water',meaning:'ماء',example:'I drink water every day.',exampleAr:'أشرب الماء كل يوم.'},
      {word:'book',meaning:'كتاب',example:'This is my book.',exampleAr:'هذا كتابي.'}
    ]},
    de:{label:'DEUTSCH',locale:'de-DE',cards:[
      {word:'Wasser',meaning:'ماء',example:'Ich trinke Wasser.',exampleAr:'أنا أشرب الماء.'},
      {word:'Buch',meaning:'كتاب',example:'Das ist mein Buch.',exampleAr:'هذا كتابي.'},
      {word:'Haus',meaning:'منزل',example:'Das Haus ist groß.',exampleAr:'المنزل كبير.'}
    ]},
    fr:{label:'FRANÇAIS',locale:'fr-FR',cards:[
      {word:'eau',meaning:'ماء',example:'Je bois de l’eau.',exampleAr:'أنا أشرب الماء.'},
      {word:'livre',meaning:'كتاب',example:'C’est mon livre.',exampleAr:'هذا كتابي.'},
      {word:'maison',meaning:'منزل',example:'La maison est grande.',exampleAr:'المنزل كبير.'}
    ]},
    it:{label:'ITALIANO',locale:'it-IT',cards:[
      {word:'acqua',meaning:'ماء',example:'Bevo acqua.',exampleAr:'أنا أشرب الماء.'},
      {word:'libro',meaning:'كتاب',example:'Questo è il mio libro.',exampleAr:'هذا كتابي.'},
      {word:'casa',meaning:'منزل',example:'La casa è grande.',exampleAr:'المنزل كبير.'}
    ]},
    zh:{label:'中文 · PINYIN',locale:'zh-CN',cards:[
      {word:'你好 · Nǐ hǎo',meaning:'مرحبًا',example:'你好！',exampleAr:'مرحبًا!'},
      {word:'水 · Shuǐ',meaning:'ماء',example:'我喝水。',exampleAr:'أنا أشرب الماء.'},
      {word:'书 · Shū',meaning:'كتاب',example:'这是我的书。',exampleAr:'هذا كتابي.'}
    ]},
    ja:{label:'日本語',locale:'ja-JP',cards:[
      {word:'こんにちは',meaning:'مرحبًا',example:'こんにちは！',exampleAr:'مرحبًا!'},
      {word:'水 · みず',meaning:'ماء',example:'水を飲みます。',exampleAr:'أنا أشرب الماء.'},
      {word:'本 · ほん',meaning:'كتاب',example:'これは私の本です。',exampleAr:'هذا كتابي.'}
    ]},
    he:{label:'עברית',locale:'he-IL',cards:[
      {word:'שלום',meaning:'مرحبًا · سلام',example:'שלום!',exampleAr:'مرحبًا!'},
      {word:'מים',meaning:'ماء',example:'אני שותה מים.',exampleAr:'أنا أشرب الماء.'},
      {word:'ספר',meaning:'كتاب',example:'זה הספר שלי.',exampleAr:'هذا كتابي.'}
    ]},
    es:{label:'ESPAÑOL',locale:'es-ES',cards:[
      {word:'agua',meaning:'ماء',example:'Bebo agua.',exampleAr:'أنا أشرب الماء.'},
      {word:'libro',meaning:'كتاب',example:'Este es mi libro.',exampleAr:'هذا كتابي.'},
      {word:'casa',meaning:'منزل',example:'La casa es grande.',exampleAr:'المنزل كبير.'}
    ]},
    tr:{label:'TÜRKÇE',locale:'tr-TR',cards:[
      {word:'su',meaning:'ماء',example:'Su içiyorum.',exampleAr:'أنا أشرب الماء.'},
      {word:'kitap',meaning:'كتاب',example:'Bu benim kitabım.',exampleAr:'هذا كتابي.'},
      {word:'ev',meaning:'منزل',example:'Ev çok büyük.',exampleAr:'المنزل كبير.'}
    ]}
  };

  // Pronunciation preview uses the browser/device speech engine where available.
  const pronunciationLanguage = document.querySelector('#pronounceLanguage');
  const pronunciationWord = document.querySelector('#pronounceWord');
  const pronunciationTranslation = document.querySelector('#pronounceTranslation');
  const pronunciationExample = document.querySelector('#pronounceExample');
  const pronunciationExampleTranslation = document.querySelector('#pronounceExampleTranslation');
  const pronunciationStatus = document.querySelector('#pronunciationStatus');
  let pronunciationIndex = 0;
  const renderPronunciation = () => {
    const language = demoVocab[pronunciationLanguage?.value] ? pronunciationLanguage.value : 'en';
    const sample = demoVocab[language].cards[pronunciationIndex % demoVocab[language].cards.length];
    if (pronunciationWord) pronunciationWord.textContent = sample.word;
    if (pronunciationTranslation) pronunciationTranslation.textContent = sample.meaning;
    if (pronunciationExample) pronunciationExample.textContent = sample.example;
    if (pronunciationExampleTranslation) pronunciationExampleTranslation.textContent = sample.exampleAr;
    if (pronunciationStatus) pronunciationStatus.textContent = 'اضغط «استمع إلى النطق» لسماع الكلمة بصوت متاح على جهازك.';
  };
  pronunciationLanguage?.addEventListener('change', () => { pronunciationIndex=0; renderPronunciation(); });
  document.querySelector('#nextPronunciation')?.addEventListener('click', () => {
    const language = pronunciationLanguage?.value || 'en';
    pronunciationIndex=(pronunciationIndex+1)%demoVocab[language].cards.length;
    renderPronunciation();
  });
  document.querySelector('#speakPronunciation')?.addEventListener('click', () => {
    const language = pronunciationLanguage?.value || 'en';
    const sample = demoVocab[language].cards[pronunciationIndex % demoVocab[language].cards.length];
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      if (pronunciationStatus) pronunciationStatus.textContent = 'متصفحك لا يدعم النطق الآلي. جرّب متصفحًا حديثًا أو استخدم عينة الرزمة المرئية.';
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(sample.word.split(' · ')[0]);
    utterance.lang = demoVocab[language].locale;
    utterance.rate = 0.86;
    utterance.onstart = () => { if (pronunciationStatus) pronunciationStatus.textContent='جارٍ تشغيل النطق بصوت جهازك…'; };
    utterance.onend = () => { if (pronunciationStatus) pronunciationStatus.textContent='انتهى النطق. جرّب تكرار الكلمة بصوتك.'; };
    utterance.onerror = () => { if (pronunciationStatus) pronunciationStatus.textContent='لم يتوفر صوت لهذه اللغة على جهازك. يمكنك تجربة لغة أخرى.'; };
    window.speechSynthesis.speak(utterance);
  });
  renderPronunciation();

  // Small interactive AnkiDroid-style study simulator. It does not run Anki's scheduler.
  const simDeckSelect = document.querySelector('#simDeckSelect');
  const simCard = document.querySelector('#simCard');
  const simQuestion = document.querySelector('#simQuestion');
  const simAnswer = document.querySelector('#simAnswer');
  const simExample = document.querySelector('#simExample');
  const simExampleAr = document.querySelector('#simExampleAr');
  const simCardLanguage = document.querySelector('#simCardLanguage');
  const simShowAnswer = document.querySelector('#simShowAnswer');
  const simRatings = document.querySelector('#simRatings');
  const simFinished = document.querySelector('#simFinished');
  const simCompleted = document.querySelector('#simCompleted');
  const simReviewed = document.querySelector('#simReviewed');
  const simRemaining = document.querySelector('#simRemaining');
  const simProgress = document.querySelector('#simProgress');
  const simProgressLabel = document.querySelector('#simProgressLabel');
  const simCardPosition = document.querySelector('#simCardPosition');
  let simQueue = [];
  let simTotal = 0;
  let simDone = 0;
  let simReviewCount = 0;
  let simCardKey = 0;

  const toggleSimAnswer = () => {
    if (!simCard || simFinished?.hidden === false) return;
    const flipped = simCard.classList.toggle('is-flipped');
    simCard.setAttribute('aria-pressed',String(flipped));
    simCard.setAttribute('aria-label',flipped?'عرض السؤال مرة أخرى':'اعرض الإجابة');
    if (simShowAnswer) simShowAnswer.textContent=flipped?'العودة إلى السؤال':'إظهار الإجابة';
    if (simRatings) simRatings.hidden=!flipped;
  };
  const renderSim = () => {
    const current=simQueue[0];
    if (simCompleted) simCompleted.textContent=String(simDone);
    if (simReviewed) simReviewed.textContent=String(simReviewCount);
    if (simRemaining) simRemaining.textContent=String(simQueue.length);
    const percent=simTotal?Math.round(simDone/simTotal*100):0;
    if (simProgress) simProgress.style.width=percent+'%';
    if (simProgressLabel) simProgressLabel.textContent=simDone+' من '+simTotal+' مكتملة';
    if (simCardPosition) simCardPosition.textContent=simQueue.length?'بطاقة '+(simReviewCount+1):'اكتملت الجولة';
    if (!current) {
      if (simCard) simCard.hidden=true;
      if (simShowAnswer) simShowAnswer.hidden=true;
      if (simRatings) simRatings.hidden=true;
      if (simFinished) simFinished.hidden=false;
      return;
    }
    if (simCard) {
      simCard.hidden=false;
      simCard.classList.remove('is-flipped');
      simCard.setAttribute('aria-pressed','false');
      simCard.setAttribute('aria-label','اعرض الإجابة');
    }
    if (simFinished) simFinished.hidden=true;
    if (simShowAnswer) { simShowAnswer.hidden=false; simShowAnswer.textContent='إظهار الإجابة'; }
    if (simRatings) simRatings.hidden=true;
    if (simQuestion) simQuestion.textContent=current.word;
    if (simAnswer) simAnswer.textContent=current.meaning;
    if (simExample) simExample.textContent=current.example;
    if (simExampleAr) simExampleAr.textContent=current.exampleAr;
    if (simCardLanguage) simCardLanguage.textContent=demoVocab[simDeckSelect?.value||'en'].label+' · FRONT';
  };
  const resetSim = () => {
    const lang=demoVocab[simDeckSelect?.value] ? simDeckSelect.value : 'en';
    simQueue=demoVocab[lang].cards.map((card,index)=>({...card,key:index}));
    simTotal=simQueue.length;
    simDone=0;
    simReviewCount=0;
    simCardKey=simTotal;
    renderSim();
  };
  simCard?.addEventListener('click',toggleSimAnswer);
  simShowAnswer?.addEventListener('click',toggleSimAnswer);
  simDeckSelect?.addEventListener('change',resetSim);
  document.querySelector('#simReset')?.addEventListener('click',resetSim);
  document.querySelector('#simRestart')?.addEventListener('click',resetSim);
  simRatings?.querySelectorAll('[data-rating]').forEach((button) => {
    button.addEventListener('click',() => {
      const current=simQueue.shift();
      if (!current) return;
      simReviewCount++;
      const rating=button.dataset.rating;
      if (rating==='again' || rating==='hard') simQueue.push(current);
      else simDone++;
      renderSim();
    });
  });
  resetSim();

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

  const cardsContainer = document.querySelector('.cards');
  const allCards = [...document.querySelectorAll('.deck-card')];
  const filterButtons = [...document.querySelectorAll('.filter')];
  const originalOrder = [...allCards];
  const applyFilter = (filter) => {
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (filter === 'popular') {
      [...allCards].sort((a, b) => Number(b.dataset.downloads || 0) - Number(a.dataset.downloads || 0))
        .forEach((card) => cardsContainer.append(card));
      allCards.forEach((card) => { card.hidden = false; });
      return;
    }
    originalOrder.forEach((card) => cardsContainer.append(card));
    allCards.forEach((card) => {
      const groups = (card.dataset.group || '').split(/\s+/);
      card.hidden = filter !== 'all' && !groups.includes(filter);
    });
  };
  filterButtons.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter)));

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