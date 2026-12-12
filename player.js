/* =========================================================
   MUSIC PLAYER
   ---------------------------------------------------------
   CARA TAMBAH LAGU: edit daftar PLAYLIST di bawah ini.

   Pilihan A (paling gampang & paling stabil) -> file mp3
     { title: "Judul", artist: "Artis", file: "music/lagu1.mp3" }

   Pilihan B -> link YouTube (cukup ambil ID-nya)
     link: https://www.youtube.com/watch?v=dQw4w9WgXcQ
     ID  : dQw4w9WgXcQ   (yang setelah "v=")
     { title: "Judul", artist: "Artis", youtube: "dQw4w9WgXcQ" }
   ========================================================= */
const PLAYLIST = [
  { title: "Perfect", artist: "Ed sheeran", file: "music/lagu1.mp3" },
  // { title: "Judul Lagu 2", artist: "Nama Artis", youtube: "ID_VIDEO_YOUTUBE" },
];

(function () {
  if (!PLAYLIST.length) return;

  const ICON = {
    play: '<svg class="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg class="i-pause" viewBox="0 0 24 24"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM19 5.7v12.6a.8.8 0 0 1-1.25.66L9.5 13.2a.8.8 0 0 1 0-1.32l8.25-6.1A.8.8 0 0 1 19 5.7z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM5 5.7v12.6a.8.8 0 0 0 1.25.66l8.25-5.76a.8.8 0 0 0 0-1.32L6.25 5.04A.8.8 0 0 0 5 5.7z"/></svg>',
  };

  // ---------- build UI ----------
  const root = document.createElement("div");
  root.className = "mp collapsed" + (PLAYLIST.length === 1 ? " single" : "");
  root.innerHTML = `
    <button class="mp-fab" aria-label="Putar lagu">
      <div class="mp-disc"></div>
      <span class="mp-fab-note">♪</span>
    </button>
    <div class="mp-card">
      <div class="mp-top">
        <div class="mp-disc"></div>
        <div class="mp-info">
          <div class="mp-title"></div>
          <div class="mp-artist"></div>
        </div>
        <button class="mp-min" aria-label="Tutup player">✕ Tutup</button>
      </div>
      <div class="mp-bar"><div class="mp-bar-fill"></div></div>
      <div class="mp-time"><span class="mp-cur">0:00</span><span class="mp-dur">0:00</span></div>
      <div class="mp-ctrl">
        <button class="mp-sk mp-prev" aria-label="Sebelumnya">${ICON.prev}</button>
        <button class="mp-play" aria-label="Play / Pause">${ICON.play}${ICON.pause}</button>
        <button class="mp-sk mp-next" aria-label="Berikutnya">${ICON.next}</button>
      </div>
      <div class="mp-msg"></div>
    </div>`;
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const elTitle = $(".mp-title"), elArtist = $(".mp-artist");
  const elFill = $(".mp-bar-fill"), elBar = $(".mp-bar");
  const elCur = $(".mp-cur"), elDur = $(".mp-dur"), elMsg = $(".mp-msg");
  const showMsg = (t) => { elMsg.textContent = t || ""; elMsg.classList.toggle("show", !!t); };

  // ---------- state ----------
  let idx = 0;
  let playing = false;
  const audio = new Audio();
  audio.preload = "metadata";
  let yt = null, ytReady = false, ytQueue = [], ytLoadedId = null;

  const fmt = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    return Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  };
  const setPlaying = (v) => { playing = v; root.classList.toggle("playing", v); };
  const setProgress = (cur, dur) => {
    elFill.style.width = dur ? (cur / dur) * 100 + "%" : "0%";
    elCur.textContent = fmt(cur);
    elDur.textContent = fmt(dur);
  };

  // ---------- YouTube (hanya dimuat kalau ada lagu YouTube) ----------
  const firstYT = PLAYLIST.find((s) => s.youtube);
  if (firstYT) {
    const holder = document.createElement("div");
    holder.id = "mpYT";
    holder.innerHTML = '<div id="mpYTPlayer"></div>';
    document.body.appendChild(holder);
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
    window.onYouTubeIframeAPIReady = function () {
      yt = new YT.Player("mpYTPlayer", {
        width: "220", height: "220",
        videoId: firstYT.youtube,
        playerVars: { playsinline: 1, controls: 0, origin: location.origin },
        events: {
          onReady: () => {
            ytReady = true;
            ytLoadedId = firstYT.youtube;
            ytQueue.forEach((fn) => fn());
            ytQueue = [];
          },
          onError: () => {
            setPlaying(false);
            showMsg("Video ini diblokir pemiliknya untuk diputar di web lain. Coba video lain / pakai mp3.");
          },
          onStateChange: (e) => {
            if (!PLAYLIST[idx].youtube) return;
            if (e.data === YT.PlayerState.PLAYING) { setPlaying(true); showMsg(""); }
            else if (e.data === YT.PlayerState.PAUSED) setPlaying(false);
            else if (e.data === YT.PlayerState.ENDED) go(1);
          },
        },
      });
    };
  }
  const whenYT = (fn) => (ytReady ? fn() : ytQueue.push(fn));

  // ---------- core ----------
  function showInfo() {
    const s = PLAYLIST[idx];
    elTitle.textContent = s.title;
    elArtist.textContent = s.artist;
    setProgress(0, 0);
  }

  function playCurrent() {
    const s = PLAYLIST[idx];
    if (s.file) {
      if (ytReady) yt.pauseVideo();
      if (audio.getAttribute("src") !== s.file) audio.src = s.file;
      audio.play().catch(() => {});
    } else {
      audio.pause();
      whenYT(() => {
        showMsg("");
        yt.unMute(); yt.setVolume(100);
        if (ytLoadedId !== s.youtube) { yt.loadVideoById(s.youtube); ytLoadedId = s.youtube; }
        else yt.playVideo();
      });
    }
  }
  function pauseCurrent() {
    if (PLAYLIST[idx].file) audio.pause();
    else if (ytReady) yt.pauseVideo();
  }
  function toggle() { playing ? pauseCurrent() : playCurrent(); }
  function go(step) {
    idx = (idx + step + PLAYLIST.length) % PLAYLIST.length;
    showInfo();
    showMsg("");
    playCurrent();
  }

  // audio events
  audio.addEventListener("play", () => setPlaying(true));
  audio.addEventListener("pause", () => setPlaying(false));
  audio.addEventListener("timeupdate", () => setProgress(audio.currentTime, audio.duration));
  audio.addEventListener("loadedmetadata", () => setProgress(audio.currentTime, audio.duration));
  audio.addEventListener("ended", () => (PLAYLIST.length === 1 ? (audio.currentTime = 0, audio.play()) : go(1)));

  // youtube progress polling
  setInterval(() => {
    if (!ytReady || !PLAYLIST[idx].youtube || !playing) return;
    setProgress(yt.getCurrentTime(), yt.getDuration());
  }, 500);

  // seek
  elBar.addEventListener("click", (e) => {
    const r = elBar.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    if (PLAYLIST[idx].file) { if (audio.duration) audio.currentTime = p * audio.duration; }
    else if (ytReady) yt.seekTo(p * yt.getDuration(), true);
  });

  // ---------- buttons ----------
  $(".mp-fab").addEventListener("click", () => {
    root.classList.remove("collapsed");
    root.classList.add("used");
    if (!playing) playCurrent();   // klik icon -> langsung main
  });
  $(".mp-min").addEventListener("click", () => root.classList.add("collapsed"));
  $(".mp-play").addEventListener("click", toggle);
  $(".mp-prev").addEventListener("click", () => go(-1));
  $(".mp-next").addEventListener("click", () => go(1));

  showInfo();
})();
