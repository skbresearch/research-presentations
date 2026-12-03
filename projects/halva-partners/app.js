(() => {
  'use strict';
  const slides = [...document.querySelectorAll('.slide')];
  const viewport = document.getElementById('viewport');
  const stage = document.getElementById('stage');
  const canvas = document.getElementById('canvas');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const jump = document.getElementById('jump');
  const counter = document.getElementById('counter');
  const error = document.getElementById('media-error');
  let index = 0;
  function fit() {
    const style = getComputedStyle(viewport);
    const w = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const h = viewport.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const scale = Math.max(.01, Math.min(w / 1920, h / 1080));
    stage.style.width = `${1920 * scale}px`;
    stage.style.height = `${1080 * scale}px`;
    canvas.style.transform = `scale(${scale})`;
  }
  function show(value, updateHash = true) {
    const target = Math.min(slides.length - 1, Math.max(0, Number.isFinite(value) ? value : 0));
    document.querySelectorAll('video').forEach(video => video.pause());
    index = target;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    slides[index].querySelectorAll('video').forEach(video => { if (video.preload === 'none') video.preload = 'metadata'; });
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    jump.value = String(index);
    counter.textContent = `${index + 1} / ${slides.length}`;
    document.title = `${index + 1} / ${slides.length} · Промокоды Халвы`;
    error.hidden = true;
    if (updateHash) history.replaceState(null, '', `#${index + 1}`);
  }
  function fromHash() { const number = Number(location.hash.slice(1)); show(Number.isInteger(number) && number > 0 ? number - 1 : 0, false); }
  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  jump.addEventListener('change', () => show(Number(jump.value)));
  document.querySelectorAll('[data-slide-target]').forEach(button => button.addEventListener('click', () => {
    show(Number(button.dataset.slideTarget) - 1);
    button.blur();
  }));
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('video,select,input,textarea,[contenteditable]')) return;
    if (index >= 5 && index <= 7 && ['1','2','3'].includes(event.key)) { event.preventDefault(); show(4 + Number(event.key)); }
    if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); show(index + 1); }
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); show(index - 1); }
    if (event.key === 'Home') { event.preventDefault(); show(0); }
    if (event.key === 'End') { event.preventDefault(); show(slides.length - 1); }
  });
  document.querySelectorAll('video').forEach(video => video.addEventListener('error', () => {
    if (video.closest('.slide').hidden) return;
    error.textContent = 'Не удалось открыть видео. Проверьте, что папка assets передана вместе с презентацией.';
    error.hidden = false;
  }));
  document.getElementById('fullscreen').addEventListener('click', async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch (_) { /* Browser may disable fullscreen for a shared-drive file. */ }
  });
  new ResizeObserver(fit).observe(viewport);
  document.fonts.ready.then(fit);
  fromHash(); fit();
})();
