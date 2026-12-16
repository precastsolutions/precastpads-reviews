/*!
 * Precast Pads Reviews Widget
 * Shows top Google reviews with a carousel, marquee or spotlight animation.
 *
 * Embed:
 *   <div class="pp-reviews" data-style="carousel"></div>
 *   <script src="https://YOUR-USER.github.io/precastpads-reviews/widget.js" defer></script>
 *
 * Options (data- attributes on the div):
 *   data-style     carousel | marquee | spotlight   (default carousel)
 *   data-theme     light | dark                     (default light)
 *   data-limit     max reviews to show              (default 12)
 *   data-interval  seconds between slides           (default 6)
 *   data-header    true | false  show rating header (default true)
 *   data-src       custom URL for reviews.json      (default: next to widget.js)
 *   data-clickable false  turns off "click a review to open Google" (default on)
 *   data-write-review true  adds a "Leave a review" button (default off; use on thank-you pages)
 */
(function () {
  "use strict";

  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/[^/]*$/, "") : "";

  var NAVY = "#213751", ORANGE = "#F25C2E", STAR = "#F5A623";

  var CSS = `
  :host{all:initial;display:block;font-family:inherit;--pp-navy:${NAVY};--pp-orange:${ORANGE};--pp-star:${STAR};
    --pp-bg:#ffffff;--pp-card:#ffffff;--pp-text:#1f2a37;--pp-muted:#6b7280;--pp-line:rgba(33,55,81,.10);--pp-shadow:0 10px 30px rgba(33,55,81,.10)}
  :host([data-theme=dark]){--pp-bg:transparent;--pp-card:#1b2d44;--pp-text:#f3f5f8;--pp-muted:#a9b6c6;--pp-line:rgba(255,255,255,.10);--pp-shadow:0 10px 30px rgba(0,0,0,.35)}
  *{box-sizing:border-box}
  .wrap{font-family:inherit;color:var(--pp-text);position:relative}
  .head{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:0 4px 22px}
  .score{display:flex;align-items:center;gap:14px}
  .big{font-size:40px;font-weight:800;line-height:1;color:var(--pp-text);letter-spacing:-1px}
  .score .meta{display:flex;flex-direction:column;gap:4px}
  .score small{font-size:13px;color:var(--pp-muted)}
  .gword{font-weight:700}
  .btn{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:999px;background:var(--pp-orange);color:#fff;
    text-decoration:none;font-weight:700;font-size:14px;transition:transform .2s,box-shadow .2s;box-shadow:0 6px 16px rgba(242,92,46,.30)}
  .btn:hover{transform:translateY(-2px);box-shadow:0 10px 22px rgba(242,92,46,.38)}
  .btn.ghost{background:transparent;color:var(--pp-text);box-shadow:none;border:1.5px solid var(--pp-line)}
  .btns{display:flex;gap:10px;flex-wrap:wrap}
  .stars{display:inline-flex;gap:2px;color:var(--pp-star)}
  .stars svg{width:16px;height:16px;display:block}
  .card{background:var(--pp-card);border-radius:18px;padding:22px 22px 20px;box-shadow:var(--pp-shadow);border:1px solid var(--pp-line);
    display:flex;flex-direction:column;gap:14px;height:100%;position:relative;overflow:hidden}
  .card:before{content:"";position:absolute;left:0;top:0;right:0;height:4px;background:linear-gradient(90deg,var(--pp-orange),#ff9a6b)}
  .card .txt{font-size:15.5px;line-height:1.55;margin:0;flex:0 0 auto;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
  .card.open .txt{-webkit-line-clamp:unset;display:block}
  .more{background:none;border:0;padding:0;color:var(--pp-orange);font:inherit;font-size:13px;font-weight:700;cursor:pointer;align-self:flex-start}
  .who{display:flex;align-items:center;gap:12px}
  .card .who{margin-top:auto}
  .av{width:40px;height:40px;border-radius:50%;flex:0 0 40px;display:grid;place-items:center;font-weight:800;color:#fff;background:var(--pp-navy);overflow:hidden;font-size:15px}
  .av img{width:100%;height:100%;object-fit:cover}
  .who b{display:block;font-size:14.5px}
  .who span{font-size:12.5px;color:var(--pp-muted)}
  .src{margin-left:auto;font-size:11.5px;color:var(--pp-muted);white-space:nowrap}
  a.name{color:inherit;text-decoration:none}a.name:hover{text-decoration:underline}
  a.score{text-decoration:none;color:inherit;border-radius:12px;transition:opacity .2s}a.score:hover{opacity:.8}
  .click .card,.click .sp blockquote{cursor:pointer}
  .click .card{transition:transform .25s,box-shadow .25s}.click .card:hover{transform:translateY(-3px);box-shadow:0 16px 36px rgba(33,55,81,.16)}

  /* carousel */
  .viewport{overflow:hidden;padding:8px 4px 26px;margin:-8px -4px 0;touch-action:pan-y}
  .track{display:flex;transition:transform .7s cubic-bezier(.22,.8,.24,1);will-change:transform}
  .slide{flex:0 0 calc(100% / var(--per));padding:0 10px;opacity:.45;transform:scale(.96);transition:opacity .6s,transform .6s}
  .slide.on{opacity:1;transform:none}
  .nav{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:6px}
  .arrow{width:40px;height:40px;border-radius:50%;border:1.5px solid var(--pp-line);background:var(--pp-card);color:var(--pp-text);
    cursor:pointer;display:grid;place-items:center;transition:background .2s,color .2s,border-color .2s}
  .arrow:hover{background:var(--pp-navy);color:#fff;border-color:var(--pp-navy)}
  .dots{display:flex;gap:7px}
  .dot{width:8px;height:8px;border-radius:99px;background:var(--pp-line);border:0;padding:0;cursor:pointer;transition:width .35s,background .35s}
  .dot.on{width:26px;background:var(--pp-orange)}

  /* marquee */
  .mq{overflow:hidden;padding:8px 0 22px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent);mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)}
  .mq-track{display:flex;gap:20px;width:max-content;animation:pp-scroll var(--dur) linear infinite}
  .mq:hover .mq-track{animation-play-state:paused}
  .mq .card{width:min(340px,80vw);flex:0 0 auto}
  .mq .card .txt{-webkit-line-clamp:5}
  @keyframes pp-scroll{to{transform:translateX(calc(-50% - 10px))}}

  /* spotlight */
  .spot{position:relative;max-width:820px;margin:0 auto;text-align:center;padding:10px 8px 8px}
  .spot .q{font-size:110px;line-height:.6;color:var(--pp-orange);opacity:.18;font-family:Georgia,serif;height:46px;user-select:none}
  .stage{display:grid}
  .sp{grid-area:1/1;opacity:0;transform:translateY(14px);transition:opacity .8s ease,transform .8s ease;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:18px}
  .sp.on{opacity:1;transform:none;pointer-events:auto}
  .sp blockquote{margin:0;font-size:clamp(19px,2.6vw,27px);line-height:1.45;font-weight:600;letter-spacing:-.2px}
  .sp .stars svg{width:20px;height:20px}
  .sp .who{justify-content:center}
  .bar{height:3px;background:var(--pp-line);border-radius:3px;max-width:220px;margin:22px auto 0;overflow:hidden}
  .bar i{display:block;height:100%;width:0;background:var(--pp-orange)}
  .bar i.run{animation:pp-bar var(--iv) linear forwards}
  @keyframes pp-bar{to{width:100%}}

  @media (prefers-reduced-motion:reduce){
    .track,.slide,.sp{transition:none}.mq-track{animation:none}.bar{display:none}
    .mq{overflow-x:auto}
  }
  .empty{color:var(--pp-muted);font-size:14px;text-align:center;padding:20px}
  `;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
  var STAR_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.5l2.6 5.5 6 .7-4.5 4.1 1.2 5.9L10 14.8 4.7 17.7l1.2-5.9L1.4 7.7l6-.7z"/></svg>';
  var HALF_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><defs><linearGradient id="pph"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="currentColor" stop-opacity=".25"/></linearGradient></defs><path fill="url(#pph)" d="M10 1.5l2.6 5.5 6 .7-4.5 4.1 1.2 5.9L10 14.8 4.7 17.7l1.2-5.9L1.4 7.7l6-.7z"/></svg>';
  function stars(n) {
    var r = Math.round((n || 5) * 2) / 2, h = "";
    for (var i = 1; i <= 5; i++) h += i <= r ? STAR_SVG : (i - 0.5 === r ? HALF_SVG : STAR_SVG.replace('fill="currentColor"', 'fill="currentColor" fill-opacity=".25"'));
    return '<span class="stars" role="img" aria-label="' + (n || 5) + ' out of 5 stars">' + h + "</span>";
  }
  function initials(name) {
    var p = String(name || "?").trim().split(/\s+/);
    return esc(((p[0] || "")[0] || "") + ((p[1] || "")[0] || "")).toUpperCase() || "?";
  }
  var AV_COLORS = [NAVY, ORANGE, "#2f6f8f", "#3b5b7d", "#c4472a"];
  function avatar(r) {
    var photo = safeUrl(r.photo);
    var c = AV_COLORS[(String(r.author || "").length) % AV_COLORS.length];
    return '<div class="av" style="background:' + c + '">' + (photo ? '<img src="' + esc(photo) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : initials(r.author)) + "</div>";
  }
  function whoHtml(r, showSource) {
    var link = safeUrl(r.authorUrl);
    var name = link ? '<a class="name" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(r.author) + "</a>" : esc(r.author);
    var src = showSource && r.source === "google" ? '<span class="src">via <span class="gword">Google</span></span>' : "";
    return '<div class="who">' + avatar(r) + "<div><b>" + name + "</b><span>" + esc(r.when || "") + "</span></div>" + src + "</div>";
  }
  function cardHtml(r) {
    return '<article class="card">' + stars(r.rating) + '<p class="txt">' + esc(r.text) + "</p>" +
      '<button class="more" hidden>Read more</button>' + whoHtml(r, true) + "</article>";
  }
  function headerHtml(place, showWrite) {
    if (!place) return "";
    var url = safeUrl(place.url), write = showWrite ? safeUrl(place.writeReviewUrl) : "";
    return '<div class="head"><' + (url ? 'a class="score" href="' + esc(url) + '" target="_blank" rel="noopener" title="See our reviews on Google"' : 'div class="score"') + '><div class="big">' + (place.rating ? Number(place.rating).toFixed(1) : "5.0") + "</div>" +
      '<div class="meta">' + stars(place.rating || 5) + "<small>" +
      (place.count ? esc(place.count) + " reviews on " : "Reviews on ") + '<span class="gword">Google</span></small></div></' + (url ? "a" : "div") + ">" +
      '<div class="btns">' + (url ? '<a class="btn ghost" href="' + esc(url) + '" target="_blank" rel="noopener">See all reviews on Google</a>' : "") +
      (write ? '<a class="btn" href="' + esc(write) + '" target="_blank" rel="noopener">Leave a review</a>' : "") + "</div></div>";
  }
  function wireReadMore(root) {
    root.querySelectorAll(".card").forEach(function (c) {
      var t = c.querySelector(".txt"), b = c.querySelector(".more");
      if (!t || !b) return;
      requestAnimationFrame(function () {
        if (t.scrollHeight > t.clientHeight + 4) {
          b.hidden = false;
          b.onclick = function () { c.classList.toggle("open"); b.textContent = c.classList.contains("open") ? "Show less" : "Read more"; };
        }
      });
    });
  }
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- styles ---------- */
  function carousel(box, reviews, iv) {
    box.innerHTML = '<div class="viewport"><div class="track">' + reviews.map(function (r) { return '<div class="slide">' + cardHtml(r) + "</div>"; }).join("") +
      '</div></div><div class="nav"><button class="arrow prev" aria-label="Previous review">&#8592;</button><div class="dots"></div><button class="arrow next" aria-label="Next review">&#8594;</button></div>';
    var track = box.querySelector(".track"), slides = box.querySelectorAll(".slide"), dotsEl = box.querySelector(".dots");
    var i = 0, per = 1, timer;
    function perView() { var w = box.clientWidth; return w >= 980 ? 3 : w >= 640 ? 2 : 1; }
    function maxI() { return Math.max(0, slides.length - per); }
    function draw() {
      track.style.transform = "translateX(" + (-i * 100 / per) + "%)";
      slides.forEach(function (s, k) { s.classList.toggle("on", k >= i && k < i + per); });
      dotsEl.querySelectorAll(".dot").forEach(function (d, k) { d.classList.toggle("on", k === i); });
    }
    function layout() {
      per = perView(); box.style.setProperty("--per", per);
      var n = maxI() + 1; dotsEl.innerHTML = "";
      for (var k = 0; k < n; k++) { var d = document.createElement("button"); d.className = "dot"; d.setAttribute("aria-label", "Go to review " + (k + 1)); d.onclick = (function (k) { return function () { go(k); }; })(k); dotsEl.appendChild(d); }
      box.querySelector(".nav").style.display = n > 1 ? "" : "none";
      if (i > maxI()) i = maxI(); draw();
    }
    function go(k) { var m = maxI(); i = k > m ? 0 : k < 0 ? m : k; draw(); restart(); }
    function restart() { clearInterval(timer); if (!reduced) timer = setInterval(function () { go(i + 1); }, iv * 1000); }
    box.querySelector(".prev").onclick = function () { go(i - 1); };
    box.querySelector(".next").onclick = function () { go(i + 1); };
    box.addEventListener("mouseenter", function () { clearInterval(timer); });
    box.addEventListener("mouseleave", restart);
    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; clearInterval(timer); }, { passive: true });
    box.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); else restart(); x0 = null; });
    window.addEventListener("resize", layout);
    layout(); restart();
  }

  function marquee(box, reviews) {
    var cards = reviews.map(cardHtml).join("");
    var dur = Math.max(30, reviews.length * 9);
    box.innerHTML = '<div class="mq" style="--dur:' + dur + 's"><div class="mq-track">' + cards + cards.replace(/<article class="card">/g, '<article class="card" aria-hidden="true">') + "</div></div>";
  }

  function spotlight(box, reviews, iv) {
    box.innerHTML = '<div class="spot"><div class="q" aria-hidden="true">&ldquo;</div><div class="stage">' +
      reviews.map(function (r) {
        return '<div class="sp">' + stars(r.rating) + "<blockquote>" + esc(r.text.length > 320 ? r.text.slice(0, 317).replace(/\s+\S*$/, "") + "..." : r.text) + "</blockquote>" + whoHtml(r, true) + "</div>";
      }).join("") + '</div><div class="bar"><i></i></div><div class="nav" style="margin-top:14px"><div class="dots"></div></div></div>';
    var items = box.querySelectorAll(".sp"), dotsEl = box.querySelector(".dots"), bar = box.querySelector(".bar i");
    box.querySelector(".spot").style.setProperty("--iv", iv + "s");
    var i = 0, timer;
    items.forEach(function (_, k) { var d = document.createElement("button"); d.className = "dot"; d.setAttribute("aria-label", "Show review " + (k + 1)); d.onclick = function () { show(k); }; dotsEl.appendChild(d); });
    if (items.length < 2) { box.querySelector(".nav").style.display = "none"; box.querySelector(".bar").style.display = "none"; }
    function show(k) {
      i = (k + items.length) % items.length;
      items.forEach(function (el, n) { el.classList.toggle("on", n === i); });
      dotsEl.querySelectorAll(".dot").forEach(function (d, n) { d.classList.toggle("on", n === i); });
      bar.classList.remove("run"); void bar.offsetWidth; if (!reduced && items.length > 1) bar.classList.add("run");
      clearTimeout(timer); if (!reduced && items.length > 1) timer = setTimeout(function () { show(i + 1); }, iv * 1000);
    }
    box.addEventListener("mouseenter", function () { clearTimeout(timer); bar.style.animationPlayState = "paused"; });
    box.addEventListener("mouseleave", function () { bar.style.animationPlayState = ""; show(i + 1); });
    show(0);
  }

  /* ---------- mount ---------- */
  var cache = {};
  function load(src) {
    if (!cache[src]) {
      var bust = (src.indexOf("?") > -1 ? "&" : "?") + "t=" + Math.floor(Date.now() / 3600000);
      cache[src] = fetch(src + bust, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    }
    return cache[src];
  }

  function mount(el) {
    if (el.__ppMounted) return; el.__ppMounted = true;
    var ds = el.dataset, style = (ds.style || "carousel").toLowerCase();
    var limit = parseInt(ds.limit, 10) || 12, iv = parseFloat(ds.interval) || 6;
    var root = el.attachShadow ? el.attachShadow({ mode: "open" }) : el;
    if (ds.theme === "dark") el.setAttribute("data-theme", "dark");
    root.innerHTML = "<style>" + CSS + '</style><div class="wrap"><div class="empty">Loading reviews...</div></div>';
    var wrap = root.querySelector(".wrap");
    var src = ds.src || BASE + "reviews.json";
    var dataPromise = window.PP_REVIEWS_DATA ? Promise.resolve(window.PP_REVIEWS_DATA) : load(src);
    dataPromise.then(function (data) {
      var reviews = (data.reviews || []).filter(function (r) { return r && r.text; }).slice(0, limit);
      if (!reviews.length) { wrap.innerHTML = '<div class="empty">Reviews coming soon.</div>'; return; }
      wrap.innerHTML = (ds.header === "false" ? "" : headerHtml(data.place, ds.writeReview === "true")) + '<div class="body"></div>';
      var box = wrap.querySelector(".body");
      if (style === "marquee") marquee(box, reviews);
      else if (style === "spotlight") spotlight(box, reviews, iv);
      else carousel(box, reviews, iv);
      wireReadMore(box);
      var go = data.place && safeUrl(data.place.url);
      if (go && ds.clickable !== "false") {
        box.classList.add("click");
        box.querySelectorAll(".card,.sp").forEach(function (c) { c.setAttribute("title", "Read our reviews on Google"); });
        box.addEventListener("click", function (e) {
          if (e.target.closest("a,button")) return;
          if (e.target.closest(".card,.sp")) window.open(go, "_blank", "noopener");
        });
      }
    }).catch(function () { wrap.innerHTML = ""; });
  }

  function init() { document.querySelectorAll(".pp-reviews").forEach(mount); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.PPReviews = { init: init };
})();
