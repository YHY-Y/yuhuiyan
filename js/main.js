/* 화면 동작: 언어 선택, 프로젝트 분류, 상세보기. 콘텐츠는 data/에서 수정하세요. */
(() => {
  'use strict';

  const { projects, translations } = window.PORTFOLIO_DATA;
  const languageButtons = document.querySelectorAll('[data-lang]');
  const filterButtons = document.querySelectorAll('[data-filter]');
  const dialog = document.querySelector('#project-dialog');
  const dialogContent = document.querySelector('#dialog-content');
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();
  let language = 'ko';
  let currentProject = null;

  const translate = (text) => translations[text]?.[language] ?? text;
  const escapeHTML = (text = '') => String(text).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);

  function translateText() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement.closest('script, style, .language-switch, #dialog-content')) continue;
      if (!originalText.has(node)) originalText.set(node, node.nodeValue);
      const source = originalText.get(node);
      const key = source.trim();
      if (translations[key]) node.nodeValue = source.replace(key, translate(key));
    }
  }

  function translateAttributes() {
    document.querySelectorAll('[aria-label], img[alt]').forEach((element) => {
      if (!originalAttributes.has(element)) {
        originalAttributes.set(element, {
          label: element.getAttribute('aria-label'),
          alt: element.getAttribute('alt'),
        });
      }
      const original = originalAttributes.get(element);
      if (original.label) element.setAttribute('aria-label', translate(original.label));
      if (original.alt) element.setAttribute('alt', translate(original.alt));
    });
  }

  function renderProject() {
    if (currentProject === null) return;
    const project = projects[currentProject];
    const title = escapeHTML(translate(project.title));
    const link = project.url
      ? `<a class="primary" href="${escapeHTML(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(translate('사이트 방문하기'))}</a>`
      : '';
    dialogContent.innerHTML = `
      <div class="eyebrow">${escapeHTML(translate('PROJECT DETAIL'))} / ${escapeHTML(translate(project.tags))}</div>
      <h2 id="dialog-title">${title}</h2>
      <img src="${escapeHTML(project.image)}" alt="${title}" width="1600" height="1000">
      <div class="metric">${escapeHTML(translate(project.metric))}</div>
      <p>${escapeHTML(translate(project.detail))}</p>
      ${link}`;
  }

  function setLanguage(next) {
    if (!['ko', 'en', 'zh'].includes(next)) return;
    language = next;
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : next;
    translateText();
    translateAttributes();
    document.title = translate('유혜연 — 아이디어를 현실로');
    document.querySelector('meta[name="description"]').content = translate(
      '유혜연의 개인 포트폴리오. AI 연구부터 콘텐츠, 웹서비스, 모바일 앱까지 아이디어를 구현합니다.',
    );
    languageButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === next));
    });
    renderProject();
    // 일부 Safari 개인정보 보호 모드에서도 본문은 계속 동작합니다.
    try { localStorage.setItem('huiyan-language', next); } catch { /* 저장 불가 시 현재 방문에만 적용 */ }
  }

  languageButtons.forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.lang));
  });

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((item) => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      document.querySelectorAll('.project').forEach((project) => {
        project.hidden = button.dataset.filter !== 'all' && project.dataset.category !== button.dataset.filter;
      });
    });
  });

  document.querySelectorAll('[data-project]').forEach((button) => {
    button.addEventListener('click', () => {
      currentProject = Number(button.dataset.project);
      renderProject();
      dialog.setAttribute('aria-labelledby', 'dialog-title');
      dialog.showModal();
    });
  });
  document.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  let initialLanguage = 'ko';
  try {
    const stored = localStorage.getItem('huiyan-language');
    if (['ko', 'en', 'zh'].includes(stored)) initialLanguage = stored;
  } catch { /* 브라우저 저장소 없이도 기본 한국어로 표시 */ }
  setLanguage(initialLanguage);
})();
