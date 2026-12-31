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


  // Demo records mirror the fields in the user's Anki card template.
  // They are illustrative examples, not imported from the shared deck file.
  const ankiDemoCards = {
    en:{deck:'English · British food',word:'Fish and chips',translation:'سمك وبطاطس مقلية',meaning:'A classic British meal of battered fish served with chips.',meaningTranslation:'وجبة بريطانية شهيرة من السمك المغطى بالعجين والمقلي مع البطاطس.',example:'Fish and chips is a British classic.',exampleTranslation:'السمك والبطاطس المقلية من أشهر الأكلات البريطانية.'},
    de:{deck:'Deutsch · German food',word:'Bratwurst',translation:'نقانق ألمانية مشوية',meaning:'A popular German sausage, often grilled.',meaningTranslation:'نوع شهير من النقانق الألمانية، وغالبًا ما يُشوى.',example:'Bratwurst is popular in Germany.',exampleTranslation:'نقانق برات فورست مشهورة في ألمانيا.'},
    fr:{deck:'Français · French food',word:'Croissant',translation:'كرواسون',meaning:'A buttery, crescent-shaped French pastry.',meaningTranslation:'معجنات فرنسية هلالية الشكل وغنية بالزبدة.',example:'I enjoy a croissant for breakfast.',exampleTranslation:'أستمتع بتناول الكرواسون في الإفطار.'},
    it:{deck:'Italiano · Italian food',word:'Pizza',translation:'بيتزا',meaning:'A famous Italian dish made with a flat dough base and toppings.',meaningTranslation:'أكلة إيطالية شهيرة من عجين مسطح تعلوه إضافات متنوعة.',example:'Pizza is famous all over the world.',exampleTranslation:'البيتزا مشهورة في جميع أنحاء العالم.'},
    zh:{deck:'中文 · Beijing food',word:'北京烤鸭',pronunciation:'Běijīng kǎoyā',translation:'بط بكين المشوي',meaning:'A famous roasted duck dish from Beijing.',meaningTranslation:'طبق بط مشوي شهير من مدينة بكين.',example:'北京烤鸭是北京的名菜。',exampleTranslation:'بط بكين المشوي من أشهر أطباق بكين.'},
    ja:{deck:'日本語 · Japanese food',word:'寿司',pronunciation:'sushi',translation:'سوشي',meaning:'A well-known Japanese dish made with vinegared rice.',meaningTranslation:'أكلة يابانية شهيرة تُحضّر من الأرز المتبّل بالخل.',example:'寿司は日本の有名な料理です。',exampleTranslation:'السوشي أكلة يابانية مشهورة.'},
    he:{deck:'עברית · Famous place',word:'ירושלים',pronunciation:'Yerushalayim',translation:'القدس',meaning:'A historic city sacred to Judaism, Christianity and Islam.',meaningTranslation:'مدينة تاريخية مقدسة لدى اليهودية والمسيحية والإسلام.',example:'ירושלים היא עיר עתיקה.',exampleTranslation:'القدس مدينة تاريخية قديمة.'},
    es:{deck:'Español · Spanish food',word:'Paella',translation:'باييّا · طبق أرز إسباني',meaning:'A famous rice dish from Valencia, Spain.',meaningTranslation:'طبق أرز إسباني شهير من منطقة فالنسيا.',example:'La paella es un plato típico de Valencia.',exampleTranslation:'الباييّا طبق تقليدي مشهور في فالنسيا.'},
    tr:{deck:'Türkçe · Turkish food',word:'Döner kebap',pronunciation:'döner kebap',translation:'دونر كباب',meaning:'A popular Turkish dish of seasoned meat cooked on a vertical rotisserie.',meaningTranslation:'طبق تركي شهير من اللحم المتبّل والمطهو على سيخ دوّار.',example:'Döner kebap Türkiye’de çok sevilir.',exampleTranslation:'الدونر كباب محبوب جدًا في تركيا.'}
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
  const ankiCardCount = document.querySelector('#ankiCardCount');
  const ankiReviewState = document.querySelector('#ankiReviewState');
  const ankiReviewActions = document.querySelector('#ankiReviewActions');
  const ankiFinished = document.querySelector('#ankiFinished');
  let ankiQueue = [];
  let ankiPosition = 0;
  let ankiSubmitted = false;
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
    clearAnkiResult();
    ankiReviewActions?.removeAttribute('hidden');
    ankiFinished?.setAttribute('hidden','');
    if (ankiReviewState) ankiReviewState.textContent = 'NEW · DEMO';
    if (ankiInput) ankiInput.focus({preventScroll:true});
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
    if (!card || !ankiSubmitted) return;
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
      ankiImage.textContent = card.image || '';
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
      if (ankiCardCount) ankiCardCount.textContent = 'Completed';
      if (ankiReviewState) ankiReviewState.textContent = 'ROUND FINISHED';
      return;
    }
    if (ankiFinished) ankiFinished.hidden = true;
    if (ankiFrontWord) ankiFrontWord.textContent = card.word;
    if (ankiBackWord) ankiBackWord.textContent = card.word;
    if (ankiPronunciation) { ankiPronunciation.textContent = card.pronunciation || ''; ankiPronunciation.hidden = !card.pronunciation; }
    if (ankiInput) ankiInput.dir = /[\u0590-\u05FF]/.test(card.word) ? 'rtl' : 'ltr';
    if (ankiCardCount) ankiCardCount.textContent = 'Card 1 / 1';
    resetAnkiFront();
  };

  const restartAnkiDemo = () => {
    const language = ankiDemoCards[ankiLanguageSelect?.value] ? ankiLanguageSelect.value : 'en';
    ankiQueue = [{...ankiDemoCards[language],index:0}];
    ankiPosition = 0;
    if (ankiDeckLabel) ankiDeckLabel.textContent = ankiDemoCards[language].deck;
    renderAnkiCard();
  };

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

  document.querySelectorAll('[data-anki-rating]').forEach((button) => {
    button.addEventListener('click', () => {
      const current = ankiQueue.shift();
      if (!current) return;
      if (button.dataset.ankiRating === 'again') ankiQueue.push(current);
      ankiPosition++;
      renderAnkiCard();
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