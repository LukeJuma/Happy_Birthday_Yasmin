/*
 * ── HOW TO ADD YOUR PHOTOS ──────────────────────────────────────────────────
 *
 * GALLERY (horizontal scroll strip):
 *   - Replace the "#" in href and thumb with your image path
 *   - Example:  href: "Photos/photo1.jpg", thumb: "Photos/photo1.jpg"
 *   - Set ratio: "portrait" (tall), "landscape" (wide), or "" (square)
 *   - Update title, desc, alt with your own captions
 * ────────────────────────────────────────────────────────────────────────────
 */

const galleryItems = [
  // ── Slot 1 ──────────────────────────────────────────────────────────────
  { href: "#", thumb: "Photos/IMG-20250824-WA0116.jpg", // ← REPLACE: "images/gallery-01.jpg"
    title: "Memory 1",   desc: "",  alt: "Photo 1",  ratio: "portrait"  },
  // ── Slot 2 ──────────────────────────────────────────────────────────────
  { href: "", thumb: "Photos/IMG-20250831-WA0191.jpg", // ← REPLACE: "images/gallery-02.jpg"
    title: "Memory 2",   desc: "",  alt: "Photo 2",  ratio: "landscape" },
  // ── Slot 3 ──────────────────────────────────────────────────────────────
  { href: "Photos/IMG-20251222-WA0001.jpg", thumb: "Photos/IMG-20251124-WA0021.jpg", // ← REPLACE: "images/gallery-03.jpg"
    title: "Memory 3",   desc: "",  alt: "Photo 3",  ratio: "portrait"  },
  // ── Slot 4 ──────────────────────────────────────────────────────────────
  { href: "#", thumb: "", // ← REPLACE: "images/gallery-04.jpg"
    title: "Memory 4",   desc: "",  alt: "Photo 4",  ratio: "landscape" },
  // ── Slot 5 ──────────────────────────────────────────────────────────────
  { href: "#", thumb: "Photos/IMG-20250908-WA0656.jpg", // ← REPLACE: "images/gallery-05.jpg"
    title: "Memory 5",   desc: "",  alt: "Photo 5",  ratio: "portrait"  },
  // ── Slot 6 ──────────────────────────────────────────────────────────────
  { href: "#", thumb: "Photos/IMG-20250907-WA0129.jpg", // ← REPLACE: "images/gallery-06.jpg"
    title: "Memory 6",   desc: "",  alt: "Photo 6",  ratio: "portrait"  },
  // ── Slot 7 ──────────────────────────────────────────────────────────────
  { href: "#", thumb: "Photos/IMG-20250831-WA0209.jpg", // ← REPLACE: "images/gallery-07.jpg"
    title: "Memory 7",   desc: "",  alt: "Photo 7",  ratio: "landscape" },
  // ── Slot 8 ──────────────────────────────────────────────────────────────
  { href: "#", thumb: "#", // ← REPLACE: "images/gallery-08.jpg"
    title: "Memory 8",   desc: "",  alt: "Photo 8",  ratio: "portrait"  },
  // ── Slot 9 ──────────────────────────────────────────────────────────────
  { href: "#", thumb: "#", // ← REPLACE: "images/gallery-09.jpg"
    title: "Memory 9",   desc: "",  alt: "Photo 9",  ratio: "portrait"  },
  // ── Slot 10 ─────────────────────────────────────────────────────────────
  { href: "#", thumb: "#", // ← REPLACE: "images/gallery-10.jpg"
    title: "Memory 10",  desc: "",  alt: "Photo 10", ratio: "landscape" },
  // ── Slot 11 ─────────────────────────────────────────────────────────────
  { href: "#", thumb: "#", // ← REPLACE: "images/gallery-11.jpg"
    title: "Memory 11",  desc: "",  alt: "Photo 11", ratio: "portrait"  },
  // ── Slot 12 ─────────────────────────────────────────────────────────────
  { href: "#", thumb: "#", // ← REPLACE: "images/gallery-12.jpg"
    title: "Memory 12",  desc: "",  alt: "Photo 12", ratio: "portrait"  }
];

const MUSIC_STORAGE_KEY = "yasmin-music-on";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const lockScreen = document.getElementById("lockScreen");
const passwordInput = document.getElementById("passwordInput");
const unlockBtn = document.getElementById("unlockBtn");
const errorMsg = document.getElementById("errorMsg");
const scrollCue = document.getElementById("scrollCue");
const galleryGrid = document.getElementById("galleryGrid");
const galleryScrollThumb = document.getElementById("galleryScrollThumb");
const scrollProgressBar = document.getElementById("scroll-progress-bar");
const celebrateButton = document.getElementById("celebrateButton");
const secretOverlay = document.getElementById("secret-overlay");
const holdIndicator = document.getElementById("hold-indicator");
const musicButton = document.getElementById("musicButton");
const bgMusic = document.getElementById("bg-music");
const musicLabel = musicButton ? musicButton.querySelector(".sr-only") : null;

let lenisInstance = null;
let holdTimer = null;
let glightboxInstance = null;

document.body.classList.add("locked", "js-enhanced");

function buildGallery() {
  galleryGrid.innerHTML = "";

  // Filter out slots with no real image (href and thumb both empty/#)
  const realItems = galleryItems.filter(item =>
    item.thumb && item.thumb !== "#" && item.thumb !== ""
  );

  realItems.forEach((item) => {
    const card = document.createElement("article");
    card.className = `gallery-card ${item.ratio || ""}`.trim();

    const isPortrait  = item.ratio === "portrait";
    const isLandscape = item.ratio === "landscape";
    const imgW = isPortrait ? 600 : isLandscape ? 800 : 600;
    const imgH = isPortrait ? 800 : isLandscape ? 600 : 600;

    // Use thumb as href if href is missing/empty
    const fullSrc = (item.href && item.href !== "#" && item.href !== "")
      ? item.href : item.thumb;

    card.innerHTML = `
      <a class="gallery-link glightbox"
         href="${fullSrc}"
         data-gallery="yasmin-gallery"
         data-title="${item.title}"
         data-description="${item.desc}">
        <div class="gallery-frame">
          <img src="${item.thumb}" alt="${item.alt}" loading="lazy" width="${imgW}" height="${imgH}">
        </div>
        <div class="gallery-caption">
          <h3 class="gallery-caption-title">${item.title}</h3>
          ${item.desc ? `<p class="gallery-caption-copy">${item.desc}</p>` : ""}
        </div>
      </a>
    `;

    galleryGrid.appendChild(card);
  });

  galleryGrid.addEventListener("scroll", () => {
    const { scrollLeft, scrollWidth, clientWidth } = galleryGrid;
    const max = scrollWidth - clientWidth;
    const pct = max > 0 ? (scrollLeft / max) * 100 : 0;
    if (galleryScrollThumb) galleryScrollThumb.style.width = `${pct}%`;
  }, { passive: true });
}

const BIRTHDAY_DATE = new Date("2026-04-22T00:00:00");

function updateCountdown() {
  const now = new Date();
  const diff = BIRTHDAY_DATE.getTime() - now.getTime();
  const heading = document.getElementById("countdownHeading");

  let ms;
  if (diff > 0) {
    // Before birthday — count DOWN
    ms = diff;
    if (heading) heading.textContent = "You're turning 20 in";
  } else {
    // After birthday — count UP (how long she's been 20)
    ms = Math.abs(diff);
    if (heading) heading.textContent = "Yasmin has been 20 for";
  }

  const days    = Math.floor(ms / (1000 * 60 * 60 * 24));
  const hours   = Math.floor((ms / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const seconds = Math.floor((ms / 1000) % 60);

  document.getElementById("days").textContent    = String(days).padStart(2, "0");
  document.getElementById("hours").textContent   = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

function setupLenis() {
  if (typeof Lenis === "undefined") {
    return;
  }

  lenisInstance = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    smoothTouch: false
  });

  if (window.gsap) {
    gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
}

function setupParticles() {
  if (typeof tsParticles === "undefined") {
    return;
  }

  tsParticles.load({
    id: "tsparticles",
    options: {
      fullScreen: { enable: false },
      background: { color: { value: "transparent" } },
      fpsLimit: 60,
      particles: {
        number: { value: 34, density: { enable: true, area: 1200 } },
        color: { value: ["#C9A96E", "#F2D9D0"] },
        opacity: { value: { min: 0.2, max: 0.4 } },
        size: { value: { min: 2, max: 5 } },
        move: {
          enable: true,
          speed: 0.4,
          direction: "none",
          outModes: { default: "out" }
        },
        links: { enable: false }
      },
      detectRetina: true
    }
  }).catch(() => {});
}

function setupProgressLine() {
  const update = () => {
    const root = document.documentElement;
    const scrollTop = root.scrollTop || document.body.scrollTop;
    const max = root.scrollHeight - root.clientHeight;
    const progress = max > 0 ? scrollTop / max : 0;
    scrollProgressBar.style.width = `${progress * 100}%`;
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

function setupScrollTriggers() {
  if (!window.gsap || !window.ScrollTrigger) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const ease = "cubic-bezier(0.22, 1, 0.36, 1)";

  if (!reducedMotion) {
    gsap.to(".scroll-cue span", {
      y: 8, repeat: -1, yoyo: true,
      ease: "power1.inOut", duration: 1.4
    });

    gsap.to("#scrollCue", {
      opacity: 0,
      scrollTrigger: {
        trigger: "#scene-hero",
        start: "bottom top", end: "+=100", scrub: true
      }
    });

    const outroTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#scene-outro",
        start: "top 75%",
        toggleActions: "play none none none"
      }
    });
    outroTl
      .from("#outroBirthday", { y: 24, opacity: 0, duration: 0.9, ease })
      .from("#outroName",     { y: 30, opacity: 0, duration: 1.2, ease }, "-=0.3")
      .from(".outro-line",    { scaleX: 0, opacity: 0, transformOrigin: "center", duration: 0.7, ease }, "-=0.4")
      .from("#outroDate",     { y: 16, opacity: 0, duration: 0.7, ease }, "-=0.3")
      .call(() => {
        // Launch the speedbike after the text has settled
        const bike = document.getElementById("outroBike");
        if (bike) bike.classList.add("ride");
      }, [], "+=0.3");
  }

  if (reducedMotion) {
    ["#outroBirthday", "#outroName", ".outro-line", "#outroDate"].forEach((sel) => {
      const el = document.querySelector(sel);
      if (el) el.style.opacity = "1";
    });
    // Skip bike animation for reduced motion
    const bike = document.getElementById("outroBike");
    if (bike) bike.style.display = "none";
  }

  document.querySelectorAll(".reveal-block").forEach((element) => {
    if (element.classList.contains("outro-inner")) {
      element.style.opacity = "1";
      element.style.transform = "none";
      element.style.filter = "none";
      return;
    }
    if (reducedMotion) {
      element.style.opacity = "1";
      element.style.transform = "none";
      element.style.filter = "none";
      return;
    }
    gsap.fromTo(
      element,
      { y: 24, opacity: 0, filter: "blur(6px)" },
      {
        y: 0, opacity: 1, filter: "blur(0px)",
        duration: 0.9, ease: "cubic-bezier(0.22, 1, 0.36, 1)",
        scrollTrigger: {
          trigger: element, start: "top 85%",
          toggleActions: "play none none none"
        }
      }
    );
  });

  ScrollTrigger.refresh();
}

function setupLightbox() {
  if (typeof GLightbox === "undefined") {
    return;
  }

  glightboxInstance = GLightbox({
    selector: ".glightbox",
    touchNavigation: true,
    loop: true,
    zoomable: true,
    effect: "zoom"
  });
}

function setupHeroTypewriter() {
  const lineOne = document.getElementById("heroLineOne");
  const lineTwo = document.getElementById("heroLineTwo");
  if (!lineOne || !lineTwo) return;

  const revealDecorations = () => {
    const line = document.querySelector("#scene-hero .hero-line");
    const dateEl = document.getElementById("heroDate");
    if (line) line.classList.add("visible");
    if (dateEl) dateEl.classList.add("visible");
  };

  if (reducedMotion) {
    lineOne.textContent = "Happy Birthday,";
    lineTwo.textContent = "Yasmin";
    revealDecorations();
    return;
  }

  // Simple dependency-free typewriter — no library needed
  function typeText(el, text, speed, onDone) {
    el.textContent = "";

    // Create a blinking cursor span
    const cursor = document.createElement("span");
    cursor.className = "hero-cursor";
    cursor.textContent = "|";
    el.appendChild(cursor);

    let i = 0;
    const tick = () => {
      if (i < text.length) {
        // Insert character before the cursor
        el.insertBefore(document.createTextNode(text[i]), cursor);
        i++;
        window.setTimeout(tick, speed + (Math.random() * speed * 0.4));
      } else {
        // Done — remove cursor and call callback
        cursor.remove();
        if (onDone) onDone();
      }
    };
    window.setTimeout(tick, speed);
  }

  // Wait for page-reveal overlay to finish fading (1.8s)
  window.setTimeout(() => {
    // Type line one: "Happy Birthday,"
    typeText(lineOne, "Happy Birthday,", 70, () => {
      // Pause between lines, then type line two: "Yasmin"
      window.setTimeout(() => {
        typeText(lineTwo, "Yasmin", 90, () => {
          // Reveal gold line and date after typing finishes
          window.setTimeout(revealDecorations, 300);
        });
      }, 350);
    });
  }, 1800);
}

function setupTypewriter() {
  if (typeof TypeIt === "undefined") {
    return;
  }

  const opener = document.getElementById("messageOpen");
  if (!opener) {
    return;
  }

  if (reducedMotion) {
    opener.textContent = "Dear Yasmin,";
    return;
  }

  opener.textContent = "";
  new TypeIt("#messageOpen", {
    speed: 60,
    waitUntilVisible: true,
    cursor: true,
    lifeLike: true,
    afterComplete: (instance) => {
      // Fade out the cursor after typing completes
      const cursor = opener.querySelector(".ti-cursor");
      if (cursor) {
        cursor.style.transition = "opacity 0.8s ease";
        cursor.style.opacity = "0";
        window.setTimeout(() => cursor.remove(), 900);
      }
      instance.destroy();
    }
  }).type("Dear Yasmin,").go();
}

function setupVideos() {
  document.querySelectorAll(".video-card").forEach((card) => {
    const video = card.querySelector(".memory-video");
    const button = card.querySelector(".video-toggle");
    const frame = card.querySelector(".video-frame");
    if (!video || !button || !frame) return;

    // Skip cards with no real src
    const src = video.querySelector("source")?.getAttribute("src") || "";
    if (!src || src === "#") {
      card.style.display = "none";
      return;
    }

    // Auto-detect portrait vs landscape
    video.addEventListener("loadedmetadata", () => {
      if (video.videoHeight > video.videoWidth) frame.classList.add("portrait");
    });

    // Autoplay muted when scrolled into view, pause when out
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          video.muted = true;
          video.play().catch(() => {});
          button.textContent = "Unmute";
        } else {
          video.pause();
          button.textContent = "Play";
        }
      });
    }, { threshold: 0.4 });
    observer.observe(card);

    // Button: first tap unmutes, second tap pauses/plays
    button.addEventListener("click", async () => {
      if (video.muted) {
        video.muted = false;
        button.textContent = "Mute";
        return;
      }
      if (video.paused) {
        await video.play().catch(() => {});
        button.textContent = "Pause";
      } else {
        video.pause();
        button.textContent = "Play";
      }
    });

    video.addEventListener("pause", () => { if (!video.muted) button.textContent = "Play"; });
    video.addEventListener("play",  () => { if (!video.muted) button.textContent = "Pause"; });
  });
}

function burstHearts(button) {
  const area = button.parentElement;
  const flowers = ["🌸", "🌺", "🌼", "🌷", "💐", "🌻"];
  const items = [
    ...Array(8).fill("♥"),
    ...Array(10).fill(null).map(() => flowers[Math.floor(Math.random() * flowers.length)])
  ];

  items.forEach((symbol, i) => {
    const el = document.createElement("span");
    el.className = symbol === "♥" ? "heart" : "flower";
    el.textContent = symbol;
    el.style.left = `${10 + Math.random() * 80}%`;
    el.style.top  = `${40 + Math.random() * 20}%`;
    el.style.animationDelay = `${i * 60}ms`;
    area.appendChild(el);
    window.setTimeout(() => el.remove(), 2800);
  });
}

function setupCelebrate() {
  celebrateButton.addEventListener("click", () => {
    celebrateButton.disabled = true;

    if (typeof confetti === "function") {
      confetti({
        particleCount: 140,
        spread: 80,
        origin: { y: 0.55 },
        colors: ["#C9A96E", "#F2D9D0", "#DDD5E8", "#FAF7F2", "#D4537E", "#EDE0D0"],
        gravity: 0.9,
        scalar: 0.9
      });
    }

    burstHearts(celebrateButton);

    if ("vibrate" in navigator) {
      navigator.vibrate([80, 40, 80]);
    }

    window.setTimeout(() => {
      celebrateButton.disabled = false;
    }, 4000);
  });
}

function openSecret() {
  secretOverlay.hidden = false;
  secretOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");

  if (window.gsap && !reducedMotion) {
    gsap.fromTo(".secret-card", { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "power3.out" });
  }
}

function closeSecret() {
  secretOverlay.hidden = true;
  secretOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("locked");
}

function resetHoldIndicator() {
  holdIndicator.hidden = true;
  const circle = holdIndicator.querySelector("circle");
  if (circle) {
    circle.style.transition = "none";
    circle.style.strokeDashoffset = "164";
  }
}

function setupSecretHold() {
  const isInteractive = (target) => target.closest("button, a, input, video, .gslide, .glightbox");

  const startHold = (event) => {
    if (isInteractive(event.target)) {
      return;
    }

    const x = event.clientX ?? (event.touches && event.touches[0] ? event.touches[0].clientX : 0);
    const y = event.clientY ?? (event.touches && event.touches[0] ? event.touches[0].clientY : 0);
    holdIndicator.style.left = `${x}px`;
    holdIndicator.style.top = `${y}px`;
    holdIndicator.hidden = false;

    const circle = holdIndicator.querySelector("circle");
    if (circle) {
      circle.style.transition = "stroke-dashoffset 650ms linear";
      requestAnimationFrame(() => {
        circle.style.strokeDashoffset = "0";
      });
    }

    holdTimer = window.setTimeout(() => {
      openSecret();
      resetHoldIndicator();
      holdTimer = null;
    }, 650);
  };

  const cancelHold = () => {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    resetHoldIndicator();
  };

  document.addEventListener("pointerdown", startHold);
  document.addEventListener("pointerup", cancelHold);
  document.addEventListener("pointercancel", cancelHold);
  document.addEventListener("pointermove", cancelHold, { passive: true });

  secretOverlay.addEventListener("click", (event) => {
    if (event.target === secretOverlay || event.target.classList.contains("secret-backdrop")) {
      closeSecret();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !secretOverlay.hidden) {
      closeSecret();
    }
  });
}

function setupCursor() {
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  if (isTouch || !window.gsap) {
    return;
  }

  document.body.classList.add("has-cursor");

  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  const ringPos = { x: 0, y: 0 };

  document.addEventListener("mousemove", (event) => {
    const mx = event.clientX;
    const my = event.clientY;

    dot.style.opacity = "1";
    ring.style.opacity = "1";
    gsap.set(dot, { x: mx - 4, y: my - 4 });
    gsap.to(ringPos, {
      x: mx - 16,
      y: my - 16,
      duration: 0.18,
      ease: "power2.out",
      onUpdate() {
        ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px)`;
      }
    });
  });

  document.querySelectorAll("a, button").forEach((element) => {
    element.addEventListener("mouseenter", () => {
      gsap.to(dot, { scale: 0, duration: 0.18 });
      gsap.to(ring, { scale: 1.6, duration: 0.18 });
    });
    element.addEventListener("mouseleave", () => {
      gsap.to(dot, { scale: 1, duration: 0.18 });
      gsap.to(ring, { scale: 1, duration: 0.18 });
    });
  });
}

function setupMusic() {
  const saved = localStorage.getItem(MUSIC_STORAGE_KEY) === "true";

  const updateState = (on) => {
    musicButton.classList.toggle("is-on", on);
    musicButton.setAttribute("aria-pressed", String(on));
    localStorage.setItem(MUSIC_STORAGE_KEY, String(on));
  };

  if (saved) {
    updateState(true);
  }

  musicButton.addEventListener("click", async () => {
    const shouldPlay = !musicButton.classList.contains("is-on");
    if (shouldPlay) {
      await bgMusic.play().catch(() => {});
      updateState(true);
      return;
    }

    bgMusic.pause();
    updateState(false);
  });
}

function unlockSite() {
  lockScreen.classList.add("hidden");
  document.body.classList.remove("locked");
  passwordInput.disabled = true;
  unlockBtn.disabled = true;

  // Start countdown immediately — it's the first thing shown
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Build content
  buildGallery();

  // Setup everything
  setupLenis();
  setupParticles();
  setupProgressLine();
  setupScrollTriggers();
  setupLightbox();
  setupHeroTypewriter();
  setupTypewriter();
  setupVideos();
  setupCelebrate();
  setupSecretHold();
  setupCursor();
  setupMusic();

  // Fade out the dark reveal overlay after a short pause
  // so the countdown card is the first thing the user sees
  const pageReveal = document.getElementById("page-reveal");
  if (pageReveal) {
    window.setTimeout(() => {
      pageReveal.classList.add("fade-out");
      pageReveal.addEventListener("transitionend", () => pageReveal.remove(), { once: true });
    }, 200);
  }
}

unlockBtn.addEventListener("click", () => {
  if (passwordInput.value.trim().toLowerCase() !== "yasmin") {
    errorMsg.textContent = "Not quite. Try again.";
    passwordInput.value = "";
    return;
  }

  errorMsg.textContent = "";
  unlockSite();
});

passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    unlockBtn.click();
  }
});

scrollCue.addEventListener("click", () => {
  const target = document.getElementById("scene-story");
  if (target) {
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }
});
