const copyButton = document.getElementById('copy-command');
const installCommand = document.getElementById('install-command');
const copyStatus = document.getElementById('copy-status');

if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  let resetLabel;

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(installCommand.textContent);
      copyButton.textContent = '복사됨';
      copyStatus.textContent = '설치 명령을 복사했습니다.';
    } catch {
      window.getSelection().selectAllChildren(installCommand);
      copyButton.textContent = '선택됨';
      copyStatus.textContent = '설치 명령을 선택했습니다. Ctrl+C 또는 Command+C로 복사하세요.';
    }
    clearTimeout(resetLabel);
    resetLabel = setTimeout(() => {
      copyButton.textContent = '복사';
      copyStatus.textContent = '';
    }, 1600);
  });
}

const topBar = document.querySelector('.top');
const markStuck = () => topBar.classList.toggle('is-stuck', window.scrollY > 0);
window.addEventListener('scroll', markStuck, { passive: true });
markStuck();
