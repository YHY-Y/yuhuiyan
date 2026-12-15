/** 정적 사이트 생성. 외부 패키지/네트워크 호출을 사용하지 않습니다. */
import { readFile, writeFile, mkdir, rm, cp, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const loadJSON = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'));
const escapeHTML = (text = '') => String(text).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const profile = await loadJSON('data/profile.json');
const projects = await loadJSON('data/projects.json');
const translations = await loadJSON('data/translations.json');

// 잘못된 이미지 경로나 외부 이미지 의존성이 배포되기 전에 잡습니다.
for (const image of [profile.image, ...projects.map((project) => project.image)]) {
  if (!/^images\/[a-zA-Z0-9_./-]+$/.test(image) || image.includes('..')) {
    throw new Error(`이미지는 images/ 폴더 안에 두세요: ${image}`);
  }
  await access(path.join(root, image));
}
const ids = projects.map((project) => project.id);
if (new Set(ids).size !== ids.length) throw new Error('프로젝트 id는 중복될 수 없습니다.');

function renderProject(project, index) {
  if (!['research', 'web', 'app', 'content'].includes(project.filter)) {
    throw new Error(`알 수 없는 프로젝트 분류: ${project.filter}`);
  }
  if (project.url && !/^https:\/\//.test(project.url)) {
    throw new Error('프로젝트 URL은 https://로 시작해야 합니다.');
  }
  const visitLabel = '사이트 방문하기';
  const link = project.url
    ? `<a class="visit-link" href="${escapeHTML(project.url)}" target="_blank" rel="noopener noreferrer">${visitLabel}</a>`
    : '';
  return `
  <!-- ${escapeHTML(project.id)}: data/projects.json의 ${index + 1}번째 프로젝트 -->
  <article class="project case-card ${escapeHTML(project.theme)}" data-category="${project.filter}" style="--card-index:${index}">
    <div class="case-copy">
      <div class="case-top">
        <span>${String(index + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}</span>
        <span>${escapeHTML(project.category)}</span>
      </div>
      <h3>${escapeHTML(project.title)}</h3>
      <p class="case-description">${escapeHTML(project.description)}</p>
      <div class="case-tags">${project.tags.split('·').map((tag) => `<span>${escapeHTML(tag.trim())}</span>`).join('')}</div>
      <div class="case-bottom">
        <div class="metric">${escapeHTML(project.metric)}</div>
        <div class="case-actions">
          <button class="primary" data-project="${index}">자세히 보기</button>
          ${link}
        </div>
      </div>
    </div>
    <div class="case-media">
      <img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.title)}" width="1600" height="1000" loading="lazy" decoding="async">
    </div>
  </article>`;
}

let html = await readFile(path.join(root, 'index.html'), 'utf8');
html = html.replace('{{PROFILE_IMAGE}}', escapeHTML(profile.image));
html = html.replace('{{PROJECT_CARDS}}', projects.map(renderProject).join('\n'));
if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error('치환되지 않은 HTML 템플릿이 있습니다.');

await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, 'js'), { recursive: true });
await Promise.all(['css', 'images'].map((folder) => cp(path.join(root, folder), path.join(output, folder), { recursive: true })));
await cp(path.join(root, 'js/main.js'), path.join(output, 'js/main.js'));
await writeFile(path.join(output, 'index.html'), html);
// JSON fetch/CDN 없이 같은 서버의 스크립트 하나에서 데이터를 전달합니다.
const browserData = JSON.stringify({ projects, translations }).replace(/</g, '\\u003c');
await writeFile(path.join(output, 'js/site-data.js'), `/* Generated from data/*.json. Edit those source files. */\nwindow.PORTFOLIO_DATA = ${browserData};\n`);
console.log(`완료: dist/ — 프로젝트 ${projects.length}개, 모든 이미지·CSS·JS 자체 호스팅`);
