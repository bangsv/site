/* Овен — портфолио: фильтры, bento-сетка, лайтбокс с клавиатурной навигацией. */
(function () {
  'use strict';

  var data = window.OVEN_PORTFOLIO;
  var grid = document.querySelector('[data-portfolio-grid]');
  var filtersRoot = document.querySelector('[data-portfolio-filters]');
  var statusEl = document.querySelector('[data-portfolio-status]');
  var emptyEl = document.querySelector('[data-portfolio-empty]');
  var resetButton = document.querySelector('[data-portfolio-reset]');
  var countEl = document.querySelector('[data-portfolio-count]');
  if (!data || !grid || !filtersRoot) return;

  var activeFilter = 'all';
  var visibleProjects = [];
  var cards = [];
  var lightbox = null;
  var lightboxIndex = 0;
  var lastFocused = null;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function filteredProjects(filterId) {
    return data.projects.filter(function (project) {
      return filterId === 'all' || project.category === filterId;
    });
  }

  function countFor(filterId) {
    return filteredProjects(filterId).length;
  }

  function cardMarkup(project, index) {
    var delay = Math.min(index * 0.045, 0.32).toFixed(2);
    var classes = 'portfolio-card' + (project.featured ? ' portfolio-card--wide' : '');
    return '' +
      '<article class="' + classes + '" data-portfolio-card data-category="' + escapeHtml(project.category) + '" data-animate="fade-up" data-delay="' + delay + '">' +
        '<button class="portfolio-card__button" type="button" data-project-index="' + index + '" aria-label="Открыть проект: ' + escapeHtml(project.title) + '">' +
          '<img class="portfolio-card__image" src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.alt) + '" width="1280" height="960" loading="lazy" decoding="async">' +
          '<span class="portfolio-card__shade" aria-hidden="true"></span>' +
          '<span class="portfolio-card__content">' +
            '<span class="portfolio-card__top">' +
              '<span class="portfolio-card__num">' + pad(index + 1) + '</span>' +
              '<span class="portfolio-card__tag">' + escapeHtml(project.categoryLabel) + '</span>' +
            '</span>' +
            '<span class="portfolio-card__bottom">' +
              '<span class="portfolio-card__title">' + escapeHtml(project.title) + '</span>' +
              '<span class="portfolio-card__text">' + escapeHtml(project.description) + '</span>' +
              '<span class="portfolio-card__more">Смотреть проект <span aria-hidden="true">↗</span></span>' +
            '</span>' +
          '</span>' +
        '</button>' +
      '</article>';
  }

  function renderFilters() {
    filtersRoot.innerHTML = data.filters.map(function (filter) {
      var count = countFor(filter.id);
      var active = filter.id === activeFilter;
      return '<button class="portfolio-filter' + (active ? ' is-active' : '') + '" type="button" data-filter="' + escapeHtml(filter.id) + '" aria-pressed="' + String(active) + '">' +
        escapeHtml(filter.title) + ' <span>' + count + '</span></button>';
    }).join('');
  }

  function renderCards() {
    grid.innerHTML = data.projects.map(cardMarkup).join('');
    cards = Array.prototype.slice.call(grid.querySelectorAll('[data-portfolio-card]'));
    if (countEl) countEl.textContent = String(data.projects.length);
  }

  function applyFilter(filterId) {
    activeFilter = filterId;
    var projects = filteredProjects(filterId);
    var ids = {};
    projects.forEach(function (project) { ids[project.id] = true; });

    cards.forEach(function (card) {
      var project = data.projects[Number(card.querySelector('[data-project-index]').getAttribute('data-project-index'))];
      card.classList.toggle('is-hidden', !ids[project.id]);
    });

    filtersRoot.querySelectorAll('.portfolio-filter').forEach(function (button) {
      var active = button.getAttribute('data-filter') === filterId;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    if (statusEl) {
      statusEl.textContent = 'Показано ' + projects.length + ' из ' + data.projects.length + ' проектов';
    }
    if (emptyEl) emptyEl.hidden = projects.length !== 0;
  }

  function buildLightbox() {
    var el = document.createElement('div');
    el.className = 'portfolio-lightbox';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '' +
      '<div class="portfolio-lightbox__backdrop" data-lightbox-close></div>' +
      '<div class="portfolio-lightbox__dialog" role="dialog" aria-modal="true" aria-labelledby="lightbox-title">' +
        '<button class="portfolio-lightbox__close" type="button" data-lightbox-close aria-label="Закрыть просмотр проекта">×</button>' +
        '<figure class="portfolio-lightbox__media"><img class="portfolio-lightbox__image" src="" alt=""></figure>' +
        '<div class="portfolio-lightbox__info">' +
          '<span class="portfolio-lightbox__tag" data-lightbox-tag></span>' +
          '<h2 id="lightbox-title" data-lightbox-title></h2>' +
          '<p class="portfolio-lightbox__text" data-lightbox-text></p>' +
          '<div class="portfolio-lightbox__meta">' +
            '<span data-lightbox-location></span>' +
            '<span data-lightbox-year></span>' +
            '<span class="portfolio-lightbox__count" data-lightbox-count></span>' +
          '</div>' +
          '<div class="portfolio-lightbox__controls">' +
            '<button class="portfolio-lightbox__nav" type="button" data-lightbox-prev aria-label="Предыдущий проект">←</button>' +
            '<button class="portfolio-lightbox__nav" type="button" data-lightbox-next aria-label="Следующий проект">→</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);

    el.querySelectorAll('[data-lightbox-close]').forEach(function (button) {
      button.addEventListener('click', closeLightbox);
    });
    el.querySelector('[data-lightbox-prev]').addEventListener('click', function () { stepLightbox(-1); });
    el.querySelector('[data-lightbox-next]').addEventListener('click', function () { stepLightbox(1); });
    return el;
  }

  function showLightboxProject(index) {
    if (!visibleProjects.length) return;
    lightboxIndex = (index + visibleProjects.length) % visibleProjects.length;
    var project = visibleProjects[lightboxIndex];
    var image = lightbox.querySelector('.portfolio-lightbox__image');
    image.src = project.image;
    image.alt = project.alt;
    lightbox.querySelector('[data-lightbox-tag]').textContent = project.categoryLabel;
    lightbox.querySelector('[data-lightbox-title]').textContent = project.title;
    lightbox.querySelector('[data-lightbox-text]').textContent = project.description;
    lightbox.querySelector('[data-lightbox-location]').textContent = project.location;
    lightbox.querySelector('[data-lightbox-year]').textContent = project.year;
    lightbox.querySelector('[data-lightbox-count]').textContent = pad(lightboxIndex + 1) + ' / ' + pad(visibleProjects.length);
    var info = lightbox.querySelector('.portfolio-lightbox__info');
    if (info) info.scrollTop = 0;
  }

  function openLightbox(projectId, trigger) {
    visibleProjects = filteredProjects(activeFilter);
    var index = visibleProjects.findIndex(function (project) { return project.id === projectId; });
    if (index < 0) {
      visibleProjects = data.projects.slice();
      index = visibleProjects.findIndex(function (project) { return project.id === projectId; });
    }
    if (index < 0) return;
    if (!lightbox) lightbox = buildLightbox();
    lastFocused = trigger || document.activeElement;
    showLightboxProject(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var closeButton = lightbox.querySelector('.portfolio-lightbox__close');
    window.requestAnimationFrame(function () {
      if (closeButton) closeButton.focus();
    });
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function stepLightbox(direction) {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    showLightboxProject(lightboxIndex + direction);
  }

  function initLightboxKeys() {
    document.addEventListener('keydown', function (event) {
      if (!lightbox || !lightbox.classList.contains('is-open')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      }
    });
  }

  function initEvents() {
    filtersRoot.addEventListener('click', function (event) {
      var button = event.target.closest('[data-filter]');
      if (!button) return;
      var filterId = button.getAttribute('data-filter');
      if (!filterId || filterId === activeFilter) return;
      applyFilter(filterId);
    });

    if (resetButton) {
      resetButton.addEventListener('click', function () {
        applyFilter('all');
      });
    }

    grid.addEventListener('click', function (event) {
      var button = event.target.closest('[data-project-index]');
      if (!button) return;
      var project = data.projects[Number(button.getAttribute('data-project-index'))];
      if (project) openLightbox(project.id, button);
    });
  }

  renderFilters();
  renderCards();
  initEvents();
  initLightboxKeys();
  applyFilter('all');
})();
