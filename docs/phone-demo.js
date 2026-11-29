// Phone demo: in a chat, tap the globe key, TellWell listens, a tap on the mark, and the clean sentence lands in the
// text box. Every <div class="ph" data-demo='{...}'> on the page runs it. The config holds what was said and typed:
//   {"before": "Sure! ", "words": [["um", 1], ["I"], ...], "clean": "I think ...", "steps": [...],
//    "langs": ["English", "हिंदी"], "active": 1, "listening": "Listening in Hindi… tap to finish"}
// A word marked 1 is struck out (a filler, or what a correction replaced). Strings are set with textContent only.
//
// The mark is a port of MarkView in TellWell for Android (UI.kt): the same seven bars, the same noise, the same
// loudness smoothing, the 25° turn while listening and the 0.7 s ease back to the logo while writing.
(function () {
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var MX = [0, 40, 80, 119, 158, 198, 238], MT = [76, 64, 52, 40, 52, 64, 76], MH = [36, 66, 96, 246, 96, 66, 36];
  var INK = "#eef0f2", ACCENT = "#2dd4bf";
  function noise(k, t) { return 0.5 + 0.5 * Math.sin(t * 9.1 + k * 1.7) * Math.sin(t * 4.3 + k * 0.6 + Math.sin(t * 2 + k)); }
  function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function outC(x) { return 1 - Math.pow(1 - x, 3); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  function Mark(canvas) {
    var ctx = canvas.getContext("2d"), self = this;
    var curT = MT.slice(), curH = MH.slice(), fromT = MT.slice(), fromH = MH.slice(), fromA = 0, curA = 0;
    var modeStart = performance.now(), target = 0, smooth = 0, running = false;
    this.mode = "idle";
    this.setMode = function (m) {
      if (m === self.mode) return;
      fromT = curT.slice(); fromH = curH.slice(); fromA = curA; self.mode = m; modeStart = performance.now(); start();
    };
    this.level = function (v) { target = v; };
    function size() {
      var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      return dpr;
    }
    function frame(now) {
      var t = (now - modeStart) / 1000, g = (now % 100000) / 1000;
      smooth += (target - smooth) * (target > smooth ? 0.35 : 0.08);
      if (self.mode === "idle") { curT = MT.slice(); curH = MH.slice(); curA = 0; }
      else if (self.mode === "listening") {
        var e = outC(Math.min(t / 0.45, 1)), amp = 0.06 + 0.94 * smooth;
        for (var k = 0; k < 7; k++) {
          var dance = 40 + 170 * noise(k + 3, g) * amp;
          curH[k] = lerp(fromH[k], dance, e); curT[k] = lerp(fromT[k], 150 - dance / 2, e);
        }
        curA = lerp(fromA, 25, e);
      } else {
        var st = ease(Math.min(t / 0.7, 1));
        for (var j = 0; j < 7; j++) { curH[j] = lerp(fromH[j], MH[j], st); curT[j] = lerp(fromT[j], MT[j], st); }
        curA = lerp(fromA, 0, st);
      }
      var dpr = size(), w = canvas.width, h = canvas.height, s = Math.min(w / 264, h / 280);
      var ox = (w - 264 * s) / 2, oy = (h - 280 * s) / 2;
      ctx.clearRect(0, 0, w, h);
      for (var b = 0; b < 7; b++) {
        ctx.fillStyle = b === 3 ? ACCENT : INK;
        ctx.beginPath();
        ctx.roundRect(ox + MX[b] * s, oy + curT[b] * s, 26 * s, curH[b] * s, 13 * s);
        ctx.fill();
      }
      canvas.style.transform = curA ? "perspective(" + Math.round(4 * canvas.clientWidth) + "px) rotateY(" + curA.toFixed(2) + "deg)" : "";
      if (self.mode !== "idle" || Math.abs(target - smooth) > 0.001) requestAnimationFrame(frame); else running = false;
    }
    function start() { if (!running) { running = true; requestAnimationFrame(frame); } }
    start();
  }

  function setup(ph) {
    var cfg = JSON.parse(ph.getAttribute("data-demo"));
    var q = function (s) { return ph.querySelector(s); };
    var screen = q(".ph-screen"), field = q(".ph-field"), said = q(".ph-said"), state = q(".ph-state"), tap = q(".ph-tap"),
        globe = q(".ph-globe"), canvas = q(".ph-mark"), cap = ph.parentNode.querySelector(".ph-caption");
    var mark = new Mark(canvas);
    var steps = cfg.steps || ["Tap the globe key.", "TellWell listens.", "Tap when you're done.", "It types what you meant, and you're back on your keyboard."];
    var listening = cfg.listening || "Listening… tap to finish";

    function fieldText(cleanCls, caret) {
      field.textContent = cfg.before || "";
      if (cleanCls != null) field.appendChild(el("span", cleanCls, cfg.clean));
      if (caret) { field.appendChild(document.createTextNode(" ")); field.appendChild(el("span", "ph-caret")); }
    }
    function saidReset() { said.textContent = ""; said.appendChild(el("small", null, "YOU SAY")); said.classList.remove("on"); }
    function tapAt(target) {
      var a = screen.getBoundingClientRect(), b = target.getBoundingClientRect();
      tap.style.left = (b.left - a.left + b.width / 2) + "px"; tap.style.top = (b.top - a.top + b.height / 2) + "px";
      tap.classList.remove("go"); void tap.offsetWidth; tap.classList.add("go");
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ph.classList.add("tw"); state.textContent = "Writing…"; saidReset(); said.classList.add("on");
      cfg.words.forEach(function (w) { said.appendChild(w[1] ? el("s", null, w[0]) : document.createTextNode(w[0])); said.appendChild(document.createTextNode(" ")); });
      fieldText("ph-new settled", false); if (cap) cap.textContent = steps[3];
      return;
    }

    var visible = false;
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.3 }).observe(ph);
    async function play() {
      ph.classList.remove("tw"); fieldText(null, true); saidReset(); mark.setMode("idle"); mark.level(0);
      if (cap) cap.textContent = steps[0]; await wait(1400);
      tapAt(globe); await wait(450);
      ph.classList.add("tw"); state.textContent = listening; mark.setMode("listening"); mark.level(0.03);
      if (cap) cap.textContent = steps[1]; await wait(600);
      said.classList.add("on");
      var spans = [];
      for (var i = 0; i < cfg.words.length; i++) {
        var w = el("span", "w", cfg.words[i][0]); said.appendChild(w); said.appendChild(document.createTextNode(" ")); spans.push(w);
        void w.offsetWidth; w.classList.add("on");
        mark.level(0.55 + Math.random() * 0.35); await wait(150 + Math.random() * 60);
        mark.level(0.1); await wait(110 + Math.random() * 90);
      }
      mark.level(0.03); await wait(600);
      tapAt(canvas); mark.setMode("writing"); state.textContent = "Writing…"; if (cap) cap.textContent = steps[2];
      for (var j = 0; j < cfg.words.length; j++) if (cfg.words[j][1]) { var s = el("s", null, spans[j].textContent); spans[j].textContent = ""; spans[j].appendChild(s); await wait(70); }
      await wait(700); fieldText("ph-new", true); if (cap) cap.textContent = steps[3]; await wait(450);
      ph.classList.remove("tw"); mark.setMode("idle"); await wait(900);
      field.querySelector(".ph-new").classList.add("settled"); await wait(2200); said.classList.remove("on"); await wait(600);
    }
    (async function () { for (;;) { while (!visible) await wait(300); await play(); } })();
  }
  document.addEventListener("DOMContentLoaded", function () { document.querySelectorAll(".ph[data-demo]").forEach(setup); });
})();
