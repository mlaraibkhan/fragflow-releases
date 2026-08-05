/*
 * The page is static but the release data is not, so everything below is read from the
 * GitHub API at view time. Publishing a version updates this page with no redeploy.
 */
const OWNER = 'mlaraibkhan';
const REPO = 'fragflow-releases';
const RELEASES_URL = `https://github.com/${OWNER}/${REPO}/releases`;

/**
 * The API allows 60 unauthenticated calls an hour per IP, and that budget is shared by
 * everyone behind the same address. Keeping the last good answer means a visitor on a
 * busy office or mobile network still sees a version and a working download link
 * instead of an error, for data that only changes on release day anyway.
 */
const CACHE_KEY = 'fragflow:releases';

const remember = (releases) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(releases));
  } catch {
    // Private browsing or a full quota. The page works without the cache.
  }
};

const recall = () => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
  } catch {
    return null;
  }
};

const installerOf = (release) =>
  (release.assets ?? []).find((asset) => asset.name.endsWith('.exe'));

const formatSize = (bytes) => `${Math.round(bytes / 1024 / 1024)} MB`;

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

const escapeHtml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * A deliberately small renderer for the subset of Markdown the changelog actually uses.
 * Everything is escaped before any tag is introduced, so a release body can never inject
 * markup into the page.
 */
function renderNotes(markdown) {
  const lines = escapeHtml(markdown).split(/\r?\n/);
  const html = [];
  let list = null;

  const closeList = () => {
    if (list) {
      html.push(`<ul>${list.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`);
      list = null;
    }
  };

  for (const line of lines) {
    const heading = line.match(/^#{2,4}\s+(.*)$/);
    const bullet = line.match(/^[-*]\s+(.*)$/);
    const rule = /^-{3,}$/.test(line.trim());

    if (rule) {
      closeList();
      html.push('<hr>');
    } else if (heading) {
      closeList();
      html.push(`<h4>${inline(heading[1])}</h4>`);
    } else if (bullet) {
      list ??= [];
      list.push(bullet[1]);
    } else if (line.trim() === '') {
      closeList();
    } else if (list) {
      // Wrapped continuation of the previous bullet.
      list[list.length - 1] += ` ${line.trim()}`;
    } else {
      html.push(`<p>${inline(line.trim())}</p>`);
    }
  }

  closeList();
  return html.join('');
}

const inline = (text) =>
  text
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');

/**
 * The button is the one thing on the page that must never point somewhere surprising.
 * A beta is a deliberate opt-in, so it belongs in the changelog below but not behind the
 * download button, and a release with no installer attached cannot be offered at all.
 */
const downloadable = (releases) =>
  releases.find((release) => !release.prerelease && installerOf(release));

/**
 * @param stale True when this came from the cache rather than from GitHub just now, in
 *   which case a newer version may exist and the button must not claim otherwise.
 */
function showLatest(release, stale = false) {
  const installer = installerOf(release);
  if (!installer) return;

  const button = document.getElementById('download');
  const meta = document.getElementById('download-meta');

  button.href = installer.browser_download_url;
  meta.textContent = stale
    ? `${release.tag_name} · ${formatSize(installer.size)} · last known`
    : `${release.tag_name} · ${formatSize(installer.size)} · free`;
  button.title = stale
    ? `GitHub could not be reached, so this is the newest version this browser has seen. Check ${RELEASES_URL} for anything newer.`
    : '';
}

function renderReleases(releases) {
  const target = document.getElementById('releases');

  if (releases.length === 0) {
    target.innerHTML = `<p class="muted">No releases published yet. <a href="${RELEASES_URL}">Watch the repo</a> to hear about the first one.</p>`;
    return;
  }

  target.innerHTML = releases
    .map((release) => {
      const installer = installerOf(release);
      const size = installer ? `<span class="release-size">${formatSize(installer.size)}</span>` : '';
      // Betas stay listed but are named as such, since the download button skips them.
      const badge = release.prerelease ? '<span class="release-pre">pre-release</span>' : '';
      const download = installer
        ? `<a class="release-download" href="${installer.browser_download_url}">Download ${escapeHtml(release.tag_name)} for Windows</a>`
        : '';

      return `
        <article class="release">
          <div class="release-head">
            <span class="release-version">${escapeHtml(release.tag_name)}</span>
            ${badge}
            <span class="release-date">${formatDate(release.published_at)}</span>
            ${size}
          </div>
          <div class="release-body">${renderNotes(release.body ?? '')}</div>
          ${download}
        </article>`;
    })
    .join('');
}

async function loadReleases() {
  const target = document.getElementById('releases');

  try {
    const response = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/releases?per_page=10`);
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);

    const releases = (await response.json()).filter((release) => !release.draft);
    const latest = downloadable(releases);
    if (latest) showLatest(latest);
    renderReleases(releases);
    remember(releases);
  } catch {
    const cached = recall();

    if (cached?.length) {
      const latest = downloadable(cached);
      if (latest) showLatest(latest, true);
      renderReleases(cached);
      target.insertAdjacentHTML(
        'beforeend',
        `<p class="muted">GitHub is not answering right now, so this is the last copy this browser loaded. <a href="${RELEASES_URL}">Check for newer releases</a>.</p>`,
      );
      return;
    }

    // Rate limiting is the usual cause and it is temporary, so point at the source
    // rather than pretending there is nothing to download.
    target.innerHTML = `<p class="muted">Could not reach GitHub just now. <a href="${RELEASES_URL}">See every release and download directly</a>.</p>`;
  }
}

function revealOnScroll() {
  const items = document.querySelectorAll('.reveal');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('shown'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('shown');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  items.forEach((item) => observer.observe(item));
}

/**
 * Autoplay is unreliable for a clip that starts below the fold, and a video playing
 * out of sight is wasted bandwidth either way. Start it when it comes into view, stop it
 * when it leaves, and leave it alone entirely if the visitor asked for less motion.
 */
function playClipsInView() {
  const clips = document.querySelectorAll('video[autoplay]');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const clip of clips) {
      clip.autoplay = false;
      clip.loop = false;
      clip.pause();
    }
    return;
  }

  if (!('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) void entry.target.play().catch(() => {});
        else entry.target.pause();
      }
    },
    { threshold: 0.25 },
  );

  clips.forEach((clip) => observer.observe(clip));
}

/**
 * Example montages are large binaries published separately from the page, so each slot
 * asks whether its file exists before it commits to a player. A slot with nothing behind
 * it removes itself, so the page never advertises footage it does not have.
 */
async function fillClipSlots() {
  await Promise.all(
    [...document.querySelectorAll('.slot')].map(async (slot) => {
      const source = slot.dataset.video;
      const label = slot.dataset.label ?? 'Example';

      try {
        const response = await fetch(source, { method: 'HEAD' });
        if (!response.ok) throw new Error(`${source} is not published`);
      } catch {
        slot.remove();
        return;
      }

      const video = document.createElement('video');
      video.src = source;
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', `${label}, rendered by fragflow from one CS2 round`);
      slot.replaceChildren(video);
    }),
  );
}

revealOnScroll();
playClipsInView();
void fillClipSlots();
void loadReleases();
