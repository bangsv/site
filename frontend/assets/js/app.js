/* Овен — общая логика сайта: меню, поиск, каталог, страница услуги, модалка Яндекс Формы. */
(function () {
  'use strict';

  var data = window.OVEN || { branches: {}, categories: [], services: [], imagePath: function (id) { return 'assets/img/services/' + id + '.jpg'; } };

  /* ------------------------------------------------------------------ */
  /* Справочники и утилиты                                               */
  /* ------------------------------------------------------------------ */

  var servicesById = {};
  var categoriesById = {};
  var branchOrder = ['production', 'construction'];

  data.categories.forEach(function (category) {
    categoriesById[category.id] = category;
    category.services = [];
  });

  data.services.forEach(function (service) {
    var category = categoriesById[service.category];
    servicesById[service.id] = service;
    service.categoryData = category || null;
    service.branchData = category ? data.branches[category.branch] : null;
    if (category) {
      service.code = category.number + '.' + (category.services.length + 1);
      category.services.push(service);
    }
  });

  data.categories.forEach(function (category) {
    category.branchData = data.branches[category.branch] || null;
  });

  function normalize(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[‐‑‒–—]/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function serviceUrl(service) {
    return 'service.html?slug=' + encodeURIComponent(service.id);
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ------------------------------------------------------------------ */
  /* Появление блоков при прокрутке                                      */
  /* ------------------------------------------------------------------ */

  var revealObserver = null;

  function initReveal(root) {
    var scope = root || document;
    var elements = Array.prototype.slice.call(scope.querySelectorAll('[data-animate]'));
    if (!elements.length) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      elements.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    }
    elements.forEach(function (el) {
      if (el.dataset.revealReady) return;
      el.dataset.revealReady = 'true';
      var delay = parseFloat(el.getAttribute('data-delay') || '0');
      if (delay) el.style.setProperty('--reveal-delay', delay + 's');
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Мобильное меню                                                      */
  /* ------------------------------------------------------------------ */

  function closeMobileMenu() {
    var navigation = document.querySelector('.navigation.is-open');
    if (!navigation) return;
    navigation.classList.remove('is-open');
    var button = document.querySelector('.menu-toggle');
    if (!button) return;
    button.setAttribute('aria-expanded', 'false');
    var label = button.querySelector('.sr-only');
    if (label) label.textContent = 'Открыть меню';
  }

  function initMenu() {
    var button = document.querySelector('.menu-toggle');
    var navigation = document.querySelector('.navigation');
    if (!button || !navigation) return;

    function setOpen(open) {
      navigation.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
      var label = button.querySelector('.sr-only');
      if (label) label.textContent = open ? 'Закрыть меню' : 'Открыть меню';
    }

    button.addEventListener('click', function () {
      setOpen(!navigation.classList.contains('is-open'));
    });

    navigation.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
        setOpen(false);
        button.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!navigation.classList.contains('is-open')) return;
      if (navigation.contains(event.target) || button.contains(event.target)) return;
      setOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Модальное окно с Яндекс Формой                                      */
  /* ------------------------------------------------------------------ */

  var YANDEX_FORM_URL = 'https://forms.yandex.ru/cloud/6a5794cf02848f0fbbd7712c?iframe=1';
  var YANDEX_FORM_NAME = 'ya-form-6a5794cf02848f0fbbd7712c';
  var lastFocusedBeforeModal = null;

  function initYandexModal() {
    var modal = document.querySelector('#ya-form-modal');
    if (!modal) return;
    var closeButton = modal.querySelector('[data-ya-modal-close].modal__close');

    function openModal() {
      lastFocusedBeforeModal = document.activeElement;
      closeMobileMenu();
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      var container = modal.querySelector('.ya-form-container');
      if (container && !container.dataset.loaded) {
        container.textContent = 'Загрузка формы…';
        var iframe = document.createElement('iframe');
        iframe.src = YANDEX_FORM_URL;
        iframe.name = YANDEX_FORM_NAME;
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('scrolling', 'yes');
        iframe.style.width = '100%';
        iframe.style.border = '0';
        iframe.title = 'Форма обратной связи';
        container.textContent = '';
        container.appendChild(iframe);
        container.dataset.loaded = 'true';
      }

      if (closeButton) closeButton.focus();
    }

    function closeModal() {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
        lastFocusedBeforeModal.focus();
      }
    }

    document.querySelectorAll('[data-ya-open]').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        openModal();
      });
    });

    modal.querySelectorAll('[data-ya-modal-close]').forEach(function (button) {
      button.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeModal();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Реквизиты в подвале                                                 */
  /* ------------------------------------------------------------------ */

  function initRequisitesModal() {
    var modal = document.querySelector('#requisites-modal');
    if (!modal) return;
    var lastFocused = null;
    var closeButton = modal.querySelector('.modal__close');

    function openModal() {
      lastFocused = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeButton) closeButton.focus();
    }

    function closeModal() {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    document.querySelectorAll('[data-requisites-open]').forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        openModal();
      });
    });

    modal.querySelectorAll('[data-requisites-close]').forEach(function (button) {
      button.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeModal();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Светлая и тёмная темы                                               */
  /* ------------------------------------------------------------------ */

  function initTheme() {
    var root = document.documentElement;
    var toggle = document.querySelector('[data-theme-toggle]');

    function isDark() {
      return root.getAttribute('data-theme') === 'dark';
    }

    function sync() {
      var dark = isDark();
      if (toggle) {
        toggle.setAttribute('aria-pressed', String(dark));
        toggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
        toggle.setAttribute('title', dark ? 'Светлая тема' : 'Тёмная тема');
        var label = toggle.querySelector('[data-theme-toggle-label]');
        if (label) label.textContent = dark ? 'Светлая тема' : 'Тёмная тема';
      }
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', dark ? '#0d1310' : '#17211d');
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        var next = isDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('oven-theme', next); } catch (e) { /* ignore */ }
        sync();
      });
    }

    sync();
  }

  /* ------------------------------------------------------------------ */
  /* Поиск по услугам                                                    */
  /* ------------------------------------------------------------------ */

  var searchIndex = data.services.map(function (service) {
    var category = service.categoryData;
    var branch = service.branchData;
    return {
      service: service,
      title: normalize(service.title),
      keywords: normalize((service.keywords || []).join(' ')),
      category: normalize(category ? category.title + ' ' + category.shortTitle : ''),
      branch: normalize(branch ? branch.title : ''),
      haystack: normalize([
        service.title,
        service.summary,
        service.description,
        (service.keywords || []).join(' '),
        category ? category.title + ' ' + category.shortTitle : '',
        branch ? branch.title : ''
      ].join(' '))
    };
  });

  // Простое отсечение окончаний, чтобы «ворота» находили «ворот»,
  // «нержавеющая» — «нержавеющей», «ёмкости» — «ёмкостей» и т. п.
  var WORD_ENDINGS = [
    'иями', 'ями', 'ами', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими', 'ией', 'иях', 'иям',
    'ием', 'ых', 'их', 'ым', 'им', 'ий', 'ый', 'ой', 'ей', 'ая', 'яя', 'ое', 'ее', 'ые',
    'ие', 'ую', 'юю', 'ов', 'ев', 'ам', 'ям', 'ах', 'ях', 'ом', 'ем', 'а', 'я', 'ы', 'и',
    'у', 'ю', 'о', 'е', 'ь'
  ];

  function stemToken(token) {
    if (token.length <= 3) return token;
    for (var i = 0; i < WORD_ENDINGS.length; i++) {
      var ending = WORD_ENDINGS[i];
      if (token.length - ending.length >= 3 && token.slice(-ending.length) === ending) {
        return token.slice(0, -ending.length);
      }
    }
    return token;
  }

  function textMatches(text, token, stem) {
    return text.indexOf(token) !== -1 || (stem.length >= 3 && text.indexOf(stem) !== -1);
  }

  function findServices(rawQuery) {
    var query = normalize(rawQuery);
    if (!query) return [];
    var tokens = query.split(' ').filter(Boolean);
    var found = [];

    searchIndex.forEach(function (item, index) {
      var allMatch = tokens.every(function (token) {
        return textMatches(item.haystack, token, stemToken(token));
      });
      if (!allMatch) return;
      var score = 0;
      tokens.forEach(function (token) {
        var stem = stemToken(token);
        if (textMatches(item.title, token, stem)) score += 5;
        if (textMatches(item.keywords, token, stem)) score += 3;
        if (textMatches(item.category, token, stem)) score += 2;
        if (textMatches(item.branch, token, stem)) score += 1;
      });
      found.push({ item: item, score: score, index: index });
    });

    found.sort(function (a, b) {
      return b.score - a.score || a.index - b.index;
    });

    return found.map(function (entry) { return entry.item.service; });
  }

  function initSearchWidget(widget, widgetIndex) {
    var inputId = 'service-search-input-' + widgetIndex;
    var resultsId = 'service-search-results-' + widgetIndex;
    var placeholder = widget.getAttribute('data-placeholder') || 'Например: навес, ёмкости, фундамент…';

    widget.innerHTML =
      '<form class="service-search__form" role="search" autocomplete="off" novalidate>' +
        '<label class="sr-only" for="' + inputId + '">Поиск по услугам</label>' +
        '<div class="service-search__control">' +
          '<svg class="service-search__icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 15.5 21 21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
          '<input id="' + inputId + '" class="service-search__input" type="search" name="q" placeholder="' + escapeHtml(placeholder) + '" role="combobox" aria-expanded="false" aria-controls="' + resultsId + '" aria-autocomplete="list" aria-haspopup="listbox" autocomplete="off" autocapitalize="off" spellcheck="false">' +
          '<button class="service-search__clear" type="button" aria-label="Очистить поиск" hidden>×</button>' +
        '</div>' +
        '<button class="button service-search__submit" type="submit">Найти <span aria-hidden="true">→</span></button>' +
        '<div class="service-search__panel" id="' + resultsId + '" role="listbox" aria-label="Результаты поиска" hidden></div>' +
      '</form>';

    var form = widget.querySelector('form');
    var input = widget.querySelector('.service-search__input');
    var clearButton = widget.querySelector('.service-search__clear');
    var panel = widget.querySelector('.service-search__panel');
    var activeIndex = -1;
    var currentResults = [];

    function setActive(index) {
      var options = panel.querySelectorAll('.search-result');
      activeIndex = index;
      options.forEach(function (option, i) {
        var active = i === activeIndex;
        option.classList.toggle('is-active', active);
        option.setAttribute('aria-selected', String(active));
        if (active) {
          input.setAttribute('aria-activedescendant', option.id);
          if (typeof option.scrollIntoView === 'function') option.scrollIntoView({ block: 'nearest' });
        }
      });
      if (activeIndex < 0) input.removeAttribute('aria-activedescendant');
    }

    function hidePanel() {
      panel.hidden = true;
      panel.innerHTML = '';
      activeIndex = -1;
      currentResults = [];
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
    }

    function renderPanel(query) {
      var raw = query.trim();
      if (!raw) {
        hidePanel();
        return;
      }

      currentResults = findServices(raw);
      activeIndex = -1;
      panel.innerHTML = '';

      var meta = document.createElement('p');
      meta.className = 'service-search__meta';
      if (currentResults.length) {
        var shown = Math.min(currentResults.length, 12);
        meta.textContent = 'Найдено услуг: ' + currentResults.length + (shown < currentResults.length ? ' · показаны первые ' + shown : '');
      } else {
        meta.textContent = 'По запросу «' + raw + '» ничего не найдено. Попробуйте другое слово, например «монтаж» или «ворота».';
      }
      panel.appendChild(meta);

      currentResults.slice(0, 12).forEach(function (service, i) {
        var link = document.createElement('a');
        link.className = 'search-result';
        link.id = resultsId + '-option-' + i;
        link.href = serviceUrl(service);
        link.setAttribute('role', 'option');
        link.setAttribute('aria-selected', 'false');
        link.dataset.index = String(i);

        var code = document.createElement('span');
        code.className = 'search-result__code';
        code.textContent = service.code || '';

        var body = document.createElement('span');
        body.className = 'search-result__body';
        var title = document.createElement('span');
        title.className = 'search-result__title';
        title.textContent = service.title;
        var path = document.createElement('span');
        path.className = 'search-result__path';
        path.textContent = (service.branchData ? service.branchData.title : '') + ' · ' + (service.categoryData ? service.categoryData.shortTitle : '');
        body.appendChild(title);
        body.appendChild(path);

        var arrow = document.createElement('span');
        arrow.className = 'search-result__arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';

        link.appendChild(code);
        link.appendChild(body);
        link.appendChild(arrow);
        link.addEventListener('mouseenter', function () { setActive(i); });
        link.addEventListener('focus', function () { setActive(i); });
        panel.appendChild(link);
      });

      panel.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    function syncClearButton() {
      clearButton.hidden = input.value.length === 0;
    }

    input.addEventListener('input', function () {
      syncClearButton();
      renderPanel(input.value);
    });

    input.addEventListener('focus', function () {
      if (input.value.trim()) renderPanel(input.value);
    });

    input.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        if (!currentResults.length) return;
        event.preventDefault();
        if (panel.hidden) renderPanel(input.value);
        if (!currentResults.length) return;
        var next = activeIndex + 1;
        if (next >= Math.min(currentResults.length, 12)) next = 0;
        setActive(next);
      } else if (event.key === 'ArrowUp') {
        if (!currentResults.length) return;
        event.preventDefault();
        var prev = activeIndex - 1;
        if (prev < 0) prev = Math.min(currentResults.length, 12) - 1;
        setActive(prev);
      } else if (event.key === 'Enter') {
        if (panel.hidden) return;
        if (!currentResults.length) {
          event.preventDefault();
          return;
        }
        event.preventDefault();
        var target = currentResults[activeIndex >= 0 ? activeIndex : 0];
        window.location.href = serviceUrl(target);
      } else if (event.key === 'Escape') {
        if (!panel.hidden) {
          event.preventDefault();
          hidePanel();
        }
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!currentResults.length) {
        renderPanel(input.value);
      }
      if (currentResults.length) {
        var target = currentResults[activeIndex >= 0 ? activeIndex : 0];
        window.location.href = serviceUrl(target);
      }
    });

    clearButton.addEventListener('click', function () {
      input.value = '';
      syncClearButton();
      hidePanel();
      input.focus();
    });

    document.addEventListener('click', function (event) {
      if (!widget.contains(event.target)) hidePanel();
    });

  }

  function initSearchWidgets() {
    document.querySelectorAll('[data-service-search]').forEach(function (widget, index) {
      initSearchWidget(widget, index + 1);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Каталог на страницах направлений                                    */
  /* ------------------------------------------------------------------ */

  function serviceTile(service, index) {
    var image = data.imagePath(service.id);
    var delay = Math.min(index * 0.05, 0.3).toFixed(2);
    return '' +
      '<a class="service-tile" href="' + serviceUrl(service) + '" data-animate="fade-up" data-delay="' + delay + '">' +
        '<span class="service-tile__media">' +
          '<img src="' + image + '" alt="" width="1200" height="800" loading="lazy" decoding="async">' +
          '<span class="service-tile__code">' + escapeHtml(service.code || '') + '</span>' +
        '</span>' +
        '<span class="service-tile__body">' +
          '<h3 class="service-tile__title">' + escapeHtml(service.title) + '</h3>' +
          '<span class="service-tile__summary">' + escapeHtml(service.summary) + '</span>' +
          '<span class="service-tile__more">Подробнее <span aria-hidden="true">→</span></span>' +
        '</span>' +
      '</a>';
  }

  function renderBranchPage() {
    var root = document.querySelector('[data-branch-catalog]');
    if (!root) return;
    var branchId = root.getAttribute('data-branch-catalog');
    var branch = data.branches[branchId];
    if (!branch) return;

    var categories = data.categories.filter(function (category) { return category.branch === branchId; });
    var counter = 0;
    var html = '';

    categories.forEach(function (category, categoryIndex) {
      var muted = categoryIndex % 2 === 1 ? ' catalog-category--muted' : '';
      html += '' +
        '<section class="catalog-category section' + muted + '" id="' + category.id + '" aria-labelledby="category-title-' + category.id + '">' +
          '<div class="container">' +
            '<div class="category-head" data-animate="fade-up">' +
              '<div class="category-head__top">' +
                '<span class="category-head__number">' + escapeHtml(category.number) + '</span>' +
                '<p class="eyebrow eyebrow--dark">' + escapeHtml(branch.title) + ' · направление ' + escapeHtml(category.number) + '</p>' +
              '</div>' +
              '<h2 id="category-title-' + category.id + '">' + escapeHtml(category.title) + '</h2>' +
              '<p class="category-head__lead">' + escapeHtml(category.description) + '</p>' +
            '</div>' +
            '<div class="service-grid" data-count="' + category.services.length + '">';
      category.services.forEach(function (service, index) {
        html += serviceTile(service, index);
      });
      html += '</div></div></section>';
      counter += category.services.length;
    });

    root.innerHTML = html;
    initReveal(root);

    if (window.location.hash) {
      var target = document.getElementById(window.location.hash.slice(1));
      if (target) {
        window.requestAnimationFrame(function () { target.scrollIntoView({ block: 'start' }); });
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Страница отдельной услуги                                           */
  /* ------------------------------------------------------------------ */

  function relatedCard(service) {
    return '' +
      '<a class="related-card" href="' + serviceUrl(service) + '">' +
        '<span class="related-card__media"><img src="' + data.imagePath(service.id) + '" alt="" width="600" height="400" loading="lazy" decoding="async"></span>' +
        '<span class="related-card__body">' +
          '<span class="related-card__title">' + escapeHtml(service.title) + '</span>' +
          '<span class="related-card__arrow" aria-hidden="true">→</span>' +
        '</span>' +
      '</a>';
  }

  function renderServicePage() {
    var root = document.querySelector('[data-service-page]');
    if (!root) return;

    var params = new URLSearchParams(window.location.search);
    var slug = params.get('slug') || '';
    var service = servicesById[slug];
    var content = root.querySelector('[data-service-content]');
    var notFound = root.querySelector('[data-service-not-found]');

    if (!service) {
      if (content) content.hidden = true;
      if (notFound) notFound.hidden = false;
      document.title = 'Услуга не найдена — Овен';
      return;
    }

    var category = service.categoryData;
    var branch = service.branchData;
    var image = data.imagePath(service.id);

    if (content) content.hidden = false;
    if (notFound) notFound.hidden = true;

    document.title = service.title + ' — ' + branch.title + ' — Овен';
    var metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) metaDescription.setAttribute('content', service.summary);

    function setText(selector, value) {
      root.querySelectorAll(selector).forEach(function (el) { el.textContent = value; });
    }

    setText('[data-service-title]', service.title);
    setText('[data-service-summary]', service.summary);
    setText('[data-service-description]', service.description);
    setText('[data-service-branch]', branch.title);
    setText('[data-service-category]', category.title);
    setText('[data-service-category-short]', category.shortTitle);
    setText('[data-service-code]', service.code || '');

    root.querySelectorAll('[data-service-branch-link]').forEach(function (el) { el.href = branch.page; });
    root.querySelectorAll('[data-service-category-link]').forEach(function (el) {
      el.href = branch.page + '#' + category.id;
    });

    var imageEl = root.querySelector('[data-service-image]');
    if (imageEl) {
      imageEl.src = image;
      imageEl.alt = service.title + ' — Овен';
    }

    root.setAttribute('data-service-category', service.category);
    var motion = root.querySelector('[data-service-motion]');
    if (motion) motion.setAttribute('data-motif', service.category);

    var builder = root.querySelector('[data-service-builder]');
    if (builder) {
      var builderPhrases = {
        stainless: 'Жми — сварим!',
        metal: 'Жми — закрутим!',
        concrete: 'Жми — отольём!',
        private: 'Жми — построим!',
        industrial: 'Жми — запустим!',
        networks: 'Жми — подключим!'
      };
      builder.setAttribute('data-motif', service.category);
      var bubble = builder.querySelector('.service-builder__bubble');
      if (bubble) bubble.textContent = builderPhrases[service.category] || 'Жми сюда!';
    }

    var related = category.services.filter(function (item) { return item.id !== service.id; });
    var relatedRoot = root.querySelector('[data-related-services]');
    if (relatedRoot) {
      relatedRoot.innerHTML = related.map(relatedCard).join('');
      if (!related.length) {
        var wrap = relatedRoot.closest('[data-related-block]');
        if (wrap) wrap.hidden = true;
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Запуск                                                              */
  /* ------------------------------------------------------------------ */

  function initBackToTop() {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'back-to-top';
    button.setAttribute('aria-label', 'Наверх');
    button.setAttribute('title', 'Наверх');
    button.innerHTML = '<span class="back-to-top__icon" aria-hidden="true">↑</span>';
    document.body.appendChild(button);

    var ticking = false;

    function update() {
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      var visible = scrollTop > 420;
      button.classList.toggle('is-visible', visible);
      button.setAttribute('aria-hidden', String(!visible));
      button.tabIndex = visible ? 0 : -1;
      ticking = false;
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    button.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });

    update();
  }

  function start() {
    initTheme();
    initMenu();
    initYandexModal();
    initRequisitesModal();
    initSearchWidgets();
    renderBranchPage();
    renderServicePage();
    initReveal(document);
    initBackToTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
