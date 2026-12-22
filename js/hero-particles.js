// Interactive Particle & Ember Field for THOCA Hero Background
// Lightweight 2D Canvas: DPR <= 2, offscreen/tab pause, batched strokes, zero scroll hijack.
(function () {
  "use strict";

  function initHeroParticles() {
    const hero = document.querySelector(".hero");
    const canvas = document.getElementById("heroParticlesCanvas");
    if (!hero || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = null;
    let lastFrameTs = 0;
    let isHeroVisible = true;
    let isDocVisible = document.visibilityState !== "hidden";
    const pointer = { x: -9999, y: -9999, active: false };

    const COLORS = [
      "rgba(249, 115, 22, 0.88)",  // Vibrant Dark Orange
      "rgba(234, 88, 12, 0.85)",   // Burnt Orange
      "rgba(253, 186, 116, 0.90)", // Glowing Ember Gold
      "rgba(226, 232, 240, 0.72)"  // Metallic Silver Spark
    ];

    function buildParticles() {
      const isMobile = width < 768;
      const count = isMobile ? 40 : 66;
      particles = [];
      for (let i = 0; i < count; i++) {
        const colIdx = i % 6 === 0 ? 3 : i % 3 === 0 ? 2 : i % 2 === 0 ? 0 : 1;
        const depth = 0.6 + Math.random() * 0.95;
        const isEmber = i % 4 === 0;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5 * depth,
          vy: (isEmber ? -0.42 - Math.random() * 0.45 : (Math.random() - 0.5) * 0.38) * depth,
          r: (isEmber ? 2.1 + Math.random() * 2.1 : 1.3 + Math.random() * 1.8) * depth,
          color: COLORS[colIdx],
          isEmber: isEmber
        });
      }
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        buildParticles();
      } else {
        for (let i = 0; i < particles.length; i++) {
          if (particles[i].x > width) particles[i].x = Math.random() * width;
          if (particles[i].y > height) particles[i].y = Math.random() * height;
        }
      }
    }

    function step(ts) {
      rafId = null;
      if (!isHeroVisible || !isDocVisible) return;
      if (ts - lastFrameTs < 26) {
        rafId = window.requestAnimationFrame(step);
        return;
      }
      lastFrameTs = ts;

      ctx.clearRect(0, 0, width, height);

      const linkDist = width < 768 ? 105 : 145;
      const linkDistSq = linkDist * linkDist;
      const pointerDist = 175;
      const pointerDistSq = pointerDist * pointerDist;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > 1 && dSq < pointerDistSq) {
            const d = Math.sqrt(dSq);
            const force = (1 - d / pointerDist) * 0.8;
            p.vx += (dx / d) * force;
            p.vy += (dy / d) * force;
          }
        }

        p.vx *= 0.985;
        p.vy *= 0.988;
        if (p.isEmber && p.vy > -0.24) p.vy -= 0.02;
        if (!p.isEmber && Math.abs(p.vx) < 0.14) p.vx += (Math.random() - 0.5) * 0.04;
        if (!p.isEmber && Math.abs(p.vy) < 0.14) p.vy += (Math.random() - 0.5) * 0.04;

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -14) p.x = width + 14;
        else if (p.x > width + 14) p.x = -14;
        if (p.y < -14) p.y = height + 14;
        else if (p.y > height + 14) p.y = -14;
      }

      // Batched constellation lines (single stroke call for crisp 60fps performance)
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(249, 115, 22, 0.26)";
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (dx * dx + dy * dy < linkDistSq) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
          }
        }
      }
      ctx.stroke();

      // Batched interactive pointer lines
      if (pointer.active) {
        ctx.strokeStyle = "rgba(253, 186, 116, 0.48)";
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const a = particles[i];
          const dx = a.x - pointer.x;
          const dy = a.y - pointer.y;
          if (dx * dx + dy * dy < pointerDistSq) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
          }
        }
        ctx.stroke();
      }

      // Soft ember halos (single batched fill)
      ctx.fillStyle = "rgba(249, 115, 22, 0.20)";
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.isEmber) {
          ctx.moveTo(p.x + p.r * 2.5, p.y);
          ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      // Core glowing particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(step);
    }

    function start() {
      if (rafId !== null || !isHeroVisible || !isDocVisible) return;
      canvas.classList.add("is-ready");
      rafId = window.requestAnimationFrame(step);
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    hero.addEventListener(
      "pointermove",
      function (ev) {
        const rect = hero.getBoundingClientRect();
        pointer.x = ev.clientX - rect.left;
        pointer.y = ev.clientY - rect.top;
        pointer.active = true;
      },
      { passive: true }
    );

    hero.addEventListener(
      "pointerleave",
      function () {
        pointer.active = false;
      },
      { passive: true }
    );

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        function (entries) {
          for (let i = 0; i < entries.length; i++) {
            isHeroVisible = entries[i].isIntersecting;
            if (isHeroVisible) start();
            else stop();
          }
        },
        { threshold: 0.02 }
      );
      obs.observe(hero);
    }

    document.addEventListener("visibilitychange", function () {
      isDocVisible = document.visibilityState !== "hidden";
      if (isDocVisible) start();
      else stop();
    });

    window.addEventListener("resize", resize, { passive: true });
    resize();
    window.setTimeout(start, 150);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeroParticles);
  } else {
    initHeroParticles();
  }
})();
