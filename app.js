(function () {
  "use strict";

  var C = window.AMAL || {};
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function byId(id) { return document.getElementById(id); }

  function setText(id, value) {
    var node = byId(id);
    if (node && value != null) node.textContent = value;
  }

  function arabicNumber(n) {
    try { return n.toLocaleString("ar-EG"); } catch (e) { return String(n); }
  }

  /* =========================================================
     نصوص من content.js
     ========================================================= */

  if (C.pageTitle) document.title = C.pageTitle;

  var heroCfg = C.hero || {};
  setText("heroEyebrow", heroCfg.eyebrow);
  setText("heroName", heroCfg.name);
  setText("heroLine", heroCfg.line);

  /* =========================================================
     عداد الأيام
     ========================================================= */

  function parseDate(value) {
    var parts = String(value || "").split("-");
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }

  var startDate = parseDate(C.startDate);
  var counterCfg = C.counter || {};
  setText("counterLabel", counterCfg.label);
  setText("counterUnit", counterCfg.unit);

  var numberNode = byId("counterNumber");
  var noteNode = byId("counterNote");
  var days = 0;

  if (startDate) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var diff = Math.round((today.getTime() - startDate.getTime()) / 86400000);
    days = diff >= 0 ? diff + 1 : 0;

    if (noteNode && counterCfg.note) {
      var pretty;
      try {
        pretty = startDate.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
      } catch (e) {
        pretty = C.startDate;
      }
      noteNode.textContent = String(counterCfg.note).replace("{date}", pretty);
    }
  } else if (noteNode) {
    noteNode.textContent = "";
  }

  if (numberNode) numberNode.textContent = String(days);

  function countUp() {
    if (!numberNode || reduced || days <= 0) return;
    var started = null;
    function step(ts) {
      if (started === null) started = ts;
      var p = Math.min((ts - started) / 1500, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      numberNode.textContent = String(Math.round(days * eased));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  /* =========================================================
     الجاليري
     ========================================================= */

  var ICONS = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.3-7-9.3A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.7c0 5-7 9.3-7 9.3z"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.7a2 2 0 0 0 1.6-.8l.7-.9A2 2 0 0 1 11.1 3h1.8a2 2 0 0 1 1.6.8l.7.9a2 2 0 0 0 1.6.8h1.7A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="13" r="3.6"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M8 3.5v4M16 3.5v4M3.5 10.5h17"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.2l2.3 4.7 5.2.7-3.8 3.6.9 5.1-4.6-2.5-4.6 2.5.9-5.1L4.5 9.6l5.2-.7z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10z"/><circle cx="12" cy="10.6" r="2.3"/></svg>',
    coffee: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 8.5h11v5.5a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4z"/><path d="M15.5 10h1.8a2.4 2.4 0 0 1 0 4.8h-1.8"/><path d="M4 21h13"/></svg>'
  };

  var galleryCfg = C.gallery || {};
  setText("galleryTitle", galleryCfg.title);

  var grid = byId("galleryGrid");
  if (grid && galleryCfg.items && galleryCfg.items.length) {
    galleryCfg.items.forEach(function (item, index) {
      var figure = document.createElement("figure");
      figure.className = "shot" + (item && item.wide ? " wide" : "");
      figure.style.transitionDelay = (index % 3) * 110 + "ms";

      var frame = document.createElement("div");
      frame.className = "shot-frame";

      if (item && item.src) {
        var img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption || "";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", function () {
          img.remove();
          frame.className += " is-empty";
        });
        frame.appendChild(img);
        if (item.label) {
          var tag = document.createElement("span");
          tag.className = "shot-tag";
          tag.textContent = item.label;
          frame.appendChild(tag);
        }
      } else {
        frame.className += " is-empty";
        var inner = document.createElement("span");
        inner.className = "ph-inner";

        var ico = document.createElement("span");
        ico.className = "ph-ico";
        ico.innerHTML = ICONS[(item && item.icon) || "camera"] || ICONS.camera;

        var label = document.createElement("span");
        label.className = "ph-label";
        label.textContent = (item && item.label) || "الصورة هنا";

        var hint = document.createElement("span");
        hint.className = "ph-hint";
        hint.textContent = "تتحط هنا";

        inner.appendChild(ico);
        inner.appendChild(label);
        inner.appendChild(hint);
        frame.appendChild(inner);
      }

      var caption = document.createElement("figcaption");
      caption.textContent = (item && item.caption) || "";

      figure.appendChild(frame);
      figure.appendChild(caption);
      grid.appendChild(figure);
    });
  }

  /* =========================================================
     الشريط المتحرك
     ========================================================= */

  var track = byId("marqueeTrack");
  if (track && C.marquee) {
    var half = document.createDocumentFragment();
    for (var m = 0; m < 8; m++) {
      var span = document.createElement("span");
      span.textContent = C.marquee;
      half.appendChild(span);
    }
    track.appendChild(half);
    track.appendChild(half.cloneNode(true));
  }

  /* =========================================================
     كروت الرسايل
     ========================================================= */

  var messagesCfg = C.messages || {};
  setText("messagesTitle", messagesCfg.title);

  var list = byId("messagesList");
  if (list && messagesCfg.items && messagesCfg.items.length) {
    messagesCfg.items.forEach(function (item, index) {
      var card = document.createElement("article");
      card.className = "note-card";
      card.style.transitionDelay = index * 120 + "ms";

      var num = document.createElement("span");
      num.className = "note-num";
      num.setAttribute("aria-hidden", "true");
      num.textContent = arabicNumber(index + 1);

      var title = document.createElement("h3");
      title.textContent = (item && item.title) || "";

      var body = document.createElement("p");
      body.textContent = (item && item.body) || "";

      card.appendChild(num);
      card.appendChild(title);
      card.appendChild(body);
      list.appendChild(card);
    });
  }

  /* =========================================================
     الختام
     ========================================================= */

  var closingCfg = C.closing || {};
  setText("closingLine", closingCfg.line);
  setText("closingNoteText", closingCfg.note);

  var closingBtn = byId("closingBtn");
  var closingNote = byId("closingNote");
  if (closingBtn && closingNote) {
    if (closingCfg.button) closingBtn.textContent = closingCfg.button;
    closingBtn.addEventListener("click", function () {
      var open = closingNote.classList.toggle("is-open");
      closingBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* =========================================================
     تقسيم النص لكلمات
     ========================================================= */

  function splitWords(node) {
    if (!node) return;
    var text = (node.textContent || "").trim();
    if (!text) return;
    var words = text.split(/\s+/);
    node.textContent = "";
    words.forEach(function (word, i) {
      var outer = document.createElement("span");
      outer.className = "w";
      var inner = document.createElement("span");
      inner.className = "wi";
      inner.textContent = word;
      inner.style.transitionDelay = (i * 80) + "ms";
      outer.appendChild(inner);
      node.appendChild(outer);
      if (i < words.length - 1) node.appendChild(document.createTextNode(" "));
    });
  }

  Array.prototype.slice.call(document.querySelectorAll("[data-words]")).forEach(splitWords);

  /* =========================================================
     الأغنية — مفيش تشغيل قبل الباسورد
     ========================================================= */

  var musicCfg = C.music || {};
  var musicBtn = byId("musicBtn");
  var musicLabel = byId("musicLabel");
  var audioHost = byId("audioHost");

  var Music = (function () {
    var mode = musicCfg.mode || "off";
    var startAt = Math.max(0, Number(musicCfg.startSeconds) || 0);
    var volume = Math.min(100, Math.max(0, Number(musicCfg.volume) || 60));

    var player = null;
    var apiLoading = false;
    var apiCallbacks = [];
    var ready = false;
    var wantPlay = false;
    var playing = false;
    var broken = false;
    var fileEl = null;

    function paint() {
      if (!musicBtn) return;
      musicBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      musicBtn.classList.toggle("is-playing", playing);
      musicBtn.setAttribute("aria-label", playing ? "إيقاف الأغنية" : "تشغيل الأغنية");
    }

    function setPlaying(value) {
      playing = value;
      paint();
    }

    function loadApi(callback) {
      if (window.YT && window.YT.Player) { callback(); return; }
      apiCallbacks.push(callback);
      if (apiLoading) return;
      apiLoading = true;
      var previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof previous === "function") {
          try { previous(); } catch (e) {}
        }
        var queue = apiCallbacks.slice();
        apiCallbacks.length = 0;
        queue.forEach(function (fn) {
          try { fn(); } catch (e) {}
        });
      };
      var tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = function () { broken = true; };
      document.head.appendChild(tag);
    }

    function buildPlayer() {
      if (player || broken || !audioHost) return;
      if (!window.YT || !window.YT.Player) { broken = true; return; }
      var mount = document.createElement("div");
      audioHost.appendChild(mount);
      try {
        player = new window.YT.Player(mount, {
          videoId: musicCfg.youtubeId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            rel: 0,
            playsinline: 1,
            modestbranding: 1,
            iv_load_policy: 3,
            start: Math.floor(startAt)
          },
          events: {
            onReady: function (event) {
              ready = true;
              try { event.target.setVolume(volume); } catch (e) {}
              try {
                var frame = event.target.getIframe();
                if (frame) {
                  frame.setAttribute("aria-hidden", "true");
                  frame.setAttribute("tabindex", "-1");
                  frame.setAttribute("title", "");
                }
              } catch (e) {}
              if (wantPlay) start();
            },
            onStateChange: function (event) {
              if (event.data === 1) setPlaying(true);
              else if (event.data === 2 || event.data === 0) setPlaying(false);
            },
            onError: function () {
              broken = true;
              setPlaying(false);
            }
          }
        });
      } catch (e) {
        broken = true;
      }
    }

    function start() {
      if (mode === "youtube") {
        if (broken || !musicCfg.youtubeId) return;
        if (!player) {
          wantPlay = true;
          loadApi(buildPlayer);
          return;
        }
        if (!ready) { wantPlay = true; return; }
        try {
          player.seekTo(startAt, true);
          player.setVolume(volume);
          player.playVideo();
        } catch (e) {}
        return;
      }

      if (mode === "file") {
        if (!fileEl) {
          fileEl = document.createElement("audio");
          fileEl.preload = "auto";
          fileEl.src = musicCfg.file || "song.mp3";
          fileEl.addEventListener("error", function () { broken = true; setPlaying(false); });
          fileEl.addEventListener("playing", function () { setPlaying(true); });
          fileEl.addEventListener("pause", function () { setPlaying(false); });
          if (audioHost) audioHost.appendChild(fileEl);
        }
        if (broken) return;
        try {
          if (Math.abs(fileEl.currentTime - startAt) > 1.5) fileEl.currentTime = startAt;
          fileEl.volume = volume / 100;
          var attempt = fileEl.play();
          if (attempt && typeof attempt.catch === "function") attempt.catch(function () { setPlaying(false); });
        } catch (e) {}
      }
    }

    function stop() {
      if (mode === "youtube" && player && ready) {
        try { player.pauseVideo(); } catch (e) {}
      } else if (mode === "file" && fileEl) {
        try { fileEl.pause(); } catch (e) {}
      }
      setPlaying(false);
    }

    function toggle() {
      if (playing) stop();
      else start();
    }

    function available() {
      if (mode === "off" || broken) return false;
      if (mode === "youtube") return !!musicCfg.youtubeId;
      if (mode === "file") return true;
      return false;
    }

    return { start: start, toggle: toggle, available: available };
  })();

  var musicReady = false;

  if (musicBtn) {
    if (musicCfg.label && musicLabel) musicLabel.textContent = musicCfg.label;
    if (Music.available()) {
      musicReady = true;
      musicBtn.addEventListener("click", function () { Music.toggle(); });
    } else {
      musicBtn.hidden = true;
    }
  }

  /* =========================================================
     السكرول: شريط التقدم + parallax + تلاشي الهيرو
     ========================================================= */

  var progressBar = byId("progressBar");
  var heroInner = document.querySelector(".hero-inner");
  var parallaxItems = [];
  var ticking = false;

  function collectParallax() {
    parallaxItems = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  }

  function onScroll() {
    ticking = false;
    var vh = window.innerHeight;
    var y = window.pageYOffset;

    if (progressBar) {
      var max = document.documentElement.scrollHeight - vh;
      var ratio = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      progressBar.style.transform = "scaleX(" + ratio + ")";
    }

    if (heroInner && !reduced) {
      var p = Math.min(Math.max(y / (vh * 0.85), 0), 1);
      heroInner.style.opacity = (1 - p * 0.9).toFixed(3);
      heroInner.style.transform = "translate3d(0," + (p * 40).toFixed(1) + "px,0)";
    }

    if (!reduced) {
      parallaxItems.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -240 || rect.top > vh + 240) return;
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0;
        var center = rect.top + rect.height / 2 - vh / 2;
        var shift = -center * speed;
        el.style.transform = "translate3d(0," + shift.toFixed(1) + "px,0)";
      });
    }
  }

  function requestScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", function () {
    collectParallax();
    requestScroll();
  }, { passive: true });

  /* =========================================================
     الظهور مع السكرول
     ========================================================= */

  var revealed = false;

  function initReveals() {
    if (revealed) return;
    revealed = true;

    collectParallax();

    var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal], .shot, .note-card"));

    if ("IntersectionObserver" in window && !reduced) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
      items.forEach(function (node) { observer.observe(node); });
    } else {
      items.forEach(function (node) { node.classList.add("in"); });
    }

    var counterSection = byId("counter");
    if (counterSection && "IntersectionObserver" in window && !reduced) {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            countUp();
            counterObserver.disconnect();
          }
        });
      }, { threshold: 0.35 });
      counterObserver.observe(counterSection);
    } else {
      countUp();
    }

    onScroll();
  }

  /* =========================================================
     شاشة الباسورد
     ========================================================= */

  var gate = byId("gate");
  var gateForm = byId("gateForm");
  var gateInput = byId("gateInput");
  var gateError = byId("gateError");
  var gateCard = gate ? gate.querySelector(".gate-card") : null;
  var expected = typeof C.password === "string" ? C.password : "";
  var gateCfg = C.gate || {};

  if (gateCfg.title) setText("gateTitle", gateCfg.title);
  if (gateCfg.sub) setText("gateSub", gateCfg.sub);
  if (gateCfg.button) setText("gateBtn", gateCfg.button);

  var unlocked = false;

  function unlock(withSound) {
    if (unlocked) return;
    unlocked = true;
    if (gate) {
      gate.classList.add("is-open");
      gate.setAttribute("aria-hidden", "true");
      window.setTimeout(function () {
        gate.style.display = "none";
        if (gateInput) gateInput.blur();
      }, 750);
    }
    initReveals();
    if (musicReady) musicBtn.hidden = false;
    if (withSound) Music.start();
  }

  if (!expected) {
    if (gate) gate.style.display = "none";
    if (musicReady) musicBtn.hidden = false;
    initReveals();
  } else if (gateForm) {
    gateForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var typed = gateInput ? gateInput.value.trim() : "";
      if (typed.toLowerCase() === expected.trim().toLowerCase()) {
        unlock(true);
      } else {
        if (gateError) {
          gateError.textContent = gateCfg.error || "";
          gateError.classList.add("show");
        }
        if (gateCard) {
          gateCard.classList.remove("shake");
          void gateCard.offsetWidth;
          gateCard.classList.add("shake");
        }
        if (gateInput) {
          gateInput.value = "";
          gateInput.focus();
        }
      }
    });
  }

  onScroll();

})();
