(() => {
  "use strict";
  const root = document.documentElement;
  const themeKey = "chillsail-wiki-theme";
  const themeBtn = document.querySelector(".theme-toggle");
  const darkMedia = window.matchMedia("(prefers-color-scheme: dark)");
  const reduceMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

  const isDark = () =>
    root.dataset.theme === "dark" || (!root.dataset.theme && darkMedia.matches);
  const isReducedMotion = () => reduceMedia.matches;

  function syncThemeLabel() {
    if (!themeBtn) return;
    const dark = isDark();
    themeBtn.setAttribute("aria-label", dark ? "切换到浅色模式" : "切换到深色模式");
    themeBtn.setAttribute("title", dark ? "切换到浅色模式" : "切换到深色模式");
  }
  syncThemeLabel();
  darkMedia.addEventListener?.("change", syncThemeLabel);
  themeBtn?.addEventListener("click", () => {
    const next = isDark() ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem(themeKey, next); } catch {}
    syncThemeLabel();
  });

  // 顶栏动态高度 + 首屏滚过海面收细为不透明导航
  const headerEl = document.querySelector(".site-header");
  const heroEl = document.querySelector(".hero-poster");
  function syncHeaderState() {
    if (!headerEl) return;
    if (document.body.dataset.page === "home") {
      const threshold = heroEl ? Math.max(160, heroEl.offsetHeight * 0.48) : 260;
      headerEl.classList.toggle("is-scrolled", window.scrollY >= threshold);
    }
    const h = Math.ceil(headerEl.getBoundingClientRect().height);
    if (h > 0) root.style.setProperty("--header-h", `${h}px`);
  }
  syncHeaderState();
  window.addEventListener("scroll", syncHeaderState, { passive: true });
  window.addEventListener("resize", syncHeaderState, { passive: true });
  document.addEventListener("fullscreenchange", syncHeaderState);
  window.visualViewport?.addEventListener("resize", syncHeaderState, { passive: true });

  // 内页轻量滚动分拍
  const revealGroups = [...document.querySelectorAll(".reveal-group")];
  if (revealGroups.length && !isReducedMotion()) {
    root.classList.add("has-reveal");
    const markRevealed = (el) => {
      if (!el || el.classList.contains("is-revealed")) return;
      el.classList.add("is-revealed");
      revealObs?.unobserve(el);
    };
    const revealEl = (el) => {
      if (!el) return;
      const idx = revealGroups.indexOf(el);
      for (let i = 0; i <= idx; i++) markRevealed(revealGroups[i]);
    };
    const revealVisible = () => {
      const vh = window.innerHeight || 900;
      const nearBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 40;
      for (const el of revealGroups) {
        if (el.classList.contains("is-revealed")) continue;
        if (nearBottom || el.getBoundingClientRect().top <= vh * 0.96) revealEl(el);
      }
    };
    var revealObs = "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => {
          for (const e of entries) if (e.isIntersecting) revealEl(e.target);
        }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" })
      : null;
    revealVisible();
    if (revealObs) revealGroups.forEach((el) => !el.classList.contains("is-revealed") && revealObs.observe(el));
    window.addEventListener("scroll", revealVisible, { passive: true });
    window.addEventListener("pageshow", revealVisible);
  } else {
    revealGroups.forEach((el) => el.classList.add("is-revealed"));
  }

  // 对话框统一控制（全部章节抽屉 / 搜索 / 灯箱）
  const dialogs = [...document.querySelectorAll("dialog")];
  let lastFocus = null;
  function openDialog(dlg) {
    if (!dlg || dlg.open) return;
    lastFocus = document.activeElement;
    dlg.showModal();
    document.body.classList.add("modal-open");
  }
  for (const dlg of dialogs) {
    dlg.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => dlg.close()));
    dlg.addEventListener("click", (ev) => { if (ev.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => {
      document.body.classList.remove("modal-open");
      document.querySelectorAll(".menu-toggle, .nav-guide-toggle").forEach((b) => b.setAttribute("aria-expanded", "false"));
      lastFocus?.focus?.();
    });
  }

  const drawer = document.querySelector("#nav-drawer");
  document.querySelectorAll(".menu-toggle, .nav-guide-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      openDialog(drawer);
      btn.setAttribute("aria-expanded", "true");
    });
  });

  // 截图灯箱
  const lightbox = document.querySelector("#lightbox");
  const lbFigure = lightbox?.querySelector(".lightbox-figure");
  const lbCap = lightbox?.querySelector(".lightbox-caption");
  document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!lightbox || !lbFigure || !lbCap) return;
      const src = trigger.getAttribute("data-lightbox");
      const cap = trigger.getAttribute("data-caption") || trigger.querySelector("img")?.alt || "";
      let lbImg = lbFigure.querySelector("img");
      if (!lbImg) {
        lbImg = document.createElement("img");
        lbFigure.insertBefore(lbImg, lbCap);
      }
      lbImg.src = src;
      lbImg.alt = cap;
      lbCap.textContent = cap;
      openDialog(lightbox);
    });
  });

  // 站内搜索（⌘K / Ctrl+K + 顶栏 & 第五幕入口）
  const searchDlg = document.querySelector("#search-dialog");
  const searchInput = document.querySelector("#site-query");
  const searchResults = document.querySelector("#search-results");
  const searchIndex = window.CHILLSAIL_SEARCH_INDEX || [];
  function renderSearch() {
    if (!searchResults || !searchInput) return;
    const raw = searchInput.value.trim().toLowerCase();
    const terms = raw.split(/\s+/).filter(Boolean);
    const matches = terms.length
      ? searchIndex.filter((item) => terms.every((t) => `${item.title} ${item.page} ${item.text}`.toLowerCase().includes(t))).slice(0, 24)
      : searchIndex.slice(0, 8);
    searchResults.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement("p");
      empty.textContent = "未找到匹配内容，请换个关键词试试。";
      searchResults.append(empty);
      return;
    }
    for (const item of matches) {
      const a = document.createElement("a");
      a.className = "search-result";
      a.href = item.url;
      const small = document.createElement("small");
      small.textContent = item.page;
      const strong = document.createElement("strong");
      strong.textContent = item.title;
      const p = document.createElement("p");
      p.textContent = item.text;
      a.append(small, strong, p);
      a.addEventListener("click", () => searchDlg?.close());
      searchResults.append(a);
    }
  }
  function openSearch() {
    renderSearch();
    openDialog(searchDlg);
    searchInput?.focus();
  }
  document.querySelectorAll(".search-open, #guide-search-btn").forEach((btn) => btn.addEventListener("click", openSearch));
  searchInput?.addEventListener("input", renderSearch);
  document.addEventListener("keydown", (ev) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
      ev.preventDefault();
      openSearch();
    }
  });

  // 一键复制代码块
  document.querySelectorAll(".code-copy").forEach((btn) => {
    const defaultLabel = btn.textContent || "复制";
    btn.addEventListener("click", async () => {
      const block = btn.closest(".code-block");
      const codeEl = block?.querySelector("code");
      const code = codeEl?.textContent || "";
      const status = block?.querySelector(".copy-status");
      const msgOk = block?.dataset.copyMsg || "已复制到剪贴板。";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(code);
        } else {
          const ta = document.createElement("textarea");
          ta.value = code;
          ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
          document.body.append(ta);
          ta.select();
          const ok = document.execCommand("copy");
          ta.remove();
          if (!ok) throw new Error("copy failed");
        }
        if (status) status.textContent = msgOk;
        btn.textContent = "已复制 ✓";
        setTimeout(() => { btn.textContent = defaultLabel; }, 2200);
      } catch {
        if (codeEl && window.getSelection) {
          const range = document.createRange();
          range.selectNodeContents(codeEl);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
        if (status) status.textContent = "剪贴板受限，已全选代码，请按 ⌘C / Ctrl+C 手动复制。";
      }
    });
  });

  // 内页目录同步高亮
  const mobileToc = document.querySelector(".mobile-toc");
  mobileToc?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { mobileToc.open = false; }));
  const tocLinks = [...document.querySelectorAll(".toc a")];
  if (tocLinks.length && "IntersectionObserver" in window) {
    const sections = tocLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const setActiveToc = (id) => tocLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
    const tocObs = new IntersectionObserver((entries) => {
      const visible = entries.find((e) => e.isIntersecting);
      if (visible?.target?.id) setActiveToc(visible.target.id);
    }, { rootMargin: "-96px 0px -65% 0px", threshold: 0.05 });
    sections.forEach((s) => tocObs.observe(s));
  }

  // =========================================================
  // 第一幕 · 原生视频开播与海天视差（开播时暂停背景强动效）
  // =========================================================
  const promoVideo = document.querySelector("#promo-video");
  const promoPlayBtn = document.querySelector("#promo-play-btn");
  if (promoVideo && promoPlayBtn && heroEl) {
    const startPlayback = () => {
      promoVideo.controls = true;
      promoPlayBtn.classList.add("is-hidden");
      heroEl.classList.add("is-playing-video");
      const p = promoVideo.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };
    promoPlayBtn.addEventListener("click", startPlayback);
    promoVideo.addEventListener("play", () => {
      promoPlayBtn.classList.add("is-hidden");
      promoVideo.controls = true;
      heroEl.classList.add("is-playing-video");
    });
    promoVideo.addEventListener("pause", () => {
      heroEl.classList.remove("is-playing-video");
    });
    promoVideo.addEventListener("ended", () => {
      heroEl.classList.remove("is-playing-video");
    });
  }

  // =========================================================
  // 第二幕 · Astra 海面俯视六端转航图引擎
  // =========================================================
  const flowStage = document.querySelector("#overview-flow");
  const diagramEl = document.querySelector("#sail-diagram");
  const canvas = document.querySelector("#sail-canvas");
  if (flowStage && diagramEl && canvas) {
    const ctx = canvas.getContext("2d");
    const srcTags = [...diagramEl.querySelectorAll(".sail-src-tag")];
    const cliBtns = [...diagramEl.querySelectorAll(".sail-client-btn")];
    const hubBadge = document.querySelector("#sail-hub-badge");
    const inspText = document.querySelector("#flow-inspector-text");
    const inspLink = document.querySelector("#flow-inspector-link");
    const inspReset = document.querySelector("#flow-inspector-reset");
    const pauseBtn = document.querySelector("#flow-pause-btn");
    const replayBtn = document.querySelector("#flow-replay-btn");

    const CLIENT_NOTES = [
      { name: "Surge", desc: "Surge / Surge Next：输出完整托管配置（策略组、分流规则、重写模块与独立签名证书链接）。", href: "clients.html#icons-and-clients" },
      { name: "Stash", desc: "Stash：输出原生 YAML 主配置与覆写规则，支持合并或拆分独立重写模块与本地证书模块。", href: "clients.html#icons-and-clients" },
      { name: "Loon", desc: "Loon：适配原生配置与插件订阅，经主机名预检与勾选锁定后仅放行已审规则，支持独立证书下发。", href: "clients.html#icons-and-clients" },
      { name: "Quantumult X", desc: "Quantumult X：支持原生分流与重写/定时任务勾选锁定，并自动接入服务端本地托管的 /g/ 图标库。", href: "clients.html#icons-and-clients" },
      { name: "Shadowrocket", desc: "Shadowrocket：默认优先输出原生 .conf（内嵌重写，已修正 WS 写法），也可切换兼容 YAML；支持带 ECH 的 VLESS 与 Hysteria 2 带宽节点链接。", href: "clients.html#icons-and-clients" },
      { name: "Mihomo", desc: "Mihomo：保留 Hysteria 2 与 ECH 查询域名，自动将重写路由提取为分流规则，支持内网控制面板独立下发。", href: "clients.html#icons-and-clients" },
    ];

    const pi = Math.PI;
    const tau = pi * 2;
    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const pulse = (u, a, b) => Math.sin(pi * clamp01((u - a) / (b - a)));

    const STATIC_TIME = 2.45; // 减动效 / 静态完整方向图定帧时间
    const CYCLE_SEC = 5.6;

    let w = 0;
    let h = 0;
    let mobile = false;
    let cx = 0;
    let cy = 0;
    let r = 64;
    let srcAnchors = [];
    let srcRoutes = [];
    let cliAnchors = [];
    let userPaused = false;
    let inViewport = false;
    let simTime = isReducedMotion() ? STATIC_TIME : 0;
    let lastStamp = 0;
    let rafId = 0;
    let focusIdx = -1;

    function syncInspector() {
      cliBtns.forEach((btn, i) => {
        const active = focusIdx === i;
        btn.classList.toggle("is-active", active);
        btn.classList.toggle("is-dim", focusIdx >= 0 && !active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (!inspText || !inspLink || !inspReset) return;
      if (focusIdx >= 0 && CLIENT_NOTES[focusIdx]) {
        const item = CLIENT_NOTES[focusIdx];
        inspText.textContent = item.desc;
        inspLink.href = item.href;
        inspLink.hidden = false;
        inspReset.hidden = false;
      } else {
        inspText.textContent = "点击或键盘聚焦任意客户端名称，查看其原生配置格式特点与订阅文档入口。";
        inspLink.hidden = true;
        inspReset.hidden = true;
      }
    }

    function selectClient(idx) {
      focusIdx = focusIdx === idx ? -1 : idx;
      syncInspector();
      paint(simTime);
    }

    cliBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => selectClient(i));
      btn.addEventListener("focus", () => {
        if (focusIdx !== i) {
          focusIdx = i;
          syncInspector();
          paint(simTime);
        }
      });
    });
    inspReset?.addEventListener("click", () => {
      focusIdx = -1;
      syncInspector();
      paint(simTime);
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && focusIdx >= 0 && !document.querySelector("dialog[open]")) {
        focusIdx = -1;
        syncInspector();
        paint(simTime);
      }
    });

    function layoutDiagram() {
      w = diagramEl.clientWidth || 320;
      mobile = w < 960;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (srcTags[0]) {
        srcTags.forEach((tag) => {
          tag.style.width = "";
          tag.style.maxWidth = "";
          tag.style.whiteSpace = "nowrap";
          tag.style.padding = "";
          tag.style.gap = "";
        });
      }
      if (!mobile) {
        h = Math.round(Math.min(580, Math.max(470, w * 0.39)));
        cx = w * 0.5;
        cy = h * 0.54;
        r = Math.round(Math.min(76, Math.max(60, h * 0.132))); // 直径 120-152px

        // 4 个来源横排于顶部，保持安全间隔
        const spread = Math.min(268, Math.max(198, (w - 220) / 3));
        const ySrc = 30;
        srcAnchors = srcTags.map((tag, i) => {
          const sx = cx + (i - 1.5) * spread;
          tag.style.left = `${sx.toFixed(1)}px`;
          tag.style.top = `${ySrc}px`;
          return [sx, ySrc + 20];
        });
        srcRoutes = srcAnchors.map(([ax, ay]) => (u) => [
          cx + (ax - cx) * (1 - u) ** 1.32,
          cy + (ay - cy) * (1 - u) ** 1.05,
        ]);

        // 6 端分布两翼，每侧横向航程占舞台 30–36% 且长英文绝对不穿边
        cliAnchors = cliBtns.map((btn, i) => {
          const side = i < 3 ? -1 : 1;
          const row = i % 3;
          const maxSpan = w * 0.5 - 178; // 为 Shadowrocket / Quantumult X 留足净空
          const targetSpan = w * (row === 1 ? 0.345 : 0.315);
          const span = Math.min(targetSpan, Math.max(w * 0.30, maxSpan));
          const ax = cx + side * span;
          const ay = cy + (row - 1) * (h * 0.315);

          btn.style.top = `${ay.toFixed(1)}px`;
          if (side < 0) {
            btn.style.left = "auto";
            btn.style.right = `${(w - ax + 14).toFixed(1)}px`;
            btn.style.transform = "translate(0, -50%)";
          } else {
            btn.style.right = "auto";
            btn.style.left = `${(ax + 14).toFixed(1)}px`;
            btn.style.transform = "translate(0, -50%)";
          }
          return [ax, ay, side, row];
        });
      } else {
        const veryNarrow = w < 540;
        const sideLane = veryNarrow ? 20 : 42;
        const row0W = veryNarrow ? Math.floor((w - 8) / 2) : Math.min(238, Math.floor((w - 28) / 2));
        const row1W = veryNarrow
          ? Math.min(144, Math.floor((w - sideLane * 2 - 8) / 2))
          : Math.min(224, Math.floor((w - sideLane * 2 - 18) / 2));

        // 手机端四源 2×2 显式等宽布局，彻底避免 shrink-to-fit 压窄右列与孤字换行
        cx = w * 0.5;
        srcTags.forEach((tag, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const tagW = row === 0 ? row0W : row1W;
          const offset = tagW * 0.5 + (veryNarrow ? 4 : 10);
          tag.style.width = `${tagW}px`;
          tag.style.maxWidth = `${tagW}px`;
          tag.style.whiteSpace = "normal";
          tag.style.padding = veryNarrow ? "2px 2px" : "4px 8px";
          tag.style.gap = veryNarrow ? "4px" : "6px";
          tag.style.left = `${(col === 0 ? cx - offset : cx + offset).toFixed(1)}px`;
        });

        const hRow0 = Math.max(srcTags[0]?.offsetHeight || 42, srcTags[1]?.offsetHeight || 42);
        const hRow1 = Math.max(srcTags[2]?.offsetHeight || 42, srcTags[3]?.offsetHeight || 42);
        const sy0 = Math.round(hRow0 * 0.5 + 6);
        const sy1 = Math.round(sy0 + hRow0 * 0.5 + (veryNarrow ? 10 : 12) + hRow1 * 0.5);
        const row1Bottom = sy1 + hRow1 * 0.5;

        srcAnchors = srcTags.map((tag, i) => {
          const row = Math.floor(i / 2);
          const sy = row === 0 ? sy0 : sy1;
          tag.style.top = `${sy}px`;
          const sx = parseFloat(tag.style.left);
          const tw = parseFloat(tag.style.width) || row1W;
          const th = tag.offsetHeight || 42;
          return [sx, sy + th * 0.5 + 2, tw, th, sy];
        });

        r = veryNarrow ? 36 : 42;
        cy = Math.round(row1Bottom + (veryNarrow ? 106 : 98));
        const topPairY = cy + (veryNarrow ? 108 : 112);
        const pairStep = veryNarrow ? 90 : 82;
        h = topPairY + pairStep * 2 + 64;

        // 上排两源走左右外弧线绕过下排外缘，下排两源内收直入中心
        const row1HalfGap = veryNarrow ? 4 : 10;
        const row1LeftEdge = cx - row1HalfGap - row1W;
        const row1RightEdge = cx + row1HalfGap + row1W;
        srcRoutes = srcAnchors.map(([sx, , tw, th, sy], i) => {
          const side = i % 2 === 0 ? -1 : 1;
          if (i < 2) {
            const laneX = side < 0
              ? Math.max(5, row1LeftEdge - (veryNarrow ? 12 : 34))
              : Math.min(w - 5, row1RightEdge + (veryNarrow ? 12 : 34));
            const p0x = veryNarrow
              ? (side < 0 ? Math.max(5, sx - tw * 0.48) : Math.min(w - 5, sx + tw * 0.48))
              : (side < 0 ? Math.max(10, sx - tw * 0.5 - 8) : Math.min(w - 10, sx + tw * 0.5 + 8));
            const p0y = veryNarrow ? sy + th * 0.45 : sy;
            const p1 = [laneX, sy1 - 10];
            const p2 = [laneX, row1Bottom + 24];
            const p3 = [cx, cy];
            return (u) => {
              const m = 1 - u;
              return [
                m ** 3 * p0x + 3 * m ** 2 * u * p1[0] + 3 * m * u ** 2 * p2[0] + u ** 3 * p3[0],
                m ** 3 * p0y + 3 * m ** 2 * u * p1[1] + 3 * m * u ** 2 * p2[1] + u ** 3 * p3[1],
              ];
            };
          }
          const ax = sx + (side < 0 ? tw * 0.14 : -tw * 0.14);
          const ay = sy + th * 0.5 + 4;
          return (u) => [cx + (ax - cx) * (1 - u), cy + (ay - cy) * (1 - u)];
        });

        cliAnchors = cliBtns.map((btn, i) => {
          const side = i < 3 ? -1 : 1;
          const row = i % 3;
          const ax = cx + side * (w * 0.448);
          const ay = topPairY + row * pairStep;

          btn.style.top = `${(ay + 30).toFixed(1)}px`;
          if (side < 0) {
            btn.style.left = `${Math.max(2, w * 0.025).toFixed(1)}px`;
            btn.style.right = "auto";
            btn.style.transform = "translate(0, -50%)";
          } else {
            btn.style.left = "auto";
            btn.style.right = `${Math.max(2, w * 0.025).toFixed(1)}px`;
            btn.style.transform = "translate(0, -50%)";
          }
          return [ax, ay, side, row];
        });
      }

      if (hubBadge) {
        hubBadge.style.left = `${cx.toFixed(1)}px`;
        hubBadge.style.top = `${cy.toFixed(1)}px`;
        const img = hubBadge.querySelector("img");
        const lbl = hubBadge.querySelector(".sail-hub-label");
        if (img) {
          const sz = Math.round(r * 1.46);
          img.style.width = `${sz}px`;
          img.style.height = `${sz}px`;
        }
        if (lbl) {
          lbl.style.display = mobile ? "none" : "inline-block";
          lbl.style.marginTop = `${Math.round(r * 0.36)}px`;
        }
      }

      diagramEl.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawLine(a, b, color, size, alpha = 1) {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.globalAlpha = alpha;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    function drawRing(a, b, rad, color, size, alpha, fill = false) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(a, b, rad, 0, tau);
      ctx.lineWidth = size;
      ctx.strokeStyle = ctx.fillStyle = color;
      fill ? ctx.fill() : ctx.stroke();
      ctx.globalAlpha = 1;
    }

    function drawRoute(fn, color, k, base, weight, alpha, night, isReduced) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const trace = (a, b, width, col, op) => {
        if (b <= a) return;
        ctx.beginPath();
        for (let j = 0; j <= 48; j++) {
          const p = fn(a + ((b - a) * j) / 48);
          j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = width;
        ctx.globalAlpha = op * alpha;
        ctx.stroke();
      };

      // 日景同色系深饱和发光轨道，夜景克制辉光（消除灰黑空心管感）
      if (!night) {
        trace(0, 1, base + 3.8, color, 0.14);
        trace(0, 1, base * 0.92, color, 0.72);
      } else {
        trace(0, 1, base + 5, color, 0.10);
        trace(0, 1, base, color, 0.72);
      }

      if (!isReduced) {
        const head = clamp01(k);
        const tail = clamp01(k - 0.42);
        if (head > tail) {
          if (!night) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 7;
          } else {
            ctx.shadowColor = color;
            ctx.shadowBlur = 11; // 控制辉光不过曝
          }
          for (let j = 0; j < 10; j++) {
            const s0 = tail + ((head - tail) * j) / 10;
            const s1 = tail + ((head - tail) * (j + 1)) / 10;
            trace(s0, s1, weight * (0.40 + 0.06 * j), color, (night ? 0.44 : 0.48) + 0.052 * j);
          }
          ctx.shadowBlur = 0;
          trace(tail, head, 1.35, "#ffffff", night ? 0.92 : 0.84);
          const hp = fn(head);
          drawRing(hp[0], hp[1], weight * 0.70, color, 1, alpha, true);
          drawRing(hp[0], hp[1], weight * 0.34, "#ffffff", 1, alpha, true);
        }
      }

      // 方向箭头（固定方向：入流向中心，出流向端名）
      const u = mobile ? 0.86 : 0.56;
      const pt = fn(u);
      const prev = fn(u - 0.025);
      ctx.translate(pt[0], pt[1]);
      ctx.rotate(Math.atan2(pt[1] - prev[1], pt[0] - prev[0]));
      for (const s of [-1, 1]) {
        drawLine([-7, 4.2 * s], [0, 0], color, 2.2, alpha);
      }
      ctx.restore();
    }

    function paint(t) {
      if (!ctx || w < 10 || h < 10) return;
      const night = isDark();
      const reduced = isReducedMotion();
      const evalT = reduced ? STATIC_TIME : t;
      const blue = night ? "#60eaff" : "#0464be";
      const gold = night ? "#ffc65f" : "#d47300";
      const ink = night
        ? ["#51aaff", "#44e6ff", "#ffc14d", "#bb95ff", "#ff7798", "#43ecc1"]
        : ["#1553e1", "#0087a4", "#c66a00", "#8141dc", "#db315e", "#008269"];

      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = "round";

      const charge = reduced ? 0.65 : pulse(evalT, 0.58, 1.38);
      const burst = reduced ? 0 : pulse(evalT, 1.04, 2.34);

      // 底层同心水波 & 罗盘刻度（遇文字区域自动避让低透明度）
      for (let i = 0; i < 6; i++) {
        drawRing(cx, cy, r * (1.38 + i * 0.48), blue, 1, night ? 0.11 : 0.12);
      }
      const tickBase = r * (1.56 - 0.08 * charge);
      for (let i = 0; i < 96; i++) {
        const ang = (i * tau) / 96;
        const len = i % 8 ? 3 : 9;
        drawLine(
          [cx + tickBase * Math.cos(ang), cy + tickBase * Math.sin(ang)],
          [cx + (tickBase + len) * Math.cos(ang), cy + (tickBase + len) * Math.sin(ang)],
          blue,
          1,
          0.34 + charge * 0.25
        );
      }

      // 1.14s 双环相差 140ms 扩至两翼 + 仅出现一次的径向掠影
      if (!reduced) {
        for (let i = 0; i < 2; i++) {
          const k = clamp01((evalT - 1.14 - i * 0.14) / 1.06);
          if (k > 0 && k < 1) {
            drawRing(
              cx,
              cy,
              r * (1 + 6.4 * (1 - (1 - k) ** 2)),
              i ? gold : blue,
              1 + 3.6 * (1 - k),
              (night ? 0.66 : 0.78) * (1 - k)
            );
          }
        }
        if (burst > 0.01) {
          for (let i = 0; i < 48; i++) {
            const ang = i * 2.4;
            const b = r * (1.45 + ((i * 7.13) % 3.6) + 2 * clamp01((evalT - 1.1) / 1.2));
            const v = b + burst * r * (0.25 + (i % 7) / 6);
            drawLine(
              [cx + Math.cos(ang) * b, cy + Math.sin(ang) * b],
              [cx + Math.cos(ang) * v, cy + Math.sin(ang) * v],
              i % 4 ? blue : gold,
              1.35,
              burst * (night ? 0.34 : 0.40)
            );
          }
        }
      }

      // 0–1.04s 四束青蓝流相差 60ms 收拢
      for (let i = 0; i < srcRoutes.length; i++) {
        drawRoute(srcRoutes[i], blue, (evalT - i * 0.06) / 0.86, 1.8, 5, 0.88, night, reduced);
      }

      // 1.14s 六道不同色宽光带同帧射出，~2.2s 端点接收回波，2.65–5.6s 巡航
      const laneStep = w < 540 ? 5.2 : 7;
      for (let i = 0; i < cliAnchors.length; i++) {
        const [ax, ay, side, row] = cliAnchors[i];
        const color = ink[i];
        const active = focusIdx === i;
        const alpha = focusIdx < 0 || active ? 1 : 0.28;
        const laneOff = (2 - row) * laneStep + 2.5;
        const fn = mobile
          ? (u) => [
              cx + side * laneOff * Math.min(1, u * 4) +
                (ax - cx - side * laneOff) * clamp01((u * (ay - cy) - (ay - cy - 42)) / 42) ** 2,
              cy + (ay - cy) * u,
            ]
          : (u) => [cx + (ax - cx) * u, cy + (ay - cy) * (0.5 - 0.5 * Math.cos(pi * u))];

        drawRoute(fn, color, (evalT - 1.14) / 1.06, active ? 4.8 : 2.8, 7.6, alpha, night, reduced);
        if (!reduced && evalT > 2.68) {
          drawRoute(fn, color, ((evalT + 6 - i * 0.085) % 1.38) / 1.02, 1, 3.6, 0.78 * alpha, night, false);
        }

        const echoGlow = reduced ? 0.55 : pulse(evalT, 2.08, 2.98);
        drawRing(ax, ay, 9 + echoGlow * (mobile ? 5 : 11), color, 2, 0.38 * alpha);
        drawRing(ax, ay, active ? 8.5 : 5.8, color, 1, alpha, true);
        drawRing(ax, ay, 2.4, "#ffffff", 1, alpha, true);
      }

      // 中央彩帆光环底座（避免画白闪）
      const z = r * (1 + 0.10 * charge + 0.15 * burst + (reduced ? 0 : 0.015 * Math.sin(evalT * 6)));
      const grad = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, z * 2.1);
      grad.addColorStop(0, night ? "rgba(6, 186, 246, 0.42)" : "rgba(255, 255, 255, 0.92)");
      grad.addColorStop(1, night ? "rgba(6, 186, 246, 0)" : "rgba(255, 255, 255, 0)");
      drawRing(cx, cy, z * 2.1, grad, 1, 0.9, true);
      drawRing(cx, cy, z * 1.24, blue, 2, 0.72);
      drawRing(cx, cy, z * 1.18, night ? "#08284c" : "#ffffff", 1, 0.98, true);
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastStamp = 0;
    }

    function startLoop() {
      if (rafId || userPaused || !inViewport || document.hidden || isReducedMotion()) return;
      lastStamp = 0;
      const tick = (now) => {
        rafId = 0;
        if (userPaused || !inViewport || document.hidden || isReducedMotion()) return;
        if (!lastStamp) lastStamp = now;
        const dt = Math.min(0.08, (now - lastStamp) / 1000);
        lastStamp = now;
        simTime = (simTime + dt) % CYCLE_SEC;
        paint(simTime);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    function syncPauseUi() {
      if (!pauseBtn) return;
      pauseBtn.textContent = userPaused ? "继续动画" : "暂停动画";
      pauseBtn.setAttribute("aria-pressed", userPaused ? "true" : "false");
    }

    pauseBtn?.addEventListener("click", () => {
      if (isReducedMotion()) return;
      userPaused = !userPaused;
      syncPauseUi();
      if (userPaused) {
        stopLoop();
        paint(simTime);
      } else {
        startLoop();
      }
    });

    replayBtn?.addEventListener("click", () => {
      if (isReducedMotion()) {
        paint(STATIC_TIME);
        return;
      }
      userPaused = false;
      syncPauseUi();
      simTime = 0;
      stopLoop();
      paint(0);
      startLoop();
    });

    // 进入可见区 25% 即从第一拍启动，离开后滚回重播
    if ("IntersectionObserver" in window) {
      let wasOutside = true;
      const obs = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const visible25 = entry.isIntersecting && entry.intersectionRatio >= 0.22;
          if (visible25) {
            inViewport = true;
            if (wasOutside && !isReducedMotion()) {
              simTime = 0;
              paint(0);
            }
            wasOutside = false;
            if (!userPaused) startLoop();
          } else if (!entry.isIntersecting) {
            inViewport = false;
            wasOutside = true;
            stopLoop();
          }
        }
      }, { threshold: [0, 0.25, 0.5] });
      obs.observe(flowStage);
    } else {
      inViewport = true;
      startLoop();
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopLoop();
      } else if (inViewport && !userPaused && !isReducedMotion()) {
        startLoop();
      }
    });

    const handleReflow = () => {
      layoutDiagram();
      paint(simTime);
    };
    if ("ResizeObserver" in window) {
      new ResizeObserver(handleReflow).observe(diagramEl);
    } else {
      window.addEventListener("resize", handleReflow, { passive: true });
    }
    new MutationObserver(() => paint(simTime)).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    darkMedia.addEventListener?.("change", () => paint(simTime));
    reduceMedia.addEventListener?.("change", () => {
      stopLoop();
      if (isReducedMotion()) {
        simTime = STATIC_TIME;
        paint(STATIC_TIME);
      } else if (inViewport && !userPaused) {
        startLoop();
      }
    });

    layoutDiagram();
    syncInspector();
    syncPauseUi();
    paint(simTime);
  }

  // =========================================================
  // 第三幕 · 航图收束到真实产品（滚动/点击/轻扫联动 + 水平揭开 + 真实控件框选）
  // =========================================================
  const wbRail = document.querySelector("#wb-rail");
  const wbSteps = [...document.querySelectorAll(".wb-step")];
  const wbWinTitle = document.querySelector("#wb-win-title");
  const wbStageImg = document.querySelector("#wb-stage-img");
  const wbLightboxBtn = document.querySelector("#wb-lightbox-btn");
  const wbRevealBeam = document.querySelector("#wb-reveal-beam");
  const wbFocusBox = document.querySelector("#wb-focus-box");
  const wbCaption = document.querySelector("#wb-stage-caption");
  const wbLink = document.querySelector("#wb-stage-link");
  const wbPrevBtn = document.querySelector("#wb-prev-btn");
  const wbNextBtn = document.querySelector("#wb-next-btn");
  const wbMobileCounter = document.querySelector("#wb-mobile-counter");
  const wbSwipeArea = document.querySelector("#wb-swipe-area");

  if (wbRail && wbSteps.length && wbStageImg) {
    let activeWb = 0;
    let focusHideTimer = 0;
    let manualLockUntil = 0;
    let lastScrollY = window.scrollY;

    function selectWorkbench(idx, animate = true, syncScroll = false) {
      const next = ((idx % wbSteps.length) + wbSteps.length) % wbSteps.length;
      const changed = next !== activeWb;
      activeWb = next;

      wbSteps.forEach((step, i) => {
        const on = i === activeWb;
        step.classList.toggle("is-active", on);
        const btn = step.querySelector(".wb-step-btn");
        btn?.setAttribute("aria-selected", on ? "true" : "false");
      });

      const step = wbSteps[activeWb];
      if (syncScroll && step) {
        if (window.innerWidth <= 980) {
          const targetLeft = Math.max(0, step.offsetLeft - (wbRail.clientWidth - step.offsetWidth) / 2);
          wbRail.scrollTo({ left: targetLeft, behavior: isReducedMotion() ? "auto" : "smooth" });
        } else {
          const rect = step.getBoundingClientRect();
          const headerH = headerEl ? headerEl.getBoundingClientRect().height : 68;
          if (rect.top < headerH + 24 || rect.bottom > window.innerHeight - 24) {
            step.scrollIntoView({ block: "center", behavior: isReducedMotion() ? "auto" : "smooth" });
          }
        }
      }
      const shot = step.dataset.shot || "";
      const title = step.dataset.title || "";
      const caption = step.dataset.caption || "";
      const href = step.dataset.href || "quickstart.html";
      const linkText = step.dataset.linkText || "查看详情";
      const beamY = step.dataset.beam || "28";
      const [bx, by, bw, bh] = (step.dataset.box || "22,12,70,10").split(",");

      if (wbWinTitle) wbWinTitle.textContent = title;
      if (wbCaption) wbCaption.textContent = caption;
      if (wbLink) {
        wbLink.href = href;
        const svg = wbLink.querySelector("svg");
        wbLink.textContent = linkText;
        if (svg) wbLink.append(svg);
      }
      if (wbMobileCounter) wbMobileCounter.textContent = `${activeWb + 1} / ${wbSteps.length}`;

      if (wbLightboxBtn) {
        wbLightboxBtn.setAttribute("data-lightbox", shot);
        wbLightboxBtn.setAttribute("data-caption", caption);
        wbLightboxBtn.setAttribute("aria-label", `放大查看：${title}`);
      }

      if (wbStageImg.getAttribute("src") !== shot) {
        wbStageImg.setAttribute("src", shot);
        wbStageImg.setAttribute("alt", title);
      }

      if (wbFocusBox) {
        wbFocusBox.style.left = `${bx}%`;
        wbFocusBox.style.top = `${by}%`;
        wbFocusBox.style.width = `${bw}%`;
        wbFocusBox.style.height = `${bh}%`;
        clearTimeout(focusHideTimer);
        wbFocusBox.classList.add("is-visible");
        if (!isReducedMotion()) {
          focusHideTimer = setTimeout(() => {
            wbFocusBox.classList.remove("is-visible");
          }, 2100);
        }
      }

      if (animate && changed && !isReducedMotion()) {
        wbStageImg.classList.remove("is-revealing");
        wbRevealBeam?.classList.remove("is-active");
        void wbStageImg.offsetWidth;
        wbStageImg.classList.add("is-revealing");
        if (wbRevealBeam) {
          wbRevealBeam.style.setProperty("--beam-y", `${beamY}%`);
          wbRevealBeam.classList.add("is-active");
        }
      }
    }

    wbSteps.forEach((step, i) => {
      step.querySelector(".wb-step-btn")?.addEventListener("click", () => {
        manualLockUntil = Date.now() + 1400;
        lastScrollY = window.scrollY;
        selectWorkbench(i, true, true);
      });
    });
    wbPrevBtn?.addEventListener("click", () => selectWorkbench(activeWb - 1, true, true));
    wbNextBtn?.addEventListener("click", () => selectWorkbench(activeWb + 1, true, true));

    // 移动端左右轻扫切图（仅识别明显横向手势，绝不调用 preventDefault 拦截纵向滚动）
    if (wbSwipeArea) {
      let sx = 0;
      let sy = 0;
      wbSwipeArea.addEventListener("touchstart", (ev) => {
        const t = ev.changedTouches?.[0];
        if (!t) return;
        sx = t.clientX;
        sy = t.clientY;
      }, { passive: true });
      wbSwipeArea.addEventListener("touchend", (ev) => {
        const t = ev.changedTouches?.[0];
        if (!t) return;
        const dx = t.clientX - sx;
        const dy = t.clientY - sy;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.45) {
          selectWorkbench(dx < 0 ? activeWb + 1 : activeWb - 1, true, true);
        }
      }, { passive: true });
    }

    // 桌面端滚动经过对应步骤自动同步右侧屏幕（不抢占手动点击）
    const syncWorkbenchOnScroll = () => {
      if (window.innerWidth <= 980) return;
      if (Date.now() < manualLockUntil && Math.abs(window.scrollY - lastScrollY) < 24) return;
      const railRect = wbRail.getBoundingClientRect();
      if (railRect.bottom < 120 || railRect.top > window.innerHeight - 120) return;
      const headerH = headerEl ? headerEl.getBoundingClientRect().height : 68;
      const focusY = Math.min(window.innerHeight * 0.48, headerH + 220);
      let bestIdx = activeWb;
      let bestDist = Infinity;
      wbSteps.forEach((s, idx) => {
        const r = s.getBoundingClientRect();
        if (r.bottom < headerH || r.top > window.innerHeight) return;
        const dist = Math.abs((r.top + r.height * 0.4) - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      if (bestIdx !== activeWb) selectWorkbench(bestIdx, true, false);
    };
    let wbScrollRaf = 0;
    window.addEventListener("scroll", () => {
      if (wbScrollRaf || window.innerWidth <= 980) return;
      wbScrollRaf = requestAnimationFrame(() => {
        wbScrollRaf = 0;
        syncWorkbenchOnScroll();
      });
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      const wbObs = new IntersectionObserver((entries) => {
        if (window.innerWidth <= 980) return;
        if (Date.now() < manualLockUntil && Math.abs(window.scrollY - lastScrollY) < 24) return;
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = Number(e.target.dataset.wbIdx);
            if (Number.isInteger(idx) && idx !== activeWb) selectWorkbench(idx, true, false);
          }
        }
      }, { rootMargin: "-32% 0px -54% 0px", threshold: 0.1 });
      wbSteps.forEach((s) => wbObs.observe(s));
    }
  }

  // =========================================================
  // 第四幕 · Compose 三步高亮联动（仅高亮视觉，不改动复制内容）
  // =========================================================
  const composeNav = document.querySelector("#compose-steps-nav");
  const composeBlock = document.querySelector("#home-compose-block");
  if (composeNav && composeBlock) {
    const stepItems = [...composeNav.querySelectorAll(".compose-step-item")];
    const yamlLines = [...composeBlock.querySelectorAll(".yaml-line")];
    function highlightStep(stepId) {
      stepItems.forEach((item) => {
        const on = item.dataset.stepTarget === stepId;
        item.classList.toggle("is-active", on);
        item.querySelector(".compose-step-btn")?.setAttribute("aria-pressed", on ? "true" : "false");
      });
      yamlLines.forEach((line) => {
        line.classList.toggle("is-highlighted", line.dataset.step === stepId);
      });
    }
    stepItems.forEach((item) => {
      item.querySelector(".compose-step-btn")?.addEventListener("click", () => {
        highlightStep(item.dataset.stepTarget);
      });
    });
    highlightStep("1");
  }
})();
