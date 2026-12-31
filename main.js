// 파일을 직접 열어 볼 때는 폴더 주소가 목록으로 열리므로 index.html을 붙인다
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href^="."][href$="/"]')) link.href += 'index.html';
}

// 영상: 화면에 보일 때만 재생하고, 움직임을 줄이도록 설정한 사람에게는 자동으로 재생하지 않는다
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const icons = '<svg class="stop" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg><svg class="go" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>';

const watcher = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) target.pause();
    else if (!target.stopped) target.play().catch(() => {});
  }
}, { threshold: 0.35 });

for (const clip of document.querySelectorAll('.clip')) {
  const video = clip.querySelector('video');
  const button = Object.assign(document.createElement('button'), { type: 'button', className: 'pause', innerHTML: icons });
  const show = () => {
    clip.classList.toggle('is-paused', video.paused);
    button.setAttribute('aria-label', video.paused ? '영상 재생' : '영상 멈추기');
  };
  video.controls = false;
  video.stopped = calm.matches;
  button.addEventListener('click', () => {
    video.stopped = !video.paused;
    if (video.paused) video.play().catch(() => {}); else video.pause();
  });
  video.addEventListener('play', show);
  video.addEventListener('pause', show);
  clip.append(button);
  show();
  watcher.observe(video);
}

// 첫 페이지: 도구와 작업 고르기
const tabs = [...document.querySelectorAll('.switch [role="tab"]')];
const chooseTool = tab => {
  const task = document.querySelector('.demo:not([hidden]) [aria-pressed="true"]')?.dataset.task;
  for (const other of tabs) {
    other.setAttribute('aria-selected', other === tab);
    other.tabIndex = other === tab ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = other !== tab;
  }
  document.querySelector(`#${tab.getAttribute('aria-controls')} [data-task="${task}"]`)?.click();
};
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => chooseTool(tab));
  tab.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const next = tabs[(index + 1) % tabs.length];
      next.focus();
      chooseTool(next);
    }
  });
}
for (const demo of document.querySelectorAll('.demo')) {
  const video = demo.querySelector('video');
  const buttons = [...demo.querySelectorAll('[data-task]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const other of buttons) other.setAttribute('aria-pressed', other === button);
      const base = `./assets/${demo.dataset.tool}/${button.dataset.task}`;
      if (video.getAttribute('src') === `${base}.mp4`) return;
      video.poster = `${base}.jpg`;
      video.src = `${base}.mp4`;
      video.setAttribute('aria-label', button.querySelector('span').textContent);
      if (!video.stopped) video.play().catch(() => {});
    });
  }
}

// 설치 명령 복사
const copy = document.getElementById('copy-command');
if (copy && navigator.clipboard?.writeText) {
  const status = document.getElementById('copy-status');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById('install-command').textContent);
      copy.textContent = '복사됨';
      status.textContent = '설치 명령을 복사했습니다.';
    } catch {
      getSelection().selectAllChildren(document.getElementById('install-command'));
      status.textContent = '설치 명령을 선택했습니다. Ctrl+C로 복사하세요.';
    }
    setTimeout(() => { copy.textContent = '복사'; status.textContent = ''; }, 1600);
  });
}
