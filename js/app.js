/**
 * Core Application Orchestrator
 * Mounts UI components, handles project filtering, blog loading,
 * markdown modal reading, theme persistence, and notifications.
 */
class PortfolioApp {
  constructor() {
    this.currentTheme = localStorage.getItem("terminal_theme") || "dark";
    this.activeProjectFilter = "all";
    this.activeBlogTag = "all";
    this.blogSearchQuery = "";
    this.embeddedPostsCache = {};

    this.init();
  }

  init() {
    this.initSystemThemeListener();
    this.setTheme(this.currentTheme);
    this.renderHeaderAndHero();
    this.renderExperience();
    this.renderProjects();
    this.renderResearchAndHonors();
    this.renderSkills();
    this.renderBlog();
    this.initNavigation();
    this.initArticleModal();
    this.initPortfolioRag();
    this.initToast();
    this.initAnalytics();
  }

  syncAnalyticsOptOut() {
    try {
      const params = new URLSearchParams(window.location.search);
      const flag = params.get("notrack");
      if (flag === "1") {
        localStorage.setItem("skk_ignore_analytics", "1");
      } else if (flag === "0") {
        localStorage.removeItem("skk_ignore_analytics");
      }
      return localStorage.getItem("skk_ignore_analytics") === "1";
    } catch {
      return false;
    }
  }

  shouldTrackAnalytics() {
    const isProdHost = window.location.hostname === "santoshkkashyap25.github.io";
    return isProdHost && !this.syncAnalyticsOptOut();
  }

  getOrCreateVisitorId() {
    try {
      let visitorId = localStorage.getItem("skk_visitor_id") || "";
      if (!visitorId && typeof crypto !== "undefined" && crypto.randomUUID) {
        visitorId = crypto.randomUUID();
        localStorage.setItem("skk_visitor_id", visitorId);
      }
      return visitorId;
    } catch {
      return "";
    }
  }

  initAnalytics() {
    const apiUrl = "https://santosh25.vercel.app/api/views";
    try {
      const optedOut = this.syncAnalyticsOptOut();
      const counterPill = document.getElementById("footer-visitor-counter");
      if (counterPill && optedOut) {
        counterPill.title = "Analytics tracking paused on this browser";
      }

      const sessionKey = "skk_viewed_gh_page";
      let alreadyViewed = false;
      try {
        alreadyViewed = sessionStorage.getItem(sessionKey) === "1";
      } catch {}

      if (this.shouldTrackAnalytics() && !alreadyViewed) {
        const visitorId = this.getOrCreateVisitorId();
        fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: "github-page", visitorId }),
        })
          .then((res) => {
            if (res.ok) {
              try { sessionStorage.setItem(sessionKey, "1"); } catch {}
            }
            this.fetchGlobalStats(apiUrl);
          })
          .catch(() => {
            this.fetchGlobalStats(apiUrl);
          });
      } else {
        this.fetchGlobalStats(apiUrl);
      }
    } catch {
      this.fetchGlobalStats(apiUrl);
    }
  }

  fetchGlobalStats(apiUrl) {
    try {
      const baseUrl = apiUrl || "https://santosh25.vercel.app/api/views";
      const url = `${baseUrl}?site=github`;
      fetch(url)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data) return;
          const visitorEl = document.getElementById("footer-visitor-count");
          const viewEl = document.getElementById("footer-view-count");
          if (visitorEl && typeof data.totalVisitors === "number") {
            visitorEl.textContent = `${data.totalVisitors.toLocaleString()} unique visitors`;
          }
          if (viewEl && typeof data.totalViews === "number") {
            viewEl.textContent = `${data.totalViews.toLocaleString()} views`;
          }
        })
        .catch(() => {});
    } catch {}
  }

  initSystemThemeListener() {
    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
        if (this.currentTheme === "system") {
          document.documentElement.setAttribute("data-theme", e.matches ? "dark" : "light");
        }
      });
    }
  }

  setTheme(themeName) {
    this.currentTheme = themeName;
    localStorage.setItem("terminal_theme", themeName);

    if (themeName === "system") {
      const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.setAttribute("data-theme", prefersDark ? "dark" : "light");
    } else {
      document.documentElement.setAttribute("data-theme", themeName);
    }

    const themeSelect = document.getElementById("theme-selector");
    if (themeSelect) {
      themeSelect.value = themeName;
    }
  }

  renderHeaderAndHero() {
    const nameEls = document.querySelectorAll(".bind-name");
    nameEls.forEach(el => el.textContent = SITE_CONFIG.profile.name);

    const roleEls = document.querySelectorAll(".bind-role");
    roleEls.forEach(el => el.textContent = SITE_CONFIG.profile.role);

    const bioEls = document.querySelectorAll(".bind-bio");
    bioEls.forEach(el => el.textContent = SITE_CONFIG.profile.bio);
  }

  renderExperience() {
    const container = document.getElementById("experience-container");
    if (!container || !SITE_CONFIG.experience) return;

    container.innerHTML = SITE_CONFIG.experience.map((exp, idx) => {
      const hasMeta = exp.period || exp.location;
      return `
        <div class="exp-card ${idx === 0 ? "exp-current" : ""}">
          <div class="exp-card-header">
            <div>
              <div class="exp-role-row font-mono">
                <h3 class="exp-role">${exp.role}</h3>
                ${exp.company ? `<span class="exp-company">@ ${exp.company}</span>` : ""}
                ${exp.type ? `<span class="exp-badge">${exp.type}</span>` : ""}
              </div>
              ${hasMeta ? `
                <div class="exp-meta-row font-mono">
                  ${exp.period ? `
                    <span class="exp-period">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 4px;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>${exp.period}
                    </span>
                  ` : ""}
                  ${exp.location ? `
                    <span class="exp-location">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -1px; margin-right: 4px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>${exp.location}
                    </span>
                  ` : ""}
                </div>
              ` : ""}
            </div>
          </div>

          <ul class="exp-highlights">
            ${exp.highlights.map(h => `<li><span class="bullet">›</span> <span>${h}</span></li>`).join("")}
          </ul>

          <div class="exp-stack">
            ${exp.stack.map(s => `<span class="tech-chip font-mono">${s}</span>`).join("")}
          </div>
        </div>
      `;
    }).join("");
  }

  renderResearchAndHonors() {
    const researchEl = document.getElementById("research-card-wrap");
    if (researchEl && SITE_CONFIG.research) {
      const res = SITE_CONFIG.research;
      researchEl.innerHTML = `
        <div class="research-card">
          <div class="research-header">
            <span class="proj-badge font-mono">${res.badge}</span>
            <span class="proj-category font-mono">${res.citation}</span>
          </div>
          <h3 class="research-title font-mono">
            <a href="${res.url || '#'}" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: none;">${res.title}</a>
          </h3>
          <p class="proj-desc">${res.summary}</p>
          <ul class="proj-highlights">
            ${res.highlights.map(h => `<li><span class="bullet">›</span> ${h}</li>`).join("")}
          </ul>
          <div class="proj-tech-stack">
            ${res.tags.map(t => `<span class="tech-chip font-mono">${t}</span>`).join("")}
          </div>
          ${res.url ? `
            <div class="proj-actions font-mono" style="margin-top: 1.25rem;">
              <a href="${res.url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="padding: 0.4rem 0.9rem; font-size: 0.82rem;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                </svg>
                <span>View on IEEE Xplore</span>
                <span class="ext-icon" style="color: var(--accent-primary);">↗</span>
              </a>
            </div>
          ` : ""}
        </div>
      `;
    }

    const eduHonorsEl = document.getElementById("education-honors-wrap");
    if (eduHonorsEl && SITE_CONFIG.education) {
      eduHonorsEl.innerHTML = `
        <div class="edu-col">
          <h3 class="edu-sec-title font-mono">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: -2px; margin-right: 6px;"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>Academic Degrees & Education
          </h3>
          <div class="edu-grid-two">
            ${SITE_CONFIG.education.map(edu => `
              <div class="edu-item">
                <div class="edu-header">
                  <span class="edu-degree font-mono font-bold">${edu.degree}</span>
                  <span class="edu-period font-mono">${edu.period}</span>
                </div>
                <div class="edu-institution">${edu.institution}</div>
                ${edu.grade ? `<div class="edu-grade font-mono">${edu.grade}</div>` : ""}
                <p class="edu-details">${edu.details}</p>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }
  }

  renderSkills() {
    const container = document.getElementById("skills-container");
    if (!container) return;

    container.innerHTML = SITE_CONFIG.skills.map(cat => `
      <div class="skill-row">
        <h3 class="skill-cat-label font-mono">${cat.category}</h3>
        <div class="skill-pills-wrap">
          ${cat.skills.map(s => `<span class="skill-pill">${typeof s === "string" ? s : s.name}</span>`).join("")}
        </div>
      </div>
    `).join("");
  }

  renderProjects() {
    const container = document.getElementById("projects-grid");
    if (!container) return;

    const filtered = this.activeProjectFilter === "all"
      ? SITE_CONFIG.projects
      : SITE_CONFIG.projects.filter(p => p.category === this.activeProjectFilter);

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state font-mono">No repositories found in category "${this.activeProjectFilter}".</div>`;
      return;
    }

    container.innerHTML = filtered.map(p => `
      <div class="project-card ${p.isFeatured ? "featured-project" : ""}">
        <h3 class="proj-title font-mono">
          <a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer">${p.title}</a>
        </h3>

        <p class="proj-desc">${p.shortDescription}</p>

        <ul class="proj-highlights">
          ${p.highlights.map(h => `<li><span class="bullet">›</span> ${h}</li>`).join("")}
        </ul>

        <div class="proj-tech-stack">
          ${p.technologies.map(t => `<span class="tech-chip font-mono">${t}</span>`).join("")}
        </div>

        <div class="proj-actions">
          <a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline font-mono">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
            </svg>
            <span>Source Code</span>
          </a>
          ${p.demoUrl ? `
            <a href="${p.demoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary font-mono">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
              </svg>
              <span>${p.demoLabel || "Live Demo"}</span>
            </a>
          ` : ""}
          ${p.writeupUrl ? `
            <a href="${p.writeupUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline font-mono" title="Read full architectural case study">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
              </svg>
              <span>Case Study</span>
            </a>
          ` : ""}
          ${p.pypiUrl ? `
            <a href="${p.pypiUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline font-mono" title="View PyPI Package">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
              </svg>
              <span>PyPI</span>
            </a>
          ` : ""}
        </div>
      </div>
    `).join("");
  }

  filterProjects(category, btnElement) {
    this.activeProjectFilter = category;
    const buttons = document.querySelectorAll(".proj-filter-btn");
    buttons.forEach(b => b.classList.remove("active"));
    if (btnElement) btnElement.classList.add("active");
    this.renderProjects();
  }

  renderBlog() {
    const container = document.getElementById("blog-grid");
    if (!container) return;

    let posts = SITE_CONFIG.blogPosts ? SITE_CONFIG.blogPosts.slice(0, 3) : [];

    if (this.blogSearchQuery) {
      const q = this.blogSearchQuery.toLowerCase();
      posts = posts.filter(p => 
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (this.activeBlogTag && this.activeBlogTag !== "all") {
      posts = posts.filter(p => p.tags.includes(this.activeBlogTag));
    }

    if (posts.length === 0) {
      container.innerHTML = `<div class="empty-state font-mono">No articles found.</div>`;
      return;
    }

    container.innerHTML = posts.map(post => `
      <article class="blog-card" onclick="window.app.openArticle('${post.slug}')">
        <div>
          <div class="blog-card-header font-mono">
            <span class="blog-category">${post.date || "2026"}</span>
            <span class="blog-read-time">${post.readTime || ""}</span>
          </div>
          <h3 class="blog-card-title">${post.title}</h3>
          <p class="blog-card-summary">${post.summary}</p>
        </div>
        <div class="blog-card-footer">
          <div class="blog-card-tags">
            ${post.tags.map(t => `<span class="blog-tag font-mono">${t}</span>`).join("")}
          </div>
          <span class="blog-read-link font-mono">
            Read Post <span class="arrow">→</span>
          </span>
        </div>
      </article>
    `).join("");
  }

  filterBlogByTag(tag, tagEl) {
    this.activeBlogTag = tag;
    const tagBtns = document.querySelectorAll(".blog-tag-filter");
    tagBtns.forEach(b => b.classList.remove("active"));
    if (tagEl) tagEl.classList.add("active");
    this.renderBlog();
  }

  searchBlog(query) {
    this.blogSearchQuery = query;
    this.renderBlog();
  }

  initNavigation() {
    // Smooth scrolling
    const links = document.querySelectorAll("a[href^='#']");
    links.forEach(l => {
      l.addEventListener("click", (e) => {
        const href = l.getAttribute("href");
        if (href && href.startsWith("#") && href.length > 1) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: "smooth" });
          }
        }
      });
    });

    // Mobile nav toggle
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const navMenu = document.getElementById("main-nav");
    if (toggleBtn && navMenu) {
      toggleBtn.addEventListener("click", () => {
        navMenu.classList.toggle("nav-open");
      });
      // Close on link click
      navMenu.querySelectorAll("a").forEach(a => {
        a.addEventListener("click", () => navMenu.classList.remove("nav-open"));
      });
    }

    // Scroll spy for active link indicator
    window.addEventListener("scroll", () => {
      const sections = document.querySelectorAll("section[id]");
      const scrollY = window.pageYOffset;

      sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 120;
        const sectionId = current.getAttribute("id");

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          document.querySelectorAll(`.nav-link[href="#${sectionId}"]`).forEach(link => {
            document.querySelectorAll(".nav-link").forEach(l => l.classList.remove("active"));
            link.classList.add("active");
          });
        }
      });
    });
  }

  scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  formatDate(dateStr) {
    if (!dateStr) return "2026";
    const match = dateStr.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/);
    if (match) {
      const year = match[1];
      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      const mIdx = parseInt(match[2], 10) - 1;
      if (mIdx >= 0 && mIdx < 12) {
        return `${monthNames[mIdx]} ${year}`;
      }
    }
    return dateStr;
  }

  async openArticle(slug) {
    const post = SITE_CONFIG.blogPosts.find(p => p.slug === slug);
    if (!post) return;

    const modal = document.getElementById("article-reader-modal");
    const bodyEl = document.getElementById("reader-body");
    const titleEl = document.getElementById("reader-title");
    const metaEl = document.getElementById("reader-meta");
    const progressBar = document.getElementById("reader-progress-bar");

    if (!modal || !bodyEl) return;

    modal.classList.add("active");
    document.body.style.overflow = "hidden";

    titleEl.textContent = post.title;
    const headerEl = document.getElementById("reader-meta-header");
    if (headerEl) headerEl.style.display = "block";
    if (metaEl) {
      metaEl.innerHTML = `
        <span>📅 ${this.formatDate(post.date)}</span>
        <span class="sep">•</span>
        <span>⏱️ ${post.readTime || "5 min read"}</span>
        <span class="sep">•</span>
        <span id="article-views-counter">👁️ Loading views...</span>
        <span class="sep">•</span>
        <a href="https://santosh25.vercel.app/writing/${post.slug}" target="_blank" rel="noopener noreferrer" class="md-link">Portfolio Version ↗</a>
        <span class="sep">•</span>
        <a href="https://substack.com/@skknotes" target="_blank" rel="noopener noreferrer" class="md-link">Substack ↗</a>
      `;
    }

    // Record & sync view count with Upstash Redis backend
    try {
      const articleSlug = `writing-${post.slug}`;
      const apiUrl = "https://santosh25.vercel.app/api/views";
      const sessionKey = `skk_viewed_${post.slug}`;
      let alreadyViewed = false;
      try {
        alreadyViewed = sessionStorage.getItem(sessionKey) === "1";
      } catch {}

      if (this.shouldTrackAnalytics() && !alreadyViewed) {
        const visitorId = this.getOrCreateVisitorId();
        fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: articleSlug, visitorId }),
        })
          .then((res) => {
            if (res.ok) {
              try { sessionStorage.setItem(sessionKey, "1"); } catch {}
            }
            return res.ok ? res.json() : null;
          })
          .then((stats) => {
            const counterEl = document.getElementById("article-views-counter");
            if (counterEl && stats) {
              const views = typeof stats.totalViews === "number" ? stats.totalViews : 1;
              const uniques = typeof stats.uniqueViews === "number" ? stats.uniqueViews : 1;
              counterEl.textContent = `👁️ ${views.toLocaleString()} views • 👥 ${uniques.toLocaleString()} unique`;
            }
          })
          .catch(() => {});
      } else {
        // Fetch current views without incrementing
        fetch(`${apiUrl}?site=github&slug=${encodeURIComponent(articleSlug)}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((stats) => {
            const counterEl = document.getElementById("article-views-counter");
            if (counterEl && stats) {
              const views = typeof stats.totalViews === "number" ? stats.totalViews : 0;
              const uniques = typeof stats.uniqueViews === "number" ? stats.uniqueViews : 0;
              counterEl.textContent = `👁️ ${views.toLocaleString()} views • 👥 ${uniques.toLocaleString()} unique`;
            }
          })
          .catch(() => {});
      }
    } catch {}

    bodyEl.innerHTML = `
      <div class="reader-loading font-mono">
        <span class="term-prompt">›</span> Loading article buffer: <code>${post.markdownFile}</code>...
      </div>
    `;

    try {
      let rawMarkdown = "";
      if (this.embeddedPostsCache[post.markdownFile]) {
        rawMarkdown = this.embeddedPostsCache[post.markdownFile];
      } else {
        const resp = await fetch(post.markdownFile);
        if (!resp.ok) throw new Error("Failed to fetch markdown file");
        rawMarkdown = await resp.text();
        this.embeddedPostsCache[post.markdownFile] = rawMarkdown;
      }

      bodyEl.innerHTML = MarkdownRenderer.render(rawMarkdown);
      
      // Initialize any Mermaid diagrams
      if (window.mermaid) {
        try {
          const isDark = document.documentElement.getAttribute("data-theme") !== "light";
          window.mermaid.initialize({
            startOnLoad: false,
            theme: isDark ? "dark" : "default",
            securityLevel: "loose",
            fontFamily: "var(--font-mono, monospace)"
          });
          const mermaidNodes = bodyEl.querySelectorAll(".mermaid");
          if (mermaidNodes.length > 0) {
            window.mermaid.run({ nodes: mermaidNodes });
          }
        } catch (mErr) {
          console.warn("Mermaid rendering warning:", mErr);
        }
      }
      
      // Reading progress tracker
      const scrollContainer = document.getElementById("reader-scroll-container");
      if (scrollContainer && progressBar) {
        scrollContainer.scrollTop = 0;
        scrollContainer.onscroll = () => {
          const totalHeight = scrollContainer.scrollHeight - scrollContainer.clientHeight;
          const progress = totalHeight > 0 ? (scrollContainer.scrollTop / totalHeight) * 100 : 0;
          progressBar.style.width = `${progress}%`;
        };
      }
    } catch (err) {
      console.warn("Could not fetch remote markdown directly (common on file:// protocol). Providing fallback viewer.", err);
      // Fallback content rendering
      bodyEl.innerHTML = MarkdownRenderer.render(`
# ${post.title}

---

> [!NOTE]
> ${post.summary}

### Key Architectural Takeaways:
- **Repository**: [View GitHub Repository](${SITE_CONFIG.profile.github})
- **Topic Focus**: ${post.tags.join(", ")}

*To view the full offline markdown file in your IDE or browser, open: \`${post.markdownFile}\`*
      `);
    }
  }

  closeArticle() {
    const modal = document.getElementById("article-reader-modal");
    if (modal) {
      modal.classList.remove("active");
      document.body.style.overflow = "";
    }
  }

  initArticleModal() {
    const modal = document.getElementById("article-reader-modal");
    const closeBtn = document.getElementById("reader-close-btn");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => this.closeArticle());
    }
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) this.closeArticle();
      });
    }
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.closeArticle();
    });
  }

  initPortfolioRag() {
    if (typeof PortfolioRAGUI !== "undefined") {
      window.portfolioRag = new PortfolioRAGUI();
    }
  }

  initToast() {
    this.toastEl = document.getElementById("site-toast");
  }

  showToast(message, duration = 2500) {
    if (!this.toastEl) return;
    this.toastEl.textContent = message;
    this.toastEl.classList.add("show");
    setTimeout(() => {
      this.toastEl.classList.remove("show");
    }, duration);
  }

  copyEmail() {
    navigator.clipboard.writeText(SITE_CONFIG.profile.email).then(() => {
      this.showToast(`Copied ${SITE_CONFIG.profile.email} to clipboard!`);
    }).catch(() => {
      this.showToast(`Email: ${SITE_CONFIG.profile.email}`);
    });
  }
}

// Global bootstrap
document.addEventListener("DOMContentLoaded", () => {
  window.app = new PortfolioApp();
  window.commandPalette = new CommandPalette();
});
