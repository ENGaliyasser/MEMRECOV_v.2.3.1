(function () {
  const accessKey = 'memrecov_reason_unlocked';

  if (sessionStorage.getItem(accessKey) !== '1') {
    window.location.replace('index.html');
    return;
  }
  sessionStorage.removeItem(accessKey);

  const page = document.getElementById('reason-page');
  const content = document.getElementById('reason-content');
  const returnLink = document.getElementById('return-to-archive');

  returnLink.addEventListener('click', event => {
    event.preventDefault();
    sessionStorage.setItem('memrecov_return_to_archive', '1');
    window.location.assign('index.html');
  });

  window.FILE_CONTENTS.reason_she_left.forEach(({ text, type }, index) => {
    if (!text) {
      const spacer = document.createElement('p');
      spacer.className = 'spacer';
      spacer.setAttribute('aria-hidden', 'true');
      content.appendChild(spacer);
      return;
    }

    const line = document.createElement('p');
    line.textContent = text;
    if (type === 'amber') line.classList.add('amber');
    line.style.animationDelay = (index * 220) + 'ms';
    content.appendChild(line);
  });

  page.hidden = false;
})();
