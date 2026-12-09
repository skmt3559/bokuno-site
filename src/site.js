// スマホ用メニューの開閉
const btn = document.querySelector("[data-menu-btn]");
const menu = document.querySelector("[data-menu]");
if (btn && menu) {
  const setOpen = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  btn.addEventListener("click", () => setOpen(btn.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", (e) => e.target.closest("a") && setOpen(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  window.matchMedia("(min-width: 960px)").addEventListener("change", () => setOpen(false));
}

// トップの動画。最初は1コマ目の静止画を出しておき、静止画が表示されたら動画を読み込み始め、
// 実際に映像が流れ始めた瞬間に静止画の上へふわっと重ねる（切り替わりでカクッとしないように）。
// iPhone の Safari は、音なし・画面内再生・自動再生の指定がそろっていないと動画を自動で流さない。
// 低電力モードなどで自動再生を断られたときは、画面に最初に触れたときに再生し直す。通信量節約の設定の人には流さない
const heroVideo = document.querySelector("video[data-src]");
if (heroVideo) {
  const connection = navigator.connection || {};
  const poster = heroVideo.parentElement.querySelector(".hero__poster");
  const play = () => heroVideo.play().catch(() => {});
  const retryOnTouch = () => {
    const once = () => {
      play();
      ["touchend", "click"].forEach((type) => document.removeEventListener(type, once, true));
    };
    ["touchend", "click"].forEach((type) => document.addEventListener(type, once, { capture: true, passive: true }));
  };
  // 映像の最初のコマが本当に描かれてから重ねる（playing の合図だけでは、まだ前のコマのことがある）
  const reveal = () => {
    if (heroVideo.classList.contains("is-playing")) return;
    const show = () => heroVideo.classList.add("is-playing");
    if (heroVideo.requestVideoFrameCallback) heroVideo.requestVideoFrameCallback(() => show());
    else {
      const check = () => (heroVideo.currentTime > 0.05 ? show() : requestAnimationFrame(check));
      check();
    }
  };
  heroVideo.addEventListener("playing", reveal);
  const start = () => {
    if (connection.saveData || /2g/.test(connection.effectiveType || "")) return;
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.playsInline = true;
    heroVideo.autoplay = true;
    heroVideo.setAttribute("muted", "");
    heroVideo.setAttribute("playsinline", "");
    heroVideo.setAttribute("webkit-playsinline", "");
    heroVideo.preload = "auto";
    heroVideo.src = heroVideo.dataset.src;
    heroVideo.play().catch(retryOnTouch);
  };
  // 静止画（最初に見える大きな画像）が出たらすぐ読み込みを始める。ページ全体の読み込み完了までは待たない
  const begin = () => requestAnimationFrame(() => setTimeout(start, 0));
  if (!poster || poster.complete) begin();
  else {
    poster.addEventListener("load", begin, { once: true });
    poster.addEventListener("error", begin, { once: true });
  }
  // 別のタブから戻ってきたときなどに止まっていたら、また流す
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && heroVideo.src && heroVideo.paused) play();
  });
}

// ヘッダー：少しスクロールしたら影をつける
const header = document.querySelector("[data-header]");
if (header) {
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// スクロールに合わせて要素をふわっと出す（動きを減らす設定の人には何もしない）
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const targets = document.querySelectorAll(
    "main .heading, main .lead, main .statement, main .feature, main .menu-item, main .course, main .shop-card, main .split__photo, main .point-list > li, main .flow > li, main .spec, main .area, main .faq__item, main .gallery > li, main .service-list > li, main .message__body, main .voices > li, main .cta__inner"
  );
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px" }
  );
  targets.forEach((el) => {
    // 画面内に最初から見えているものは隠さない
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    const siblings = [...el.parentElement.children];
    el.style.setProperty("--reveal-delay", `${Math.min(siblings.indexOf(el), 4) * 0.08}s`);
    el.classList.add("reveal");
    io.observe(el);
  });
}

// お問い合わせフォーム。action があるときだけ send.php に送る（無いときは見た目だけ）
const form = document.querySelector("[data-contact-form]");
if (form) {
  const opened = Date.now();
  const status = form.querySelector("[data-form-status]");
  const button = form.querySelector("button[type=submit]");
  const show = (message, state) => {
    status.textContent = message;
    status.dataset.state = state;
    status.hidden = false;
  };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.getAttribute("action") || !form.reportValidity()) return;
    const label = button.firstChild.textContent;
    button.disabled = true;
    button.firstChild.textContent = form.dataset.sending;
    try {
      const body = new FormData(form);
      body.append("elapsed", String(Date.now() - opened));
      const res = await fetch(form.action, { method: "POST", body, headers: { Accept: "application/json" } });
      const data = await res.json();
      if (!data.ok) throw new Error(data.message);
      form.reset();
      show(form.dataset.success, "ok");
    } catch (err) {
      show(err.message && !/JSON|fetch|token/i.test(err.message) ? err.message : form.dataset.error, "error");
    }
    button.disabled = false;
    button.firstChild.textContent = label;
  });
}
