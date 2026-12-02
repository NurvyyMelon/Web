/**
 * ============================================================================
 *  OFFICIAL YOUTUBE IFRAME MUSIC PLAYER (PLAYLIST BGM)
 *  Menggunakan YouTube IFrame Player API resmi tanpa download file MP3.
 *  Mendukung pilih musik ON/OFF di layar selamat datang, ganti lagu, & volume.
 * ============================================================================
 */
window.PixelMusic = (function () {
  const DATA = window.PROFILE_DATA || {};
  const cfg = DATA.music || {};
  const tracks = Array.isArray(cfg.tracks) ? cfg.tracks : [];

  let player = null;
  let apiLoaded = false;
  let playerReady = false;
  let currentIndex = 0;
  let isPlaying = false;
  let wantsPlay = false;
  let volume = typeof cfg.defaultVolume === "number" ? cfg.defaultVolume : 55;
  let listeners = [];
  let errorStreak = 0;

  function notify() {
    const state = getState();
    listeners.forEach((fn) => {
      try { fn(state); } catch (_) {}
    });
  }

  function getState() {
    return {
      tracks,
      currentIndex,
      currentTrack: tracks[currentIndex] || null,
      isPlaying,
      playerReady,
      volume
    };
  }

  function ensureHostDiv() {
    let host = document.getElementById("yt-bgm-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "yt-bgm-host";
      // Tetap berukuran kecil (bukan display:none agar YouTube IFrame mau memutar audio)
      host.style.cssText = "position:fixed;bottom:0;right:0;width:2px;height:2px;opacity:0.001;pointer-events:none;overflow:hidden;z-index:-1;";
      const inner = document.createElement("div");
      inner.id = "yt-bgm-player";
      host.appendChild(inner);
      document.body.appendChild(host);
    }
    return host;
  }

  function loadYouTubeAPI() {
    if (apiLoaded || !tracks.length) return;
    apiLoaded = true;
    ensureHostDiv();

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevReady === "function") prevReady();
      createPlayer();
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  }

  function createPlayer() {
    if (player || !tracks.length || !window.YT || !window.YT.Player) return;
    const first = tracks[currentIndex] || tracks[0];
    player = new window.YT.Player("yt-bgm-player", {
      width: "200",
      height: "200",
      videoId: first.id,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0
      },
      events: {
        onReady: (e) => {
          playerReady = true;
          try { e.target.setVolume(volume); } catch (_) {}
          if (wantsPlay) {
            playTrack(currentIndex, true);
          }
          notify();
        },
        onStateChange: (e) => {
          const YTState = window.YT && window.YT.PlayerState;
          if (!YTState) return;
          if (e.data === YTState.PLAYING) {
            isPlaying = true;
            errorStreak = 0;
            notify();
          } else if (e.data === YTState.PAUSED) {
            isPlaying = false;
            notify();
          } else if (e.data === YTState.ENDED) {
            next(true);
          }
        },
        onError: () => {
          errorStreak++;
          isPlaying = false;
          notify();
          if (errorStreak < tracks.length && wantsPlay) {
            next(true);
          } else if (window.PixelUI && window.PixelUI.showToast) {
            window.PixelUI.showToast("Musik YouTube butuh koneksi internet atau izin embed.", 3000);
          }
        }
      }
    });
  }

  function playTrack(idx, autoStart = true) {
    if (!tracks.length) return;
    currentIndex = ((idx % tracks.length) + tracks.length) % tracks.length;
    wantsPlay = autoStart;
    loadYouTubeAPI();

    if (playerReady && player) {
      const track = tracks[currentIndex];
      try {
        player.setVolume(volume);
        if (autoStart) {
          player.loadVideoById(track.id);
          player.playVideo();
          isPlaying = true;
        } else {
          player.cueVideoById(track.id);
          isPlaying = false;
        }
      } catch (_) {}
    } else if (autoStart) {
      // Menunggu API YouTube selesai dimuat -> akan otomatis diputar di onReady
      isPlaying = true;
    }
    notify();
  }

  function play() {
    if (!tracks.length) return;
    wantsPlay = true;
    loadYouTubeAPI();
    if (playerReady && player) {
      try {
        player.setVolume(volume);
        const curUrl = player.getVideoData ? player.getVideoData().video_id : null;
        if (curUrl !== tracks[currentIndex].id) {
          player.loadVideoById(tracks[currentIndex].id);
        }
        player.playVideo();
        isPlaying = true;
      } catch (_) {}
    } else {
      isPlaying = true;
    }
    notify();
  }

  function pause() {
    wantsPlay = false;
    isPlaying = false;
    if (playerReady && player) {
      try { player.pauseVideo(); } catch (_) {}
    }
    notify();
  }

  function toggle() {
    if (isPlaying) pause();
    else play();
  }

  function next(forcePlay = null) {
    const shouldPlay = forcePlay !== null ? forcePlay : isPlaying;
    playTrack(currentIndex + 1, shouldPlay);
  }

  function prev(forcePlay = null) {
    const shouldPlay = forcePlay !== null ? forcePlay : isPlaying;
    playTrack(currentIndex - 1, shouldPlay);
  }

  function setVolume(val) {
    volume = Math.max(0, Math.min(100, Number(val) || 0));
    if (playerReady && player) {
      try { player.setVolume(volume); } catch (_) {}
    }
    notify();
  }

  function onChange(fn) {
    listeners.push(fn);
    fn(getState());
  }

  // Mulai memuat YouTube IFrame API secara diam-diam saat halaman dibuka
  // agar ketika pengunjung klik "Dengan Musik" -> langsung nyala tanpa jeda!
  function preload() {
    if (tracks.length) loadYouTubeAPI();
  }

  return {
    preload,
    getState,
    play,
    pause,
    toggle,
    playTrack,
    next,
    prev,
    setVolume,
    onChange
  };
})();
