/**
 * Brand, icon, and balanced enterprise Light-default UI/UX layer for Asahi All In One Tools.
 * Zero Gemini text/icons; crisp architectural Asahi Document Emblem + clean Google-inspired workspace.
 */

export function buildAsahiIconSvg(darkBg = false) {
  const id = darkBg ? 'asahiDocD' : 'asahiDocL';
  return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${id}" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B57D0"/>
      <stop offset="100%" stop-color="#2563EB"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#${id})"/>
  <path d="M20 15H37L46 24V46C46 47.6569 44.6569 49 43 49H20C18.3431 49 17 47.6569 17 46V18C17 16.3431 18.3431 15 20 15Z" fill="#FFFFFF" fill-opacity="0.96"/>
  <path d="M37 15V24H46L37 15Z" fill="#93C5FD"/>
  <path d="M31.5 27L24.5 43H28.1L29.6 39.4H35.2L36.7 43H40.3L33.3 27H31.5ZM30.6 36.4L32.4 31.8L34.2 36.4H30.6Z" fill="#0B57D0"/>
</svg>`;
}

export function buildAsahiWordmarkSvg({
  textColor = '#0F172A',
  subColor = '#64748B',
  includeSub = true,
  width = 256,
  height = 36,
} = {}) {
  const icon = `<defs>
    <linearGradient id="asahiWmGrad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0B57D0"/>
      <stop offset="100%" stop-color="#2563EB"/>
    </linearGradient>
  </defs>
  <g transform="translate(0,4)">
    <rect x="0" y="0" width="28" height="28" rx="8" fill="url(#asahiWmGrad)"/>
    <path d="M13.1 7L8.2 21H11.2L12.3 17.6H16.1L17.2 21H20.2L15.3 7H13.1ZM13 15.1L14.2 11.1L15.4 15.1H13Z" fill="#FFFFFF"/>
  </g>`;

  const label = includeSub
    ? `<text x="38" y="16.5" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="13.5" font-weight="800" letter-spacing="0.02em" fill="#0B57D0">ASAHI</text>
       <text x="86" y="16.5" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="13.5" font-weight="700" letter-spacing="-0.015em" fill="${textColor}">All In One Tools</text>
       <text x="38" y="29" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="8.2" font-weight="600" letter-spacing="0.09em" fill="${subColor}">PDF &amp; DOCUMENT SUITE</text>`
    : `<text x="38" y="22" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="14.5" font-weight="700" letter-spacing="-0.015em" fill="${textColor}">Asahi All In One Tools</text>`;

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg">${icon}${label}</svg>`;
}

export function buildAsahiWordmarkOnlySvg({
  textColor = '#0F172A',
  accentColor = '#0B57D0',
} = {}) {
  const pillText = '#FFFFFF';
  const dividerColor = textColor === '#F1F5F9' ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.16)';
  return `<svg width="236" height="32" viewBox="0 0 236 32" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="asahiPillGrad" x1="0" y1="4" x2="64" y2="28" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${accentColor}"/>
      <stop offset="100%" stop-color="#2563EB"/>
    </linearGradient>
  </defs>
  <rect x="0" y="5" width="60" height="22" rx="6.5" fill="url(#asahiPillGrad)"/>
  <text x="30" y="20" text-anchor="middle" font-family="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" font-size="11.5" font-weight="800" letter-spacing="0.08em" fill="${pillText}">ASAHI</text>
  <line x1="69" y1="8" x2="69" y2="24" stroke="${dividerColor}" stroke-width="1.25" stroke-linecap="round"/>
  <text x="78" y="20.5" font-family="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" font-size="14.5" font-weight="700" letter-spacing="-0.02em" fill="${textColor}">All In One Tools</text>
</svg>`;
}

export function resolveCustomLogoSvg(pathname) {
  const p = pathname.toLowerCase();
  if (p === '/favicon.svg' || p.endsWith('logo-tooltip.svg')) {
    return buildAsahiIconSvg(false);
  }
  if (p.includes('wordmark-dark')) {
    return buildAsahiWordmarkOnlySvg({ textColor: '#F1F5F9', accentColor: '#60A5FA' });
  }
  if (p.includes('wordmark-light')) {
    return buildAsahiWordmarkOnlySvg({ textColor: '#0F172A', accentColor: '#0B57D0' });
  }
  if (p.includes('notextdark')) {
    return buildAsahiIconSvg(true);
  }
  if (p.includes('notextlight') || p.includes('notext')) {
    return buildAsahiIconSvg(false);
  }
  if (p.includes('whitetext') || p.includes('logindarkmodeheader')) {
    return buildAsahiWordmarkSvg({ textColor: '#F1F5F9', subColor: '#94A3B8' });
  }
  if (p.includes('greytext')) {
    return buildAsahiWordmarkSvg({ textColor: '#475569', subColor: '#64748B' });
  }
  if (p.includes('/modern-logo/') && p.endsWith('.svg')) {
    return buildAsahiWordmarkSvg({ textColor: '#0F172A', subColor: '#475569' });
  }
  if (p === '/api-wordmark.svg') {
    return buildAsahiWordmarkSvg({ textColor: '#0F172A', subColor: '#475569' });
  }
  return null;
}

const HEAD_DEFAULT_LIGHT = `<script>
  try {
    var _apKey = "stirlingpdf_preferences";
    var _apCur = JSON.parse(localStorage.getItem(_apKey) || "{}");
    if (!_apCur.theme || _apCur.theme === "system") {
      _apCur.theme = "light";
      localStorage.setItem(_apKey, JSON.stringify(_apCur));
    }
  } catch (e) {}
</script>`;

const COPYRIGHT_BANNER_HTML = `
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
<style id="asahi-brand-style">
  :root,
  [data-theme="light"],
  [data-mantine-color-scheme="light"] {
    --c-bg: #FFFFFF !important;
    --c-bg-raised: #F0F4F9 !important;
    --c-text: #0F172A !important;
    --text-brand-accent: #0B57D0 !important;
    --c-accent-text: #0B57D0 !important;
    --mantine-primary-color-filled: #0B57D0 !important;
    --mantine-primary-color-filled-hover: #0842A0 !important;
    --landing-inner-paper-bg: linear-gradient(180deg, #F8FAFC 0%, #F0F4F9 100%) !important;
    --landing-inner-paper-border: rgba(11, 87, 208, 0.16) !important;
    --landing-drop-inner-paper-border: #0B57D0 !important;
    --asahi-chip-bg: #F3F6FB;
    --asahi-chip-hover: #E8F0FE;
    --asahi-chip-border: rgba(15, 23, 42, 0.08);
    --asahi-muted: #475569;
    --asahi-rail-bg: #F3F6FB;
  }

  [data-theme="dark"],
  [data-mantine-color-scheme="dark"] {
    --c-bg: #0F172A !important;
    --c-bg-raised: #1E293B !important;
    --c-text: #F1F5F9 !important;
    --text-brand-accent: #60A5FA !important;
    --c-accent-text: #93C5FD !important;
    --asahi-chip-bg: #1E293B;
    --asahi-chip-hover: #283548;
    --asahi-chip-border: rgba(255, 255, 255, 0.1);
    --asahi-muted: #94A3B8;
    --asahi-rail-bg: #1E293B;
  }

  html, body {
    font-family: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif !important;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  /* Clean architectural canvas with subtle cobalt ambient halo */
  ._workbenchScrollable_1cc8i_56 {
    background-color: var(--c-bg) !important;
    background-image:
      radial-gradient(ellipse 68% 46% at 50% 8%, rgba(37, 99, 235, 0.06) 0%, transparent 72%),
      radial-gradient(ellipse 42% 32% at 78% 24%, rgba(14, 165, 233, 0.045) 0%, transparent 70%) !important;
  }

  /* Sidebar brand wordmark crisp scaling */
  .sui-logo__wordmark {
    width: auto !important;
    max-width: none !important;
    object-fit: contain;
    height: 1.65rem !important;
  }

  /* Hide small SVG wordmark inside center hero so our large HTML display headline shines cleanly */
  .landing-logo-enter .sui-logo__wordmark {
    display: none !important;
  }
  .landing-logo-enter {
    gap: 10px !important;
    margin-bottom: 6px !important;
  }
  .landing-logo-enter .sui-logo__mark {
    width: 68px !important;
    height: 68px !important;
    filter: drop-shadow(0 10px 22px rgba(11, 87, 208, 0.22));
  }

  /* Polished surface containers */
  .quick-nav-rail-surface {
    background-color: var(--asahi-rail-bg) !important;
    border-color: transparent !important;
  }
  .file-sidebar-controls,
  .file-sidebar-files-box {
    background-color: var(--asahi-rail-bg) !important;
    border-radius: 16px !important;
    border: 1px solid var(--asahi-chip-border) !important;
  }

  /* Search bar pill */
  input[placeholder*="Search"] {
    border-radius: 9999px !important;
  }

  /* Center Dropzone inner paper balanced alignment */
  .m_7485cace.mantine-Container-root {
    max-width: 780px !important;
    width: 100% !important;
    margin-left: auto !important;
    margin-right: auto !important;
  }

  /* Primary Add Files button & QR icon perfectly aligned */
  .landing-actions-enter {
    margin-top: 2px !important;
    margin-bottom: 6px !important;
  }
  .landing-actions-enter .sui-btn--primary {
    background: linear-gradient(135deg, #0B57D0 0%, #2563EB 100%) !important;
    color: #FFFFFF !important;
    border: none !important;
    border-radius: 9999px !important;
    height: 48px !important;
    padding: 0 32px !important;
    font-weight: 700 !important;
    font-size: 14.5px !important;
    letter-spacing: -0.01em !important;
    box-shadow: 0 8px 20px -4px rgba(11, 87, 208, 0.34) !important;
    transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.18s ease !important;
  }
  .landing-actions-enter .sui-btn--primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 26px -4px rgba(37, 99, 235, 0.42) !important;
  }
  .landing-actions-enter button:not(.sui-btn--primary) {
    border-radius: 9999px !important;
    height: 48px !important;
    min-width: 48px !important;
  }

  /* Right sidebar tool rows */
  .tool-button-container .tool-button {
    border-radius: 10px !important;
    padding-left: 12px !important;
    padding-right: 12px !important;
    transition: background-color 0.15s ease, color 0.15s ease, transform 0.15s ease !important;
    margin: 1px 0;
  }
  .tool-button-container .tool-button:hover:not([disabled]):not([data-disabled="true"]) {
    background-color: var(--asahi-chip-hover) !important;
    color: var(--c-accent-text) !important;
    transform: translateX(2px);
  }

  /* Custom Big Balanced Display Title + Subtitle + Quick Dock */
  #asahi-hero-stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin: 4px auto 18px;
    padding: 0 12px;
  }
  #asahi-display-title {
    margin: 0 0 10px;
    font-size: 34px;
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.12;
    color: var(--c-text);
  }
  #asahi-display-title .asahi-blue {
    color: #0B57D0;
  }
  [data-theme="dark"] #asahi-display-title .asahi-blue,
  [data-mantine-color-scheme="dark"] #asahi-display-title .asahi-blue {
    color: #60A5FA;
  }
  #asahi-hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 5px 15px;
    border-radius: 9999px;
    background: #E8F0FE;
    color: #0B57D0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    margin-bottom: 10px;
    border: 1px solid rgba(11, 87, 208, 0.15);
  }
  [data-theme="dark"] #asahi-hero-badge,
  [data-mantine-color-scheme="dark"] #asahi-hero-badge {
    background: rgba(96, 165, 250, 0.14);
    color: #93C5FD;
    border-color: rgba(147, 197, 253, 0.25);
  }
  #asahi-hero-subtitle {
    font-size: 14.5px;
    line-height: 1.55;
    color: var(--asahi-muted);
    max-width: 520px;
    margin: 0;
    font-weight: 500;
  }

  #asahi-quick-dock {
    margin: 24px auto 26px;
    max-width: 720px;
    width: 100%;
    padding: 0 8px;
  }
  #asahi-quick-dock-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--asahi-muted);
    margin-bottom: 12px;
    padding: 0 4px;
  }
  #asahi-quick-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }
  @media (max-width: 760px) {
    #asahi-display-title {
      font-size: 26px;
    }
    #asahi-quick-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .asahi-qcard {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 11px;
    min-height: 116px;
    text-align: left;
    padding: 16px 17px;
    border-radius: 16px;
    background: var(--asahi-chip-bg);
    border: 1px solid var(--asahi-chip-border);
    cursor: pointer;
    transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
  }
  .asahi-qcard:hover {
    transform: translateY(-2px);
    background: #FFFFFF;
    border-color: rgba(11, 87, 208, 0.34);
    box-shadow: 0 10px 24px -10px rgba(11, 87, 208, 0.22), 0 3px 8px rgba(15, 23, 42, 0.04);
  }
  [data-theme="dark"] .asahi-qcard:hover,
  [data-mantine-color-scheme="dark"] .asahi-qcard:hover {
    background: #273449;
    border-color: rgba(147, 197, 253, 0.38);
  }
  .asahi-qicon {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .asahi-qtitle {
    font-size: 13.5px;
    font-weight: 700;
    color: var(--c-text);
    line-height: 1.25;
  }
  .asahi-qdesc {
    font-size: 11.5px;
    color: var(--asahi-muted);
    margin-top: 3px;
    line-height: 1.38;
  }

  /* Slim scrollbar */
  ::-webkit-scrollbar {
    width: 7px;
    height: 7px;
  }
  ::-webkit-scrollbar-thumb {
    background: rgba(71, 85, 105, 0.22);
    border-radius: 9999px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: rgba(11, 87, 208, 0.45);
  }

  #asahi-copyright-bar {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: 10px;
    z-index: 9999;
    padding: 4px 14px;
    border-radius: 9999px;
    font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
    font-size: 11px;
    font-weight: 600;
    background: rgba(243, 246, 251, 0.92);
    color: #475569;
    border: 1px solid rgba(15, 23, 42, 0.09);
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
    backdrop-filter: blur(8px);
    pointer-events: none;
    user-select: none;
  }
  [data-mantine-color-scheme="dark"] #asahi-copyright-bar,
  [data-theme="dark"] #asahi-copyright-bar {
    background: rgba(30, 41, 59, 0.9);
    color: #CBD5E1;
    border-color: rgba(255, 255, 255, 0.12);
  }
</style>
<div id="asahi-copyright-bar">&copy; Created by M. Fadlan Alamsyah - 2026</div>
<script>
  (function () {
    var TARGET = 'Asahi All In One Tools';
    var ASAHI_DOC_MARK_SVG = '<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;"><defs><linearGradient id="asahiMarkGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#0B57D0"/><stop offset="100%" stop-color="#2563EB"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="16" fill="url(#asahiMarkGrad)"/><path d="M20 15H37L46 24V46C46 47.6569 44.6569 49 43 49H20C18.3431 49 17 47.6569 17 46V18C17 16.3431 18.3431 15 20 15Z" fill="#FFFFFF" fill-opacity="0.96"/><path d="M37 15V24H46L37 15Z" fill="#93C5FD"/><path d="M31.5 27L24.5 43H28.1L29.6 39.4H35.2L36.7 43H40.3L33.3 27H31.5ZM30.6 36.4L32.4 31.8L34.2 36.4H30.6Z" fill="#0B57D0"/></svg>';

    function fixTitle() {
      if (document.title && /stirling/i.test(document.title)) {
        document.title = document.title.replace(/Stirling[-\\s]*PDF(\\s*-\\s*30M\\+?\\s*Downloads)?/gi, TARGET);
      } else if (!document.title) {
        document.title = TARGET;
      }
    }

    function upgradeLogoMarks() {
      document.querySelectorAll('.sui-logo__mark, .sui-brandmark').forEach(function (el) {
        if (el.getAttribute('data-asahi-mark') === '1') return;
        el.setAttribute('data-asahi-mark', '1');
        if (el.tagName && el.tagName.toLowerCase() === 'svg') {
          el.setAttribute('viewBox', '0 0 64 64');
          el.setAttribute('aria-label', 'Asahi All In One Tools');
          el.innerHTML = '<defs><linearGradient id="asahiRailGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#0B57D0"/><stop offset="100%" stop-color="#2563EB"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="16" fill="url(#asahiRailGrad)"/><path d="M20 15H37L46 24V46C46 47.6569 44.6569 49 43 49H20C18.3431 49 17 47.6569 17 46V18C17 16.3431 18.3431 15 20 15Z" fill="#FFFFFF" fill-opacity="0.96"/><path d="M37 15V24H46L37 15Z" fill="#93C5FD"/><path d="M31.5 27L24.5 43H28.1L29.6 39.4H35.2L36.7 43H40.3L33.3 27H31.5ZM30.6 36.4L32.4 31.8L34.2 36.4H30.6Z" fill="#0B57D0"/>';
        } else {
          el.innerHTML = ASAHI_DOC_MARK_SVG;
        }
      });
    }

    var QUICK_TOOLS = [
      { match: ['Convert'], title: 'Convert Office to PDF', desc: 'Word, Excel, PowerPoint & HTML with exact layout', bg: '#E8F0FE', fg: '#0B57D0', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>' },
      { match: ['Compress'], title: 'Compress PDF', desc: 'Reduce file size cleanly without blurring photos', bg: '#E6F4EA', fg: '#137333', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>' },
      { match: ['Merge'], title: 'Merge Documents', desc: 'Combine multiple PDFs cleanly in exact page order', bg: '#F3E8FD', fg: '#7B1FA2', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>' },
      { match: ['Split'], title: 'Split & Extract', desc: 'Separate chapters or extract specific page ranges', bg: '#FEF7E0', fg: '#B06000', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>' },
      { match: ['PDF Text Editor', 'Redact'], title: 'Edit or Redact PDF', desc: 'Edit text inline, annotate, or permanently redact', bg: '#FCE8E6', fg: '#C5221F', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' },
      { match: ['Add Password', 'Sign'], title: 'Protect & Sign PDF', desc: 'Lock with AES-256 encryption or add signatures', bg: '#E4F7FB', fg: '#007B83', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' }
    ];

    function triggerSidebarTool(names) {
      var buttons = Array.from(document.querySelectorAll('.tool-button'));
      for (var i = 0; i < names.length; i++) {
        var target = names[i].toLowerCase();
        var btn = buttons.find(function (b) {
          var txt = (b.innerText || '').trim().toLowerCase();
          return txt === target || txt.indexOf(target) === 0;
        });
        if (btn && !btn.disabled && btn.getAttribute('data-disabled') !== 'true') {
          btn.click();
          return;
        }
      }
    }

    function enhanceLanding() {
      upgradeLogoMarks();
      var logo = document.querySelector('.landing-logo-enter');
      var actions = document.querySelector('.landing-actions-enter');
      if (!logo || !actions) return;

      if (!document.getElementById('asahi-hero-stack') && logo.parentElement) {
        var stack = document.createElement('div');
        stack.id = 'asahi-hero-stack';

        var title = document.createElement('h1');
        title.id = 'asahi-display-title';
        title.innerHTML = '<span class="asahi-blue">ASAHI</span> All In One Tools';
        stack.appendChild(title);

        var badge = document.createElement('div');
        badge.id = 'asahi-hero-badge';
        badge.innerHTML = '<span style="width:7px;height:7px;border-radius:999px;background:#0B57D0;display:inline-block;"></span>PT ASAHIMAS FLAT GLASS TBK &bull; PDF WORKSTATION';
        stack.appendChild(badge);

        var sub = document.createElement('p');
        sub.id = 'asahi-hero-subtitle';
        sub.textContent = 'Convert, compress, merge, split, edit, and secure documents — fast, private, and with exact original quality.';
        stack.appendChild(sub);

        logo.insertAdjacentElement('afterend', stack);
      }

      if (!document.getElementById('asahi-quick-dock')) {
        var dock = document.createElement('div');
        dock.id = 'asahi-quick-dock';

        var hdr = document.createElement('div');
        hdr.id = 'asahi-quick-dock-header';
        hdr.innerHTML = '<span>Quick Actions</span><span>Press Ctrl+K to search all tools</span>';
        dock.appendChild(hdr);

        var grid = document.createElement('div');
        grid.id = 'asahi-quick-grid';

        QUICK_TOOLS.forEach(function (item) {
          var card = document.createElement('button');
          card.type = 'button';
          card.className = 'asahi-qcard';
          card.innerHTML =
            '<span class="asahi-qicon" style="background:' + item.bg + ';color:' + item.fg + ';">' + item.svg + '</span>' +
            '<span><span class="asahi-qtitle" style="display:block;">' + item.title + '</span><span class="asahi-qdesc" style="display:block;">' + item.desc + '</span></span>';
          card.addEventListener('click', function () {
            triggerSidebarTool(item.match);
          });
          grid.appendChild(card);
        });

        dock.appendChild(grid);
        actions.insertAdjacentElement('afterend', dock);
      }
    }

    fixTitle();
    enhanceLanding();
    var obs = new MutationObserver(function () {
      fixTitle();
      enhanceLanding();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  })();
</script>
`;

export function rewriteIndexHtml(html) {
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, '<title>Asahi All In One Tools</title>')
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      '<meta name="description" content="Asahi All In One Tools - All-in-One PDF & Document Workstation by PT Asahimas Flat Glass Tbk." />'
    )
    .replace(/p\.theme\s*\|\|\s*"system"/g, 'p.theme || "light"')
    .replace(/Stirling PDF\s*-\s*30M\+ Downloads/gi, 'Asahi All In One Tools')
    .replace(/Stirling[-\s]PDF/g, 'Asahi All In One Tools');

  out = out.replace(/<!-- Apply theme before first paint/i, `${HEAD_DEFAULT_LIGHT}\n    <!-- Apply theme before first paint`);

  if (!out.includes('asahi-copyright-bar')) {
    out = out.replace(/<\/body>/i, `${COPYRIGHT_BANNER_HTML}\n</body>`);
  }
  return out;
}

export function rewriteManifestJson(text) {
  return text.replace(/Stirling[-\s]PDF/g, 'Asahi All In One Tools');
}

export function rewriteTranslationToml(toml) {
  return toml
    .replace(/Search Stirling/g, 'Search Asahi Tools')
    .replace(/Stirling PDF Inc\.?/g, 'PT Asahimas Flat Glass Tbk')
    .replace(/Stirling Cloud/g, 'Asahi Cloud')
    .replace(/Stirling-PDF/g, 'Asahi All In One Tools')
    .replace(/Stirling PDF/g, 'Asahi All In One Tools')
    .replace(/Stirling\.com/g, 'Asahi All In One Tools')
    .replace(/(["'][^"'\n]*?)Stirling V2([^"'\n]*?["'])/g, '$1Asahi All In One Tools$2')
    .replace(/(["'][^"'\n]*?)Stirling (to |does |still |account|for )([^"'\n]*?["'])/g, '$1Asahi All In One Tools $2$3');
}

export function rewriteBundleJs(js) {
  return js
    .replace(/theme:"system"/g, 'theme:"light"')
    .replace(/"Search Stirling"/g, '"Search Asahi Tools"')
    .replace(/alt:c="Stirling"/g, 'alt:c="Asahi All In One Tools"')
    .replace(/"Stirling PDF"/g, '"Asahi All In One Tools"')
    .replace(/"Stirling-PDF"/g, '"Asahi All In One Tools"')
    .replace(/"Stirling PDF V2 /g, '"Asahi All In One Tools ')
    .replace(/Stirling PDF is now ready/g, 'Asahi All In One Tools is now ready')
    .replace(/make Stirling PDF better/g, 'make Asahi All In One Tools better')
    .replace(/make Stirling PDF a powerful/g, 'make Asahi All In One Tools a powerful')
    .replace(/not already a Stirling PDF user/g, 'not already an Asahi All In One Tools user')
    .replace(/Requires your Stirling-PDF server/g, 'Requires your Asahi All In One Tools server')
    .replace(/A new version of Stirling-PDF/g, 'A new version of Asahi All In One Tools');
}
