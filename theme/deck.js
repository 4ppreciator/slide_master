// 모든 덱이 함께 쓰는 발표 설정. 덱의 index.html 맨 끝에서 불러온다.
(() => {
  const slides = [...document.querySelectorAll('.reveal .slides section')].filter(
    (section) => !section.querySelector(':scope > section'),
  );
  slides.forEach((section, i) => (section.dataset.number = i + 1));

  Reveal.initialize({
    width: 1920,
    height: 1080,
    margin: 0,
    maxScale: 4,
    display: 'grid',
    center: false,
    controls: false,
    progress: false,
    hash: true,
    transition: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'fade',
    transitionSpeed: 'fast',
    scrollActivationWidth: null,
    pdfSeparateFragments: false,
    pdfMaxPagesPerSlide: 1,
    plugins: [RevealNotes],
  });
})();
