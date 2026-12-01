(() => {
  const C = window.MRKUS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Mark the current page in the nav
  const here = location.pathname.split("/").pop() || "index.html";
  $$(".nav a").forEach(a => { if (a.getAttribute("href") === here) a.classList.add("active"); });
  $$("[data-ig]").forEach(a => (a.href = C.instagramUrl));

  // ---------------------------------------------------------- Home reels
  const hero = $(".hero");
  if (hero) {
    const reels = $$(".reel", hero);
    reels.forEach((reel, i) => {
      const v = $("video", reel);
      v.src = C.reels[i];
      v.defaultPlaybackRate = v.playbackRate = C.reelSpeed || 1;
      v.addEventListener("loadedmetadata", () => (v.playbackRate = C.reelSpeed || 1));
      v.addEventListener("loadeddata", () => reel.classList.add("has-video"));
      v.play().catch(() => {});
    });
    const playAll = () => reels.forEach(r => $("video", r).play().catch(() => {}));

    const focus = active => {
      hero.classList.add("focus");
      reels.forEach(r => {
        const v = $("video", r);
        r.classList.toggle("is-active", r === active);
        r === active ? v.play().catch(() => {}) : v.pause();
      });
    };
    const unfocus = () => {
      hero.classList.remove("focus");
      reels.forEach(r => r.classList.remove("is-active"));
      playAll();
    };

    const canHover = matchMedia("(hover: hover)").matches;
    reels.forEach(r => {
      if (canHover) {
        r.addEventListener("mouseenter", () => focus(r));
        r.addEventListener("mouseleave", unfocus);
      } else {
        // phones: tap a reel to focus it, tap again to release
        r.addEventListener("click", () => (r.classList.contains("is-active") ? unfocus() : focus(r)));
      }
    });
  }

  // ---------------------------------------------------------- Portfolio
  const grid = $(".grid");
  if (grid) {
    const placeholders = () => {
      grid.innerHTML = Array.from({ length: 12 }, () =>
        `<a class="tile ph" href="${C.instagramUrl}" target="_blank" rel="noopener">@mrkus_tattoo</a>`).join("");
    };
    if (!C.instagramFeedUrl) placeholders();
    else {
      fetch(C.instagramFeedUrl)
        .then(r => r.json())
        .then(data => {
          const posts = Array.isArray(data) ? data : data.posts || [];
          grid.innerHTML = posts.map(p => {
            const img = p.sizes?.medium?.mediaUrl || p.thumbnailUrl || p.mediaUrl;
            const isVid = p.mediaType === "VIDEO";
            const alt = (p.prunedCaption || p.caption || "Tattoo by mrkus").replace(/"/g, "&quot;").slice(0, 120);
            return `<a class="tile" href="${p.permalink}" target="_blank" rel="noopener">
              <img src="${img}" alt="${alt}" loading="lazy">
              ${isVid ? '<span class="badge">Reel</span>' : p.mediaType === "CAROUSEL_ALBUM" ? '<span class="badge">Album</span>' : ""}
            </a>`;
          }).join("");
        })
        .catch(placeholders);
    }
  }

  // ---------------------------------------------------------- Booking
  const cal = $(".cal");
  if (cal) {
    const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const maxDate = new Date(today.getFullYear(), today.getMonth() + C.maxMonthsAhead + 1, 0);
    let view = new Date(today.getFullYear(), today.getMonth(), 1);
    let picked = { date: null, time: null };

    const gridEl = $(".cal-grid"), title = $(".cal-top h2");
    const prev = $(".cal-prev"), next = $(".cal-next");
    const slotsWrap = $(".slots-wrap"), form = $(".form"), summary = $(".summary");
    const isWeekend = d => d.getDay() === 0 || d.getDay() === 6;
    const fmt = d => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

    function renderMonth() {
      title.textContent = `${MONTHS[view.getMonth()]} ${view.getFullYear()}`;
      prev.disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
      next.disabled = new Date(view.getFullYear(), view.getMonth() + 1, 1) > maxDate;

      const heads = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
        .map((d, i) => `<div class="cal-dow${i > 4 ? " we" : ""}">${d}</div>`).join("");
      const offset = (view.getDay() + 6) % 7; // Monday first
      const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      let cells = "";
      for (let i = 0; i < offset; i++) cells += `<button class="day empty" disabled></button>`;
      for (let n = 1; n <= days; n++) {
        const d = new Date(view.getFullYear(), view.getMonth(), n);
        const cls = ["day"];
        if (isWeekend(d)) cls.push("weekend");
        if (+d === +today) cls.push("today");
        if (picked.date && +d === +picked.date) cls.push("selected");
        const off = d < today || d > maxDate;
        cells += `<button class="${cls.join(" ")}" data-d="${+d}" ${off ? "disabled" : ""}>${n}</button>`;
      }
      gridEl.innerHTML = heads + cells;
    }

    function renderSlots() {
      if (!picked.date) {
        slotsWrap.innerHTML = `<p class="hint">Pick a day in the calendar to choose your session.</p>`;
        return;
      }
      const we = isWeekend(picked.date);
      let html = `<h3>${fmt(picked.date)}</h3>`;
      if (we) html += `<div class="notice"><strong>Weekend request.</strong> Saturdays and Sundays are by approval only — I'll confirm or suggest another time.</div>`;
      html += `<div class="slots${we ? " weekend" : ""}">`;
      C.sessions.forEach(({ name, time }) => {
        html += `<button class="slot${picked.time === name ? " selected" : ""}" data-t="${name}">${name}<small>${time}</small></button>`;
      });
      slotsWrap.innerHTML = html + "</div>";
    }

    function renderSummary() {
      const ok = picked.date && picked.time;
      form.hidden = !ok;
      if (!ok) return;
      const we = isWeekend(picked.date);
      summary.classList.toggle("we", we);
      summary.innerHTML = `${fmt(picked.date)}, <strong>${picked.time.toLowerCase()}</strong> (${C.sessions.find(s => s.name === picked.time).time}) — ${
        we ? "<strong>needs approval</strong>" : "confirmed on submit"}`;
      $(".form button[type=submit]").textContent = we ? "Send request" : "Book appointment";
    }

    prev.onclick = () => { view.setMonth(view.getMonth() - 1); renderMonth(); };
    next.onclick = () => { view.setMonth(view.getMonth() + 1); renderMonth(); };
    gridEl.onclick = e => {
      const b = e.target.closest(".day:not(:disabled)");
      if (!b) return;
      picked = { date: new Date(+b.dataset.d), time: null };
      renderMonth(); renderSlots(); renderSummary();
    };
    slotsWrap.onclick = e => {
      const b = e.target.closest(".slot");
      if (!b) return;
      picked.time = b.dataset.t;
      renderSlots(); renderSummary();
      form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };

    form.onsubmit = async e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const we = isWeekend(picked.date);
      data.date = fmt(picked.date);
      data.session = `${picked.time} (${C.sessions.find(s => s.name === picked.time).time})`;
      data.type = we ? "Weekend REQUEST (needs approval)" : "Weekday booking";

      if (C.bookingEndpoint) {
        const res = await fetch(C.bookingEndpoint, {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        }).catch(() => null);
        if (!res || !res.ok) { alert("Something went wrong — please DM me on Instagram."); return; }
      } else {
        const body = Object.entries(data).map(([k, v]) => `${k}: ${v}`).join("\n");
        location.href = `mailto:${C.bookingEmail}?subject=${encodeURIComponent(`Tattoo ${we ? "request" : "booking"} – ${data.date}, ${data.session}`)}&body=${encodeURIComponent(body)}`;
      }
      form.outerHTML = `<div class="success"><h3>${we ? "Request sent" : "You're booked"}</h3>
        <p class="hint">${we ? "I'll get back to you to confirm the weekend slot." : "You'll get a confirmation by email shortly."}</p></div>`;
    };

    renderMonth(); renderSlots(); renderSummary();
  }
})();
