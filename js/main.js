(function () {
  const SEND_TO_WHATSAPP = "AW-16976664359/4dunCM71qMcdEKeujZ8_";
  const SEND_TO_CALL = "";
  const WA_BASE = "https://wa.me/5511963799060?text=";

  const SERVICE_MODES = {
    insulfilm: {
      badge: "★ 4,5 no Google (48 avaliações) • Especialista em Insulfilm na Barra Funda",
      titlePrefix: "Insulfilm Automotivo ",
      titleAccent: "Sem Bolhas e com Garantia",
      titleSuffix: " na Barra Funda",
      sub: "Películas profissionais, nano-cerâmica, proteção UV e redução térmica com acabamento limpo e instalação no mesmo dia na Rua Brigadeiro Galvão, 397.",
      ctaText: "Orçar Insulfilm no WhatsApp",
      waText: "Olá! Vim pelo Google Ads e quero orçamento de Insulfilm Automotivo na THOCA.",
      bannerTitle: "Quer aplicar Insulfilm ainda hoje ou neste sábado?",
      bannerSub: "Informe o modelo e o ano do seu carro no WhatsApp e receba as opções de película com valor fechado.",
      bannerCtaText: "Orçar Insulfilm Agora",
      cardId: "servico-insulfilm",
      quickId: "quick-insulfilm",
      heroClass: "mode-insulfilm",
      selectValue: "Insulfilm / Película",
      stageTag: "Películas UV e Térmicas • Barra Funda"
    },
    multimidia: {
      badge: "★ 4,5 no Google (48 avaliações) • Multimídia e Acessórios na Barra Funda",
      titlePrefix: "Central Multimídia ",
      titleAccent: "CarPlay e Android Auto",
      titleSuffix: " Instalados com Garantia",
      sub: "Instalação completa com moldura e chicote originais, câmera de ré, alarme Pósitron, trava e vidro elétrico sem corte de fio na Rua Brigadeiro Galvão, 397.",
      ctaText: "Orçar Multimídia no WhatsApp",
      waText: "Olá! Vim pelo Google Ads e quero orçamento de Central Multimídia / Acessórios na THOCA.",
      bannerTitle: "Quer instalar Multimídia ou Acessórios com garantia única?",
      bannerSub: "Envie o modelo e o ano do seu veículo no WhatsApp para confirmar compatibilidade de moldura, chicote e horário na Barra Funda.",
      bannerCtaText: "Orçar Multimídia Agora",
      cardId: "servico-multimidia",
      quickId: "quick-multimidia",
      heroClass: "mode-multimidia",
      selectValue: "Central Multimídia / CarPlay",
      stageTag: "CarPlay & Android Auto • Barra Funda",
      fallbackImg: {
        src: "img/hero-multimidia.webp",
        width: "1000",
        height: "750",
        alt: "Central Multimídia CarPlay e Android Auto instalada na THOCA Barra Funda"
      },
      hideBeforeAfter: true
    }
  };

  function fireWhatsappConversion() {
    if (typeof window !== "undefined" && typeof window.gtag === "function" && SEND_TO_WHATSAPP) {
      window.gtag("event", "conversion", {
        send_to: SEND_TO_WHATSAPP,
        transport_type: "beacon"
      });
    }
  }

  function applyServiceMode() {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    const search = window.location && typeof window.location.search === "string" ? window.location.search : "";
    const params = new URLSearchParams(search);
    const raw = params.get("s");
    const key = raw ? String(raw).trim().toLowerCase() : "";
    const mode = Object.prototype.hasOwnProperty.call(SERVICE_MODES, key) ? SERVICE_MODES[key] : null;
    if (!mode) return;

    const hero = document.querySelector(".hero");
    if (hero) hero.classList.add(mode.heroClass);

    const badgeText = document.getElementById("hero-badge-text");
    if (badgeText) {
      badgeText.textContent = mode.badge;
    } else {
      const badge = document.getElementById("hero-badge");
      if (badge && badge.children.length === 0) badge.textContent = mode.badge;
    }

    const heroTitle = document.getElementById("hero-title");
    if (heroTitle) {
      heroTitle.textContent = "";
      heroTitle.appendChild(document.createTextNode(mode.titlePrefix));
      const accentSpan = document.createElement("span");
      accentSpan.className = "accent";
      accentSpan.textContent = mode.titleAccent;
      heroTitle.appendChild(accentSpan);
      heroTitle.appendChild(document.createTextNode(mode.titleSuffix));
    }

    const heroSub = document.getElementById("hero-sub");
    if (heroSub) heroSub.textContent = mode.sub;

    const waHref = WA_BASE + encodeURIComponent(mode.waText);
    const heroWaCta = document.getElementById("hero-wa-cta");
    if (heroWaCta) {
      heroWaCta.textContent = mode.ctaText;
      heroWaCta.setAttribute("href", waHref);
    }

    const mobileWaCta = document.getElementById("mobile-wa-cta");
    if (mobileWaCta) mobileWaCta.setAttribute("href", waHref);

    const bannerTitle = document.getElementById("banner-title");
    if (bannerTitle) bannerTitle.textContent = mode.bannerTitle;

    const bannerSub = document.getElementById("banner-sub");
    if (bannerSub) bannerSub.textContent = mode.bannerSub;

    const bannerWaCta = document.getElementById("banner-wa-cta");
    if (bannerWaCta) {
      bannerWaCta.textContent = mode.bannerCtaText;
      bannerWaCta.setAttribute("href", waHref);
    }

    const stageTag = document.getElementById("heroStageTag");
    if (stageTag && mode.stageTag) stageTag.textContent = mode.stageTag;

    const cardEl = document.getElementById(mode.cardId);
    if (cardEl) cardEl.classList.add("is-highlighted");

    const quickEl = document.getElementById(mode.quickId);
    if (quickEl) quickEl.classList.add("is-highlighted");

    const serviceSelect = document.getElementById("quoteService");
    if (serviceSelect && mode.selectValue) {
      serviceSelect.value = mode.selectValue;
    }

    if (mode.fallbackImg) {
      const fallback = document.getElementById("heroFallbackImg");
      if (fallback) {
        fallback.setAttribute("src", mode.fallbackImg.src);
        fallback.setAttribute("width", mode.fallbackImg.width);
        fallback.setAttribute("height", mode.fallbackImg.height);
        fallback.setAttribute("alt", mode.fallbackImg.alt);
      }
    }

    if (mode.hideBeforeAfter) {
      const baSection = document.getElementById("comparador-antes-depois");
      if (baSection) baSection.hidden = true;
      document.querySelectorAll('a[href="#comparador-antes-depois"]').forEach(function (navLink) {
        navLink.hidden = true;
      });
    }
  }

  function initMobileNav() {
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("primaryNav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", function () {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("click", function (ev) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!nav.contains(ev.target) && !toggle.contains(ev.target)) {
        setOpen(false);
      }
    });
  }

  function initCarouselsAndThumbs() {
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduced ? "auto" : "smooth";

    document.querySelectorAll(".carousel").forEach(function (car) {
      if (car.dataset && car.dataset.carouselBound === "1") return;
      if (car.dataset) car.dataset.carouselBound = "1";
      const track = car.querySelector(".carousel-track");
      const prevBtn = car.querySelector(".prev");
      const nextBtn = car.querySelector(".next");
      if (!track) return;

      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (track.scrollWidth > track.clientWidth && track.scrollLeft <= 2) {
            track.scrollTo({ left: track.scrollWidth, behavior: behavior });
          } else {
            track.scrollBy({ left: -track.clientWidth, behavior: behavior });
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (track.scrollWidth > track.clientWidth && track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) {
            track.scrollTo({ left: 0, behavior: behavior });
          } else {
            track.scrollBy({ left: track.clientWidth, behavior: behavior });
          }
        });
      }
    });

    document.querySelectorAll("[data-thumb-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const targetId = btn.getAttribute("data-thumb-target");
        const img = document.getElementById(targetId);
        if (!img) return;
        const src = btn.getAttribute("data-src");
        const w = btn.getAttribute("data-width");
        const h = btn.getAttribute("data-height");
        const alt = btn.getAttribute("data-alt");
        if (src) img.setAttribute("src", src);
        if (w) img.setAttribute("width", w);
        if (h) img.setAttribute("height", h);
        if (alt) img.setAttribute("alt", alt);

        const group = btn.parentElement;
        if (group) {
          group.querySelectorAll("[data-thumb-target]").forEach(function (sibling) {
            const active = sibling === btn;
            sibling.classList.toggle("is-active", active);
            sibling.setAttribute("aria-pressed", active ? "true" : "false");
          });
        }
      });
    });
  }

  function initBeforeAfter() {
    const baStage = document.getElementById("baStage");
    const baRange = document.getElementById("baRangeSlider");
    if (!baStage || !baRange) return;

    function setPos(val) {
      const clamped = Math.max(5, Math.min(95, Number(val) || 50));
      baRange.value = String(clamped);
      baStage.style.setProperty("--ba-pos", clamped + "%");
    }

    baRange.addEventListener("input", function () {
      setPos(baRange.value);
    });

    const PRESETS = {
      outlander: {
        beforeSrc: "img/instagram/outlander-antes.webp",
        afterSrc: "img/instagram/outlander-depois.webp",
        width: "1200",
        height: "900",
        beforeAlt: "Antes da aplicação de Insulfilm G5 na Mitsubishi Outlander",
        afterAlt: "Depois da aplicação de Insulfilm G5 na Mitsubishi Outlander na THOCA"
      },
      mercedes: {
        beforeSrc: "img/drive/real-insulfilm-1.webp",
        afterSrc: "img/drive/real-insulfilm-2.webp",
        width: "800",
        height: "600",
        beforeAlt: "Técnico aplicando película insulfilm na janela lateral de um sedã prata Mercedes",
        afterAlt: "Acabamento final do insulfilm escuro instalado na janela de um sedã prata"
      },
      suv: {
        beforeSrc: "img/hero-ba-antes.webp",
        afterSrc: "img/hero-ba-depois.webp",
        width: "960",
        height: "540",
        beforeAlt: "Veículo com vidros transparentes antes da aplicação de película insulfilm",
        afterAlt: "Mesmo veículo com película insulfilm aplicada nos vidros com redução térmica"
      }
    };

    document.querySelectorAll(".ba-switch-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-ba-preset");
        const preset = Object.prototype.hasOwnProperty.call(PRESETS, key) ? PRESETS[key] : null;
        if (!preset) return;

        document.querySelectorAll(".ba-switch-btn").forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        const imgB = document.getElementById("baImgBefore");
        const imgA = document.getElementById("baImgAfter");
        if (imgB) {
          imgB.setAttribute("src", preset.beforeSrc);
          imgB.setAttribute("width", preset.width);
          imgB.setAttribute("height", preset.height);
          imgB.setAttribute("alt", preset.beforeAlt);
        }
        if (imgA) {
          imgA.setAttribute("src", preset.afterSrc);
          imgA.setAttribute("width", preset.width);
          imgA.setAttribute("height", preset.height);
          imgA.setAttribute("alt", preset.afterAlt);
        }
      });
    });
  }

  function initTimeline() {
    const tabs = Array.from(document.querySelectorAll(".timeline-tab[role='tab']"));
    const progressBar = document.getElementById("timelineProgressBar");
    const stepTag = document.getElementById("timelineStepTag");
    const stepTitle = document.getElementById("timelineStepTitle");
    const stepDesc = document.getElementById("timelineStepDesc");
    const stepList = document.getElementById("timelineStepList");
    const badgeTitle = document.getElementById("timelineBadgeTitle");
    const badgeDesc = document.getElementById("timelineBadgeDesc");

    if (!tabs.length || !stepTitle || !stepDesc || !stepList) return;

    const STEPS = [
      {
        tag: "Etapa 1 de 4 • Atendimento Direto",
        title: "Orçamento Rápido pelo WhatsApp ou Formulário",
        desc: "Você informa o modelo, ano do carro e o serviço desejado. Nossa equipe já verifica compatibilidade de película, moldura ou peças e passa uma estimativa clara antes da visita.",
        bullets: [
          "Resposta rápida sem enrolação no (11) 96379-9060",
          "Orientação honesta sobre opções de película ou multimídia",
          "Agendamento de vaga sem surpresa no valor"
        ],
        badgeTitle: "Transparência antes de ir",
        badgeDesc: "Diagnóstico e opções alinhadas antes mesmo de entrar na baia."
      },
      {
        tag: "Etapa 2 de 4 • Recepção Barra Funda",
        title: "Recepção a partir das 07h00 ou Encaixe no Dia",
        desc: "Atendemos na Rua Brigadeiro Galvão, 397, com recepção antecipada a partir das 07h00 de segunda a sexta (abertura às 08h00) e aos sábados das 08h00 às 14h00.",
        bullets: [
          "Fácil acesso pela Av. Pacaembu e Marginal Tietê",
          "Check-in organizado direto com o técnico responsável",
          "Atendimento para nacionais e importados"
        ],
        badgeTitle: "Rua Brigadeiro Galvão, 397",
        badgeDesc: "Deixe o carro antes do trabalho com recepção antecipada."
      },
      {
        tag: "Etapa 3 de 4 • Execução Técnica",
        title: "Instalação Limpa e Diagnóstico Especializado",
        desc: "Aplicação de insulfilm sem bolhas, instalação de multimídia com chicote e moldura originais sem corte de fios, ou revisão mecânica completa no elevador.",
        bullets: [
          "Proteção interna de bancos, painéis e forros de porta",
          "Padrão original de fábrica na elétrica e acessórios",
          "Peças de qualidade e revisão acompanhada"
        ],
        badgeTitle: "+20 Anos de Experiência",
        badgeDesc: "Mais de duas décadas cuidando de carros na Barra Funda."
      },
      {
        tag: "Etapa 4 de 4 • Entrega Garantida",
        title: "Entrega no Mesmo Dia com Garantia e Nota",
        desc: "Serviços como insulfilm, central multimídia e troca de óleo normalmente ficam prontos no mesmo dia. Fazemos conferência final com você na retirada.",
        bullets: [
          "Garantia nos serviços e nos equipamentos instalados",
          "Pagamento facilitado via Pix, débito, crédito e aproximação",
          "Suporte pós-serviço direto no WhatsApp da oficina"
        ],
        badgeTitle: "4,5 ★ no Google (48 avaliações)",
        badgeDesc: "Confiança comprovada por clientes reais da região."
      }
    ];

    function activateStep(index) {
      const idx = Math.max(0, Math.min(STEPS.length - 1, index));
      const data = STEPS[idx];

      tabs.forEach(function (tab, i) {
        const active = i === idx;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });

      if (progressBar) progressBar.style.transform = "scaleX(" + ((idx + 1) * 0.25) + ")";
      if (stepTag) stepTag.textContent = data.tag;
      stepTitle.textContent = data.title;
      stepDesc.textContent = data.desc;

      stepList.textContent = "";
      data.bullets.forEach(function (item) {
        const li = document.createElement("li");
        li.textContent = item;
        stepList.appendChild(li);
      });

      if (badgeTitle) badgeTitle.textContent = data.badgeTitle;
      if (badgeDesc) badgeDesc.textContent = data.badgeDesc;
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activateStep(idx);
      });
      tab.addEventListener("keydown", function (ev) {
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") {
          ev.preventDefault();
          const next = (idx + 1) % tabs.length;
          activateStep(next);
          tabs[next].focus();
        } else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") {
          ev.preventDefault();
          const prev = (idx - 1 + tabs.length) % tabs.length;
          activateStep(prev);
          tabs[prev].focus();
        } else if (ev.key === "Home") {
          ev.preventDefault();
          activateStep(0);
          tabs[0].focus();
        } else if (ev.key === "End") {
          ev.preventDefault();
          const last = tabs.length - 1;
          activateStep(last);
          tabs[last].focus();
        }
      });
    });

    activateStep(0);
  }

  function initQuoteForm() {
    const form = document.getElementById("quoteForm");
    if (!form) return;

    const nameInput = document.getElementById("quoteName");
    const vehicleInput = document.getElementById("quoteVehicle");
    const serviceSelect = document.getElementById("quoteService");
    const scheduleSelect = document.getElementById("quoteSchedule");
    const notesInput = document.getElementById("quoteNotes");
    const vehicleError = document.getElementById("quoteVehicleError");
    const statusBox = document.getElementById("quoteStatus");
    let lastValidSubmitTs = 0;

    function clearErrors() {
      if (vehicleError) vehicleError.textContent = "";
      if (vehicleInput) vehicleInput.removeAttribute("aria-invalid");
    }

    if (vehicleInput) {
      vehicleInput.addEventListener("input", function () {
        if (vehicleInput.value.trim().length >= 2) clearErrors();
      });
    }

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      clearErrors();

      const now = Date.now();
      if (now - lastValidSubmitTs < 1500) {
        return;
      }

      const nome = (nameInput ? nameInput.value : "").trim().slice(0, 80);
      const veiculo = (vehicleInput ? vehicleInput.value : "").trim().slice(0, 80);
      const servico = (serviceSelect ? serviceSelect.value : "").trim() || "Orçamento geral";
      const horario = (scheduleSelect ? scheduleSelect.value : "").trim() || "A combinar";
      const obs = (notesInput ? notesInput.value : "").trim().slice(0, 300);

      if (veiculo.length < 2) {
        if (vehicleError) {
          vehicleError.textContent = "Informe o modelo e ano do veículo (ex.: Jeep Compass 2022).";
        }
        if (vehicleInput) {
          vehicleInput.setAttribute("aria-invalid", "true");
          vehicleInput.focus();
        }
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = "form-status is-error";
          statusBox.textContent = "Preencha o campo Veículo para gerar o orçamento no WhatsApp.";
        }
        return;
      }

      const lines = [
        "Olá! Vim pelo site da THOCA e quero um orçamento:",
        "• Serviço: " + servico,
        "• Veículo: " + veiculo,
        "• Melhor horário: " + horario
      ];
      if (nome) lines.push("• Nome: " + nome);
      if (obs) lines.push("• Observações: " + obs);

      const waHref = WA_BASE + encodeURIComponent(lines.join("\n"));
      lastValidSubmitTs = now;

      // Single conversion event per valid form submission
      fireWhatsappConversion();

      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = "form-status is-success";
        statusBox.textContent = "";

        const msg = document.createElement("span");
        msg.textContent = "Orçamento preparado para " + veiculo + " (" + servico + "). Se o WhatsApp não abrir automaticamente, toque no botão abaixo:";
        statusBox.appendChild(msg);

        // Fallback link intentionally omits data-track="whatsapp" to avoid double-counting conversions.
        const fallbackLink = document.createElement("a");
        fallbackLink.className = "btn btn-wa btn-sm";
        fallbackLink.setAttribute("href", waHref);
        fallbackLink.setAttribute("target", "_blank");
        fallbackLink.setAttribute("rel", "noopener");
        fallbackLink.textContent = "Abrir Orçamento no WhatsApp";
        statusBox.appendChild(fallbackLink);
      }

      try {
        window.open(waHref, "_blank", "noopener");
      } catch (_err) {
        // Fallback link above remains directly clickable.
      }
    });
  }

  function initTracking() {
    if (typeof document === "undefined") return;
    document.addEventListener("click", function (ev) {
      if (!ev || !ev.target || typeof ev.target.closest !== "function") return;
      const link = ev.target.closest("a[data-track]");
      if (!link || typeof window === "undefined" || typeof window.gtag !== "function") return;
      const kind = link.getAttribute("data-track");
      if (kind === "whatsapp" && SEND_TO_WHATSAPP) {
        window.gtag("event", "conversion", {
          send_to: SEND_TO_WHATSAPP,
          transport_type: "beacon"
        });
      } else if (kind === "call") {
        if (SEND_TO_CALL) {
          window.gtag("event", "conversion", {
            send_to: SEND_TO_CALL,
            transport_type: "beacon"
          });
        } else {
          window.gtag("event", "phone_click", {
            event_category: "engagement",
            event_label: "tel_5511963799060",
            transport_type: "beacon"
          });
        }
      }
    });
  }

  function initObserversAndMobileBar() {
    const hero = document.querySelector(".hero");
    const mobileBar = document.querySelector(".mobile-bar");
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (hero && mobileBar && "IntersectionObserver" in window) {
      const barObs = new IntersectionObserver(
        function (entries) {
          for (let i = 0; i < entries.length; i++) {
            mobileBar.classList.toggle("is-visible", !entries[i].isIntersecting);
          }
        },
        { threshold: 0.05 }
      );
      barObs.observe(hero);
    }

    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(".reveal-on-scroll").forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const revObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
    document.querySelectorAll(".reveal-on-scroll").forEach(function (el) {
      revObs.observe(el);
    });

    const statObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.id === "google-rating-num" && window.__thocaGmpLiveApplied) {
            statObs.unobserve(el);
            return;
          }
          const target = parseFloat(el.getAttribute("data-count-to") || "0");
          const dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
          const pre = el.getAttribute("data-prefix") || "";
          const suf = el.getAttribute("data-suffix") || "";
          const start = performance.now();
          const dur = 640;

          function anim(now) {
            if (el.id === "google-rating-num" && window.__thocaGmpLiveApplied) return;
            const t = Math.min(1, (now - start) / dur);
            const val = target * (1 - Math.pow(1 - t, 3));
            el.textContent = pre + val.toFixed(dec) + suf;
            if (t < 1) requestAnimationFrame(anim);
          }
          requestAnimationFrame(anim);
          statObs.unobserve(el);
        });
      },
      { threshold: 0.3 }
    );
    document.querySelectorAll(".k-stat-num[data-count-to]").forEach(function (el) {
      statObs.observe(el);
    });
  }

  function initScrollEffects() {
    const progressBar = document.getElementById("scrollProgressBar");
    const hero = document.querySelector(".hero");
    const heroImg = document.getElementById("heroFallbackImg");
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        if (progressBar) {
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
          progressBar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
        }
        if (hero && heroImg) {
          const heroH = hero.offsetHeight || 640;
          if (scrollTop <= heroH + 120) {
            const shift = Math.min(54, scrollTop * 0.14);
            heroImg.style.setProperty("--hero-parallax", shift.toFixed(1) + "px");
          }
        }
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initGoogleReviewsSync() {
    if (window.__thocaGmpLiveApplied) return;
    fetch("data/reviews.json", { cache: "no-cache" })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (window.__thocaGmpLiveApplied) return;
        if (!data || typeof data.rating !== "number" || typeof data.reviewCount !== "number") return;
        const ratingPt = data.rating.toFixed(1).replace(".", ",");
        const ratingEn = data.rating.toFixed(1);
        const count = Math.round(data.reviewCount);
        const mapsUrl = typeof data.mapsUrl === "string" && data.mapsUrl.startsWith("https://") ? data.mapsUrl : null;

        const badge = document.getElementById("hero-badge");
        const badgeText = document.getElementById("hero-badge-text");
        const card = document.getElementById("google-reviews-card");
        const num = document.getElementById("google-rating-num");
        const lbl = document.getElementById("google-rating-lbl");

        if (badgeText && !window.location.search.includes("s=")) {
          badgeText.textContent = "★ " + ratingPt + " no Google (" + count + " avaliações) • Barra Funda, SP";
        }
        if (mapsUrl && badge && badge.tagName === "A") {
          badge.setAttribute("href", mapsUrl);
        }
        if (mapsUrl && card && card.tagName === "A") {
          card.setAttribute("href", mapsUrl);
        }
        if (num) {
          num.setAttribute("data-count-to", ratingEn);
          num.textContent = ratingEn + " ★";
        }
        if (lbl) {
          lbl.textContent = count + " Avaliações no Google ↗";
        }
      })
      .catch(function () {
        // Keep static HTML fallback silently.
      });
  }

  applyServiceMode();
  initMobileNav();
  initCarouselsAndThumbs();
  initBeforeAfter();
  initTimeline();
  initQuoteForm();
  initTracking();
  initObserversAndMobileBar();
  initScrollEffects();
  initGoogleReviewsSync();
})();
