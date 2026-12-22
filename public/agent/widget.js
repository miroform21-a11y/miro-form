/*!
 * MIROFORM AI-agent chat widget.
 * Works on any site: <script src="https://www.miro-form.com/agent/widget.js" data-site="miroform" defer></script>
 * Optional attributes: data-lang="uk|en" (default: <html lang>), data-title, data-accent="#AEEE05",
 * data-greeting, data-position="right|left" (used only where the client's settings leave them empty).
 * Shows nothing until /api/agent says the agent is enabled for this site; the look (name, colour, avatar,
 * greeting, quick questions, side, pop-up delay) comes from the client's settings in the MIROFORM cabinet.
 */
(function () {
  "use strict";
  if (window.__mfAgent) return;
  window.__mfAgent = true;

  var script = document.currentScript || document.querySelector("script[data-site][src*='agent/widget']");
  if (!script) return;
  var ds = script.dataset;
  var site = ds.site || "miroform";
  var base = new URL(script.src, location.href).origin;
  var api = base + "/api/agent?site=" + encodeURIComponent(site);
  var lang = (ds.lang || document.documentElement.lang || "uk").slice(0, 2) === "en" ? "en" : "uk";
  var accent = ds.accent || "#AEEE05";
  var side = ds.position === "left" ? "left" : "right";

  var T = {
    uk: {
      title: ds.title || "AI-\u0430\u0441\u0438\u0441\u0442\u0435\u043d\u0442",
      status: "\u043e\u043d\u043b\u0430\u0439\u043d 24/7",
      greeting: ds.greeting || "\u041f\u0440\u0438\u0432\u0456\u0442! \u042f AI-\u0430\u0441\u0438\u0441\u0442\u0435\u043d\u0442. \u041f\u0456\u0434\u043a\u0430\u0436\u0443 \u043f\u0440\u043e \u043f\u043e\u0441\u043b\u0443\u0433\u0438, \u0442\u0435\u0440\u043c\u0456\u043d\u0438 \u0442\u0430 \u0432\u0430\u0440\u0442\u0456\u0441\u0442\u044c \u2014 \u0430\u0431\u043e \u043f\u0435\u0440\u0435\u0434\u0430\u043c \u0432\u0430\u0448 \u0437\u0430\u043f\u0438\u0442 \u043c\u0435\u043d\u0435\u0434\u0436\u0435\u0440\u0443.",
      placeholder: "\u041d\u0430\u043f\u0438\u0448\u0456\u0442\u044c \u043f\u0438\u0442\u0430\u043d\u043d\u044f\u2026",
      chips: ["\u0421\u043a\u0456\u043b\u044c\u043a\u0438 \u043a\u043e\u0448\u0442\u0443\u0454 \u0441\u0430\u0439\u0442?", "\u042f\u043a\u0456 \u0442\u0435\u0440\u043c\u0456\u043d\u0438?", "\u0425\u043e\u0447\u0443 \u043e\u0431\u0433\u043e\u0432\u043e\u0440\u0438\u0442\u0438 \u043f\u0440\u043e\u0454\u043a\u0442"],
      open: "\u0412\u0456\u0434\u043a\u0440\u0438\u0442\u0438 \u0447\u0430\u0442",
      close: "\u0417\u0430\u043a\u0440\u0438\u0442\u0438 \u0447\u0430\u0442",
      send: "\u041d\u0430\u0434\u0456\u0441\u043b\u0430\u0442\u0438",
      error: "\u041d\u0435 \u0432\u0434\u0430\u043b\u043e\u0441\u044f \u043e\u0442\u0440\u0438\u043c\u0430\u0442\u0438 \u0432\u0456\u0434\u043f\u043e\u0432\u0456\u0434\u044c. \u0421\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u0449\u0435 \u0440\u0430\u0437 \u0430\u0431\u043e \u0441\u043a\u043e\u0440\u0438\u0441\u0442\u0430\u0439\u0442\u0435\u0441\u044f \u0444\u043e\u0440\u043c\u043e\u044e \u043d\u0430 \u0441\u0430\u0439\u0442\u0456.",
      busy: "\u0417\u0430\u0431\u0430\u0433\u0430\u0442\u043e \u043f\u043e\u0432\u0456\u0434\u043e\u043c\u043b\u0435\u043d\u044c. \u0421\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u0442\u0440\u043e\u0445\u0438 \u043f\u0456\u0437\u043d\u0456\u0448\u0435.",
      note: "AI \u043c\u043e\u0436\u0435 \u043f\u043e\u043c\u0438\u043b\u044f\u0442\u0438\u0441\u044f. \u0414\u0435\u0442\u0430\u043b\u0456 \u0443\u0442\u043e\u0447\u043d\u0438\u0442\u044c \u043c\u0435\u043d\u0435\u0434\u0436\u0435\u0440.",
      reset: "\u041d\u043e\u0432\u0430 \u0440\u043e\u0437\u043c\u043e\u0432\u0430",
      ask: "\u0421\u043f\u0438\u0442\u0430\u0442\u0438 AI",
      askSub: "\u043e\u043d\u043b\u0430\u0439\u043d \u00b7 \u0432\u0456\u0434\u043f\u043e\u0432\u0456\u043c \u0437\u0430 3 \u0441",
    },
    en: {
      title: ds.title || "AI assistant",
      status: "online 24/7",
      greeting: ds.greeting || "Hi! I'm an AI assistant. Ask me about services, timelines and pricing \u2014 or I'll pass your request to a manager.",
      placeholder: "Type your question\u2026",
      chips: ["How much is a website?", "How long does it take?", "I want to discuss a project"],
      open: "Open chat",
      close: "Close chat",
      send: "Send",
      error: "Couldn't get an answer. Please try again or use the contact form.",
      busy: "Too many messages. Please try again a bit later.",
      note: "AI can make mistakes. A manager will confirm the details.",
      reset: "New chat",
      ask: "Ask AI",
      askSub: "online \u00b7 replies in 3 s",
    },
  }[lang];

  var KEY = "mf-agent:" + site + ":" + lang;
  var history = [];
  var conv = "";
  try { history = JSON.parse(sessionStorage.getItem(KEY) || "[]"); conv = sessionStorage.getItem(KEY + ":id") || ""; } catch (e) { history = []; }
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(history.slice(-20))); sessionStorage.setItem(KEY + ":id", conv); } catch (e) {} };
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16);
    crypto.getRandomValues(b);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  /** Black or white text, whichever reads better on the accent colour */
  function ink(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return "#000";
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#000" : "#fff";
  }

  fetch(api, { method: "GET", mode: "cors", credentials: "omit" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d && d.enabled) mount(d.ui || null); })
    .catch(function () {});

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function render(s) {
    var h = esc(s.trim());
    h = h.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
    h = h.replace(/\*\*/g, ""); // an unclosed ** while the answer is still streaming
    h = h.replace(/(^|\n)[-\u2022] (.+)/g, "$1\u2022 $2");
    return h.replace(/\n/g, "<br>");
  }

  function mount(ui) {
    if (ui) {
      if (ui.title) T.title = ui.title;
      if (/^#[0-9a-f]{6}$/i.test(ui.color || "") && !ds.accent) accent = ui.color;
      if (ui.greeting && ui.greeting[lang]) T.greeting = ui.greeting[lang];
      if (ui.chips && ui.chips[lang] && ui.chips[lang].length) T.chips = ui.chips[lang];
      if ((ui.position === "left" || ui.position === "right") && !ds.position) side = ui.position;
    }
    var avatar = (ui && ui.avatar) || "AI";
    var fg = ink(accent);
    var theme = ui && ui.theme === "aurora" ? "aurora" : "classic";
    var launcher = ui && (ui.launcher === "blob" || ui.launcher === "pill") ? ui.launcher : "classic";
    var logo = ui && typeof ui.logo === "string" ? ui.logo : "";
    if (logo && logo.charAt(0) === "/") logo = base + logo;
    else if (logo && !/^(data:image\/|https:\/\/)/.test(logo)) logo = "";
    var art = ui && ui.art === "logo" && logo ? "logo" : ui && (ui.art === "letters" || ui.art === "liquid") ? ui.art : "glow";
    var q = function (s) { return String(s).replace(/'/g, "%27"); };
    // inside of the blob: the glow with "AI" (default), a turning liquid-metal render, the logo, or the avatar letters
    var blobInner = art === "glow" ? "<img class='fx' alt='' src='" + base + "/agent/glow.webp'><span class='ai'>AI</span>" :
      art === "logo" ? "<img class='fx' alt='' src='" + q(logo) + "'>" :
      art === "letters" ? "<span class='lt'>" + esc(avatar) + "</span>" :
      "<img class='sp' alt='' src='" + base + "/agent/liquid.webp'>";
    var blob = function (size) { return "<span class='blob' style='width:" + size + "px;height:" + size + "px'><span class='sh'>" + blobInner + "</span><span class='od'></span></span>"; };
    var avHtml = logo ? "<div class='av im'><img alt='' src='" + q(logo) + "'></div>" : "<div class='av'>" + esc(avatar) + "</div>";
    var classicIcon = "<svg viewBox='0 0 24 24' fill='none'><path d='M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z' fill='" + fg + "'/><circle cx='9' cy='9.5' r='1.3' fill='" + accent + "'/><circle cx='12' cy='9.5' r='1.3' fill='" + accent + "'/><circle cx='15' cy='9.5' r='1.3' fill='" + accent + "'/></svg><span class='dot'></span>";
    var btnHtml = launcher === "pill" ? "<button class='btn pl' type='button' aria-label='" + esc(T.open) + "'>" + blob(44) + "<span class='pt'><b>" + esc(T.ask) + "</b><small>" + esc(T.askSub) + "</small></span></button>" :
      launcher === "blob" ? "<button class='btn bl' type='button' aria-label='" + esc(T.open) + "'>" + blob(58) + "</button>" :
      "<button class='btn' type='button' aria-label='" + esc(T.open) + "'>" + classicIcon + "</button>";
    var host = document.createElement("div");
    host.setAttribute("data-mf-agent", "");
    host.setAttribute("data-lenis-prevent", ""); // smooth-scroll libraries must not eat the wheel inside the chat
    host.style.cssText = "position:fixed;z-index:2147483000;bottom:0;" + side + ":0;";
    document.body.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
    // Fonts as in Figma: Unbounded for titles and the button, Noto Sans for messages. On miro-form.com the page
    // fonts come through the CSS variables of next/font; on other sites they are loaded from Google Fonts.
    var hs = getComputedStyle(host);
    if (!hs.getPropertyValue("--font-unbounded").trim() && !document.querySelector("link[data-mf-fonts]")) {
      var lk = document.createElement("link");
      lk.rel = "stylesheet"; lk.setAttribute("data-mf-fonts", "");
      lk.href = "https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600&family=Unbounded:wght@500;600;700&display=swap";
      document.head.appendChild(lk);
    }
    var FD = "var(--font-unbounded,'Unbounded'),'Unbounded',system-ui,sans-serif";
    var FB = "var(--font-noto,'Noto Sans'),'Noto Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";

    root.innerHTML =
      "<style>" +
      ":host{all:initial}" +
      "*{box-sizing:border-box;font-family:inherit}" +
      ".panel,.btn,.tz{font-family:" + FB + "}.tt,.av,.pt b{font-family:" + FD + "}" +
      ".btn{position:fixed;bottom:24px;" + side + ":24px;width:64px;height:64px;border-radius:50%;border:0;cursor:pointer;background:" + accent + ";color:" + fg + ";display:flex;align-items:center;justify-content:center;box-shadow:0 12px 40px rgba(0,0,0,.45);transition:transform .2s}" +
      ".btn:hover{transform:translateY(-3px)}" +
      ".btn svg{width:28px;height:28px}" +
      ".dot{position:absolute;top:6px;right:6px;width:14px;height:14px;border-radius:50%;background:" + fg + ";border:3px solid " + accent + "}" +
      ".panel{position:fixed;bottom:24px;" + side + ":24px;width:340px;height:min(480px,calc(100vh - 48px));background:#0d0d0d;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:28px;display:none;flex-direction:column;overflow:hidden;box-shadow:0 24px 80px rgba(0,0,0,.6)}" +
      ".panel.on{display:flex;animation:in .22s ease-out}.panel.on~.btn{display:none}" +
      "@keyframes in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}" +
      ".hd{display:flex;align-items:center;gap:12px;padding:18px 18px 16px;border-bottom:1px solid rgba(255,255,255,.1)}" +
      ".av{width:40px;height:40px;border-radius:50%;background:" + accent + ";color:" + fg + ";font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;flex:none}" +
      ".tt{font-weight:600;font-size:15px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" + ".hd>div:nth-child(2){min-width:0}" +
      ".st{font-size:12px;color:" + accent + ";margin-top:3px;font-family:" + FB + ";font-weight:500}" +
      ".x{flex:none;background:rgba(255,255,255,.08);border:0;color:#fff;width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:18px;line-height:1}" +
      ".rs{margin-left:auto;background:rgba(255,255,255,.08);border:0;width:36px;height:36px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none;opacity:.8}" +
      ".log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain;scrollbar-width:none}.log::-webkit-scrollbar{display:none;width:0}" +
      ".m{max-width:85%;padding:12px 16px;border-radius:20px;font:400 14px/1.45 " + FB + ";word-wrap:break-word}" +
      ".tm{float:right;margin:7px -6px -5px 12px;font:400 10.5px/1 " + FB + ";opacity:.5;white-space:nowrap}" +
      ".m.a{background:#1f1f1f;align-self:flex-start;border-bottom-left-radius:6px}" +
      ".m.u{background:" + accent + ";color:" + fg + ";align-self:flex-end;border-bottom-right-radius:6px}" +
      ".m b{font-weight:700}" +
      ".ty{display:inline-flex;gap:4px}.ty i{width:6px;height:6px;border-radius:50%;background:#777;animation:b 1s infinite}.ty i:nth-child(2){animation-delay:.15s}.ty i:nth-child(3){animation-delay:.3s}" +
      "@keyframes b{0%,80%,100%{opacity:.3}40%{opacity:1}}" +
      ".chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 16px 10px}" +
      ".chip{background:transparent;border:1.5px solid rgba(255,255,255,.25);color:#fff;border-radius:99px;padding:8px 14px;font:500 12.5px " + FB + ";cursor:pointer}" +
      ".chip:hover{border-color:" + accent + ";color:" + accent + "}" +
      ".f{display:flex;gap:8px;padding:12px 14px 8px;border-top:1px solid rgba(255,255,255,.1)}" +
      ".in{flex:1;min-width:0;background:#1f1f1f;border:1px solid transparent;border-radius:99px;color:#fff;padding:12px 18px;font:400 16px " + FB + ";outline:none}" +
      ".in:focus{border-color:rgba(255,255,255,.3)}" +
      ".sb{width:46px;height:46px;border-radius:50%;border:0;background:" + accent + ";color:" + fg + ";cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}" +
      ".sb:disabled{opacity:.4;cursor:default}" +
      ".tz{position:fixed;bottom:100px;" + side + ":24px;max-width:260px;background:#fff;color:#111;border-radius:18px;padding:12px 34px 12px 14px;font:400 14px/1.4 " + FB + ";box-shadow:0 14px 40px rgba(0,0,0,.25);cursor:pointer;animation:in .25s ease-out}" +
      ".tz button{position:absolute;top:6px;right:6px;width:24px;height:24px;border:0;background:transparent;font-size:16px;cursor:pointer;color:#888}" +
      ".nt{font:400 11px " + FB + ";color:rgba(255,255,255,.4);text-align:center;padding:0 14px 12px}" +
      "@media (max-width:520px){.panel{left:0;right:0;bottom:0;width:100%;height:100%;max-height:100dvh;border-radius:0;border:0}.btn{bottom:16px;" + side + ":16px;width:58px;height:58px}.panel.on~.btn{display:none}}" +
      // launcher: blob (Figma 7.5) and the Ask-AI pill
      ".btn.bl,.btn.pl{width:auto;height:auto;border-radius:99px;background:transparent;box-shadow:none;padding:0}" +
      ".btn.pl{gap:12px;padding:7px 20px 7px 7px;background:#0a0a0a;color:#fff;border:1px solid rgba(255,255,255,.14);box-shadow:0 14px 40px rgba(0,0,0,.45)}" +
      ".btn.bl .blob{filter:drop-shadow(0 10px 22px rgba(0,0,0,.45))}" +
      ".pt{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left}" +
      ".pt b{font:500 14.5px/1.1 " + FD + ";letter-spacing:-.01em;white-space:nowrap}" +
      "@media (max-width:520px){.btn.pl{padding:0;background:transparent;border:0;box-shadow:none;bottom:16px}.btn.pl .pt{display:none}.btn.pl .blob{width:56px!important;height:56px!important;filter:drop-shadow(0 10px 22px rgba(0,0,0,.45))}.btn.pl .sh .ai{font-size:17px}}" +
      ".pt small{font:400 11px/1.2 " + FB + ";opacity:.55;white-space:nowrap}" +
      ".blob{position:relative;display:block;flex:none}" +
      ".sh{position:absolute;inset:0;overflow:hidden;background:#0a0a0a;border-radius:50% 34% 50% 34%}" +
      ".sh::after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 2px " + accent + "}" +
      ".sh img{position:absolute;display:block}" +
      ".sh img.sp{left:-25%;top:-25%;width:150%;height:150%;object-fit:cover;animation:spin 14s linear infinite}" +
      ".sh img.fx{left:0;top:0;width:100%;height:100%;object-fit:cover}" +
      ".sh .ai{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:700 13px/1 " + FD + ";letter-spacing:-.02em;text-shadow:0 1px 6px rgba(0,0,0,.5)}" +
      ".btn.bl .sh .ai{font-size:17px}" +
      ".sh .lt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:" + accent + ";color:" + fg + ";font:700 15px 'Unbounded',system-ui,sans-serif}" +
      ".od{position:absolute;top:-1px;right:-1px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 0 0 2.5px #0a0a0a,0 2px 6px rgba(0,0,0,.35)}" +
      ".od::after{content:'';position:absolute;inset:3.5px;border-radius:50%;background:" + accent + "}" +
      ".od::before{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid rgba(255,255,255,.8);animation:ping 2.4s ease-out infinite}" +
      "@keyframes spin{to{transform:rotate(360deg)}}" +
      "@keyframes ping{0%{transform:scale(.7);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}" +
      ".av.im{background:#0a0a0a;overflow:hidden}.av.im img{width:100%;height:100%;object-fit:cover;display:block}" +
      "@media (prefers-reduced-motion:reduce){.sh img.sp,.od::before{animation:none}}" +
      (theme === "aurora" ?
        // window D: blue-lime glow
        ".panel{background:radial-gradient(260px 220px at 92% -4%,rgba(47,107,255,.62),transparent 70%),radial-gradient(240px 200px at -8% 92%,rgba(174,238,5,.26),transparent 70%),radial-gradient(220px 180px at 108% 62%,rgba(122,60,255,.32),transparent 70%),#07080C;border-color:rgba(255,255,255,.1)}" +
        ".hd,.f{border-color:rgba(255,255,255,.08)}" +
        ".panel{border:0;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),inset 0 0 28px 10px #07080C,0 24px 80px rgba(0,0,0,.6)}" +
        ".m.a{background:rgba(255,255,255,.09);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}" +
        ".m.u{background:#fff;color:#0a0a0a}" +
        ".chip{border:0;background:rgba(255,255,255,.08)}.chip:hover{background:rgba(255,255,255,.14);color:#fff}" +
        ".in{background:rgba(255,255,255,.08)}.x,.rs{background:rgba(255,255,255,.1)}" : "") +
      "</style>" +
      "<div class='panel' role='dialog' aria-label='" + esc(T.title) + "'>" +
      "<div class='hd'>" + avHtml + "<div><div class='tt'>" + esc(T.title) + "</div><div class='st'>\u25cf " + esc(T.status) + "</div></div>" +
      "<button class='rs' type='button' title='" + esc(T.reset) + "' aria-label='" + esc(T.reset) + "'><svg width='16' height='16' viewBox='0 0 16 16' fill='none'><path d='M13 8a5 5 0 1 1-1.5-3.6M13 2.5v2.8h-2.8' stroke='#fff' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/></svg></button>" +
      "<button class='x' type='button' aria-label='" + esc(T.close) + "'>\u00d7</button></div>" +
      "<div class='log' aria-live='polite'></div>" +
      "<div class='chips'></div>" +
      "<form class='f'><input class='in' maxlength='1500' autocomplete='off' placeholder='" + esc(T.placeholder) + "'>" +
      "<button class='sb' type='submit' aria-label='" + esc(T.send) + "'><svg width='18' height='18' viewBox='0 0 18 18' fill='none'><path d='M9 15V3M4 8l5-5 5 5' stroke='" + fg + "' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/></svg></button></form>" +
      "<div class='nt'>" + esc(T.note) + "</div>" +
      "</div>" +
      btnHtml;

    var $ = function (s) { return root.querySelector(s); };
    var panel = $(".panel"), btn = $(".btn"), log = $(".log"), chips = $(".chips"), form = $(".f"), input = $(".in"), sendBtn = $(".sb");
    var busy = false;

    // message time, as in messengers: HH:MM in the corner of the bubble
    function hhmm(t) { var d = new Date(t); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
    function bubble(role, html, t) {
      var d = document.createElement("div");
      d.className = "m " + (role === "user" ? "u" : "a");
      d.innerHTML = "<span class='tx'>" + html + "</span>";
      if (t) stamp(d, t);
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      return d;
    }
    function stamp(d, t) {
      var old = d.querySelector(".tm");
      if (old) old.remove();
      var s = document.createElement("span");
      s.className = "tm"; s.textContent = hhmm(t);
      d.appendChild(s);
    }
    function fill(d, html) { d.querySelector(".tx").innerHTML = html; }
    var openedAt = 0;
    try { openedAt = +sessionStorage.getItem(KEY + ":t") || 0; } catch (e) {}
    function draw() {
      log.innerHTML = "";
      if (!openedAt) { openedAt = Date.now(); try { sessionStorage.setItem(KEY + ":t", String(openedAt)); } catch (e) {} }
      bubble("assistant", render(T.greeting), history.length && history[0].t ? Math.min(history[0].t, openedAt) : openedAt);
      history.forEach(function (m) { bubble(m.role, render(m.content), m.t); });
      chips.innerHTML = "";
      chips.style.display = history.length ? "none" : "flex";
      T.chips.forEach(function (c) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "chip"; b.textContent = c;
        b.onclick = function () { ask(c); };
        chips.appendChild(b);
      });
    }
    var teaser = null;
    function toggle(on) {
      if (teaser) { teaser.remove(); teaser = null; }
      panel.classList.toggle("on", on);
      var nd = btn.querySelector(".dot");
      if (nd) nd.style.display = "none";
      if (on) { draw(); setTimeout(function () { if (window.innerWidth > 520) input.focus(); }, 50); }
      if (typeof shade === "function") shade();
    }

    btn.onclick = function () { toggle(!panel.classList.contains("on")); };
    // A page block marked data-agent-hide (e.g. a chat already built into the page) hides the
    // launcher while it is on screen, so there are never two assistants at once.
    host.style.transition = "opacity .3s ease, visibility .3s";
    var inView = [];
    function shade() {
      var hide = inView.length > 0 && !panel.classList.contains("on");
      host.style.opacity = hide ? "0" : "1";
      host.style.visibility = hide ? "hidden" : "visible";
    }
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var i = inView.indexOf(e.target);
          if (e.isIntersecting && i < 0) inView.push(e.target);
          if (!e.isIntersecting && i >= 0) inView.splice(i, 1);
        });
        shade();
      }, { threshold: 0.12 });
      var watched = [];
      var scan = function () {
        inView = inView.filter(function (el) { return document.contains(el); });
        var els = document.querySelectorAll("[data-agent-hide]");
        for (var n = 0; n < els.length; n++) if (watched.indexOf(els[n]) < 0) { watched.push(els[n]); io.observe(els[n]); }
        shade();
      };
      scan();
      // pages that change without a reload (client-side navigation) bring new blocks
      if (window.MutationObserver) {
        var t = 0;
        new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 200); }).observe(document.body, { childList: true, subtree: true });
      }
    }
    $(".x").onclick = function () { toggle(false); };
    $(".rs").onclick = function () { if (busy) return; history = []; conv = ""; openedAt = 0; try { sessionStorage.removeItem(KEY + ":t"); } catch (e) {} save(); draw(); };
    // the greeting pops up by itself once per visit, when the client set a delay
    var delay = ui && ui.autoOpenSec > 0 ? ui.autoOpenSec : 0;
    var seen = false;
    try { seen = sessionStorage.getItem(KEY + ":tz") === "1"; } catch (e) {}
    if (delay && !seen && !history.length) {
      setTimeout(function () {
        if (panel.classList.contains("on") || teaser) return;
        teaser = document.createElement("div");
        teaser.className = "tz";
        teaser.setAttribute("role", "status");
        teaser.innerHTML = render(T.greeting) + "<button type='button' aria-label='" + esc(T.close) + "'>\u00d7</button>";
        teaser.onclick = function () { toggle(true); };
        teaser.querySelector("button").onclick = function (e) { e.stopPropagation(); teaser.remove(); teaser = null; };
        root.appendChild(teaser);
        try { sessionStorage.setItem(KEY + ":tz", "1"); } catch (e) {}
      }, delay * 1000);
    }
    form.onsubmit = function (e) { e.preventDefault(); ask(input.value); };

    function ask(q) {
      q = (q || "").trim();
      if (!q || busy) return;
      busy = true; sendBtn.disabled = true; input.value = "";
      chips.style.display = "none";
      var now = Date.now();
      history.push({ role: "user", content: q.slice(0, 1500), t: now });
      if (!conv) conv = uuid();
      bubble("user", render(q), now);
      var out = bubble("assistant", "<span class='ty'><i></i><i></i><i></i></span>");
      var answer = "";

      fetch(api, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang: lang, conversation: conv, page: location.href, messages: history.map(function (m) { return { role: m.role, content: m.content }; }) }),
      })
        .then(function (res) {
          if (!res.ok || !res.body) throw new Error(res.status === 429 ? "busy" : "fail");
          var reader = res.body.getReader();
          var dec = new TextDecoder();
          function pump() {
            return reader.read().then(function (r) {
              if (r.done) return;
              answer += dec.decode(r.value, { stream: true });
              if (answer.trim()) { fill(out, render(answer)); log.scrollTop = log.scrollHeight; }
              return pump();
            });
          }
          return pump();
        })
        .then(function () {
          if (!answer.trim()) throw new Error("fail");
          var done = Date.now();
          stamp(out, done);
          history.push({ role: "assistant", content: answer.trim(), t: done });
          save();
        })
        .catch(function (e) {
          fill(out, render(e && e.message === "busy" ? T.busy : T.error));
          stamp(out, Date.now());
          history.pop(); // the unanswered question is not kept, so the next request stays valid
          save();
        })
        .then(function () { busy = false; sendBtn.disabled = false; });
    }
  }
})();
