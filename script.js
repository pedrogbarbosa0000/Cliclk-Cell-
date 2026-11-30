/* ==========================================================
   CLICK CELL - Scripts
   ========================================================== */

(() => {
  'use strict';

  // ---------- Configurações da loja ----------
  const CONFIG = {
    whatsappNumber: '5521992888362', // DDI 55 + DDD 21 + número
    defaultMessage: 'Olá! Vim pelo site da Click Cell e gostaria de mais informações.',
    address: "Estrada Rio D'ouro, 413 - Km 51, Xerém, Duque de Caxias - RJ, 25245-810",
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  // ---------- WhatsApp ----------
  const buildWhatsUrl = (message) =>
    `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

  const openWhats = (message) => {
    window.open(buildWhatsUrl(message), '_blank', 'noopener');
  };

  // Todos os elementos com a classe .js-whats abrem o WhatsApp
  $$('.js-whats').forEach((el) => {
    el.setAttribute('href', buildWhatsUrl(el.dataset.msg || CONFIG.defaultMessage));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
  });

  // ---------- Mensagem -> WhatsApp ----------
  const form = $('#whatsForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const texto = $('#mensagem').value.trim();
      openWhats(texto || CONFIG.defaultMessage);
    });
  }

  // ---------- Header: sombra ao rolar + link ativo ----------
  const header = $('#header');
  const sections = $$('main section[id]');
  const navLinks = $$('.nav__link');

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);

    const pos = window.scrollY + 120;
    let current = sections[0]?.id;
    sections.forEach((s) => { if (s.offsetTop <= pos) current = s.id; });
    navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${current}`));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Menu mobile ----------
  const burger = $('#burger');
  const nav = $('#nav');

  const toggleMenu = (force) => {
    const open = typeof force === 'boolean' ? force : !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };

  burger.addEventListener('click', () => toggleMenu());
  $$('a', nav).forEach((a) => a.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });

  // ---------- Animação de entrada ao rolar ----------
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealEls.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 4) * 80}ms`;
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // ---------- Contador animado (hero) ----------
  const fmt = (n, decimals) =>
    n.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased, decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach((el) => countIO.observe(el));
  }

  // ---------- Copiar endereço ----------
  const toast = (text) => {
    let t = $('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2200);
  };

  const copyBtn = $('#copyAddress');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(CONFIG.address);
        toast('Endereço copiado!');
      } catch {
        // Fallback para navegadores sem Clipboard API
        const ta = document.createElement('textarea');
        ta.value = CONFIG.address;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        toast('Endereço copiado!');
      }
    });
  }

  // ---------- Ano no rodapé ----------
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
})();