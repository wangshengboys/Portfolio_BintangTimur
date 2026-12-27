document.addEventListener("DOMContentLoaded", function () {
    // --- 1. HITUNG UMUR OTOMATIS (Berdasarkan Juni 2004) ---
    function updateAge() {
        // Tanggal lahir: Juni 2004 (Bulan di JS 0-indexed: 5 = Juni)
        const birthDate = new Date(2004, 5, 1);
        const today = new Date();

        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        // Kurangi 1 tahun jika bulan belum sampai atau tanggal belum terlewati
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        const ageElements = document.querySelectorAll(".user-age, #user-age");
        ageElements.forEach(el => {
            el.textContent = age;
        });
    }

    updateAge();

    // --- 2. SCROLL-SPY NAVIGASI ---
    const sections = document.querySelectorAll("section");
    const navLinks = document.querySelectorAll(".nav-links li a");

    const sectionsWithId = Array.from(sections).filter(section => section.id);
    if (sectionsWithId.length > 0) {
        const observerOptions = {
            root: null,
            rootMargin: "-20% 0px -70% 0px", // Deteksi hanya ketika section berada di paruh atas layar
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    if (!id) return;

                    const activeLink = document.querySelector(`.nav-links li a[href="#${id}"]`);
                    if (activeLink) {
                        // Hapus class active hanya dari anchor links (#)
                        navLinks.forEach(link => {
                            if (link.getAttribute("href")?.startsWith("#")) {
                                link.classList.remove("active");
                            }
                        });
                        activeLink.classList.add("active");
                    }
                }
            });
        }, observerOptions);

        sectionsWithId.forEach(section => {
            observer.observe(section);
        });
    }

    // --- 3. TUTUP MENU MOBILE OTOMATIS SAAT TAUTAN DIKLIK ---
    const menuToggle = document.getElementById("menu-toggle");
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            if (menuToggle && menuToggle.checked) {
                menuToggle.checked = false;
            }
        });
    });

    // --- 4. HELPER PATH MEDIA (Agar kompatibel dengan GitHub Pages subpath) ---
    function normalizePath(src) {
        if (!src || typeof src !== "string") return "";
        if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:")) {
            return src;
        }
        return src.replace(/^\/+/, "");
    }

    // --- 5. SUB-TAB PROYEK (HIGHLIGHT & ARCHIVE) ---
    function initProjectTabs() {
        const tabs = document.querySelectorAll(".project-tab[data-tab]");
        const panels = document.querySelectorAll(".project-tab-panel[data-panel]");
        if (tabs.length === 0 || panels.length === 0) return;

        tabs.forEach(tab => {
            tab.addEventListener("click", () => {
                const target = tab.dataset.tab;

                tabs.forEach(t => {
                    const isActive = t === tab;
                    t.classList.toggle("active", isActive);
                    t.setAttribute("aria-selected", String(isActive));
                });

                panels.forEach(panel => {
                    panel.classList.toggle("active", panel.dataset.panel === target);
                });
            });
        });
    }

    let openSharedLightbox = null;

    // --- 6. CMS DINAMIS: PROYEK, FILTER & LIGHTBOX ---
    function initProjectsCMS() {
        const projectGrid = document.querySelector(".project-grid");
        const filterButtons = document.querySelectorAll(".filter-menu [data-filter]");
        const lightbox = document.querySelector(".lightbox");
        const lightboxContent = document.querySelector(".lightbox-content");
        const closeBtn = document.querySelector(".lightbox .close-btn");

        if (!projectGrid) return;

        let projectsData = [];
        let activeFilter = "all";
        let activeSlides = [];
        let currentSlideIndex = 0;

        function renderProjects() {
            projectGrid.innerHTML = "";

            const filtered = activeFilter === "all"
                ? projectsData
                : projectsData.filter(item => (item.category || "").toLowerCase() === activeFilter);

            filtered.forEach(project => {
                const card = document.createElement("div");
                card.className = `project-card kat-${(project.category || "").toLowerCase()}`;
                card.setAttribute("role", "button");
                card.setAttribute("tabindex", "0");
                card.setAttribute("aria-label", project.title || "Project");

                const img = document.createElement("img");
                img.src = normalizePath(project.thumbnail);
                img.alt = project.title || "Project";
                img.loading = "lazy";

                card.appendChild(img);

                const openProject = () => openLightbox(project);
                card.addEventListener("click", openProject);
                card.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openProject();
                    }
                });

                projectGrid.appendChild(card);
            });
        }

        function updateActiveSlide() {
            if (!lightboxContent) return;

            const slideEls = lightboxContent.querySelectorAll(".slide");
            slideEls.forEach((slideEl, idx) => {
                slideEl.classList.toggle("active", idx === currentSlideIndex);
            });

            const prevBtn = lightboxContent.querySelector(".prev-btn");
            const nextBtn = lightboxContent.querySelector(".next-btn");

            if (prevBtn) {
                prevBtn.style.display = currentSlideIndex > 0 ? "" : "none";
            }
            if (nextBtn) {
                nextBtn.style.display = currentSlideIndex < activeSlides.length - 1 ? "" : "none";
            }
        }

        function openLightbox(project, startIndex = 0) {
            if (!lightbox || !lightboxContent) return;

            const slides = Array.isArray(project.slides) && project.slides.length > 0
                ? project.slides
                : [project.thumbnail];

            activeSlides = slides.filter(Boolean).map(normalizePath);
            if (activeSlides.length === 0) return;

            currentSlideIndex = Math.max(0, Math.min(startIndex, activeSlides.length - 1));
            lightboxContent.innerHTML = "";

            const slidesWrapper = document.createElement("div");
            slidesWrapper.className = "slide-group active";

            activeSlides.forEach((src, idx) => {
                const slide = document.createElement("div");
                slide.className = "slide";

                const img = document.createElement("img");
                img.src = src;
                img.alt = `${project.title || "Project"} - Detail ${idx + 1}`;

                slide.appendChild(img);
                slidesWrapper.appendChild(slide);
            });

            lightboxContent.appendChild(slidesWrapper);

            if (activeSlides.length > 1) {
                const prevBtn = document.createElement("button");
                prevBtn.type = "button";
                prevBtn.className = "nav-btn prev-btn";
                prevBtn.setAttribute("aria-label", "Previous slide");
                prevBtn.innerHTML = "&#10094;";
                prevBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (currentSlideIndex > 0) {
                        currentSlideIndex--;
                        updateActiveSlide();
                    }
                });

                const nextBtn = document.createElement("button");
                nextBtn.type = "button";
                nextBtn.className = "nav-btn next-btn";
                nextBtn.setAttribute("aria-label", "Next slide");
                nextBtn.innerHTML = "&#10095;";
                nextBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (currentSlideIndex < activeSlides.length - 1) {
                        currentSlideIndex++;
                        updateActiveSlide();
                    }
                });

                lightboxContent.appendChild(prevBtn);
                lightboxContent.appendChild(nextBtn);
            }

            updateActiveSlide();
            lightbox.classList.add("open");
            document.body.style.overflow = "hidden";
        }

        function closeLightbox() {
            if (!lightbox) return;
            lightbox.classList.remove("open");
            document.body.style.overflow = "";
        }

        if (closeBtn) {
            closeBtn.addEventListener("click", closeLightbox);
        }

        if (lightbox) {
            lightbox.addEventListener("click", (e) => {
                if (e.target === lightbox) {
                    closeLightbox();
                }
            });
        }

        document.addEventListener("keydown", (e) => {
            if (!lightbox || !lightbox.classList.contains("open")) return;
            if (e.key === "Escape") {
                closeLightbox();
            } else if (e.key === "ArrowLeft" && currentSlideIndex > 0) {
                currentSlideIndex--;
                updateActiveSlide();
            } else if (e.key === "ArrowRight" && currentSlideIndex < activeSlides.length - 1) {
                currentSlideIndex++;
                updateActiveSlide();
            }
        });

        filterButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                activeFilter = (btn.dataset.filter || "all").toLowerCase();
                filterButtons.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                renderProjects();
            });
        });

        openSharedLightbox = openLightbox;

        fetch("data/projects.json")
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(data => {
                projectsData = Array.isArray(data) ? data : (data.projects || []);
                renderProjects();
            })
            .catch(err => {
                console.error("Gagal memuat data/projects.json:", err);
            });
    }

    // --- 6. CMS DINAMIS: TOOLS & APLIKASI ---
    function initToolsCMS() {
        const toolsContainer = document.querySelector(".tools-container");
        if (!toolsContainer) return;

        fetch("data/tools.json")
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(data => {
                const tools = Array.isArray(data) ? data : (data.tools || []);
                if (tools.length === 0) return;

                toolsContainer.innerHTML = "";
                tools.forEach(tool => {
                    const img = document.createElement("img");
                    img.src = normalizePath(tool.icon);
                    img.alt = tool.name || "Tool";
                    img.title = tool.name || "Tool";
                    img.loading = "lazy";
                    toolsContainer.appendChild(img);
                });
            })
            .catch(err => {
                console.error("Gagal memuat data/tools.json:", err);
            });
    }

    // --- 7. CMS DINAMIS: HIGHLIGHT PROJECT (2 KOLOM + 3 KOLOM BRICK BERGULIR) ---
    function initHighlightCMS() {
        const highlightPanel = document.querySelector('.project-tab-panel[data-panel="highlight"]');
        if (!highlightPanel) return;

        function splitAndLimitParagraphs(text, maxWords = 150) {
            if (!text || typeof text !== "string") return [];
            const rawParagraphs = text.trim().split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
            const result = [];
            let remaining = maxWords;

            for (const para of rawParagraphs) {
                if (remaining <= 0) break;
                const words = para.split(/\s+/);
                if (words.length <= remaining) {
                    result.push(para);
                    remaining -= words.length;
                } else {
                    result.push(words.slice(0, remaining).join(" ") + "...");
                    remaining = 0;
                    break;
                }
            }
            return result;
        }

        function renderHighlight(data) {
            if (!data) return;

            const isIndonesian =
                /index-id\.html|project\.html/i.test(window.location.pathname) ||
                document.querySelector(".project-header h1")?.textContent.trim().toLowerCase() === "proyek";

            const descText = isIndonesian
                ? (data.description_id || data.description_en || "")
                : (data.description_en || data.description_id || "");

            const paragraphs = splitAndLimitParagraphs(descText, 150);

            highlightPanel.innerHTML = "";

            const layout = document.createElement("div");
            layout.className = "highlight-layout";

            // --- KOLOM KIRI: INFO + TOMBOL VISIT SITE ---
            const infoCol = document.createElement("div");
            infoCol.className = "highlight-info";

            if (data.title) {
                const titleEl = document.createElement("h2");
                titleEl.className = "highlight-title";
                titleEl.textContent = data.title;
                infoCol.appendChild(titleEl);
            }

            if (data.subtitle) {
                const subtitleEl = document.createElement("h3");
                subtitleEl.className = "highlight-subtitle";
                subtitleEl.textContent = data.subtitle;
                infoCol.appendChild(subtitleEl);
            }

            if (paragraphs.length > 0) {
                const descWrap = document.createElement("div");
                descWrap.className = "highlight-desc";
                paragraphs.forEach(text => {
                    const p = document.createElement("p");
                    p.textContent = text;
                    descWrap.appendChild(p);
                });
                infoCol.appendChild(descWrap);
            }

            if (data.site_url && data.site_url.trim()) {
                const btn = document.createElement("a");
                btn.className = "highlight-btn";
                btn.href = data.site_url.trim();
                btn.target = "_blank";
                btn.rel = "noopener noreferrer";
                btn.textContent = (data.button_label && data.button_label.trim()) || "Visit Site";
                infoCol.appendChild(btn);
            }

            // --- KOLOM KANAN: 3 KOLOM BRICK BERGULIR (NAIK - TURUN - NAIK) ---
            const bricksWrap = document.createElement("div");
            bricksWrap.className = "highlight-bricks";

            const rawPhotos = Array.isArray(data.photos)
                ? data.photos.filter(Boolean).slice(0, 20).map(normalizePath)
                : [];

            const columns = [[], [], []];
            if (rawPhotos.length > 0) {
                rawPhotos.forEach((src, idx) => {
                    columns[idx % 3].push({ src, originalIndex: idx });
                });
                // Pastikan tiap kolom minimal punya 5 item agar loop halus tanpa celah
                columns.forEach((col, colIdx) => {
                    if (col.length === 0) {
                        rawPhotos.forEach((src, idx) => col.push({ src, originalIndex: idx }));
                    }
                    const base = [...col];
                    while (col.length < 5) {
                        col.push(...base);
                    }
                });
            } else {
                // Placeholder kotak abu-abu jika belum ada foto yang di-upload di CMS
                for (let c = 0; c < 3; c++) {
                    for (let i = 0; i < 6; i++) {
                        columns[c].push({ src: null, originalIndex: -1 });
                    }
                }
            }

            const colClasses = ["scroll-up", "scroll-down", "scroll-up-slow"];

            columns.forEach((items, colIdx) => {
                const colEl = document.createElement("div");
                colEl.className = `brick-col ${colClasses[colIdx]}`;

                const trackEl = document.createElement("div");
                trackEl.className = "brick-track";

                // Duplikasi 2x untuk infinite scroll mulus tanpa patah
                const doubled = items.concat(items);
                doubled.forEach(item => {
                    const brick = document.createElement("div");
                    brick.className = "brick-item";

                    if (item.src) {
                        const img = document.createElement("img");
                        img.src = item.src;
                        img.alt = `${data.title || "Highlight"} photo`;
                        img.loading = "lazy";
                        img.addEventListener("click", () => {
                            if (openSharedLightbox) {
                                openSharedLightbox(
                                    { title: data.title || "Highlight", slides: rawPhotos },
                                    item.originalIndex
                                );
                            }
                        });
                        brick.appendChild(img);
                    }

                    trackEl.appendChild(brick);
                });

                colEl.appendChild(trackEl);
                bricksWrap.appendChild(colEl);
            });

            layout.appendChild(infoCol);
            layout.appendChild(bricksWrap);
            highlightPanel.appendChild(layout);
        }

        fetch("data/highlight.json")
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(data => {
                renderHighlight(data);
            })
            .catch(err => {
                console.error("Gagal memuat data/highlight.json:", err);
            });
    }

    initProjectTabs();
    initProjectsCMS();
    initToolsCMS();
    initHighlightCMS();
});
