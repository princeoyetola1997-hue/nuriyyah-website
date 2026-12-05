/* ---- Easy settings (edit these two lines) ----
   PHOTO: path to Nuriyyah's photograph, e.g. "images/nuriyyah.jpg". Leave "" to show an elegant monogram.
   SOUNDTRACK: path to an audio file you have the right to use, e.g. "audio/soundtrack.mp3". Leave "" for no music control. */
var PHOTO = "";
var SOUNDTRACK = "";

(function () {
  var root = document.documentElement;
  try {
    root.className += " js";
    var $ = function (id) { return document.getElementById(id); };
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var body = document.body, gate = $("gate");
    var started = false;

    /* ---------- Photo ---------- */
    if (PHOTO) {
      var img = new Image();
      img.alt = "Portrait of Nuriyyah";
      img.onload = function () {
        var frame = document.querySelector(".frame");
        frame.insertBefore(img, $("mono"));
        $("mono").style.display = "none";
      };
      img.onerror = function () { /* keep monogram */ };
      img.src = PHOTO;
    }

    /* ---------- Gate ---------- */
    body.className += " locked";
    function enter() {
      gate.className = "gone";
      body.className = body.className.replace(/\blocked\b/g, "").trim();
      window.scrollTo(0, 0);
      started = true;
      loop();
      var first = document.querySelectorAll("#c1 .rv");
      first.forEach(function (el) { el.className = el.className.replace(/\bin\b/g, "").trim(); });
      setTimeout(function () { first.forEach(function (el, i) { setTimeout(function () { el.className += " in"; }, i * 350); }); }, 150);
      if (gate.parentNode) setTimeout(function () { gate.style.display = "none"; }, 1200);
    }
    $("enterBtn").addEventListener("click", enter);

    /* ---------- Reveals + active dot ---------- */
    var portrait = $("portrait");
    var dots = document.querySelectorAll(".dots a");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.className += " in"; io.unobserve(e.target); } });
      }, { threshold: 0.2 });
      document.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });
      var po = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            var id = e.target.id;
            dots.forEach(function (d) { d.className = d.getAttribute("href") === "#" + id ? "on" : ""; });
          }
        });
      }, { threshold: 0.5 });
      document.querySelectorAll(".chap").forEach(function (s) { po.observe(s); });
      var po2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) portrait.className += " in"; });
      }, { threshold: 0.3 });
      po2.observe(portrait);
    } else {
      document.querySelectorAll(".rv").forEach(function (el) { el.className += " in"; });
      portrait.className += " in";
    }

    /* ---------- Reading progress ---------- */
    var bar = $("bar"), tick = false;
    function prog() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + "%";
      tick = false;
    }
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(prog); } }, { passive: true });

    /* ---------- Golden particles ---------- */
    var cv = $("gold"), ctx = cv.getContext ? cv.getContext("2d") : null;
    var P = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(x, y, burst) {
      var a = Math.random() * 6.283, s = burst ? 1 + Math.random() * 3 : 0;
      return { x: x, y: y, r: 0.6 + Math.random() * 1.6, vx: burst ? Math.cos(a) * s : (Math.random() - 0.5) * 0.15,
        vy: burst ? Math.sin(a) * s - 1 : -(0.1 + Math.random() * 0.3), life: burst ? 1 : 0.4 + Math.random() * 0.6, burst: burst };
    }
    function seed() { P = []; for (var i = 0; i < (W < 600 ? 28 : 55); i++) P.push(spawn(Math.random() * W, Math.random() * H, false)); }
    function loop() {
      if (!ctx || reduce || !started) return;
      if (document.hidden) { requestAnimationFrame(loop); return; }
      ctx.clearRect(0, 0, W, H);
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i];
        p.x += p.vx; p.y += p.vy;
        if (p.burst) { p.vy += 0.04; p.life -= 0.014; if (p.life <= 0) { P.splice(i, 1); continue; } }
        else if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
        ctx.globalAlpha = p.burst ? p.life : p.life * 0.55;
        ctx.fillStyle = "#e7cf9f";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(loop);
    }
    size(); seed();
    window.addEventListener("resize", function () { size(); seed(); });

    /* ---------- Surprise ---------- */
    var sBtn = $("surpriseBtn"), gist = $("gist");
    sBtn.addEventListener("click", function () {
      gist.className += " show";
      sBtn.setAttribute("aria-expanded", "true");
      sBtn.style.display = "none";
      if (ctx && !reduce) {
        var r = gist.getBoundingClientRect(), cx = W / 2, cy = Math.max(120, r.top + r.height / 2);
        for (var i = 0; i < 70; i++) P.push(spawn(cx, cy, true));
      }
    });

    /* ---------- Voice narration ---------- */
    var vBtn = $("voiceBtn"), speaking = false;
    if ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
      vBtn.hidden = false;
      var stopVoice = function () {
        speechSynthesis.cancel(); speaking = false;
        vBtn.textContent = "Listen"; vBtn.setAttribute("aria-pressed", "false");
      };
      vBtn.addEventListener("click", function () {
        if (speaking) { stopVoice(); return; }
        var lines = [];
        document.querySelectorAll("[data-say]").forEach(function (n) {
          if (n.id === "gist" && gist.className.indexOf("show") < 0) return;
          lines.push(n.textContent.replace(/\s+/g, " ").trim());
        });
        speaking = true; vBtn.textContent = "Stop"; vBtn.setAttribute("aria-pressed", "true");
        lines.forEach(function (t, i) {
          var u = new SpeechSynthesisUtterance(t);
          u.lang = "en-GB"; u.rate = 0.92; u.pitch = 1;
          if (i === lines.length - 1) u.onend = stopVoice;
          u.onerror = function () { if (speaking && i === 0) stopVoice(); };
          speechSynthesis.speak(u);
        });
      });
      window.addEventListener("pagehide", function () { speechSynthesis.cancel(); });
    }

    /* ---------- Optional soundtrack (never autoplays) ---------- */
    var mBtn = $("musicBtn"), bgm = $("bgm");
    if (SOUNDTRACK) {
      bgm.src = SOUNDTRACK; bgm.volume = 0.35; mBtn.hidden = false;
      bgm.addEventListener("error", function () { mBtn.hidden = true; });
      mBtn.addEventListener("click", function () {
        if (bgm.paused) {
          var pr = bgm.play();
          if (pr && pr.catch) pr.catch(function () { mBtn.hidden = true; });
          mBtn.textContent = "Music off"; mBtn.setAttribute("aria-pressed", "true");
        } else {
          bgm.pause(); mBtn.textContent = "Music on"; mBtn.setAttribute("aria-pressed", "false");
        }
      });
    }

    /* ---------- Begin again ---------- */
    $("againBtn").addEventListener("click", function () {
      if (speaking) vBtn.click();
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  } catch (err) {
    /* If anything fails, show all content plainly: never a blank screen */
    root.className = root.className.replace(/\bjs\b/g, "");
    document.body.className = document.body.className.replace(/\blocked\b/g, "");
    var g = document.getElementById("gate"); if (g) g.style.display = "none";
  }
})();
