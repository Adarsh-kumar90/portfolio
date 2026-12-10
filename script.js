/* ==========================================================================
   Adarsh Kumar — Portfolio Interactive Script
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     3. Dark / Light Theme Toggle
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio-theme", theme);
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "light" ? "#f6f8fc" : "#06070b");
    }
  }

  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      showToast(next === "light" ? "Switched to Light Mode" : "Switched to Dark Mode");
    });
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");

  function setDrawerOpen(isOpen) {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer.classList.toggle("open", isOpen);
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => {
      const expanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });

    mobileDrawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  /* ------------------------------------------------------------------------
     5. Typing Animation in Hero Section
     ------------------------------------------------------------------------ */
  const typingEl = document.getElementById("typingText");
  const phrases = [
    "PCB Circuit Design & Hardware",
    "Fiber Optics & OTDR Testing",
    "MATLAB Simulations & Data Analysis",
    "Lead TPO Coordinator @ SPNREC"
  ];

  if (typingEl && !prefersReducedMotion) {
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    function tickTyping() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        typingEl.textContent = currentPhrase.slice(0, charIndex);
        if (charIndex <= 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(tickTyping, 320);
          return;
        }
        setTimeout(tickTyping, 34);
      } else {
        charIndex += 1;
        typingEl.textContent = currentPhrase.slice(0, charIndex);
        if (charIndex >= currentPhrase.length) {
          isDeleting = true;
          setTimeout(tickTyping, 1750);
          return;
        }
        setTimeout(tickTyping, 58);
      }
    }

    setTimeout(tickTyping, 1500);
  }

  /* ------------------------------------------------------------------------
     6. Scroll Progress, Navbar Shadow, Active Nav Link & Back-to-Top
     ------------------------------------------------------------------------ */
  const scrollProgress = document.getElementById("scrollProgress");
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("backToTop");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }
    if (navbar) {
      navbar.classList.toggle("scrolled", scrollTop > 24);
    }
    if (backToTop) {
      backToTop.classList.toggle("visible", scrollTop > 420);
    }

    // Active section highlight
    let currentId = "";
    const offset = 150;
    for (const sec of sections) {
      if (scrollTop >= sec.offsetTop - offset) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute("href")?.slice(1);
      link.classList.toggle("active", target === currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal & Animated Skill Progress Bars
     ------------------------------------------------------------------------ */
  const revealNodes = document.querySelectorAll(".reveal");
  const skillFills = document.querySelectorAll(".skill-fill");

  function fillSkillsInside(container) {
    container.querySelectorAll(".skill-fill").forEach((bar) => {
      const targetWidth = bar.getAttribute("data-width");
      if (targetWidth) {
        bar.style.width = targetWidth;
      }
    });
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            fillSkillsInside(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add("in-view"));
    skillFills.forEach((bar) => {
      bar.style.width = bar.getAttribute("data-width") || "0%";
    });
  }

  /* ------------------------------------------------------------------------
     8. Filter Tabs (Skills & Experience)
     ------------------------------------------------------------------------ */
  function setupFilterGroup(btnAttr, itemAttr, classAttr) {
    const buttons = document.querySelectorAll(`[${btnAttr}]`);
    const items = document.querySelectorAll(`[${itemAttr}]`);

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute(btnAttr);

        buttons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        items.forEach((item) => {
          const itemType = item.getAttribute(itemAttr);
          const show = selected === "all" || itemType === selected;
          item.classList.toggle(classAttr, !show);
          if (show) {
            item.classList.add("in-view");
            fillSkillsInside(item);
          }
        });
      });
    });
  }

  setupFilterGroup("data-skill-filter", "data-skill-cat", "is-hidden");
  setupFilterGroup("data-exp-filter", "data-exp-type", "is-hidden");

  /* ------------------------------------------------------------------------
     9. Project Case Study Modal
     ------------------------------------------------------------------------ */
  const projectData = {
    astronomy: {
      badge: "Featured Project • India Space Academy",
      title: "Data-Driven Astronomy",
      org: "MATLAB Data Analysis & Visualization (4-Week Internship)",
      body: `
        <p>
          Completed an applied internship focused on extracting actionable insights from real astronomical datasets using MATLAB.
        </p>
        <ul>
          <li>Imported, cleaned, and structured multi-variable observational astronomy datasets in MATLAB.</li>
          <li>Applied statistical summaries and mathematical transformations to identify trends and anomalies.</li>
          <li>Designed clear, publication-style visual plots to communicate findings effectively.</li>
        </ul>
      `
    },
    pcb: {
      badge: "Hardware Internship • NIELIT Patna",
      title: "PCB Layout & Circuit Prototyping",
      org: "4-Week PCB Circuit Design Internship",
      body: `
        <p>
          Gained end-to-end practical exposure to electronic hardware design and board-level verification at NIELIT Patna.
        </p>
        <ul>
          <li>Designed and analyzed printed circuit board (PCB) schematics and copper layouts with attention to trace routing and component placement.</li>
          <li>Executed continuity testing, functional verification, and fault troubleshooting on physical circuits.</li>
          <li>Built strong familiarity with KiCad PCB workflows and hardware prototyping discipline.</li>
        </ul>
      `
    },
    otdr: {
      badge: "Telecom Training • SBPDCL (Bihar Government)",
      title: "Optical Fiber & OTDR Link Diagnostics",
      org: "Industry Training in Fiber-Optic Communication",
      body: `
        <p>
          Completed specialized technical training with South Bihar Power Distribution Company Ltd. (SBPDCL) covering optical communication infrastructure.
        </p>
        <ul>
          <li>Studied fiber-optic transmission principles, signal attenuation factors, and link budgeting concepts.</li>
          <li>Practiced Optical Time-Domain Reflectometer (OTDR) testing to detect splices, bends, and fiber faults along telecom links.</li>
        </ul>
      `
    },
    matlab: {
      badge: "Computational Internship • Intern Bee",
      title: "MATLAB Engineering Simulation Suite",
      org: "6-Week MATLAB Programming Internship",
      body: `
        <p>
          Built structured MATLAB scripts for engineering modeling, simulations, and computational problem solving.
        </p>
        <ul>
          <li>Wrote modular MATLAB functions for numerical analysis and automated simulation runs.</li>
          <li>Strengthened analytical debugging and vectorized computation skills transferable to signal processing and ECE modeling.</li>
        </ul>
      `
    }
  };

  const projectModal = document.getElementById("projectModal");
  const projectModalBadge = document.getElementById("projectModalBadge");
  const projectModalTitle = document.getElementById("projectModalTitle");
  const projectModalOrg = document.getElementById("projectModalOrg");
  const projectModalBody = document.getElementById("projectModalBody");
  const closeProjectModalBtn = document.getElementById("closeProjectModal");
  const dismissProjectModalBtn = document.getElementById("dismissProjectModal");

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !projectModal) return;
    projectModalBadge.textContent = data.badge;
    projectModalTitle.textContent = data.title;
    projectModalOrg.textContent = data.org;
    projectModalBody.innerHTML = data.body;
    projectModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-project-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.getAttribute("data-project-modal"));
    });
  });

  if (closeProjectModalBtn) closeProjectModalBtn.addEventListener("click", closeProjectModal);
  if (dismissProjectModalBtn) dismissProjectModalBtn.addEventListener("click", closeProjectModal);
  if (projectModal) {
    projectModal.addEventListener("click", (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  /* ------------------------------------------------------------------------
     10. Resume Preview & Save as PDF Modal
     ------------------------------------------------------------------------ */
  const resumeModal = document.getElementById("resumeModal");
  const closeResumeModalBtn = document.getElementById("closeResumeModal");
  const printResumeBtn = document.getElementById("printResumeBtn");

  function openResumeModal() {
    if (!resumeModal) return;
    resumeModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    resumeModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-resume]").forEach((btn) => {
    btn.addEventListener("click", openResumeModal);
  });

  if (closeResumeModalBtn) closeResumeModalBtn.addEventListener("click", closeResumeModal);
  if (resumeModal) {
    resumeModal.addEventListener("click", (e) => {
      if (e.target === resumeModal) closeResumeModal();
    });
  }

  if (printResumeBtn) {
    printResumeBtn.addEventListener("click", () => {
      window.print();
    });
  }

  /* Escape Key closes open modals or mobile drawer */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeProjectModal();
      closeResumeModal();
      setDrawerOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     11. Copy-to-Clipboard Buttons & Contact Form
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(`Ready to copy: ${value}`);
      }
    });
  });

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const email = document.getElementById("senderEmail").value.trim();
      const subject = document.getElementById("messageSubject").value.trim();
      const message = document.getElementById("messageBody").value.trim();

      if (!name || !email || !subject || !message) {
        showToast("Please fill out all fields before sending.");
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        showToast("Please enter a valid email address.");
        return;
      }

      const mailtoBody = `Hi Adarsh,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
      const mailtoUrl = `mailto:adarshkumar76002@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;

      window.location.href = mailtoUrl;
      showToast("Opening your email client to send message...");
      contactForm.reset();
    });
  }

  /* ------------------------------------------------------------------------
     12. Subtle Animated Circuit/Node Canvas Background
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("bgCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: null, y: null };

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(54, Math.max(22, Math.floor((width * height) / 28000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 1.1
      }));
    }

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener("mouseleave", () => {
      mouse.x = null;
      mouse.y = null;
    });

    resizeCanvas();

    function animateCanvas() {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute("data-theme") === "light";
      const dotColor = isLight ? "rgba(59, 130, 246, 0.38)" : "rgba(147, 197, 253, 0.45)";
      const lineBase = isLight ? "59, 130, 246" : "99, 102, 241";

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            const alpha = (1 - dist / 135) * (isLight ? 0.14 : 0.22);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < 160) {
            const alpha = (1 - mdist / 160) * 0.28;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(6, 182, 212, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animateCanvas);
    }

    requestAnimationFrame(animateCanvas);
  }
})();
