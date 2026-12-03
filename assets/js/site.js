/* Portfolio shell: a small window manager for the sections in index.html. Plain JavaScript, no dependency, no network request.
   Without this script the page is still a readable document. */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PIX = window.PIX || { icon: function () { return ""; } };

  /* ---------- preferences (kept in this browser only; every access is guarded) ---------- */
  var KEY = "ml-portfolio-prefs";
  var prefs = { crt: false, hc: null, motion: null, sound: false, lang: null };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "{}"); for (var k in saved) if (k in prefs) prefs[k] = saved[k]; } catch (e) { /* storage blocked */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* ignore */ } }
  var qs = new URLSearchParams(location.search); // test and share options: ?lang=pt&crt=1&hc=1&noboot=1
  if (qs.get("lang")) prefs.lang = qs.get("lang") === "pt" ? "pt" : "en";
  if (qs.get("crt") === "1") prefs.crt = true;
  if (qs.get("hc") === "1") prefs.hc = true;

  var mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqContrast = window.matchMedia("(prefers-contrast: more)");
  var narrow = window.matchMedia("(max-width: 760px)");
  var reduced = function () { return prefs.motion === null ? mqMotion.matches : prefs.motion; };
  var hcOn = function () { return prefs.hc === null ? mqContrast.matches : prefs.hc; };

  function applyPrefs() {
    root.classList.toggle("crt", !!prefs.crt);
    root.classList.toggle("hc", hcOn());
    root.classList.toggle("reduce", reduced());
    var lang = prefs.lang || ((navigator.language || "en").toLowerCase().indexOf("pt") === 0 ? "pt" : "en");
    root.dataset.lang = lang; root.lang = lang;
    var f = $("#settings-form");
    if (f) {
      $("#s-crt").checked = !!prefs.crt; $("#s-hc").checked = hcOn(); $("#s-motion").checked = reduced(); $("#s-sound").checked = !!prefs.sound;
      $$("input[name=lang]", f).forEach(function (r) { r.checked = r.value === lang; });
    }
    $$(".langs .btn").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.setLang === lang ? "true" : "false"); });
    var c = $("#tray-crt"); if (c) c.setAttribute("aria-pressed", prefs.crt ? "true" : "false");
    titles();
  }
  var lang = function () { return root.dataset.lang === "pt" ? "pt" : "en"; };

  /* ---------- optional key-click sound (off by default) ---------- */
  var ctx = null;
  function blip(freq, ms) {
    if (!prefs.sound) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.value = freq; g.gain.value = 0.03;
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + ms / 1000);
    } catch (e) { /* no audio */ }
  }

  /* ---------- build the shell ---------- */
  var desktop = $("#desktop"), taskbar = $("#taskbar");
  var apps = $$(".program");
  var APP = {}; // id -> {id, section, icon, win, task, open, min}
  apps.forEach(function (s) { APP[s.dataset.app] = { id: s.dataset.app, section: s, icon: s.dataset.icon, win: null, task: null, open: false, min: false }; });
  var order = ["setup", "dos", "resume", "discs", "homelab", "contact", "readme", "settings"].filter(function (id) { return APP[id]; });
  var title = function (id) { var d = APP[id].section.dataset; return lang() === "pt" ? d.titlePt : d.titleEn; };
  var shortName = { setup: ["Setup", "Instalação"], dos: ["MS-DOS", "MS-DOS"], resume: ["Résumé", "Currículo"], discs: ["Discs", "Discos"], homelab: ["Homelab", "Homelab"], contact: ["Contact", "Contacto"], readme: ["README", "LEIAME"], settings: ["Settings", "Definições"] };
  var short = function (id) { return shortName[id][lang() === "pt" ? 1 : 0]; };

  desktop.innerHTML = '<div class="icons" role="group" aria-label="Programs"></div><div class="wm" aria-hidden="true">MARTIM-OS 97<small>Developer Edition</small></div>';
  var iconBox = $(".icons", desktop);
  order.forEach(function (id) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "icon"; b.dataset.app = id;
    b.innerHTML = PIX.icon(APP[id].icon, 48) + '<span class="txt"></span>';
    b.addEventListener("click", function (e) {
      $$(".icon", iconBox).forEach(function (x) { x.classList.remove("sel"); });
      b.classList.add("sel");
      if (e.detail === 0 || narrow.matches || e.pointerType === "touch" || e.pointerType === "pen") openApp(id); // keyboard, assistive tech and touch open at once
    });
    b.addEventListener("dblclick", function () { openApp(id); });
    iconBox.appendChild(b);
  });

  taskbar.innerHTML =
    '<button type="button" class="btn start" id="start-btn" aria-haspopup="menu" aria-expanded="false">' + PIX.icon("flag", 16) + '<span>Start</span></button>' +
    '<div class="tasks" id="tasks" role="group" aria-label="Open windows"></div>' +
    '<div class="tray sunken">' +
      '<div class="langs" role="group" aria-label="Language"><button type="button" class="btn keep" data-set-lang="en" lang="en" aria-label="EN, English" aria-pressed="false">EN</button><button type="button" class="btn keep" data-set-lang="pt" lang="pt" aria-label="PT, Português" aria-pressed="false">PT</button></div>' +
      '<button type="button" class="btn" id="tray-crt" aria-pressed="false" title="CRT"><span>CRT</span></button>' +
      '<time class="clock" id="clock" aria-hidden="true"></time>' +
    '</div>';
  var tasks = $("#tasks"), startBtn = $("#start-btn");

  var menu = document.createElement("div");
  menu.className = "startmenu raised"; menu.hidden = true; menu.id = "startmenu";
  menu.innerHTML = '<div class="banner" aria-hidden="true">MARTIM-OS 97</div><ul role="menu" aria-label="Start"></ul>';
  var ul = $("ul", menu);
  order.forEach(function (id) {
    var li = document.createElement("li"); li.setAttribute("role", "none");
    li.innerHTML = '<button type="button" role="menuitem" data-app="' + id + '">' + PIX.icon(APP[id].icon, 32) + '<span></span></button>';
    ul.appendChild(li);
  });
  var sep = document.createElement("li"); sep.setAttribute("role", "none"); sep.innerHTML = "<hr>"; ul.appendChild(sep);
  var sd = document.createElement("li"); sd.setAttribute("role", "none");
  sd.innerHTML = '<button type="button" role="menuitem" data-shutdown="1">' + PIX.icon("tower", 32) + '<span></span></button>'; ul.appendChild(sd);
  document.body.appendChild(menu);

  var boot = document.createElement("div"); boot.id = "boot"; boot.hidden = true; boot.setAttribute("aria-hidden", "true"); document.body.appendChild(boot);
  var shut = document.createElement("div"); shut.id = "shutdown"; shut.hidden = true; shut.setAttribute("role", "dialog"); shut.setAttribute("aria-modal", "true"); shut.tabIndex = -1;
  document.body.appendChild(shut);
  var crt = document.createElement("div"); crt.id = "crt"; crt.setAttribute("aria-hidden", "true"); document.body.appendChild(crt);

  function titles() {
    $$(".icon", iconBox).forEach(function (b) { $(".txt", b).textContent = short(b.dataset.app); });
    $$("button[data-app]", menu).forEach(function (b) { $("span", b).textContent = short(b.dataset.app); });
    $("span", sd).textContent = lang() === "pt" ? "Encerrar…" : "Shut Down…";
    $("span", startBtn).textContent = lang() === "pt" ? "Iniciar" : "Start";
    $("#tray-crt").title = lang() === "pt" ? "Efeito CRT" : "CRT effect";
    order.forEach(function (id) {
      var a = APP[id];
      if (a.win) { $(".tb-title", a.win).textContent = title(id); }
      if (a.task) { $("span", a.task).textContent = short(id); a.task.setAttribute("aria-label", title(id)); }
    });
    shut.innerHTML = lang() === "pt"
      ? "<div><p>Já pode desligar o computador em segurança.</p><p>Prima qualquer tecla ou toque para reiniciar.</p></div>"
      : "<div><p>It is now safe to turn off your computer.</p><p>Press any key or tap to restart.</p></div>";
    shut.setAttribute("aria-label", lang() === "pt" ? "Encerrar" : "Shut down");
  }

  /* ---------- windows ---------- */
  var SIZE = { setup: [640, 0], dos: [420, 0], resume: [760, 0], discs: [860, 0], homelab: [720, 0], contact: [500, 0], readme: [560, 0], settings: [440, 0] };
  var zTop = 10, cascade = 0, activeId = null;

  function buildWindow(id) {
    var a = APP[id], w = document.createElement("div");
    w.className = "window"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "false"); w.tabIndex = -1; w.dataset.app = id;
    var hid = a.section.getAttribute("aria-labelledby"); if (hid) w.setAttribute("aria-labelledby", hid);
    w.innerHTML =
      '<div class="titlebar">' + PIX.icon(a.icon, 16) + '<span class="tb-title"></span>' +
      '<button type="button" class="tb-btn tb-min" aria-label="Minimise"></button>' +
      '<button type="button" class="tb-btn tb-max" aria-label="Maximise"></button>' +
      '<button type="button" class="tb-btn tb-close" aria-label="Close"></button></div><div class="win-body"></div>';
    $(".win-body", w).appendChild(a.section);
    desktop.appendChild(w);
    var d = desktopSize(), sz = SIZE[id] || [600, 0], width = Math.min(sz[0], d.w - 16);
    w.style.width = width + "px";
    var iconsRight = Math.round(iconBox.getBoundingClientRect().right) + 28;
    var left = id === "setup" ? (d.w >= 1100 ? Math.max(140, iconsRight) : Math.max(8, Math.round((d.w - width) / 2))) : Math.min(Math.max(130, 120 + cascade * 28), Math.max(8, d.w - width - 8));
    w.style.left = left + "px"; w.style.top = (id === "setup" ? Math.max(24, Math.round((d.h - 480) / 2 - 20)) : 24 + cascade * 26) + "px";
    cascade = (cascade + 1) % 6;
    $(".tb-min", w).addEventListener("click", function () { minimise(id); });
    $(".tb-max", w).addEventListener("click", function () { w.classList.toggle("max"); });
    $(".tb-close", w).addEventListener("click", function () { closeApp(id); });
    w.addEventListener("pointerdown", function () { if (activeId !== id) focusApp(id, false); });
    dragify(w, $(".titlebar", w));
    a.win = w;
    $$("[data-open]", a.section).forEach(function (b) { b.addEventListener("click", function () { openApp(b.dataset.open); }); });
    titles();
  }

  function desktopSize() { return { w: desktop.clientWidth, h: desktop.clientHeight }; }

  function dragify(w, bar) {
    var sx, sy, ox, oy, on = false;
    bar.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".tb-btn") || narrow.matches || w.classList.contains("max")) return;
      on = true; sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop; bar.setPointerCapture(e.pointerId); e.preventDefault();
    });
    bar.addEventListener("pointermove", function (e) {
      if (!on) return; var d = desktopSize();
      var x = Math.min(Math.max(ox + e.clientX - sx, -w.offsetWidth + 80), d.w - 80), y = Math.min(Math.max(oy + e.clientY - sy, 0), d.h - 30);
      w.style.left = x + "px"; w.style.top = y + "px";
    });
    function end(e) { if (on) { on = false; try { bar.releasePointerCapture(e.pointerId); } catch (x) { /* ignore */ } } }
    bar.addEventListener("pointerup", end); bar.addEventListener("pointercancel", end);
    bar.addEventListener("dblclick", function (e) { if (!e.target.closest(".tb-btn") && !narrow.matches) w.classList.toggle("max"); });
  }

  function addTask(id) {
    var a = APP[id]; if (a.task) return;
    var t = document.createElement("button"); t.type = "button"; t.className = "btn task"; t.dataset.app = id;
    t.innerHTML = PIX.icon(a.icon, 16) + "<span></span>";
    t.addEventListener("click", function () { if (activeId === id && !a.min) minimise(id); else focusApp(id, true); });
    tasks.appendChild(t); a.task = t; titles();
  }

  function focusApp(id, moveFocus) {
    var a = APP[id]; if (!a || !a.win) return;
    a.min = false; a.win.hidden = false; a.win.style.zIndex = ++zTop;
    $$(".window", desktop).forEach(function (x) { x.classList.toggle("active", x === a.win); });
    activeId = id; refreshTasks();
    if (moveFocus) a.win.focus({ preventScroll: true });
    try { history.replaceState(null, "", "#" + id); } catch (e) { /* file:// or blocked */ }
  }

  function refreshTasks() {
    order.forEach(function (id) { var a = APP[id]; if (a.task) a.task.setAttribute("aria-pressed", (a.open && !a.min && id === activeId) ? "true" : "false"); });
  }

  function openApp(id) {
    var a = APP[id]; if (!a) return;
    closeMenu();
    if (!a.win) buildWindow(id);
    if (!a.open) blip(880, 40);
    a.open = true; addTask(id); focusApp(id, true);
  }

  function minimise(id) {
    var a = APP[id]; if (!a || !a.win) return;
    a.min = true; a.win.hidden = true;
    var next = order.filter(function (x) { return APP[x].open && !APP[x].min; }).pop();
    activeId = next || null;
    if (next) focusApp(next, true); else { refreshTasks(); startBtn.focus(); }
  }

  function closeApp(id) {
    var a = APP[id]; if (!a || !a.win) return;
    a.open = false; a.min = false; a.win.hidden = true; a.win.classList.remove("max");
    if (a.task) { a.task.remove(); a.task = null; }
    blip(440, 40);
    var next = order.filter(function (x) { return APP[x].open && !APP[x].min; }).pop();
    activeId = next || null;
    if (next) focusApp(next, true); else { refreshTasks(); var ic = $('.icon[data-app="' + id + '"]', iconBox); if (ic) ic.focus(); }
  }

  /* ---------- Start menu ---------- */
  function openMenu() { menu.hidden = false; startBtn.setAttribute("aria-expanded", "true"); var f = $("button", menu); if (f) f.focus(); }
  function closeMenu() { if (menu.hidden) return; menu.hidden = true; startBtn.setAttribute("aria-expanded", "false"); }
  startBtn.addEventListener("click", function () { menu.hidden ? openMenu() : closeMenu(); });
  menu.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.shutdown) { closeMenu(); shutDown(); } else if (b.dataset.app) openApp(b.dataset.app);
  });
  menu.addEventListener("keydown", function (e) {
    var items = $$("button", menu), i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { items[(i + 1) % items.length].focus(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { items[(i - 1 + items.length) % items.length].focus(); e.preventDefault(); }
    else if (e.key === "Home") { items[0].focus(); e.preventDefault(); }
    else if (e.key === "End") { items[items.length - 1].focus(); e.preventDefault(); }
    else if (e.key === "Escape") { closeMenu(); startBtn.focus(); e.stopPropagation(); e.preventDefault(); }
    else if (e.key === "Tab") { closeMenu(); }
  });
  document.addEventListener("pointerdown", function (e) { if (!menu.hidden && !menu.contains(e.target) && !startBtn.contains(e.target)) closeMenu(); });

  /* ---------- tabs (diagnostic tool) ---------- */
  $$("[data-tabs]").forEach(function (box) {
    var tabs = $$('[role="tab"]', box), panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    function select(i, focus) {
      tabs.forEach(function (t, j) { var on = i === j; t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1; panels[j].hidden = !on; });
      if (focus) tabs[i].focus(); blip(660, 25);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i, false); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, j = null;
        if (e.key === "ArrowRight") j = (i + 1) % n; else if (e.key === "ArrowLeft") j = (i - 1 + n) % n;
        else if (e.key === "Home") j = 0; else if (e.key === "End") j = n - 1;
        if (j !== null) { select(j, true); e.preventDefault(); }
      });
    });
    select(0, false);
  });

  /* ---------- disc shelf ---------- */
  var HUES = { c: ["C", "B"], p: ["P", "B"], y: ["y", "R"], e: ["E", "C"], r: ["R", "y"], b: ["B", "C"] };
  $$(".disc").forEach(function (d) {
    var lab = $(".label", d), h = HUES[d.dataset.hue] || HUES.c;
    lab.insertAdjacentHTML("afterbegin", PIX.icon("disc", 32, h));
    d.addEventListener("click", function () {
      var shelf = d.closest("[data-discs]");
      $$(".disc", shelf).forEach(function (x) { x.setAttribute("aria-pressed", x === d ? "true" : "false"); });
      $$("[data-detail]", shelf.parentNode).forEach(function (p) { p.hidden = p.dataset.detail !== d.dataset.disc; });
      blip(520, 30);
    });
  });
  $$("[data-detail]").forEach(function (p, i, all) { p.hidden = i !== 0; });

  /* ---------- settings and tray ---------- */
  function setPref(name, v) { prefs[name] = v; save(); applyPrefs(); }
  $("#s-crt").addEventListener("change", function (e) { setPref("crt", e.target.checked); });
  $("#s-hc").addEventListener("change", function (e) { setPref("hc", e.target.checked); });
  $("#s-motion").addEventListener("change", function (e) { setPref("motion", e.target.checked); });
  $("#s-sound").addEventListener("change", function (e) { setPref("sound", e.target.checked); if (e.target.checked) blip(880, 60); });
  $$("input[name=lang]").forEach(function (r) { r.addEventListener("change", function () { if (r.checked) setPref("lang", r.value); }); });
  $("#s-boot").addEventListener("click", function () { closeApp("settings"); runBoot(true); });
  $("#tray-crt").addEventListener("click", function () { setPref("crt", !prefs.crt); });
  $$(".langs .btn").forEach(function (b) { b.addEventListener("click", function () { setPref("lang", b.dataset.setLang); }); });
  document.addEventListener("click", function (e) { if (e.target.closest("button, a") && !e.target.closest("#boot, #shutdown")) blip(1200, 12); }, true);

  /* ---------- clock ---------- */
  function tick() { var c = $("#clock"); if (c) c.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
  tick(); setInterval(tick, 20000);

  /* ---------- masked e-mail address: shown only when the owner sets an alias in the button's data attributes ---------- */
  var mb = $("#mail-reveal");
  if (mb && mb.dataset.u && mb.dataset.d) {
    $("#mail-box").hidden = false;
    mb.addEventListener("click", function () {
      var addr = mb.dataset.u + "@" + mb.dataset.d, out = $("#mail-out"); out.textContent = "";
      var a = document.createElement("a"); a.href = "mailto:" + addr; a.textContent = addr; out.appendChild(a); mb.hidden = true;
    });
  }

  /* ---------- boot and shutdown ---------- */
  var BOOT = [
    "MARTIM-BIOS (C) 1997   Version 7.0", "",
    "CPU    JAVA 8 / 11 / 17 / 21 / 25 ........ [OK]",
    "FPU    SPRING BOOT 2.7 ................... [OK]",
    "VIDEO  ANGULAR 11 -> 21, SVGA ............ [OK]",
    "MEM    SEVEN YEARS OF EXPERIENCE ......... [OK]",
    "DISK   POSTGRESQL  ORACLE  SQL SERVER .... [OK]",
    "NET    KAFKA  CAMEL  DOCKER  KUBERNETES .. [OK]", "",
    "Starting MARTIM-OS 97 ..."
  ];
  var booting = null;
  function runBoot(force) {
    var seen = false; try { seen = sessionStorage.getItem("ml-booted") === "1"; } catch (e) { /* ignore */ }
    if (!force && (seen || reduced() || qs.get("noboot") === "1")) return finishBoot();
    boot.hidden = false; boot.textContent = ""; var i = 0;
    var hint = document.createElement("div"); hint.className = "hint"; hint.textContent = lang() === "pt" ? "Prima qualquer tecla ou toque para continuar" : "Press any key or tap to continue";
    function done() { if (!booting) return; clearInterval(booting.t); booting = null; document.removeEventListener("keydown", done, true); boot.removeEventListener("pointerdown", done); boot.hidden = true; boot.textContent = ""; finishBoot(); }
    booting = { t: setInterval(function () {
      if (i < BOOT.length) { boot.appendChild(document.createTextNode(BOOT[i] + "\n")); i++; if (i === 1) boot.appendChild(hint); }
      else { clearInterval(booting.t); setTimeout(done, 650); }
    }, 170) };
    document.addEventListener("keydown", done, true); boot.addEventListener("pointerdown", done);
  }
  function finishBoot() {
    try { sessionStorage.setItem("ml-booted", "1"); } catch (e) { /* ignore */ }
    var id = (location.hash || "").replace("#", "");
    openApp(APP[id] ? id : "setup");
    if (!narrow.matches && !APP[id]) { // a second, smaller window beside Setup, only when there is room for it
      var s = APP.setup.win, d = desktopSize(), room = d.w - (s.offsetLeft + s.offsetWidth + 24) - 12;
      if (room >= 320) { openApp("dos"); var w = APP.dos.win; w.style.width = Math.min(420, room) + "px"; w.style.left = (s.offsetLeft + s.offsetWidth + 24) + "px"; w.style.top = (s.offsetTop + 90) + "px"; focusApp("setup", true); }
    }
  }
  function shutDown() {
    $$(".window", desktop).forEach(function (w) { w.hidden = true; });
    order.forEach(function (id) { var a = APP[id]; a.open = false; a.min = false; if (a.task) { a.task.remove(); a.task = null; } });
    activeId = null; shut.hidden = false; shut.focus();
    function again() { shut.hidden = true; document.removeEventListener("keydown", again, true); shut.removeEventListener("pointerdown", again); runBoot(true); }
    setTimeout(function () { document.addEventListener("keydown", again, true); shut.addEventListener("pointerdown", again); }, 250);
  }

  /* ---------- keyboard: Escape closes the active window ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !menu.hidden || !boot.hidden || !shut.hidden) return;
    if (activeId && APP[activeId].open && !APP[activeId].min && !(e.target.closest && e.target.closest("select, [role=menu]"))) closeApp(activeId);
  });
  window.addEventListener("hashchange", function () { var id = (location.hash || "").replace("#", ""); if (APP[id] && boot.hidden) openApp(id); });
  [mqMotion, mqContrast].forEach(function (m) { if (m.addEventListener) m.addEventListener("change", applyPrefs); });

  var skip = $(".skip");
  if (skip) skip.addEventListener("click", function (e) { e.preventDefault(); var w = activeId && APP[activeId].win && !APP[activeId].win.hidden ? APP[activeId].win : null; (w || $(".icon", iconBox)).focus(); });
  desktop.hidden = false; taskbar.hidden = false;
  applyPrefs();
  runBoot(false);
})();
