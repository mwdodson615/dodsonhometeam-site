(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var videos = document.querySelectorAll('video.hero-video, .community-video video');
  if (!videos.length) return;

  function markPlaying(video) {
    var media = video.closest('.hero-media, .community-video');
    if (!media) return;
    media.classList.add('is-playing');
    var poster = media.querySelector('.hero-poster, .community-poster');
    if (poster) poster.style.animation = 'none';
  }

  function tryPlay(video) {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    var playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(function () {});
    }
  }

  videos.forEach(function (video) {
    video.addEventListener('playing', function () { markPlaying(video); });
    video.addEventListener('timeupdate', function () {
      if (video.currentTime > 0) markPlaying(video);
    });
    if (!video.paused && video.currentTime > 0) markPlaying(video);
    tryPlay(video);
  });

  function unlock() {
    videos.forEach(tryPlay);
    window.removeEventListener('touchstart', unlock);
    window.removeEventListener('scroll', unlock);
  }

  window.addEventListener('load', function () { videos.forEach(tryPlay); });
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('scroll', unlock, { passive: true });
})();
