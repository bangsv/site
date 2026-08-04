const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');
if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const opened = navigation.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(opened));
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navigation.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
}

const callbackModal = document.querySelector('#callback-modal');
const serviceModal = document.querySelector('#service-modal');
const yaModal = document.querySelector('#ya-form-modal');
let _yaPreventTouch = null;
const closeModal = modal => {
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  // remove touch prevention when modal closed
  if (_yaPreventTouch) { document.removeEventListener('touchmove', _yaPreventTouch); _yaPreventTouch = null; }
};
if (callbackModal) {
  document.querySelectorAll('[data-modal-open]').forEach(button => button.addEventListener('click', () => {
    callbackModal.classList.add('is-open');
    callbackModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    callbackModal.querySelector('input')?.focus();
  }));
  callbackModal.querySelectorAll('[data-modal-close]').forEach(button => button.addEventListener('click', () => closeModal(callbackModal)));
}

if (yaModal) {
  document.querySelectorAll('[data-ya-open]').forEach(button => button.addEventListener('click', () => {
    yaModal.classList.add('is-open');
    yaModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const container = yaModal.querySelector('.ya-form-container');
    if (!container.dataset.loaded) {
      container.textContent = 'Загрузка формы...';
      // Создаём iframe сразу — Яндекс форма требует быть именно в iframe
      const iframe = document.createElement('iframe');
      iframe.src = 'https://forms.yandex.ru/cloud/6a5794cf02848f0fbbd7712c?iframe=1';
      iframe.name = 'ya-form-6a5794cf02848f0fbbd7712c';
      iframe.frameBorder = '0';
      iframe.setAttribute('scrolling', 'yes');
      iframe.style.width = '100%';
      iframe.style.height = '720px';
      iframe.style.border = '0';
      iframe.style.overflow = 'auto';
      container.innerHTML = '';
      container.appendChild(iframe);
      // set adaptive height so the form's submit button is visible across devices
      const adjustHeight = () => {
        // reduce padding on short viewports so iframe gets more space
        const short = window.innerHeight < 900;
        const padding = short ? 90 : 140; // chrome + margins
        const max = Math.min(window.innerHeight - padding, 1400);
        iframe.style.height = Math.max(400, max) + 'px';
        // ensure container doesn't exceed viewport
        container.style.maxHeight = (window.innerHeight - (short ? 56 : 120)) + 'px';
      };
      adjustHeight();
      if (!container.dataset.resizeAttached) {
        window.addEventListener('resize', adjustHeight);
        container.dataset.resizeAttached = 'true';
      }
      container.dataset.loaded = 'true';
    }
    // prevent background scrolling but allow scrolling inside modal on touch devices
    if (!_yaPreventTouch) {
      _yaPreventTouch = function(e) { if (!yaModal.contains(e.target)) e.preventDefault(); };
      document.addEventListener('touchmove', _yaPreventTouch, { passive: false });
    }
  }));
  yaModal.querySelectorAll('[data-ya-modal-close]').forEach(button => button.addEventListener('click', () => closeModal(yaModal)));
}

const services = {
  home: { title: 'Частное строительство', text: 'Строим дома, бани, беседки, веранды и хозяйственные постройки. Помогаем выбрать технологию, готовим смету и ведём весь цикл работ — от фундамента до финальной отделки.' },
  metal: { title: 'Металлоконструкции', text: 'Проектируем, изготавливаем и монтируем надёжные металлоконструкции для складов, ангаров, производственных площадок и других задач вашего бизнеса.' },
  commercial: { title: 'Коммерческие объекты', text: 'Создаём производственные, торговые и складские здания с продуманной логистикой, инженерными решениями и удобством дальнейшей эксплуатации.' }
};
document.querySelectorAll('.service-card').forEach(card => {
  const openService = () => {
    const service = services[card.dataset.service];
    const image = card.querySelector('img');
    if (!serviceModal || !service || !image) return;
    const modalImage = serviceModal.querySelector('.service-modal__image');
    const source = image.currentSrc || image.src;
    const absoluteSource = new URL(source, window.location.href).href;
    const cacheBustedSource = `${absoluteSource}${absoluteSource.includes('?') ? '&' : '?'}v=${Date.now()}`;
    document.querySelectorAll('.service-card').forEach(item => item.classList.toggle('is-active', item === card));
    serviceModal.querySelector('h2').textContent = service.title;
    serviceModal.querySelector('.service-modal__text').textContent = service.text;
    modalImage.classList.remove('is-loaded');
    const preload = new Image();
    preload.src = cacheBustedSource;
    preload.onload = () => {
      modalImage.src = cacheBustedSource;
      modalImage.alt = image.alt || service.title;
      modalImage.classList.add('is-loaded');
    };
    preload.onerror = () => {
      modalImage.alt = image.alt || service.title;
    };
    serviceModal.classList.add('is-open');
    serviceModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };
  card.querySelector('button')?.addEventListener('click', openService);
  card.addEventListener('click', () => {
    if (card.dataset.service) {
      openService();
    }
  });
  card.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openService(); }
  });
});
serviceModal?.querySelectorAll('[data-service-modal-close]').forEach(button => button.addEventListener('click', () => closeModal(serviceModal)));

const cards = [...document.querySelectorAll('.portfolio-card')];
let gallery, galleryIndex = 0;
const closeGallery = () => { if (gallery) { gallery.classList.remove('is-open'); document.body.style.overflow = ''; } };
const showImage = index => {
  galleryIndex = (index + cards.length) % cards.length;
  const source = cards[galleryIndex].querySelector('img');
  gallery.querySelector('img').src = source.src;
  gallery.querySelector('img').alt = source.alt;
  gallery.querySelector('[data-gallery-count]').textContent = `${galleryIndex + 1} / ${cards.length}`;
};
if (cards.length) {
  gallery = document.createElement('div');
  gallery.className = 'gallery-lightbox';
  gallery.innerHTML = '<button class="gallery-lightbox__backdrop" aria-label="Закрыть"></button><button class="gallery-lightbox__close" aria-label="Закрыть">×</button><button class="gallery-lightbox__nav gallery-lightbox__nav--prev" aria-label="Предыдущая фотография">←</button><figure><img src="" alt=""><figcaption data-gallery-count></figcaption></figure><button class="gallery-lightbox__nav gallery-lightbox__nav--next" aria-label="Следующая фотография">→</button>';
  document.body.append(gallery);
  cards.forEach((card, index) => card.addEventListener('click', () => { showImage(index); gallery.classList.add('is-open'); document.body.style.overflow = 'hidden'; }));
  gallery.querySelector('.gallery-lightbox__backdrop').addEventListener('click', closeGallery);
  gallery.querySelector('.gallery-lightbox__close').addEventListener('click', closeGallery);
  gallery.querySelector('.gallery-lightbox__nav--prev').addEventListener('click', () => showImage(galleryIndex - 1));
  gallery.querySelector('.gallery-lightbox__nav--next').addEventListener('click', () => showImage(galleryIndex + 1));
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeModal(callbackModal); closeModal(serviceModal); closeModal(yaModal); closeGallery(); }
  if (gallery?.classList.contains('is-open')) {
    if (event.key === 'ArrowLeft') showImage(galleryIndex - 1);
    if (event.key === 'ArrowRight') showImage(galleryIndex + 1);
  }
});
document.querySelector('.callback-form')?.addEventListener('submit', event => {
  event.preventDefault();
  event.currentTarget.querySelector('.form-message').textContent = 'Спасибо! Мы свяжемся с вами в ближайшее время.';
  event.currentTarget.reset();
});
