(() => {
  const project = window.portfolioProject;
  if (!project) return;

  const select = (name) => document.querySelector(`[data-${name}]`);
  const element = (tag, content) => {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    return node;
  };

  select("title").textContent = project.title;
  const projectNumber = select("number");
  if (projectNumber) projectNumber.textContent = `Project ${project.number}`;

  function createVideo(src, poster, captions, label) {
    const video = element("video");
    if (src) video.src = src;
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    video.setAttribute("aria-label", label);
    if (poster) video.poster = poster;
    if (captions) {
      const track = element("track");
      track.kind = "captions";
      track.src = captions;
      track.srclang = "en";
      track.label = "English";
      video.append(track);
    }
    return video;
  }

  const hero = project.hero;
  const credit = select("credit");
  credit.textContent = hero.credit || "";
  credit.hidden = !hero.credit;
  const cover = select("hero");
  const initialPoster = cover.querySelector("picture");
  function showCoverImage() {
    if (initialPoster) {
      cover.replaceChildren(initialPoster);
      return;
    }
    if (!hero.image) return;
    const image = element("img");
    image.src = hero.image;
    image.alt = hero.alt || "";
    image.fetchPriority = "high";
    image.addEventListener("error", () => {
      image.remove();
      credit.hidden = true;
    });
    cover.replaceChildren(image);
  }

  if (hero.video) {
    const compact = window.matchMedia("(max-width: 1100px)");
    const preferredSource = () => compact.matches && hero.mobileVideo ? hero.mobileVideo : hero.video;
    const poster = compact.matches && hero.mobileImage ? hero.mobileImage : hero.image;
    const label = `${project.title} project video`;
    if (hero.loop) {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const video = createVideo(null, initialPoster ? "" : poster, hero.captions, label);
      video.controls = false;
      video.defaultMuted = true;
      video.muted = true;
      video.loop = true;
      video.setAttribute("aria-hidden", "true");
      video.tabIndex = -1;
      cover.classList.add("cover-loop");

      const controls = select("cover-controls") || select("hero-actions");
      const toggle = element("button");
      toggle.type = "button";
      toggle.className = "cover-toggle";
      function updatePlaybackControl() {
        const action = video.paused ? "Play hero video" : "Pause hero video";
        toggle.dataset.playing = String(!video.paused);
        toggle.setAttribute("aria-label", action);
        toggle.title = action;
      }
      function playCover() {
        if (!video.getAttribute("src")) video.src = preferredSource();
        return video.play().catch(() => updatePlaybackControl());
      }

      if (!initialPoster) showCoverImage();
      cover.append(video);
      video.addEventListener("playing", () => cover.classList.add("is-playing"));
      video.addEventListener("play", updatePlaybackControl);
      video.addEventListener("pause", updatePlaybackControl);
      video.addEventListener("error", () => {
        cover.classList.remove("is-playing");
        video.remove();
        if (controls) controls.hidden = true;
      });
      reducedMotion.addEventListener("change", (event) => {
        if (event.matches) {
          video.pause();
          cover.classList.remove("is-playing");
        }
      });

      if (controls) {
        updatePlaybackControl();
        toggle.addEventListener("click", () => {
          if (video.paused) playCover();
          else video.pause();
        });
        controls.append(toggle);
        controls.hidden = false;
      }

      const anchor = document.getElementById(window.location.hash.slice(1));
      const opensAtHero = !anchor || anchor === document.body || cover.closest(".hero").contains(anchor);
      // Keep the LCP poster separate from video traffic. Small screens and
      // data-saving connections can still start the clip with the play button.
      if (opensAtHero && !compact.matches && !reducedMotion.matches && !navigator.connection?.saveData && "IntersectionObserver" in window) {
        let visible = false;
        let ready = false;
        let interacted = false;
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.intersectionRatio >= .35;
          startWhenReady();
        }, { threshold: .35 });
        function startWhenReady() {
          if (!ready || !visible || document.hidden || interacted) return;
          observer.disconnect();
          document.removeEventListener("visibilitychange", startWhenReady);
          if (!compact.matches && !reducedMotion.matches && !video.getAttribute("src")) playCover();
        }
        const afterLoad = () => setTimeout(() => {
          ready = true;
          startWhenReady();
        }, 1800);
        if (document.readyState === "complete") afterLoad();
        else addEventListener("load", afterLoad, { once: true });
        toggle.addEventListener("click", () => {
          interacted = true;
          observer.disconnect();
          document.removeEventListener("visibilitychange", startWhenReady);
        }, { once: true });
        document.addEventListener("visibilitychange", startWhenReady);
        observer.observe(cover);
      }

    } else {
      cover.replaceChildren(createVideo(preferredSource(), poster, hero.captions, label));
    }
  } else {
    showCoverImage();
  }

  for (const field of ["description", "involvement"]) {
    if (project[field]?.length) {
      select(field).replaceChildren(...project[field].map((paragraph) => element("p", paragraph)));
    }
  }

  if (project.milestones?.length) {
    const list = element("ol");
    for (const milestone of project.milestones) {
      const row = element("li");
      if (milestone.dateLabel) {
        const date = element(milestone.date ? "time" : "span", milestone.dateLabel);
        if (milestone.date) date.dateTime = milestone.date;
        row.append(date);
      }
      const title = element("strong", milestone.title);
      if (milestone.portalUrl) {
        const link = element("a", milestone.title);
        link.href = milestone.portalUrl;
        link.target = "_blank";
        link.rel = "noopener";
        title.replaceChildren(link);
      }
      row.append(title);
      if (milestone.detail) row.append(element("p", milestone.detail));
      list.append(row);
    }
    select("timeline").replaceChildren(list);
  }

  if (project.visuals?.length) {
    const dialog = select("preview");
    const previewImage = dialog.querySelector("img");
    const previewCaption = dialog.querySelector("figcaption");
    const figures = project.visuals.map((visual) => {
      const figure = element("figure");
      if (visual.video) {
        figure.append(createVideo(visual.video, visual.image, visual.captions, visual.caption || "Project visualisation"));
      } else {
        const image = element("img");
        image.src = visual.image;
        image.alt = visual.alt || "";
        image.loading = "lazy";
        const button = element("button");
        button.type = "button";
        button.setAttribute("aria-label", `Enlarge ${visual.caption || visual.alt || "project image"}`);
        button.append(image);
        button.addEventListener("click", () => {
          previewImage.src = visual.image;
          previewImage.alt = visual.alt || "";
          previewCaption.textContent = visual.caption || "";
          dialog.showModal();
        });
        figure.append(button);
      }
      if (visual.caption) figure.append(element("figcaption", visual.caption));
      return figure;
    });
    select("gallery").replaceChildren(...figures);
  }

  if (project.drawings?.length) {
    select("drawings").replaceChildren(...project.drawings.map((drawing) => {
      const link = element("a", drawing.title);
      link.href = drawing.file;
      return link;
    }));
  }

  const masthead = document.querySelector(".masthead");
  if (masthead && "ResizeObserver" in window) {
    new ResizeObserver(() => {
      document.documentElement.style.setProperty("--anchor-offset", `${masthead.offsetHeight + 16}px`);
    }).observe(masthead);
  }

  const sectionLinks = Array.from(document.querySelectorAll(".section-nav a"));
  function markSection() {
    for (const link of sectionLinks) {
      if (link.hash === window.location.hash) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  window.addEventListener("hashchange", markSection);
  markSection();
})();
