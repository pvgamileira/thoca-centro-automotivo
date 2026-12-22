// Source: Google Maps Platform Code Assist (Dynamic Library Import bootstrap & GMP SDK patterns)
(function () {
  "use strict";

  var API_KEY_RE = /^AIza[0-9A-Za-z_-]{20,60}$/;
  var PLACES_FIELDS = [
    "id",
    "displayName",
    "formattedAddress",
    "location",
    "rating",
    "userRatingCount",
    "businessStatus",
    "utcOffsetMinutes",
    "regularOpeningHours",
    "currentOpeningHours",
    "reviews",
    "googleMapsURI"
  ];

  var halted = false;
  var loadStarted = false;
  var liveMap = null;
  var livePanorama = null;

  function getConfig() {
    var cfg = (typeof window !== "undefined" && window.THOCA_MAPS_CONFIG) || {};
    return {
      apiKey: typeof cfg.apiKey === "string" ? cfg.apiKey.trim() : "",
      mapId: typeof cfg.mapId === "string" && cfg.mapId.trim() ? cfg.mapId.trim() : "DEMO_MAP_ID",
      placeId: typeof cfg.placeId === "string" ? cfg.placeId.trim() : "",
      location:
        cfg.location &&
        typeof cfg.location.lat === "number" &&
        typeof cfg.location.lng === "number"
          ? { lat: cfg.location.lat, lng: cfg.location.lng }
          : null,
      textQuery:
        typeof cfg.textQuery === "string" && cfg.textQuery.trim()
          ? cfg.textQuery.trim()
          : "THOCA Serviços Automotivos, Rua Brigadeiro Galvão, 397, Barra Funda, São Paulo",
      fallbackUrl:
        typeof cfg.fallbackUrl === "string" && isSafeHttpsUrl(cfg.fallbackUrl)
          ? cfg.fallbackUrl.trim()
          : "https://www.google.com/maps/search/?api=1&query=Thoca+Servi%C3%A7os+Automotivos+Rua+Brigadeiro+Galv%C3%A3o+397+Barra+Funda+S%C3%A3o+Paulo"
    };
  }

  function isSafeHttpsUrl(value) {
    if (typeof value !== "string") return false;
    var trimmed = value.trim();
    if (!trimmed || !/^https:\/\//i.test(trimmed)) return false;
    try {
      var parsed = new URL(trimmed);
      return parsed.protocol === "https:";
    } catch (_) {
      return false;
    }
  }

  function resolveApiKey(cfg) {
    try {
      var search = window.location && typeof window.location.search === "string" ? window.location.search : "";
      if (search) {
        var params = new URLSearchParams(search);
        var rawParam = (params.get("gmaps_key") || "").trim();
        if (API_KEY_RE.test(rawParam)) {
          return rawParam;
        }
      }
    } catch (_) {
      // Ignore malformed query strings
    }
    return API_KEY_RE.test(cfg.apiKey) ? cfg.apiKey : "";
  }

  function computeLocalBusinessStatus(nowDate) {
    var date = nowDate || new Date();
    var parts = {};
    try {
      var fmt = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      });
      fmt.formatToParts(date).forEach(function (part) {
        parts[part.type] = part.value;
      });
    } catch (_) {
      return {
        isOpen: false,
        shortText: "Seg–Sex 08:00–18:00 • Sáb 08:00–14:00",
        detailText: "Seg–Sex 08:00–18:00 • Sáb 08:00–14:00"
      };
    }

    var day = parts.weekday || "";
    var hour = parseInt(parts.hour || "0", 10);
    var minute = parseInt(parts.minute || "0", 10);
    if (hour === 24) hour = 0;
    var mins = hour * 60 + minute;

    var isWeekday = day === "Mon" || day === "Tue" || day === "Wed" || day === "Thu" || day === "Fri";
    var isSaturday = day === "Sat";

    if (isWeekday) {
      if (mins >= 480 && mins < 1080) {
        return {
          isOpen: true,
          shortText: "Aberto agora • até 18:00",
          detailText: "Aberto agora • Seg–Sex até 18:00"
        };
      }
      if (mins >= 420 && mins < 480) {
        return {
          isOpen: false,
          shortText: "Recepção 07:00 • Oficina às 08:00",
          detailText: "Recepção aberta (07:00) • Oficina abre às 08:00"
        };
      }
      if (day === "Fri" && mins >= 1080) {
        return {
          isOpen: false,
          shortText: "Fechado agora • Sáb às 08:00",
          detailText: "Fechado agora • Abre sábado às 08:00"
        };
      }
      return {
        isOpen: false,
        shortText: "Fechado agora • Abre às 08:00",
        detailText: "Fechado agora • Recepção às 07:00 / Oficina às 08:00"
      };
    }

    if (isSaturday) {
      if (mins >= 480 && mins < 840) {
        return {
          isOpen: true,
          shortText: "Aberto agora • Sáb até 14:00",
          detailText: "Aberto agora • Sábado até 14:00"
        };
      }
      if (mins < 480) {
        return {
          isOpen: false,
          shortText: "Fechado agora • Sáb às 08:00",
          detailText: "Fechado agora • Abre hoje às 08:00"
        };
      }
      return {
        isOpen: false,
        shortText: "Fechado agora • Seg às 08:00",
        detailText: "Fechado agora • Abre segunda às 08:00"
      };
    }

    return {
      isOpen: false,
      shortText: "Fechado (Dom) • Seg às 08:00",
      detailText: "Fechado aos domingos • Abre segunda às 08:00"
    };
  }

  function applyStatusPill(pillId, textId, isOpen, label) {
    var pill = document.getElementById(pillId);
    if (!pill) return;
    pill.classList.toggle("is-open", Boolean(isOpen));
    pill.classList.toggle("is-closed", !isOpen);

    var textEl = textId ? document.getElementById(textId) : null;
    if (textEl) {
      textEl.textContent = label;
    } else if (pill.children.length === 0) {
      pill.textContent = label;
    }
  }

  function renderBusinessStatus(status) {
    applyStatusPill("hero-status-pill", "hero-status-text", status.isOpen, status.shortText);
    applyStatusPill("reviews-open-status", "reviews-open-status-text", status.isOpen, status.detailText);
    applyStatusPill("location-status-pill", "location-status-text", status.isOpen, status.detailText);
  }

  function initMapTabs(onFirstInteraction) {
    var tabs = document.querySelectorAll(".map-tab[data-map-view]");
    var panels = document.querySelectorAll(".map-panel[data-panel]");
    if (!tabs.length || !panels.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var view = tab.getAttribute("data-map-view");
        if (!view) return;

        tabs.forEach(function (other) {
          var active = other === tab;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-selected", active ? "true" : "false");
        });

        panels.forEach(function (panel) {
          panel.classList.toggle("is-mobile-active", panel.getAttribute("data-panel") === view);
        });

        if (typeof onFirstInteraction === "function") {
          onFirstInteraction();
        }

        if (window.google && window.google.maps && window.google.maps.event) {
          if (view === "streetview" && livePanorama) {
            window.google.maps.event.trigger(livePanorama, "resize");
          } else if (view === "map" && liveMap) {
            window.google.maps.event.trigger(liveMap, "resize");
          }
        }
      });
    });
  }

  function teardownToFallback(reason) {
    halted = true;
    liveMap = null;
    livePanorama = null;

    var mapCanvas = document.getElementById("thoca-map-canvas");
    var mapFallback = document.getElementById("thoca-map-fallback");
    if (mapCanvas) {
      mapCanvas.hidden = true;
      mapCanvas.textContent = "";
    }
    if (mapFallback) {
      mapFallback.hidden = false;
    }

    var svCanvas = document.getElementById("thoca-streetview-canvas");
    var svFallback = document.getElementById("thoca-streetview-fallback");
    if (svCanvas) {
      svCanvas.hidden = true;
      svCanvas.textContent = "";
    }
    if (svFallback) {
      svFallback.hidden = false;
    }

    var hint = document.getElementById("gmp-activate-hint");
    if (hint && reason) {
      hint.textContent = "Visualização alternativa ativa • Use o botão acima para abrir no Google Maps";
    }
  }

  function installAuthFailureGuard() {
    var prevAuthFailure = typeof window.gm_authFailure === "function" ? window.gm_authFailure : null;
    window.gm_authFailure = function () {
      teardownToFallback("gm_authFailure");
      if (prevAuthFailure) {
        try {
          prevAuthFailure.apply(this, arguments);
        } catch (_) {}
      }
    };
  }

  function injectMapsBootstrap(apiKey) {
    if (window.google && window.google.maps && typeof window.google.maps.importLibrary === "function") {
      return;
    }
    // Official Google Maps Dynamic Library Import bootstrap (parameterized)
    (function (g) {
      var h,
        a,
        k,
        p = "The Google Maps JavaScript API",
        c = "google",
        l = "importLibrary",
        q = "__ib__",
        m = document,
        b = window;
      b = b[c] || (b[c] = {});
      var d = b.maps || (b.maps = {}),
        r = new Set(),
        e = new URLSearchParams(),
        u = function () {
          return (
            h ||
            (h = new Promise(async function (f, n) {
              await (a = m.createElement("script"));
              e.set("libraries", Array.from(r) + "");
              for (k in g) {
                e.set(
                  k.replace(/[A-Z]/g, function (t) {
                    return "_" + t[0].toLowerCase();
                  }),
                  g[k]
                );
              }
              e.set("callback", c + ".maps." + q);
              a.src = "https://maps." + c + "apis.com/maps/api/js?" + e;
              d[q] = f;
              a.onerror = function () {
                h = n(new Error(p + " could not load."));
              };
              a.nonce = (m.querySelector("script[nonce]") && m.querySelector("script[nonce]").nonce) || "";
              m.head.append(a);
            }))
          );
        };
      if (!d[l]) {
        d[l] = function (f) {
          var n = Array.prototype.slice.call(arguments, 1);
          r.add(f);
          return u().then(function () {
            return d[l].apply(d, [f].concat(n));
          });
        };
      }
    })({
      key: apiKey,
      v: "weekly",
      language: "pt-BR",
      region: "BR"
    });
  }

  function createInitialsAvatar(name) {
    var span = document.createElement("span");
    span.className = "review-avatar-fallback";
    span.setAttribute("aria-hidden", "true");
    var clean = String(name || "").trim();
    if (!clean) {
      span.textContent = "G";
      return span;
    }
    var parts = clean.split(/\s+/).filter(Boolean);
    var initials = parts.length >= 2 ? parts[0].charAt(0) + parts[parts.length - 1].charAt(0) : parts[0].slice(0, 2);
    span.textContent = initials.toUpperCase();
    return span;
  }

  function formatStars(rating) {
    var clamped = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    var out = "";
    for (var i = 0; i < 5; i += 1) {
      out += i < clamped ? "★" : "☆";
    }
    return out;
  }

  function renderReviews(reviews) {
    var grid = document.getElementById("reviews-grid");
    if (!grid || !Array.isArray(reviews) || reviews.length === 0) return;

    var items = reviews.slice(0, 6);
    var frag = document.createDocumentFragment();
    var renderedCount = 0;

    items.forEach(function (rev) {
      if (!rev || !rev.authorAttribution || !rev.authorAttribution.displayName) return;
      var authorName = String(rev.authorAttribution.displayName).trim();
      if (!authorName) return;

      var card = document.createElement("article");
      card.className = "review-card";

      var head = document.createElement("div");
      head.className = "review-card-head";

      var authorWrap = document.createElement("div");
      authorWrap.className = "review-author";

      var photoUri = rev.authorAttribution.photoURI;
      if (isSafeHttpsUrl(photoUri)) {
        var img = document.createElement("img");
        img.className = "review-avatar";
        img.width = 40;
        img.height = 40;
        img.loading = "lazy";
        img.decoding = "async";
        img.referrerPolicy = "no-referrer";
        img.alt = "";
        img.src = photoUri.trim();
        img.addEventListener(
          "error",
          function () {
            if (img.parentNode) {
              img.parentNode.replaceChild(createInitialsAvatar(authorName), img);
            }
          },
          { once: true }
        );
        authorWrap.appendChild(img);
      } else {
        authorWrap.appendChild(createInitialsAvatar(authorName));
      }

      var authorUri = rev.authorAttribution.uri;
      if (isSafeHttpsUrl(authorUri)) {
        var authorLink = document.createElement("a");
        authorLink.className = "review-author-link";
        authorLink.href = authorUri.trim();
        authorLink.target = "_blank";
        authorLink.rel = "noopener noreferrer";
        authorLink.textContent = authorName;
        authorWrap.appendChild(authorLink);
      } else {
        var authorSpan = document.createElement("span");
        authorSpan.className = "review-author-link";
        authorSpan.textContent = authorName;
        authorWrap.appendChild(authorSpan);
      }

      var stars = document.createElement("span");
      stars.className = "review-stars";
      var revRating = typeof rev.rating === "number" ? rev.rating : 5;
      stars.setAttribute("aria-label", "Nota " + revRating + " de 5 estrelas");
      stars.textContent = formatStars(revRating);

      head.appendChild(authorWrap);
      head.appendChild(stars);
      card.appendChild(head);

      if (rev.relativePublishTimeDescription) {
        var timeEl = document.createElement("span");
        timeEl.className = "review-time";
        timeEl.textContent = String(rev.relativePublishTimeDescription);
        card.appendChild(timeEl);
      }

      var body = document.createElement("p");
      body.className = "review-text";
      body.textContent = rev.text ? String(rev.text) : "Avaliação registrada no Google Maps.";
      card.appendChild(body);

      frag.appendChild(card);
      renderedCount += 1;
    });

    if (renderedCount > 0) {
      var fallbackCard = document.getElementById("reviews-fallback-card");
      if (fallbackCard) fallbackCard.hidden = true;
      grid.querySelectorAll(".review-card").forEach(function (existing) {
        existing.remove();
      });
      grid.appendChild(frag);
    }
  }

  function applyLivePlaceSummary(place, fallbackUrl) {
    if (!place) return;
    var hasRating = typeof place.rating === "number" && isFinite(place.rating);
    var hasCount = typeof place.userRatingCount === "number" && isFinite(place.userRatingCount);

    if (hasRating || hasCount || (Array.isArray(place.reviews) && place.reviews.length > 0)) {
      window.__thocaGmpLiveApplied = true;
    }

    var safeMapsUri = isSafeHttpsUrl(place.googleMapsURI) ? place.googleMapsURI.trim() : null;

    if (hasRating && hasCount) {
      var ratingPt = place.rating.toFixed(1).replace(".", ",");
      var ratingEn = place.rating.toFixed(1);
      var count = Math.round(place.userRatingCount);

      var badgeText = document.getElementById("hero-badge-text");
      if (badgeText && !(window.location && window.location.search && window.location.search.indexOf("s=") !== -1)) {
        badgeText.textContent = "★ " + ratingPt + " no Google (" + count + " avaliações) • Barra Funda, SP";
      }

      var num = document.getElementById("google-rating-num");
      if (num) {
        num.setAttribute("data-count-to", ratingEn);
        num.textContent = ratingEn + " ★";
      }

      var lbl = document.getElementById("google-rating-lbl");
      if (lbl) {
        lbl.textContent = count + " Avaliações no Google ↗";
      }

      var scoreEl = document.getElementById("reviews-rating-score");
      if (scoreEl) {
        scoreEl.textContent = ratingPt + " ★";
      }

      var countEl = document.getElementById("reviews-rating-count");
      if (countEl) {
        countEl.textContent = count + " avaliações no Google";
      }
    }

    if (safeMapsUri) {
      ["hero-badge", "google-reviews-card", "reviews-all-link", "map-directions-link"].forEach(function (id) {
        var link = document.getElementById(id);
        if (link && link.tagName === "A") {
          link.setAttribute("href", safeMapsUri);
        }
      });
    } else if (fallbackUrl) {
      ["reviews-all-link", "map-directions-link"].forEach(function (id) {
        var link = document.getElementById(id);
        if (link && link.tagName === "A" && !link.getAttribute("href")) {
          link.setAttribute("href", fallbackUrl);
        }
      });
    }

    if (Array.isArray(place.reviews) && place.reviews.length > 0) {
      renderReviews(place.reviews);
    }
  }

  function buildInfoWindowContent(place, fallbackUrl) {
    var box = document.createElement("div");
    box.style.color = "#111827";
    box.style.maxWidth = "260px";
    box.style.lineHeight = "1.45";
    box.style.fontFamily = "system-ui, -apple-system, sans-serif";

    var title = document.createElement("strong");
    title.style.display = "block";
    title.style.fontSize = "14px";
    title.style.marginBottom = "4px";
    title.textContent = (place && place.displayName) || "THOCA Serviços Automotivos";
    box.appendChild(title);

    var addr = document.createElement("div");
    addr.style.fontSize = "12px";
    addr.style.color = "#374151";
    addr.style.marginBottom = "6px";
    addr.textContent =
      (place && place.formattedAddress) || "Rua Brigadeiro Galvão, 397 — Barra Funda, São Paulo - SP";
    box.appendChild(addr);

    if (place && typeof place.rating === "number") {
      var ratingLine = document.createElement("div");
      ratingLine.style.fontSize = "12px";
      ratingLine.style.fontWeight = "600";
      ratingLine.style.color = "#ea580c";
      ratingLine.style.marginBottom = "6px";
      var countTxt = typeof place.userRatingCount === "number" ? " (" + Math.round(place.userRatingCount) + " avaliações)" : "";
      ratingLine.textContent = "★ " + place.rating.toFixed(1).replace(".", ",") + countTxt;
      box.appendChild(ratingLine);
    }

    var targetUrl = place && isSafeHttpsUrl(place.googleMapsURI) ? place.googleMapsURI.trim() : fallbackUrl;
    if (isSafeHttpsUrl(targetUrl)) {
      var link = document.createElement("a");
      link.href = targetUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.style.fontSize = "12px";
      link.style.fontWeight = "700";
      link.style.color = "#c2410c";
      link.textContent = "Abrir rotas no Google Maps ↗";
      box.appendChild(link);
    }

    return box;
  }

  async function fetchLivePlace(cfg) {
    var placesLib = await google.maps.importLibrary("places");
    var Place = placesLib && placesLib.Place;
    if (!Place) return null;

    var place = null;
    if (cfg.placeId) {
      place = new Place({ id: cfg.placeId, requestedLanguage: "pt-BR" });
      await place.fetchFields({ fields: PLACES_FIELDS });
    } else if (typeof Place.searchByText === "function") {
      var res = await Place.searchByText({
        textQuery: cfg.textQuery,
        fields: PLACES_FIELDS,
        maxResultCount: 1,
        language: "pt-BR",
        region: "BR"
      });
      var list = res && res.places;
      if (Array.isArray(list) && list.length > 0) {
        place = list[0];
      }
    }
    return place;
  }

  async function mountMapAndStreetView(cfg, place) {
    if (halted) return;
    var coords = (place && place.location) || cfg.location;
    if (!coords) return;

    var libs = await Promise.all([
      google.maps.importLibrary("maps"),
      google.maps.importLibrary("core"),
      google.maps.importLibrary("marker"),
      google.maps.importLibrary("streetView")
    ]);
    if (halted) return;

    var mapsLib = libs[0] || {};
    var coreLib = libs[1] || {};
    var markerLib = libs[2] || {};
    var svLib = libs[3] || {};

    var MapClass = mapsLib.Map;
    var InfoWindowClass = mapsLib.InfoWindow;
    var ColorScheme = coreLib.ColorScheme;
    var AdvancedMarkerElement = markerLib.AdvancedMarkerElement;
    var PinElement = markerLib.PinElement;
    var StreetViewPanorama = svLib.StreetViewPanorama;
    var StreetViewService = svLib.StreetViewService;
    var StreetViewSource = svLib.StreetViewSource || (window.google && window.google.maps && window.google.maps.StreetViewSource);
    var StreetViewPreference =
      svLib.StreetViewPreference || (window.google && window.google.maps && window.google.maps.StreetViewPreference);

    var mapCanvas = document.getElementById("thoca-map-canvas");
    var mapFallback = document.getElementById("thoca-map-fallback");
    if (!mapCanvas || !MapClass) return;

    mapCanvas.hidden = false;
    if (mapFallback) mapFallback.hidden = true;

    var mapOptions = {
      center: coords,
      zoom: 17,
      mapId: cfg.mapId || "DEMO_MAP_ID",
      internalUsageAttributionIds: ["gmp_git_agentskills_v1"],
      mapTypeControl: false,
      streetViewControl: true
    };
    if (ColorScheme && ColorScheme.DARK) {
      mapOptions.colorScheme = ColorScheme.DARK;
    }

    liveMap = new MapClass(mapCanvas, mapOptions);

    if (AdvancedMarkerElement) {
      var marker = new AdvancedMarkerElement({
        map: liveMap,
        position: coords,
        title: (place && place.displayName) || "THOCA Serviços Automotivos"
      });

      if (PinElement) {
        var pin = new PinElement({
          background: "#ea580c",
          borderColor: "#f97316",
          glyphText: "T",
          glyphColor: "#ffffff",
          scale: 1.15
        });
        if (typeof marker.append === "function") {
          marker.append(pin);
        }
      }

      if (InfoWindowClass) {
        var infoWindow = new InfoWindowClass({
          content: buildInfoWindowContent(place, cfg.fallbackUrl),
          ariaLabel: (place && place.displayName) || "THOCA Serviços Automotivos"
        });
        var openInfo = function () {
          infoWindow.open({ map: liveMap, anchor: marker });
        };
        if (typeof marker.addListener === "function") {
          marker.addListener("click", openInfo);
        } else if (typeof marker.addEventListener === "function") {
          marker.addEventListener("click", openInfo);
        }
      }
    }

    if (StreetViewService && StreetViewPanorama) {
      var svCanvas = document.getElementById("thoca-streetview-canvas");
      var svFallback = document.getElementById("thoca-streetview-fallback");
      if (!svCanvas) return;

      try {
        var svService = new StreetViewService();
        var svReq = {
          location: coords,
          radius: 50
        };
        if (StreetViewPreference && StreetViewPreference.NEAREST) {
          svReq.preference = StreetViewPreference.NEAREST;
        }
        if (StreetViewSource && StreetViewSource.OUTDOOR) {
          svReq.source = StreetViewSource.OUTDOOR;
        }

        var svResult = await svService.getPanorama(svReq);
        if (halted) return;

        var svLocation = svResult && svResult.data && svResult.data.location;
        if (svLocation && svLocation.latLng) {
          svCanvas.hidden = false;
          if (svFallback) svFallback.hidden = true;

          var heading =
            svResult.data.tiles && typeof svResult.data.tiles.centerHeading === "number"
              ? svResult.data.tiles.centerHeading
              : 0;

          livePanorama = new StreetViewPanorama(svCanvas, {
            position: svLocation.latLng,
            pov: { heading: heading, pitch: 5 },
            motionTracking: false,
            motionTrackingControl: true,
            enableCloseButton: false
          });

          if (liveMap && typeof liveMap.setStreetView === "function") {
            liveMap.setStreetView(livePanorama);
          }
        }
      } catch (_) {
        // Keep Street View fallback visible cleanly if imagery is unavailable
        svCanvas.hidden = true;
        if (svFallback) svFallback.hidden = false;
      }
    }
  }

  async function activateGoogleMaps(cfg, apiKey) {
    if (halted || loadStarted || !apiKey) return;
    loadStarted = true;

    try {
      injectMapsBootstrap(apiKey);
      var place = null;
      try {
        place = await fetchLivePlace(cfg);
      } catch (placesErr) {
        // If Places API fails (e.g. 400/403/429) and we have no fallback coordinates, halt cleanly.
        if (!cfg.location) {
          throw placesErr;
        }
      }

      if (halted) return;

      if (place) {
        applyLivePlaceSummary(place, cfg.fallbackUrl);
        if (typeof place.isOpen === "function") {
          try {
            var openState = await place.isOpen();
            if (openState === true) {
              renderBusinessStatus({
                isOpen: true,
                shortText: "Aberto agora",
                detailText: "Aberto agora • Seg–Sex 08:00–18:00 • Sáb 08:00–14:00"
              });
            } else if (openState === false) {
              renderBusinessStatus({
                isOpen: false,
                shortText: "Fechado agora",
                detailText: "Fechado agora • Seg–Sex 08:00–18:00 • Sáb 08:00–14:00"
              });
            }
          } catch (_) {
            // Keep America/Sao_Paulo schedule fallback
          }
        }
      }

      await mountMapAndStreetView(cfg, place);
    } catch (_) {
      teardownToFallback("gmp_error");
    }
  }

  function init() {
    var cfg = getConfig();
    var apiKey = resolveApiKey(cfg);

    renderBusinessStatus(computeLocalBusinessStatus());
    installAuthFailureGuard();

    if (!apiKey) {
      initMapTabs(null);
      return;
    }

    var triggerLoad = function () {
      activateGoogleMaps(cfg, apiKey);
    };

    initMapTabs(triggerLoad);

    var targets = [
      document.getElementById("avaliacoes"),
      document.getElementById("localizacao")
    ].filter(Boolean);

    if (!targets.length || typeof IntersectionObserver !== "function") {
      triggerLoad();
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            observer.disconnect();
            triggerLoad();
          }
        });
      },
      { rootMargin: "400px 0px" }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
