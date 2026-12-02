/**
 * Pengelola HUD, Dialog NPC (dengan efek mesin ketik), Panel Informasi Diri,
 * Peta Teleport, Ringkasan CV, Kustomisasi Avatar, dan Emotes.
 */
window.PixelUI = (function () {
  const DATA = window.PROFILE_DATA;

  const els = {};
  let currentNpc = null;
  let dialogueIdx = 0;
  let typeTimer = null;
  let toastTimer = null;
  let celebratedAll = false;
  let liveGithubRepos = null;
  let githubFetched = false;

  const REPO_COLORS = ["#22c55e", "#f59e0b", "#38bdf8", "#a855f7", "#ec4899", "#14b8a6"];

  function formatRepoDate(isoStr) {
    if (!isoStr) return "2026";
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return "2026";
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function fetchLatestGithubRepos() {
    const user = DATA.projects && DATA.projects.githubUsername;
    if (!user || githubFetched) return;
    githubFetched = true;
    fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=6`)
      .then((res) => (res.ok ? res.json() : null))
      .then((repos) => {
        if (!Array.isArray(repos) || !repos.length) return;
        const fallbackMap = new Map((DATA.projects.items || []).map((it) => [it.title.toLowerCase(), it]));
        liveGithubRepos = repos.slice(0, 6).map((r, idx) => {
          const fb = fallbackMap.get(String(r.name || "").toLowerCase());
          const lang = r.language || (fb && fb.tech && fb.tech[0]) || "Repository";
          const tech = [];
          if (r.language) tech.push(r.language);
          if (Array.isArray(r.topics) && r.topics.length) {
            r.topics.slice(0, 3).forEach((t) => { if (!tech.includes(t)) tech.push(t); });
          } else if (fb && fb.tech) {
            fb.tech.forEach((t) => { if (!tech.includes(t)) tech.push(t); });
          }
          if (!tech.length) tech.push("GitHub");
          return {
            title: r.name,
            year: formatRepoDate(r.updated_at),
            tag: lang,
            color: REPO_COLORS[idx % REPO_COLORS.length],
            summary: r.description || (fb ? fb.summary : `Repositori GitHub @${user} (${r.name}) yang diperbarui pada ${formatRepoDate(r.updated_at)}.`),
            tech: tech.slice(0, 4),
            demoUrl: r.homepage && r.homepage.trim() ? r.homepage.trim() : "#",
            repoUrl: r.html_url
          };
        });
        // Jika modal Projects sedang terbuka, langsung segarkan isinya!
        if (currentNpc && currentNpc.id === "projects" && !els.npcModal.classList.contains("hidden")) {
          els.npcBody.innerHTML = renderNpcBody("projects");
        }
      })
      .catch(() => { /* Gunakan data fallback dari profile-data.js */ });
  }

  const HOBBY_ICONS = {
    gamepad: `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="5" width="12" height="7" fill="#181624"/><rect x="3" y="6" width="10" height="5" fill="#475569"/><rect x="5" y="7" width="1" height="3" fill="#ffffff"/><rect x="4" y="8" width="3" height="1" fill="#ffffff"/><rect x="10" y="7" width="1" height="1" fill="#ef4444"/><rect x="11" y="9" width="1" height="1" fill="#22c55e"/></svg>`,
    network: `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="5" y="2" width="6" height="1" fill="#fde047"/><rect x="6" y="4" width="4" height="1" fill="#67e8f9"/><rect x="7" y="6" width="2" height="3" fill="#cbd5e1"/><rect x="2" y="9" width="12" height="5" fill="#181624"/><rect x="3" y="10" width="10" height="3" fill="#334155"/><rect x="4" y="11" width="2" height="1" fill="#4ade80"/><rect x="7" y="11" width="2" height="1" fill="#38bdf8"/><rect x="10" y="11" width="2" height="1" fill="#facc15"/></svg>`,
    music: `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="6" y="2" width="7" height="2" fill="#f472b6"/><rect x="6" y="4" width="2" height="7" fill="#f472b6"/><rect x="11" y="4" width="2" height="6" fill="#f472b6"/><rect x="3" y="10" width="4" height="3" fill="#fde047"/><rect x="9" y="9" width="4" height="3" fill="#fde047"/></svg>`,
    coffee: `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="5" y="2" width="1" height="2" fill="#e2e8f0"/><rect x="8" y="1" width="1" height="3" fill="#e2e8f0"/><rect x="3" y="5" width="8" height="8" fill="#ffffff"/><rect x="11" y="6" width="2" height="5" fill="#ffffff"/><rect x="4" y="6" width="6" height="2" fill="#92400e"/><rect x="2" y="13" width="10" height="2" fill="#cbd5e1"/></svg>`,
    palette: `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="3" width="10" height="10" fill="#deb887"/><rect x="5" y="5" width="2" height="2" fill="#ef4444"/><rect x="9" y="5" width="2" height="2" fill="#3b82f6"/><rect x="5" y="9" width="2" height="2" fill="#22c55e"/><rect x="9" y="9" width="2" height="2" fill="#facc15"/></svg>`
  };

  const SOUND_ON_SVG = `<svg class="px-ico-sm" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="6" width="3" height="4" fill="#f8fafc"/><rect x="5" y="4" width="2" height="8" fill="#cbd5e1"/><rect x="7" y="3" width="2" height="10" fill="#f8fafc"/><rect x="11" y="5" width="1" height="6" fill="#4ade80"/><rect x="13" y="3" width="1" height="10" fill="#4ade80"/></svg>`;
  const SOUND_OFF_SVG = `<svg class="px-ico-sm" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="6" width="3" height="4" fill="#94a3b8"/><rect x="5" y="4" width="2" height="8" fill="#64748b"/><rect x="7" y="3" width="2" height="10" fill="#94a3b8"/><rect x="11" y="5" width="1" height="1" fill="#ef4444"/><rect x="14" y="5" width="1" height="1" fill="#ef4444"/><rect x="12" y="6" width="2" height="2" fill="#ef4444"/><rect x="11" y="8" width="1" height="1" fill="#ef4444"/><rect x="14" y="8" width="1" height="1" fill="#ef4444"/></svg>`;

  const TIME_SVGS = {
    day: `<svg class="px-ico-sm" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="6" y="4" width="4" height="8" fill="#facc15"/><rect x="4" y="6" width="8" height="4" fill="#facc15"/><rect x="5" y="5" width="6" height="6" fill="#fef08a"/><rect x="7" y="1" width="2" height="2" fill="#facc15"/><rect x="7" y="13" width="2" height="2" fill="#facc15"/><rect x="1" y="7" width="2" height="2" fill="#facc15"/><rect x="13" y="7" width="2" height="2" fill="#facc15"/></svg>`,
    sunset: `<svg class="px-ico-sm" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="6" width="8" height="5" fill="#fb923c"/><rect x="5" y="5" width="6" height="4" fill="#fde047"/><rect x="1" y="11" width="14" height="3" fill="#c2410c"/><rect x="3" y="12" width="10" height="1" fill="#fbbf24"/></svg>`,
    night: `<svg class="px-ico-sm" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="5" y="2" width="5" height="2" fill="#fef08a"/><rect x="3" y="4" width="4" height="8" fill="#fef08a"/><rect x="5" y="12" width="6" height="2" fill="#fef08a"/><rect x="9" y="10" width="3" height="2" fill="#fef08a"/><rect x="11" y="3" width="2" height="2" fill="#ffffff"/><rect x="12" y="7" width="1" height="1" fill="#ffffff"/></svg>`
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg, duration = 2800) {
    clearTimeout(toastTimer);
    els.toast.textContent = msg;
    els.toast.classList.remove("hidden");
    toastTimer = setTimeout(() => {
      els.toast.classList.add("hidden");
    }, duration);
  }

  function formatDialogue(text) {
    const visitor = window.PixelWorld && window.PixelWorld.getPlayerName
      ? window.PixelWorld.getPlayerName()
      : (DATA.playerDefaultName || "Tamu");
    return String(text || "").replace(/\{name\}/g, visitor);
  }

  function startTypewriter(text) {
    const resolved = formatDialogue(text);
    clearInterval(typeTimer);
    els.dialogueText.textContent = "";
    let i = 0;
    typeTimer = setInterval(() => {
      i++;
      els.dialogueText.textContent = resolved.slice(0, i);
      if (i % 4 === 0) window.PixelAudio.blip((i % 5) - 2);
      if (i >= resolved.length) {
        clearInterval(typeTimer);
      }
    }, 18);
  }

  // --- Render isi panel sesuai NPC yang diajak ngobrol ---
  function renderNpcBody(npcId) {
    if (npcId === "about") {
      const a = DATA.about;
      return `
        <div class="bio-hero">
          <div class="bio-top-row">
            <div>
              <h3 class="bio-name">${escapeHtml(a.fullName)}</h3>
              <div class="bio-role">${escapeHtml(a.role)} | ${escapeHtml(a.location)}</div>
            </div>
            <span class="avail-badge">● ${escapeHtml(a.availability)}</span>
          </div>
          ${a.bio.map((p) => `<p class="bio-paragraph">${escapeHtml(p)}</p>`).join("")}
          <blockquote class="bio-quote">${escapeHtml(a.avatarQuote)}</blockquote>
        </div>
        <h4 class="info-section-title">[*] STATUS KARAKTER</h4>
        <div class="stats-grid">
          ${a.stats.map((s) => `
            <div class="stat-card">
              <div class="stat-card-value">${escapeHtml(s.value)}</div>
              <div class="stat-card-label">${escapeHtml(s.label)}</div>
            </div>
          `).join("")}
        </div>
      `;
    }

    if (npcId === "skills") {
      const sk = DATA.skills;
      return `
        <div class="skills-grid">
          ${sk.categories.map((cat) => {
            const tier = cat.tier === "learning" ? "learning" : "pro";
            const badgeText = cat.badgeLabel || (tier === "learning" ? "PROSES BELAJAR" : "SEDANG DIDALAMI");
            return `
            <div class="skill-cat-card">
              <div class="skill-cat-head">
                <h4 class="info-section-title">${escapeHtml(cat.name)}</h4>
                <span class="tier-pill ${tier}">${badgeText}</span>
              </div>
              ${cat.items.map((item) => {
                const filledCount = Math.max(1, Math.min(10, Math.round(item.level / 10)));
                let segs = "";
                for (let s = 0; s < 10; s++) {
                  const isFilled = s < filledCount;
                  const isHigh = s >= 7;
                  segs += `<span class="pixel-seg ${isFilled ? "filled " + tier + (isHigh && tier === "pro" ? " high" : "") : ""}"></span>`;
                }
                return `
                <div class="skill-row">
                  <div class="skill-meta">
                    <span>${escapeHtml(item.name)}</span>
                    <span class="skill-rank ${tier}">${escapeHtml(item.rank)}</span>
                  </div>
                  <div class="pixel-bar-segments" aria-label="${item.level}%">${segs}</div>
                </div>
                `;
              }).join("")}
            </div>
          `;
          }).join("")}
        </div>
        <h4 class="info-section-title">★ TOPIK & KEAHLIAN PENDUKUNG</h4>
        <div class="tag-cloud">
          ${sk.badges.map((b) => `<span class="pixel-tag">${escapeHtml(b)}</span>`).join("")}
        </div>
      `;
    }

    if (npcId === "projects") {
      const pr = DATA.projects;
      const items = liveGithubRepos || pr.items;
      return `
        <div class="projects-grid">
          ${items.map((item) => `
            <article class="project-card">
              <div class="project-banner" style="background:${escapeHtml(item.color || "#f59e0b")}"></div>
              <div class="project-content">
                <div class="project-top">
                  <span class="project-tag">${escapeHtml(item.tag)}</span>
                  <span class="project-year">${escapeHtml(item.year)}</span>
                </div>
                <h3 class="project-title">${escapeHtml(item.title)}</h3>
                <p class="project-desc">${escapeHtml(item.summary)}</p>
                <div class="project-tech">
                  ${item.tech.map((t) => `<span>${escapeHtml(t)}</span>`).join("")}
                </div>
                <div class="project-links">
                  ${item.demoUrl && item.demoUrl !== "#" ? `<a class="proj-btn" href="${escapeHtml(item.demoUrl)}" target="_blank" rel="noopener">Lihat Demo ↗</a>` : `<a class="proj-btn" href="${escapeHtml(item.repoUrl)}" target="_blank" rel="noopener">Buka Repo ↗</a>`}
                  ${item.demoUrl && item.demoUrl !== "#" && item.repoUrl ? `<a class="proj-btn secondary" href="${escapeHtml(item.repoUrl)}" target="_blank" rel="noopener">Kode / Repo</a>` : ""}
                </div>
              </div>
            </article>
          `).join("")}
        </div>
      `;
    }

    if (npcId === "journey") {
      const j = DATA.journey;
      return `
        <div class="journey-split">
          <div>
            <h4 class="info-section-title">[+] AKTIVITAS & PENGALAMAN</h4>
            <div class="timeline-list">
              ${j.experience.map((e) => `
                <div class="timeline-card">
                  <div class="timeline-period">${escapeHtml(e.period)}</div>
                  <h4 class="timeline-title">${escapeHtml(e.role)}</h4>
                  <div class="timeline-org">${escapeHtml(e.org)}</div>
                  <p class="timeline-desc">${escapeHtml(e.details)}</p>
                </div>
              `).join("")}
            </div>
          </div>
          <div>
            <h4 class="info-section-title">[+] PENDIDIKAN & KULIAH</h4>
            <div class="timeline-list">
              ${j.education.map((ed) => `
                <div class="timeline-card edu">
                  <div class="timeline-period">${escapeHtml(ed.period)}</div>
                  <h4 class="timeline-title">${escapeHtml(ed.degree)}</h4>
                  <div class="timeline-org">${escapeHtml(ed.school)}</div>
                  <p class="timeline-desc">${escapeHtml(ed.details)}</p>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    }

    if (npcId === "hobbies") {
      const hb = DATA.hobbies;
      return `
        <div class="hobbies-grid">
          ${hb.items.map((item) => `
            <div class="hobby-card">
              <div class="hobby-emoji">${HOBBY_ICONS[item.icon] || "✨"}</div>
              <div>
                <h4>${escapeHtml(item.title)}</h4>
                <p>${escapeHtml(item.desc)}</p>
              </div>
            </div>
          `).join("")}
        </div>
        <div class="funfact-box">
          <h4 class="info-section-title">[!] FUN FACTS TENTANGKU</h4>
          <ul class="funfact-list">
            ${hb.funFacts.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
          </ul>
        </div>
      `;
    }

    if (npcId === "contact") {
      const ct = DATA.contact;
      return `
        <div class="contact-email-card">
          <div>
            <div class="email-address">EMAIL: ${escapeHtml(ct.email)}</div>
            <div class="email-note">${escapeHtml(ct.statusNote)}</div>
          </div>
          <button class="copy-btn" id="btn-copy-email">SALIN EMAIL</button>
        </div>

        <h4 class="info-section-title">[*] LINKEDIN & GITHUB</h4>
        <div class="socials-grid">
          ${ct.socials.map((s) => `
            <a class="social-card" href="${escapeHtml(s.url)}" target="_blank" rel="noopener">
              <div>
                <div class="social-name">${escapeHtml(s.name)}</div>
                <div class="social-handle">${escapeHtml(s.handle)}</div>
              </div>
              <span class="social-tag" style="background:${escapeHtml(s.color || "#334155")}">${escapeHtml(s.tag)}</span>
            </a>
          `).join("")}
        </div>

        <h4 class="info-section-title">[>] KIRIM PESAN CEPAT</h4>
        <form class="quick-msg-form" id="quick-msg-form">
          <input type="text" id="msg-sender" placeholder="Namamu..." required />
          <textarea id="msg-body" rows="3" placeholder="Tulis pesan singkat atau ajakan kolaborasi..." required></textarea>
          <button type="submit" class="copy-btn" style="align-self:flex-start">KIRIM LEWAT EMAIL >></button>
        </form>
      `;
    }
    return "";
  }

  function wireContactActions() {
    const copyBtn = document.getElementById("btn-copy-email");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        window.PixelAudio.click();
        const email = DATA.contact.email;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(email).then(() => {
            showToast("Email disalin: " + email);
          }).catch(() => {
            showToast("Email: " + email);
          });
        } else {
          showToast("Email: " + email);
        }
      });
    }

    const form = document.getElementById("quick-msg-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        window.PixelAudio.click();
        const name = document.getElementById("msg-sender").value.trim();
        const body = document.getElementById("msg-body").value.trim();
        const subject = encodeURIComponent(`Halo dari ${name} (via Pixel Portfolio)`);
        const content = encodeURIComponent(`Halo ${DATA.about.fullName},\n\n${body}\n\nSalam,\n${name}`);
        window.location.href = `mailto:${DATA.contact.email}?subject=${subject}&body=${content}`;
        showToast("Membuka aplikasi emailmu...");
      });
    }
  }

  function openNpcModal(npc) {
    closeUtilityModal(true);
    currentNpc = npc;
    dialogueIdx = 0;

    window.PixelWorld.setPaused(true);
    window.PixelAudio.openDialog();

    // Update progres NPC yang sudah dikunjungi
    const prog = window.PixelWorld.markVisited(npc.id);
    updateQuestProgress(prog);

    // Gambar potret chibi di header modal
    window.PixelSprites.drawPortrait(els.portraitCanvas, npc.preset);

    const stationMap = {
      about: "CAMPFIRE",
      skills: DATA.skills.stationLabel || "UPGRADES",
      projects: DATA.projects.stationLabel || "PROJECTS",
      journey: DATA.journey.stationLabel || "JOURNEY",
      hobbies: DATA.hobbies.stationLabel || "PETS",
      contact: DATA.contact.stationLabel || "CONTACT"
    };
    els.stationLabel.textContent = stationMap[npc.id] || "HUB";
    els.npcName.textContent = npc.name;
    els.npcSubtitle.textContent = npc.subtitle;
    els.npcBody.innerHTML = renderNpcBody(npc.id);
    els.npcBody.scrollTop = 0;

    if (npc.id === "contact") wireContactActions();

    startTypewriter(npc.dialogues[0] || "Halo!");
    els.npcModal.classList.remove("hidden");
  }

  function closeNpcModal(silent = false) {
    if (els.npcModal.classList.contains("hidden")) return;
    clearInterval(typeTimer);
    els.npcModal.classList.add("hidden");
    currentNpc = null;
    window.PixelWorld.setPaused(false);
    if (!silent) window.PixelAudio.closeDialog();
  }

  function updateQuestProgress(prog) {
    els.questCount.textContent = `${prog.count}/${prog.total}`;
    const visited = window.PixelWorld.getVisitedIds();
    visited.forEach((id) => {
      const dot = document.getElementById("dot-" + id);
      if (dot) dot.classList.add("done");
    });

    if (prog.isNew && prog.count < prog.total) {
      window.PixelAudio.discover();
      showToast(`✨ NPC baru ditemui! (${prog.count}/${prog.total})`);
    } else if (prog.count === prog.total && !celebratedAll) {
      celebratedAll = true;
      els.questBadge.classList.add("all-done");
      window.PixelAudio.fanfare();
      window.PixelWorld.spawnConfetti();
      showToast("🏆 Penjelajah Sejati! Semua 6/6 NPC telah diajak ngobrol!", 4200);
    }
  }

  // --- Utility Modal: Peta Teleport NPC ---
  function openTeleportModal() {
    closeNpcModal(true);
    window.PixelWorld.setPaused(true);
    window.PixelAudio.click();
    els.utilityTitle.textContent = "PETA ALUN-ALUN & TELEPORT NPC";

    const visited = window.PixelWorld.getVisitedIds();
    els.utilityBody.innerHTML = `
      <p class="bio-paragraph" style="margin-bottom:14px">
        Pilih salah satu penjaga stan di bawah untuk berjalan otomatis ke lokasinya atau langsung mengobrol!
      </p>
      <div class="teleport-grid">
        ${window.PixelWorld.NPCS.map((n) => `
          <div class="teleport-card">
            <div class="teleport-left">
              <canvas class="teleport-avatar" width="48" height="48" data-preset="${n.preset}"></canvas>
              <div>
                <div class="teleport-name">${escapeHtml(n.name)} ${visited.has(n.id) ? "[OK]" : "[!]"}</div>
                <div class="teleport-sub">${escapeHtml(n.subtitle)}</div>
              </div>
            </div>
            <div class="teleport-actions">
              <button class="mini-btn walk" data-go-walk="${n.id}">Jalan ke sini</button>
              <button class="mini-btn" data-go-now="${n.id}">Langsung Buka</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    els.utilityBody.querySelectorAll("canvas[data-preset]").forEach((cv) => {
      window.PixelSprites.drawPortrait(cv, cv.dataset.preset);
    });

    els.utilityBody.querySelectorAll("[data-go-walk]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.goWalk;
        closeUtilityModal(true);
        window.PixelAudio.click();
        window.PixelWorld.walkToNpc(id, false);
      });
    });

    els.utilityBody.querySelectorAll("[data-go-now]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.goNow;
        closeUtilityModal(true);
        window.PixelWorld.walkToNpc(id, true);
      });
    });

    els.utilityModal.classList.remove("hidden");
  }

  // --- Utility Modal: Ringkasan CV Lengkap (1 Layar Cepat Baca) ---
  function openSummaryModal() {
    closeNpcModal(true);
    window.PixelWorld.setPaused(true);
    window.PixelAudio.click();
    els.utilityTitle.textContent = `RINGKASAN PROFIL — ${DATA.about.fullName.toUpperCase()}`;

    els.utilityBody.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:20px">
        <section>
          <h4 class="info-section-title">[1] TENTANG SAYA</h4>
          ${renderNpcBody("about")}
        </section>
        <section>
          <h4 class="info-section-title">[2] SKILL & NETWORKING</h4>
          ${renderNpcBody("skills")}
        </section>
        <section>
          <h4 class="info-section-title">[3] PROYEK & LAB</h4>
          ${renderNpcBody("projects")}
        </section>
        <section>
          <h4 class="info-section-title">[4] KULIAH & PERJALANAN</h4>
          ${renderNpcBody("journey")}
        </section>
        <section>
          <h4 class="info-section-title">[5] KONTAK & SOSIAL MEDIA</h4>
          ${renderNpcBody("contact")}
        </section>
      </div>
    `;
    wireContactActions();
    els.utilityBody.scrollTop = 0;
    els.utilityModal.classList.remove("hidden");
  }

  // --- Utility Modal: Ganti Karakter Pemain ---
  function openAvatarModal() {
    closeNpcModal(true);
    window.PixelWorld.setPaused(true);
    window.PixelAudio.click();
    els.utilityTitle.textContent = "PILIH GAYA KARAKTERMU";

    const current = window.PixelWorld.getPlayerPreset();
    const currentName = window.PixelWorld.getPlayerName();
    const choices = [
      { key: "player_twin", name: "Twin-Tail Gold", desc: "Kuncir dua pirang cerah bergaya klasik" },
      { key: "player_pink", name: "Pastel Beanie", desc: "Rambut merah muda lembut dengan kupluk hangat" },
      { key: "player_hero", name: "Red Bandana", desc: "Ikat kepala merah keren siap berpetualang" },
      { key: "player_cap", name: "Explorer Cap", desc: "Topi biru kasual penjelajah alun-alun" }
    ];

    els.utilityBody.innerHTML = `
      <form id="rename-player-form" style="display:flex;gap:8px;margin-bottom:16px;align-items:center;flex-wrap:wrap">
        <input type="text" id="rename-player-input" class="welcome-input" style="flex:1;min-width:180px;padding:6px 10px;font-size:20px" maxlength="14" value="${escapeHtml(currentName)}" placeholder="Ubah namamu..." required />
        <button type="submit" class="copy-btn">SIMPAN NAMA</button>
      </form>
      <p class="bio-paragraph" style="margin-bottom:14px">Pilih tampilan karakter chibi yang kamu mainkan di peta:</p>
      <div class="avatar-grid">
        ${choices.map((ch) => `
          <button class="avatar-choice ${current === ch.key ? "active" : ""}" data-pick-avatar="${ch.key}">
            <canvas width="60" height="60" data-preset="${ch.key}"></canvas>
            <div>
              <div class="avatar-choice-title">${escapeHtml(ch.name)}</div>
              <div class="avatar-choice-sub">${escapeHtml(ch.desc)}</div>
            </div>
          </button>
        `).join("")}
      </div>
    `;

    const renameForm = document.getElementById("rename-player-form");
    if (renameForm) {
      renameForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = document.getElementById("rename-player-input").value.trim();
        if (!val) return;
        window.PixelWorld.setPlayerName(val);
        try { localStorage.setItem("addin_visitor_name", val); } catch (_) {}
        window.PixelAudio.discover();
        showToast("Nama diubah menjadi " + val + "!");
      });
    }

    els.utilityBody.querySelectorAll("canvas[data-preset]").forEach((cv) => {
      window.PixelSprites.drawPortrait(cv, cv.dataset.preset);
    });

    els.utilityBody.querySelectorAll("[data-pick-avatar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.pickAvatar;
        window.PixelWorld.setPlayerPreset(key);
        window.PixelAudio.discover();
        showToast("Karakter diubah ke " + btn.querySelector(".avatar-choice-title").textContent + "!");
        closeUtilityModal(true);
      });
    });

    els.utilityModal.classList.remove("hidden");
  }

  function closeUtilityModal(silent = false) {
    if (els.utilityModal.classList.contains("hidden")) return;
    els.utilityModal.classList.add("hidden");
    if (els.npcModal.classList.contains("hidden")) {
      window.PixelWorld.setPaused(false);
    }
    if (!silent) window.PixelAudio.closeDialog();
  }

  function openNoticeBoardModal() {
    closeNpcModal(true);
    window.PixelWorld.setPaused(true);
    window.PixelAudio.openDialog();
    const nb = DATA.noticeBoard || { title: "PAPAN PENGUMUMAN DESA", subtitle: "", items: [] };
    els.utilityTitle.textContent = nb.title;
    els.utilityBody.innerHTML = `
      ${nb.subtitle ? `<p class="bio-paragraph" style="margin-bottom:14px">${escapeHtml(nb.subtitle)}</p>` : ""}
      <div class="notice-list">
        ${nb.items.map((it) => `
          <div class="notice-card">
            <div class="notice-check ${it.done ? "done" : ""}">${it.done ? "V" : "-"}</div>
            <div>
              <span class="notice-tag">${escapeHtml(it.tag)}</span>
              <h4 class="notice-title">${escapeHtml(it.title)}</h4>
              <p class="notice-note">${escapeHtml(it.note)}</p>
            </div>
          </div>
        `).join("")}
      </div>
    `;
    els.utilityBody.scrollTop = 0;
    els.utilityModal.classList.remove("hidden");
  }

  function handlePropInteract(propId) {
    if (propId === "notice_board") {
      openNoticeBoardModal();
      return;
    }
    if (propId === "mailbox") {
      const contactNpc = window.PixelWorld.NPCS.find((n) => n.id === "contact");
      if (contactNpc) {
        openNpcModal(contactNpc);
        setTimeout(() => {
          const sender = document.getElementById("msg-sender");
          if (sender) {
            sender.scrollIntoView({ behavior: "smooth", block: "center" });
            sender.focus();
          }
        }, 140);
      }
    }
  }

  function handleTimeChange(mode) {
    const iconEl = document.getElementById("time-mode-icon");
    if (iconEl && TIME_SVGS[mode]) {
      iconEl.innerHTML = TIME_SVGS[mode];
    }
  }

  function handleNearbyChange(target) {
    const hint = document.getElementById("hud-hint");
    if (target) {
      const labelSpan = els.nearbyBtn.querySelector("span");
      if (target.kind === "sit") {
        if (labelSpan) labelSpan.innerHTML = target.sitting ? "BERDIRI DARI BANGKU" : `DUDUK: <span id="nearby-npc-name">${escapeHtml(target.label)}</span>`;
      } else if (target.kind === "pet") {
        if (labelSpan) labelSpan.innerHTML = `ELUS: <span id="nearby-npc-name">${escapeHtml(target.label)}</span>`;
      } else if (target.kind === "prop") {
        if (labelSpan) labelSpan.innerHTML = `BUKA: <span id="nearby-npc-name">${escapeHtml(target.label)}</span>`;
      } else {
        if (labelSpan) labelSpan.innerHTML = `NGOBROL: <span id="nearby-npc-name">${escapeHtml(target.name)}</span>`;
      }
      els.nearbyBtn.classList.remove("hidden");
      if (hint) hint.style.opacity = "0";
    } else {
      els.nearbyBtn.classList.add("hidden");
      if (hint) hint.style.opacity = "1";
    }
  }

  function initWelcomeModal() {
    const welcomeModal = document.getElementById("welcome-modal");
    const welcomeForm = document.getElementById("welcome-form");
    const nameInput = document.getElementById("visitor-name-input");
    const errorEl = document.getElementById("welcome-error");
    const hostCanvas = document.getElementById("welcome-host-canvas");
    const optMusicOn = document.getElementById("opt-music-on");
    const optMusicOff = document.getElementById("opt-music-off");
    const trackWrap = document.getElementById("welcome-track-wrap");
    const trackSelect = document.getElementById("welcome-track-select");
    if (!welcomeModal || !welcomeForm || !nameInput) return;

    // Jeda pergerakan dunia sampai pengunjung mengisi nama
    window.PixelWorld.setPaused(true);

    let wantMusicOnEntry = true;
    const tracks = (DATA.music && DATA.music.tracks) || [];
    if (trackSelect && tracks.length) {
      trackSelect.innerHTML = tracks
        .map((t, i) => `<option value="${i}">♪ ${escapeHtml(t.title)} — ${escapeHtml(t.artist)}</option>`)
        .join("");
    }

    function setMusicChoice(on) {
      wantMusicOnEntry = on;
      if (optMusicOn) optMusicOn.classList.toggle("active", on);
      if (optMusicOff) optMusicOff.classList.toggle("active", !on);
      if (trackWrap) trackWrap.classList.toggle("hidden", !on);
    }

    if (optMusicOn) {
      optMusicOn.addEventListener("click", () => {
        window.PixelAudio.click();
        setMusicChoice(true);
      });
    }
    if (optMusicOff) {
      optMusicOff.addEventListener("click", () => {
        window.PixelAudio.click();
        setMusicChoice(false);
      });
    }

    if (hostCanvas) {
      window.PixelSprites.drawPortrait(hostCanvas, "host");
    }

    // Gambar 4 pratinjau karakter di layar selamat datang
    welcomeModal.querySelectorAll("canvas[data-preset]").forEach((cv) => {
      window.PixelSprites.drawPortrait(cv, cv.dataset.preset);
    });

    welcomeModal.querySelectorAll("[data-welcome-avatar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.PixelAudio.click();
        welcomeModal.querySelectorAll("[data-welcome-avatar]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        window.PixelWorld.setPlayerPreset(btn.dataset.welcomeAvatar);
      });
    });

    // Jika pernah berkunjung sebelumnya, isi otomatis sebagai saran (tetap bisa diganti)
    try {
      const saved = localStorage.getItem("addin_visitor_name");
      if (saved) nameInput.value = saved;
    } catch (_) {}

    setTimeout(() => nameInput.focus(), 60);

    welcomeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = nameInput.value.trim();
      if (!entered) {
        errorEl.classList.remove("hidden");
        nameInput.focus();
        return;
      }
      errorEl.classList.add("hidden");
      window.PixelWorld.setPlayerName(entered);
      try { localStorage.setItem("addin_visitor_name", entered); } catch (_) {}
      welcomeModal.classList.add("hidden");
      window.PixelWorld.setPaused(false);
      window.PixelAudio.discover();

      if (window.PixelMusic && tracks.length) {
        const pickedIdx = trackSelect ? Number(trackSelect.value) || 0 : 0;
        if (wantMusicOnEntry) {
          window.PixelMusic.playTrack(pickedIdx, true);
          showToast(`Selamat datang, ${entered}! Memutar: ${tracks[pickedIdx].title}`, 3400);
        } else {
          window.PixelMusic.playTrack(pickedIdx, false);
          showToast(`Selamat datang di desa, ${entered}! (Musik OFF)`, 3000);
        }
      } else {
        showToast(`Selamat datang di desa, ${entered}!`, 3200);
      }
    });
  }

  function initMusicHUD() {
    if (!window.PixelMusic) return;
    window.PixelMusic.preload();

    const btnMenu = document.getElementById("btn-music-menu");
    const panel = document.getElementById("music-panel");
    const btnClose = document.getElementById("btn-close-music");
    const btnPrev = document.getElementById("btn-music-prev");
    const btnToggle = document.getElementById("btn-music-toggle");
    const btnNext = document.getElementById("btn-music-next");
    const volSlider = document.getElementById("music-volume-slider");
    const volVal = document.getElementById("music-volume-val");
    const nowState = document.getElementById("music-now-state");
    const nowTitle = document.getElementById("music-now-title");
    const nowArtist = document.getElementById("music-now-artist");
    const playlistEl = document.getElementById("music-playlist");

    if (!btnMenu || !panel) return;

    btnMenu.addEventListener("click", () => {
      window.PixelAudio.click();
      panel.classList.toggle("hidden");
    });

    if (btnClose) {
      btnClose.addEventListener("click", () => {
        window.PixelAudio.click();
        panel.classList.add("hidden");
      });
    }

    if (btnToggle) btnToggle.addEventListener("click", () => { window.PixelAudio.click(); window.PixelMusic.toggle(); });
    if (btnPrev) btnPrev.addEventListener("click", () => { window.PixelAudio.click(); window.PixelMusic.prev(true); });
    if (btnNext) btnNext.addEventListener("click", () => { window.PixelAudio.click(); window.PixelMusic.next(true); });
    if (volSlider) {
      volSlider.addEventListener("input", () => {
        window.PixelMusic.setVolume(volSlider.value);
      });
    }

    window.PixelMusic.onChange((st) => {
      btnMenu.classList.toggle("playing", st.isPlaying);
      if (btnToggle) btnToggle.textContent = st.isPlaying ? "❚❚ JEDA" : "▶ PUTAR";
      if (nowState) nowState.textContent = st.isPlaying ? "♪ SEDANG DIPUTAR" : "DIAM (OFF)";
      if (st.currentTrack) {
        if (nowTitle) nowTitle.textContent = st.currentTrack.title;
        if (nowArtist) nowArtist.textContent = st.currentTrack.artist;
      }
      if (volSlider) volSlider.value = st.volume;
      if (volVal) volVal.textContent = `${st.volume}%`;

      if (playlistEl) {
        playlistEl.innerHTML = st.tracks.map((t, idx) => `
          <button type="button" class="music-track-item ${idx === st.currentIndex ? "active" : ""}" data-track-idx="${idx}">
            <span>${idx === st.currentIndex && st.isPlaying ? "♪ " : `${idx + 1}. `}${escapeHtml(t.title)}</span>
            <a class="yt-link" href="https://youtu.be/${encodeURIComponent(t.id)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">YT↗</a>
          </button>
        `).join("");
        playlistEl.querySelectorAll("[data-track-idx]").forEach((itemBtn) => {
          itemBtn.addEventListener("click", () => {
            window.PixelAudio.click();
            window.PixelMusic.playTrack(Number(itemBtn.dataset.trackIdx), true);
          });
        });
      }
    });
  }

  function init() {
    document.title = DATA.siteTitle || "Pixel Interactive Portfolio";

    els.toast = document.getElementById("pixel-toast");
    els.questBadge = document.getElementById("btn-quest-map");
    els.questCount = document.getElementById("quest-count");
    els.nearbyBtn = document.getElementById("btn-nearby-talk");
    els.nearbyName = document.getElementById("nearby-npc-name");
    els.npcModal = document.getElementById("npc-modal");
    els.portraitCanvas = document.getElementById("npc-portrait-canvas");
    els.stationLabel = document.getElementById("modal-station-label");
    els.npcName = document.getElementById("modal-npc-name");
    els.npcSubtitle = document.getElementById("modal-npc-subtitle");
    els.dialogueText = document.getElementById("dialogue-text");
    els.npcBody = document.getElementById("npc-modal-body");
    els.utilityModal = document.getElementById("utility-modal");
    els.utilityTitle = document.getElementById("utility-modal-title");
    els.utilityBody = document.getElementById("utility-modal-body");

    // Isi stat kiri bawah dari profile-data.js
    const coinText = [DATA.coinStat || "PING 1ms", DATA.coinLabel || ""].filter(Boolean).join(" ");
    document.getElementById("hud-coin-val").textContent = coinText;
    document.getElementById("hud-level-val").textContent = DATA.levelStat || "MHS";

    // Tutup petunjuk atas
    document.getElementById("btn-close-hint").addEventListener("click", () => {
      document.getElementById("hud-hint").classList.add("hidden");
      window.PixelAudio.click();
    });

    // Sidebar tombol kiri -> jalan menuju NPC & langsung ngobrol saat tiba
    document.querySelectorAll(".side-btn[data-npc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.PixelAudio.click();
        closeNpcModal(true);
        closeUtilityModal(true);
        const id = btn.dataset.npc;
        window.PixelWorld.walkToNpc(id, false);
        showToast("Berjalan menuju " + btn.title + "...");
      });
    });

    // Tombol Ngobrol / Duduk saat dekat NPC atau Bangku
    els.nearbyBtn.addEventListener("click", () => {
      window.PixelWorld.interactNearby();
    });

    // Tombol HUD kanan & bawah
    els.questBadge.addEventListener("click", openTeleportModal);
    document.getElementById("btn-open-map").addEventListener("click", openTeleportModal);
    document.getElementById("btn-open-cv").addEventListener("click", openSummaryModal);
    document.getElementById("btn-open-avatar").addEventListener("click", openAvatarModal);

    // Toggle Waktu Desa (Siang / Sore / Malam)
    const btnTime = document.getElementById("btn-time-mode");
    if (btnTime) {
      btnTime.addEventListener("click", () => {
        window.PixelAudio.click();
        const nextMode = window.PixelWorld.cycleTimeMode();
        const labels = {
          day: "Waktu Desa: Siang Cerah",
          sunset: "Waktu Desa: Senja Hangat",
          night: "Waktu Desa: Malam Berkunang-kunang"
        };
        showToast(labels[nextMode] || nextMode, 2000);
      });
    }

    // Toggle Suara 8-bit
    document.getElementById("btn-sound").addEventListener("click", () => {
      const on = window.PixelAudio.toggle();
      document.getElementById("sound-icon").innerHTML = on ? SOUND_ON_SVG : SOUND_OFF_SVG;
      showToast(on ? "SUARA 8-BIT AKTIF" : "SUARA DIMATIKAN", 1600);
    });

    // Emotes tray
    const emoteTray = document.getElementById("emote-tray");
    document.getElementById("btn-emotes").addEventListener("click", () => {
      window.PixelAudio.click();
      emoteTray.classList.toggle("hidden");
    });

    document.querySelectorAll(".emote-pick").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.PixelWorld.triggerEmote(btn.dataset.emote);
        emoteTray.classList.add("hidden");
      });
    });

    // Kontrol dialog modal NPC
    document.getElementById("btn-close-npc-modal").addEventListener("click", () => closeNpcModal());
    els.npcModal.addEventListener("click", (e) => {
      if (e.target === els.npcModal) closeNpcModal();
    });

    document.getElementById("btn-next-dialogue").addEventListener("click", () => {
      if (!currentNpc || !currentNpc.dialogues.length) return;
      dialogueIdx = (dialogueIdx + 1) % currentNpc.dialogues.length;
      startTypewriter(currentNpc.dialogues[dialogueIdx]);
    });

    document.getElementById("btn-prev-npc").addEventListener("click", () => {
      if (!currentNpc) return;
      const list = window.PixelWorld.NPCS;
      const idx = list.findIndex((n) => n.id === currentNpc.id);
      const prev = list[(idx - 1 + list.length) % list.length];
      window.PixelWorld.walkToNpc(prev.id, true);
    });

    document.getElementById("btn-next-npc").addEventListener("click", () => {
      if (!currentNpc) return;
      const list = window.PixelWorld.NPCS;
      const idx = list.findIndex((n) => n.id === currentNpc.id);
      const next = list[(idx + 1) % list.length];
      window.PixelWorld.walkToNpc(next.id, true);
    });

    // Tutup Utility Modal
    document.getElementById("btn-close-utility-modal").addEventListener("click", () => closeUtilityModal());
    els.utilityModal.addEventListener("click", (e) => {
      if (e.target === els.utilityModal) closeUtilityModal();
    });

    // Tombol ESC menutup semua modal (kecuali layar isi nama awal)
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const wm = document.getElementById("welcome-modal");
        if (wm && !wm.classList.contains("hidden")) return;
        closeNpcModal();
        closeUtilityModal();
        emoteTray.classList.add("hidden");
      }
    });

    initWelcomeModal();
    initMusicHUD();
    fetchLatestGithubRepos();

    // Mobile D-pad
    document.querySelectorAll(".dpad-btn").forEach((btn) => {
      const dir = btn.dataset.dir;
      const down = (e) => { e.preventDefault(); window.PixelWorld.setVirtualKey(dir, true); };
      const up = (e) => { e.preventDefault(); window.PixelWorld.setVirtualKey(dir, false); };
      btn.addEventListener("pointerdown", down);
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointerleave", up);
      btn.addEventListener("pointercancel", up);
    });
  }

  return {
    init,
    openNpcModal,
    handleNearbyChange,
    handlePropInteract,
    handleTimeChange,
    showToast
  };
})();
