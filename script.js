/* =============================================================================
   script.js — builds the page from the data in content.js.
   You shouldn't need to edit this file; content and options live in content.js.

   What it does, in order:
     1. Setup & small helpers
     2. Project media    (image / video file / YouTube / Vimeo)
     3. Project cards
     4. Carousel
     5. Tag bar          (select as many tags as you like)
     6. Endless list     (adds more projects as the visitor scrolls)
     7. Jumping to a project (carousel clicks, #links, back button)
     8. Start-up
   ============================================================================= */
(() => {
  'use strict';


  /* ===========================================================================
     1. SETUP & HELPERS
     =========================================================================== */
  if (typeof PORTFOLIO === 'undefined') {
    console.error('[portfolio] content.js did not load, so there is nothing to show.');
    return;
  }

  const DATA     = PORTFOLIO;
  const projects = DATA.projects || [];
  const options  = { pageSize: 6, tagMatch: 'all', carouselSeconds: 6, ...DATA.options };
  const pageSize = Math.max(1, Number(options.pageSize) || 6);

  // The parts of index.html that this script fills in.
  const $         = (id) => document.getElementById(id);
  const listEl    = $('project-list');
  const minorListEl  = $('minor-list');
  const minorTitleEl = $('minor-title');
  const emptyEl   = $('empty');
  const sentinel  = $('sentinel');
  const statusEl  = $('status');
  const filterEl  = $('filter');
  const tagsEl    = $('filter-tags');

  // What the visitor is currently looking at.
  const state = {
    selected: new Set(), // tags switched on in the tag bar
    filtered: [],        // projects that match the selected tags
    rendered: 0,         // how many of `filtered` are on the page so far
  };

  /** Tiny element builder:  h('p', { class: 'x', text: 'Hi' }, child, child…)  */
  function h(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === false || value == null) continue;
      if (key === 'text')       node.textContent = value;
      else if (key === 'class') node.className = value;
      else                      node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.flat().filter(Boolean)); // skips null / false / ''
    return node;
  }

  /** Scroll instantly, even though the page uses smooth scrolling. */
  function jumpTo(top) {
    const root = document.documentElement;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, top);
    root.style.scrollBehavior = '';
  }

  /** Print a warning in the browser console (F12) for common editing mistakes. */
  function validate() {
    const ids = new Set();
    projects.forEach((p, i) => {
      if (!p.title) console.warn(`[portfolio] projects[${i}] has no title.`);
      if (!p.year)             console.info(`[portfolio] "${p.title || i}" has no year.`);
      if (!p.role)             console.info(`[portfolio] "${p.title || i}" has no role.`);
      if (!p.id)               console.warn(`[portfolio] "${p.title || i}" has no id, so it can't be linked to.`);
      else if (ids.has(p.id))  console.warn(`[portfolio] The id "${p.id}" is used by more than one project.`);
      ids.add(p.id);
    });
    (DATA.featured || []).forEach((id) => {
      if (!ids.has(id)) console.warn(`[portfolio] "featured" lists "${id}", but no project has that id.`);
    });
  }


  /* ===========================================================================
     2. PROJECT MEDIA
     `media` in content.js is a short string; this turns it into something we
     can display. See content.js for the accepted formats.
     =========================================================================== */
  function parseMedia(value) {
    if (!value) return null;
    const embed = /^(youtube|vimeo):(.+)$/.exec(value);
    if (embed)                                        return { kind: embed[1], id: embed[2] };
    if (/\.(mp4|webm|ogv|mov)(\?.*)?$/i.test(value))  return { kind: 'video', src: value };
    return { kind: 'image', src: value };
  }

  /** A still picture for a project (carousel slide, video cover), or null. */
  function thumbOf(project) {
    if (project.thumb) return project.thumb;
    const media = parseMedia(project.media);
    if (!media) return null;
    if (media.kind === 'youtube') return `https://i.ytimg.com/vi/${media.id}/hqdefault.jpg`;
    if (media.kind === 'image')   return media.src;
    return null; // Vimeo / video files need `thumb` in content.js
  }

  // Player addresses, used when a YouTube / Vimeo cover is clicked.
  const PLAYERS = {
    youtube: (id) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
    vimeo:   (id) => `https://player.vimeo.com/video/${id}?autoplay=1`,
  };
  // Same videos on their own sites, for when the page is opened as a file.
  const WATCH_PAGES = {
    youtube: (id) => `https://www.youtube.com/watch?v=${id}`,
    vimeo:   (id) => `https://vimeo.com/${id}`,
  };

  /** The framed header image / video of a project card. */
  function buildMedia(project) {
    const media = parseMedia(project.media);
    const thumb = thumbOf(project);
    const alt   = project.alt || project.title;
    const frame = h('div', { class: 'media' });
    if (project.fit) frame.style.setProperty('--media-fit', project.fit);

    if (media.kind === 'image') {
      frame.append(h('img', { src: media.src, alt, loading: 'lazy', decoding: 'async' }));

    } else if (media.kind === 'video') {
      frame.append(h('video', {
        src: media.src, poster: thumb, controls: true, preload: 'none', playsinline: true, 'aria-label': alt,
      }));

    } else {
      // YouTube / Vimeo: show a still with a play button; load the real player
      // only when it's clicked, so a long list of videos stays fast.
      const cover = h('button', { class: 'facade', type: 'button', 'aria-label': `Play video: ${project.title}` },
        thumb && h('img', { src: thumb, alt: '', loading: 'lazy', decoding: 'async' }));
      cover.addEventListener('click', () => {
        // Opened by double-clicking index.html (file://), the page has no web
        // address to send, and YouTube refuses to play it (Error 153).
        // So in that case open the video on its own site instead.
        if (location.protocol === 'file:') {
          window.open(WATCH_PAGES[media.kind](media.id), '_blank', 'noopener');
          return;
        }
        cover.replaceWith(h('iframe', {
          src: PLAYERS[media.kind](media.id),
          title: `${project.title} – video`,
          allow: 'autoplay; fullscreen; picture-in-picture',
          referrerpolicy: 'strict-origin-when-cross-origin', // YouTube needs this to play
        }));
      });
      frame.append(cover);
    }
    return frame;
  }


  /* ===========================================================================
     3. PROJECT CARDS
     =========================================================================== */

  /**
   * Description text → plain text and links. Only  [words](https://address)
   * becomes a link (also http:// and mailto:); everything else stays plain
   * text, so HTML written in content.js is shown as typed, never run.
   */
  function withLinks(text) {
    const parts = [];
    const pattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0;
    for (const match of text.matchAll(pattern)) {
      const [whole, label, url] = match;
      if (!/^(https?:\/\/|mailto:)/i.test(url)) continue;   // not a web/e-mail address: leave as typed
      parts.push(text.slice(last, match.index));
      parts.push(h('a', { href: url, target: '_blank', rel: 'noopener', text: label }));
      last = match.index + whole.length;
    }
    parts.push(text.slice(last));
    return parts.filter((part) => part !== '').map((part) => (typeof part === 'string' ? document.createTextNode(part) : part));
  }
  function buildProject(project) {
    const frame = project.media ? buildMedia(project) : null;
    const paragraphs = String(project.description || '').trim().split(/\n\s*\n/).filter(Boolean);

    const desc = paragraphs.length > 0 && h('div', { class: 'project__desc' },
      paragraphs.map((text) => h('p', {}, withLinks(text.replace(/\s+/g, ' ').trim()))));

    // Smaller cards show the first lines of the text, with a "Read more" button.
    let more = null;
    if (project.minor && desc) {
      desc.classList.add('is-clamped');
      more = h('button', { class: 'more', type: 'button', 'aria-expanded': 'false', text: 'Read more' });
      more.addEventListener('click', () => {
        const open = desc.classList.toggle('is-clamped') === false;
        more.textContent = open ? 'Show less' : 'Read more';
        more.setAttribute('aria-expanded', String(open));
      });
      // Short texts fit anyway: no button needed (checked once it's on the page).
      requestAnimationFrame(() => { if (desc.scrollHeight <= desc.clientHeight + 2) more.hidden = true; });
    }

    // "2016 · Narrative Designer" above the title (either part may be missing).
    const meta = [project.year, project.role].filter(Boolean).map(String).join(' · ');

    const body = h('div', { class: 'project__body' },
      meta && h('p', { class: 'project__meta', text: meta }),
      h('h3', { class: 'project__title', text: project.title }),
      project.subtitle && h('p', { class: 'project__subtitle', text: project.subtitle }),
      desc, more,
      project.tags && project.tags.length > 0 && h('ul', { class: 'tags', 'aria-label': 'Tags' },
        sortTags(project.tags).map((tag) => h('li', {
          class: [`tag--${groupOf(tag)}`, state.selected.has(tag) && 'is-active'].filter(Boolean).join(' '),
          text: tag,
        }))),
      project.links && project.links.length > 0 && h('div', { class: 'links' },
        project.links.map((link) => h('a', { class: 'btn', href: link.url, target: '_blank', rel: 'noopener', text: link.label }))),
    );

    // The id on the <article> is what makes #project-id links work.
    const classes = ['project', !frame && 'project--no-media', project.minor && 'project--minor'].filter(Boolean).join(' ');
    return h('article', { class: classes, id: project.id }, frame, body);
  }


  /* ===========================================================================
     4. CAROUSEL
     One large slide in the middle, its neighbours dimmed at the sides (see
     style.css). It loops endlessly in both directions. It moves on by itself every `carouselSeconds` (content.js),
     pauses while the mouse or keyboard is on it, and stops for good as soon as
     the visitor moves it themselves. Clicking a side slide brings it to the
     middle; clicking the middle one jumps to that project in the list.
     =========================================================================== */
  function buildCarousel() {
    const section  = $('featured');
    const carousel = $('carousel');
    const track    = $('carousel-track');
    const dotsEl   = $('carousel-dots');
    const toggle   = $('carousel-toggle');
    const prev     = $('carousel-prev');
    const next     = $('carousel-next');

    const featured = (DATA.featured || [])
      .map((id) => projects.find((p) => p.id === id))
      .filter(Boolean);
    if (featured.length === 0) { section.hidden = true; return; }

    // Endless loop: the slides are laid out three times in a row
    // (copy · real · copy), so there is always a neighbour on both sides.
    // Whenever the carousel comes to rest on a copy, it silently swaps to the
    // identical real slide in the middle set, so it can keep going forever.
    const count = featured.length;
    const loop  = count > 1;
    const sets  = loop ? 3 : 1;
    const base  = loop ? count : 0;          // index of the first "real" slide

    const slides = [];
    for (let set = 0; set < sets; set++) {
      featured.forEach((project, i) => {
        const thumb = thumbOf(project);
        const isCopy = loop && set !== 1;
        // Just the picture: the project's title is read out to screen readers only.
        const link = h('a', { href: `#${project.id}`, 'data-project': project.id, 'aria-label': project.title },
          thumb && h('img', { src: thumb, alt: '', loading: 'eager', decoding: 'async' }));
        if (project.fit) link.style.setProperty('--media-fit', project.fit);
        slides.push(h('li', isCopy
          ? { class: 'slide', 'aria-hidden': 'true' }
          : { class: 'slide', 'aria-roledescription': 'slide', 'aria-label': `${i + 1} of ${count}: ${project.title}` }, link));
      });
    }
    track.append(...slides);

    const dots = featured.map((project, i) => {
      const dot = h('button', { class: 'dot', type: 'button', 'aria-label': project.title });
      dot.addEventListener('click', () => {
        stopForGood();
        // Go the short way round to that project.
        let step = i - (active % count);
        if (step >  count / 2) step -= count;
        if (step < -count / 2) step += count;
        go(active + step);
      });
      return dot;
    });
    dotsEl.append(...dots);

    let active = -1;      // index in `slides` (all three sets)
    let heading = null;   // slide we are scrolling to (ignore the slides passed on the way)
    let headingTimer;

    const centreOf = (slide) => slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;

    /** The slide that is actually in the middle of the track right now. */
    function nearest() {
      const middle = track.scrollLeft + track.clientWidth / 2;
      const distance = (s) => Math.abs(s.offsetLeft + s.offsetWidth / 2 - middle);
      let best = 0;
      slides.forEach((slide, n) => { if (distance(slide) < distance(slides[best])) best = n; });
      return best;
    }

    /** Scroll slide i (index in `slides`) to the middle of the track. */
    function go(i, smooth = true) {
      if (!loop) i = 0;
      else if (i < 0 || i >= slides.length) {             // clicked very fast past the copies:
        const step = i - active;                          // swap to the real set first
        heading = null;
        rest();
        i = active + step;
      }
      heading = smooth ? i : null;
      clearTimeout(headingTimer);
      // Safety net, should a scroll animation be cut short: trust what is really in the middle.
      headingTimer = setTimeout(() => { heading = null; rest(); }, 1200);
      track.scrollTo({ left: centreOf(slides[i]), behavior: smooth ? 'smooth' : 'auto' });
      setActive(i);
    }

    function setActive(i) {
      if (i === active) return;
      const projectChanged = active < 0 || (i % count) !== (active % count);
      active = i;
      slides.forEach((slide, n) => {
        slide.classList.toggle('is-active', n === i);
        // Only the middle slide's link is reachable with Tab; the dots do the rest.
        slide.querySelector('a').tabIndex = n === i ? 0 : -1;
      });
      dots.forEach((dot, n) => dot.setAttribute('aria-current', String(n === i % count)));
      if (projectChanged) restartTimer();
    }

    /** Resting on a copy? Swap, invisibly, to the same slide in the real set. */
    function rest() {
      if (!loop || heading !== null) return;
      const current = nearest();
      const target  = base + (current % count);
      if (target !== current) {
        track.classList.add('is-jumping');                // no fade/zoom during the swap
        track.scrollLeft += slides[target].offsetLeft - slides[current].offsetLeft;
        void track.offsetWidth;
        requestAnimationFrame(() => track.classList.remove('is-jumping'));
      }
      setActive(target);
    }

    // While the visitor swipes / scrolls, the slide nearest the middle is the active one.
    // Once the scrolling stops, swap back to the real set if needed.
    let ticking = false;
    let settleTimer;
    track.addEventListener('scroll', () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(rest, 160);
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const best = nearest();
        if (heading !== null) {
          if (best === heading) { heading = null; clearTimeout(headingTimer); settleTimer = setTimeout(rest, 160); }
          return;
        }
        setActive(best);
      });
    }, { passive: true });

    // Clicks: a side slide comes to the middle; the middle one opens its project.
    track.addEventListener('click', (event) => {
      const link = event.target.closest('a[data-project]');
      const plainClick = event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
      if (!link || !plainClick) return;                   // let "open in new tab" work normally
      event.preventDefault();
      const i = slides.indexOf(link.parentElement);
      if (i !== active) { stopForGood(); go(i); }
      else showProject(link.dataset.project, { push: true });
    });

    prev.addEventListener('click', () => { stopForGood(); go(active - 1); });
    next.addEventListener('click', () => { stopForGood(); go(active + 1); });
    prev.hidden = next.hidden = !loop;
    carousel.addEventListener('keydown', (event) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step) return;
      event.preventDefault();
      stopForGood();
      go(active + step);
      slides[active].querySelector('a').focus({ preventScroll: true });
    });

    // Keep the active slide centred when the window changes size.
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => go(active, false), 120);
    });

    /* ---- Moving on by itself ---------------------------------------------- */
    const seconds = Number(options.carouselSeconds) || 0;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let playing = seconds > 0 && !reduceMotion && loop;
    const holds = new Set();          // reasons to wait: 'hover', 'focus', 'hidden', 'offscreen'
    let timer = null;

    section.style.setProperty('--slide-seconds', `${seconds || 6}s`);
    toggle.hidden = !(seconds > 0 && loop);

    function restartTimer() {
      clearTimeout(timer);
      const running = playing && holds.size === 0;
      section.classList.remove('is-running');
      if (!running) return;
      void section.offsetWidth;       // restart the progress animation in the active dot
      section.classList.add('is-running');
      timer = setTimeout(() => go(active + 1), seconds * 1000);
    }
    function hold(reason, on) {
      const had = holds.size;
      if (on) holds.add(reason); else holds.delete(reason);
      if (holds.size !== had && (holds.size === 0 || had === 0)) restartTimer();
    }
    function setPlaying(value) {
      playing = value;
      toggle.classList.toggle('is-paused', !playing);
      toggle.setAttribute('aria-label', playing ? 'Pause the slideshow' : 'Play the slideshow');
      restartTimer();
    }
    function stopForGood() { if (playing) setPlaying(false); }

    toggle.addEventListener('click', () => setPlaying(!playing));
    // Swiping or scrolling the track yourself also stops it.
    ['pointerdown', 'wheel', 'touchstart'].forEach((type) =>
      track.addEventListener(type, stopForGood, { passive: true }));
    carousel.addEventListener('mouseenter', () => hold('hover', true));
    carousel.addEventListener('mouseleave', () => hold('hover', false));
    carousel.addEventListener('focusin',  () => hold('focus', true));
    carousel.addEventListener('focusout', (event) => { if (!carousel.contains(event.relatedTarget)) hold('focus', false); });
    document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => hold('offscreen', !entry.isIntersecting), { threshold: 0.35 }).observe(carousel);
    }

    setPlaying(playing);
    go(base, false);
  }

  /**
   * "Show e-mail" buttons (index.html, CONTACT LINKS). The address is only put
   * together here, when someone clicks, so it isn't in the page for robots to
   * find. Clicking one reveals it everywhere (top and bottom of the page) as a
   * mail link, with a "Copy" button for people without a mail app.
   */
  function setupEmailReveal() {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-user][data-domain]');
      if (!button) return;
      const address = `${button.dataset.user}@${button.dataset.domain}`;
      let focusTarget = null;

      document.querySelectorAll('button[data-user][data-domain]').forEach((other) => {
        const link = h('a', { class: 'contact-links__mail', href: `mailto:${address}`, text: address });
        const parts = [link];
        if (navigator.clipboard && window.isSecureContext) {
          const copy = h('button', { class: 'contact-links__copy', type: 'button', text: 'Copy', 'aria-label': `Copy ${address}` });
          copy.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(address);
              copy.textContent = 'Copied';
              setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
            } catch { /* clipboard refused: the address is on screen anyway */ }
          });
          parts.push(copy);
        }
        other.replaceWith(...parts);
        if (other === button) focusTarget = link;          // keyboard users land on the address
      });
      if (focusTarget) focusTarget.focus();
    });
  }

  /** The "Get in touch" section shows a copy of the contact links at the top. */
  function copyContactLinks() {
    document.querySelectorAll('[data-copy-of]').forEach((target) => {
      const source = $(target.dataset.copyOf);
      if (source) target.replaceChildren(...[...source.children].map((child) => child.cloneNode(true)));
    });
  }


  /* ===========================================================================
     5. TAG BAR
     =========================================================================== */
  let allChip = null;           // the "All" button
  const chips = new Map();      // tag text → its button

  // Tag → its group in `tagGroups` (content.js), which sets its colour.
  const tagGroup = new Map();
  for (const [group, tags] of Object.entries(DATA.tagGroups || {})) {
    for (const tag of tags) if (!tagGroup.has(tag)) tagGroup.set(tag, group);
  }
  /** The tag's group name, as used in the CSS class  tag--<group>  ('other' if none). */
  function groupOf(tag) {
    return String(tagGroup.get(tag) || 'other').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  }

  /** Every tag used by any project: group by group as in `tagGroups`, the rest alphabetically. */
  function collectTags() {
    const used  = new Set(projects.flatMap((p) => p.tags || []));
    const first = [...tagGroup.keys()].filter((tag) => used.has(tag));
    const rest  = [...used].filter((tag) => !tagGroup.has(tag)).sort((a, b) => a.localeCompare(b));
    return [...first, ...rest];
  }

  /** A project's tags in tag-bar order, so the colours line up on every card. */
  const tagRank = new Map(collectTags().map((tag, i) => [tag, i]));
  function sortTags(tags) {
    return [...tags].sort((a, b) => tagRank.get(a) - tagRank.get(b));
  }

  function buildTagBar() {
    const tags = collectTags();
    if (tags.length === 0) { filterEl.hidden = true; return; }

    allChip = h('button', { class: 'chip', type: 'button', text: 'All' });
    allChip.addEventListener('click', () => { state.selected.clear(); applyFilter({ resetScroll: true }); });
    tagsEl.append(allChip);

    let previousChip = null;
    for (const tag of tags) {
      // The count shows how many projects you'd see after clicking this tag.
      // A little extra space after the last tag of each group separates the groups.
      const group = groupOf(tag);
      if (previousChip && !previousChip.classList.contains(`tag--${group}`)) previousChip.classList.add('chip--group-end');
      const chip = h('button', { class: `chip tag--${group}`, type: 'button' },
        h('span', { text: tag }), h('span', { class: 'chip__count', 'aria-hidden': 'true' }));
      chip.addEventListener('click', () => {
        if (state.selected.has(tag)) state.selected.delete(tag); else state.selected.add(tag);
        applyFilter({ resetScroll: true });
      });
      chips.set(tag, chip);
      tagsEl.append(chip);
      previousChip = chip;
    }

    // Shared links: …/?tags=Narrative+Design,VR opens with those tags selected.
    const fromUrl = new URLSearchParams(location.search).get('tags');
    if (fromUrl) fromUrl.split(',').map((t) => t.trim()).filter((t) => chips.has(t)).forEach((t) => state.selected.add(t));
  }

  /** The projects that match a list of selected tags. */
  function filterBy(selected) {
    if (selected.length === 0) return projects.slice();
    const hasTag  = (project, tag) => (project.tags || []).includes(tag);
    const matches = options.tagMatch === 'any'
      ? (project) => selected.some((tag) => hasTag(project, tag))
      : (project) => selected.every((tag) => hasTag(project, tag));
    return projects.filter(matches);
  }

  /** Re-filter the projects and start the list again from the top. */
  function applyFilter({ resetScroll = false } = {}) {
    const selected = [...state.selected];
    // Main projects first, the smaller ones (minor: true) after them.
    const found = filterBy(selected);
    state.filtered = [...found.filter((p) => !p.minor), ...found.filter((p) => p.minor)];
    state.rendered = 0;
    listEl.replaceChildren();
    minorListEl.replaceChildren();
    minorTitleEl.hidden = true;
    emptyEl.hidden = state.filtered.length > 0;
    renderBatch();

    // Reflect the selection in the tag bar, the status line and the address bar.
    if (allChip) allChip.setAttribute('aria-pressed', String(selected.length === 0));
    for (const [tag, chip] of chips) {
      const on = state.selected.has(tag);
      // How many projects would be left after clicking this tag? Tags that
      // would leave nothing are greyed out (they can't be clicked).
      const after = on ? state.filtered.length : filterBy([...selected, tag]).length;
      chip.setAttribute('aria-pressed', String(on));
      chip.disabled = !on && after === 0;
      chip.querySelector('.chip__count').textContent = on ? '' : after;
      chip.setAttribute('aria-label', on ? tag : `${tag} (${after} project${after === 1 ? '' : 's'})`);
    }
    updateStatus();
    updateUrl();

    // If the visitor was far down the list, bring them back to the first result.
    if (resetScroll) {
      const top = listEl.getBoundingClientRect().top + window.scrollY - filterEl.offsetHeight - 16;
      if (window.scrollY > top) jumpTo(top);
    }
    keepListFilled();
  }

  function updateStatus() {
    const count = (n) => `${n} project${n === 1 ? '' : 's'}`;
    if (state.selected.size === 0)  statusEl.textContent = count(projects.length);
    else if (state.filtered.length) statusEl.textContent = `Showing ${state.filtered.length} of ${count(projects.length)}`;
    else                            statusEl.textContent = '';
  }

  function updateUrl() {
    try {
      const url = new URL(location.href);
      if (state.selected.size) url.searchParams.set('tags', [...state.selected].join(','));
      else                     url.searchParams.delete('tags');
      history.replaceState(null, '', url);
    } catch { /* e.g. opened straight from a file: not important */ }
  }


  /* ===========================================================================
     6. ENDLESS LIST
     Only `pageSize` projects are put on the page at first. A hidden marker
     (#sentinel) sits under the list; when it gets close to the screen, the next
     batch is added. So the page stays fast however many projects you add.
     =========================================================================== */
  let observer = null;

  function renderBatch() {
    const batch = state.filtered.slice(state.rendered, state.rendered + pageSize);
    for (const project of batch) {
      if (project.minor) { minorTitleEl.hidden = false; minorListEl.append(buildProject(project)); }
      else listEl.append(buildProject(project));
    }
    state.rendered += batch.length;
    sentinel.hidden = state.rendered >= state.filtered.length;
  }

  function setupObserver() {
    if (!('IntersectionObserver' in window)) return; // very old browser: everything gets shown at once
    observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      renderBatch();
      keepListFilled();
    }, { rootMargin: '0px 0px 800px 0px' });          // start loading 800px before the bottom
  }

  /** Make sure more projects keep arriving while the marker is near the screen. */
  function keepListFilled() {
    if (!observer) {
      while (state.rendered < state.filtered.length) renderBatch();
      return;
    }
    observer.unobserve(sentinel);                      // re-observing makes the browser check again
    if (state.rendered < state.filtered.length) observer.observe(sentinel);
  }


  /* ===========================================================================
     7. JUMPING TO A PROJECT
     Used by carousel clicks, by links like  yoursite.com/#drip  and by the
     browser's back button. A project might be hidden by the tag filter or not
     yet added to the list, so both are sorted out first.
     =========================================================================== */
  function showProject(id, { push = false } = {}) {
    if (!projects.some((p) => p.id === id)) return false;

    // 1. Hidden by the tag filter? Reset the filter.
    if (!state.filtered.some((p) => p.id === id)) {
      state.selected.clear();
      applyFilter();
    }
    // 2. Not added to the page yet? Add batches until it is.
    while (!document.getElementById(id) && state.rendered < state.filtered.length) renderBatch();
    const card = document.getElementById(id);
    if (!card) return false;

    // 3. Put it in the address bar (so Back works) and scroll to it.
    if (push) {
      try { history.pushState(null, '', `#${id}`); } catch { /* file:// – ignore */ }
    }
    card.scrollIntoView({ block: 'start' });          // stops below the tag bar, see .project in style.css
    card.classList.remove('is-flash');
    void card.offsetWidth;                             // restart the highlight animation
    card.classList.add('is-flash');
    keepListFilled();
    return true;
  }

  const idFromHash = () => decodeURIComponent(location.hash.slice(1));


  /* ===========================================================================
     8. START-UP
     =========================================================================== */
  validate();
  copyContactLinks();
  setupEmailReveal();
  setupObserver();
  buildTagBar();
  applyFilter();          // first batch of projects
  buildCarousel();

  // Keep jumps from landing underneath the sticky tag bar.
  const setStickyHeight = () => document.documentElement.style.setProperty('--sticky-h', `${filterEl.offsetHeight}px`);
  setStickyHeight();
  if ('ResizeObserver' in window) new ResizeObserver(setStickyHeight).observe(filterEl);

  // Opened with #some-project in the address, or navigating with the back button.
  if (location.hash) showProject(idFromHash());
  window.addEventListener('hashchange', () => showProject(idFromHash()));

  $('year').textContent = new Date().getFullYear();
})();
