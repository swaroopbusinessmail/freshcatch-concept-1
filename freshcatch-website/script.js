/**
 * Fresh Catch Seafood Restaurant
 * Lightweight interactions: loader, nav, reveals, parallax, testimonials, form
 */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---- Page loader ---- */
  function initLoader() {
    const hide = () => {
      document.body.classList.add("is-loaded");
    };
    if (document.readyState === "complete") {
      setTimeout(hide, 600);
    } else {
      window.addEventListener("load", () => setTimeout(hide, 600));
    }
  }

  /* ---- Navbar scroll + mobile menu ---- */
  function initNavbar() {
    const navbar = document.getElementById("navbar");
    const toggle = document.querySelector(".nav-toggle");
    const menu = document.getElementById("mobile-menu");
    if (!navbar) return;

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          navbar.classList.toggle("is-scrolled", window.scrollY > 40);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && menu) {
      const closeMenu = () => {
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
        menu.hidden = true;
        document.body.style.overflow = "";
      };

      const openMenu = () => {
        toggle.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
        menu.hidden = false;
        requestAnimationFrame(() => menu.classList.add("is-open"));
        document.body.style.overflow = "hidden";
      };

      toggle.addEventListener("click", () => {
        if (menu.classList.contains("is-open")) closeMenu();
        else openMenu();
      });

      menu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const id = anchor.getAttribute("href");
        if (!id || id === "#") return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const offset = parseInt(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--nav-height"
          ),
          10
        ) || 80;
        const top =
          target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    });
  }

  /* ---- Scroll reveal ---- */
  function initReveal() {
    const reveals = document.querySelectorAll(".reveal");
    if (!reveals.length) return;

    if (prefersReducedMotion) {
      reveals.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || "0", 10);
          setTimeout(() => el.classList.add("is-visible"), delay);
          observer.unobserve(el);
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  /* ---- Subtle parallax (transform only) ---- */
  function initParallax() {
    if (prefersReducedMotion) return;

    const layers = document.querySelectorAll(".parallax-layer");
    if (!layers.length) return;

    let ticking = false;

    const update = () => {
      const vh = window.innerHeight;

      layers.forEach((layer) => {
        const speed = parseFloat(layer.dataset.speed) || 0.2;
        const section = layer.closest("section") || layer.parentElement;
        if (!section) return;
        const rect = section.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) return;

        const isHero = section.id === "hero";
        const multiplier = isHero ? 0.14 : 0.08;
        const offset = (vh - rect.top) * speed * multiplier;
        layer.style.transform = `translate3d(0, ${offset}px, 0)`;
      });

      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---- Testimonials carousel ---- */
  function initTestimonials() {
    const track = document.getElementById("testimonials-track");
    if (!track) return;

    const items = track.querySelectorAll(".testimonial");
    const dots = document.querySelectorAll(".t-dot");
    const prevBtn = document.querySelector('.t-nav-btn[data-dir="prev"]');
    const nextBtn = document.querySelector('.t-nav-btn[data-dir="next"]');
    let current = 0;
    let autoplayTimer;

    function goTo(index) {
      current = (index + items.length) % items.length;
      items.forEach((item, i) => {
        item.classList.toggle("is-active", i === current);
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === current);
      });
    }

    function next() {
      goTo(current + 1);
    }

    function prev() {
      goTo(current - 1);
    }

    function startAutoplay() {
      if (prefersReducedMotion) return;
      stopAutoplay();
      autoplayTimer = setInterval(next, 6000);
    }

    function stopAutoplay() {
      clearInterval(autoplayTimer);
    }

    prevBtn?.addEventListener("click", () => {
      prev();
      startAutoplay();
    });
    nextBtn?.addEventListener("click", () => {
      next();
      startAutoplay();
    });

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        goTo(parseInt(dot.dataset.index, 10));
        startAutoplay();
      });
    });

    track.addEventListener("mouseenter", stopAutoplay);
    track.addEventListener("mouseleave", startAutoplay);

    goTo(0);
    startAutoplay();
  }

  /* ---- Reservation form ---- */
  function initForm() {
    const form = document.getElementById("reserve-form");
    const note = document.getElementById("form-note");
    if (!form || !note) return;

    const today = new Date().toISOString().split("T")[0];
    const dateInput = form.querySelector("#date");
    if (dateInput) dateInput.min = today;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      note.classList.remove("is-error");

      if (!form.checkValidity()) {
        note.textContent = "Please fill in all fields to request a reservation.";
        note.classList.add("is-error");
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const name = data.get("name");

      note.textContent = `Thank you, ${name}. We'll confirm your reservation within 24 hours.`;
      form.reset();
    });
  }

  /* ---- Footer year ---- */
  function initFooter() {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---- Init ---- */
  function init() {
    initLoader();
    initNavbar();
    initReveal();
    initParallax();
    initTestimonials();
    initForm();
    initFooter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
