export type Lang = 'id' | 'en';

const STORAGE_KEY = 'asahi3d_lang';

function detectInitialLang(): Lang {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'en' || q === 'id') return q;
  } catch {
    // ignore URL parsing errors
  }

  try {
    if (window.localStorage.getItem(STORAGE_KEY) === 'en') {
      return 'en';
    }
  } catch {
    // ignore storage access errors in sandboxed iframes
  }

  return 'id';
}

let currentLang: Lang = detectInitialLang();
document.documentElement.lang = currentLang;

const listeners = new Set<(lang: Lang) => void>();

function notifyListeners(lang: Lang): void {
  listeners.forEach((fn) => {
    try {
      fn(lang);
    } catch {
      // ignore listener errors
    }
  });
}

export function getLang(): Lang {
  return currentLang;
}

export function setLang(lang: Lang, options?: { notifyParent?: boolean; persist?: boolean }): void {
  const next: Lang = lang === 'en' ? 'en' : 'id';
  const changed = next !== currentLang;
  currentLang = next;
  document.documentElement.lang = next;

  if (options?.persist !== false) {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }

  if (options?.notifyParent !== false) {
    try {
      window.parent?.postMessage({ type: 'asahi3d:langChanged', lang: next }, '*');
    } catch {
      // ignore postMessage errors
    }
  }

  if (changed) {
    notifyListeners(next);
  }
}

export function onLangChange(listener: (lang: Lang) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Listen for language synchronization from Asahi 3D World Hub parent window
window.addEventListener('message', (ev: MessageEvent) => {
  const data = ev.data;
  if (
    data &&
    typeof data === 'object' &&
    data.type === 'asahi3d:setLang' &&
    (data.lang === 'id' || data.lang === 'en')
  ) {
    setLang(data.lang, { notifyParent: false, persist: true });
  }
});

// Listen for cross-tab / shared-origin localStorage updates
window.addEventListener('storage', (ev: StorageEvent) => {
  if (ev.key === STORAGE_KEY && (ev.newValue === 'id' || ev.newValue === 'en')) {
    setLang(ev.newValue, { notifyParent: false, persist: false });
  }
});

export interface UiStrings {
  pageTitle: string;
  brandTitle: string;
  brandSub: string;
  ariaCameraPresets: string;
  ariaRenderMode: string;
  ariaLanguage: string;
  presets: Record<string, string>;
  viewModes: {
    solid: string;
    section_aa: string;
    xray: string;
  };
  pinsTitle: string;
  pinsOn: string;
  pinsOff: string;
  panelTitle: string;
  panelLabel: string;
  driveLabel: string;
  stopBtn: string;
  runBtn: string;
  rpmUnit: string;
  inputSpeedLabel: string;
  explodedViewLabel: string;
  overlaysLabel: string;
  orbitRingLabel: string;
  vBeltsLabel: string;
  tabParts: string;
  tabDisplay: string;
  searchPlaceholder: string;
  catPills: {
    all: string;
    upper_eccentric: string;
    bearings: string;
    housing: string;
    lower_drive: string;
  };
  detailsCta: string;
  optViewExplode: string;
  explodeSliderLabel: string;
  optAppearanceQuality: string;
  paintFinishLabel: string;
  paintOptions: {
    teka_modern: string;
    teka_classic: string;
    plant_blue: string;
  };
  shadowQualityLabel: string;
  qualityOptions: {
    eco: string;
    balanced: string;
    high: string;
  };
  chkShowPins: string;
  chkOrbitRing: string;
  chkVBelts: string;
  optDrawingSpecs: string;
  drawingSpecs: Array<{ label: string; value: string }>;
  inspectorEmpty: string;
  backAllParts: string;
  prevTooltip: string;
  nextTooltip: string;
  focusViewBtn: string;
  isolateBtn: string;
  showAllBtn: string;
  subTabSpecs: string;
  subTabService: string;
  sectionOverview: string;
  sectionTechSpecs: string;
  sectionMaintChecklist: string;
  safetyProtocolTitle: string;
}

export const UI_TEXT: Record<Lang, UiStrings> = {
  id: {
    pageTitle: 'ROTEX GEARBOX 2D-ke-3D CAD Twin — PT. Asahimas Flat Glass',
    brandTitle: 'Rotex Gearbox',
    brandSub: 'SS41 · Drum Ø459 · Pulley Ø277,62',
    ariaCameraPresets: 'Preset Kamera',
    ariaRenderMode: 'Mode Tampilan',
    ariaLanguage: 'Pilihan Bahasa',
    presets: {
      overview: 'Ikhtisar',
      front: 'Portal Belt',
      section: 'Section A-A',
      taper: 'Turet',
      underside: 'Bawah'
    },
    viewModes: {
      solid: 'Solid',
      section_aa: 'Section A-A',
      xray: 'X-Ray'
    },
    pinsTitle: 'Tampilkan/sembunyikan pin callout 3D (P)',
    pinsOn: 'Pin AKTIF',
    pinsOff: 'Pin NONAKTIF',
    panelTitle: 'Tampilkan/sembunyikan panel (])',
    panelLabel: 'Panel',
    driveLabel: 'Penggerak',
    stopBtn: 'Hentikan',
    runBtn: 'Jalankan',
    rpmUnit: 'RPM',
    inputSpeedLabel: 'Kecepatan Input',
    explodedViewLabel: 'Tampilan Terurai',
    overlaysLabel: 'Lapisan Visual',
    orbitRingLabel: 'Cincin Orbit',
    vBeltsLabel: 'V-Belt',
    tabParts: 'Komponen',
    tabDisplay: 'Tampilan',
    searchPlaceholder: 'Cari komponen #1–15, 6410Z, NF410, taper...',
    catPills: {
      all: 'Semua',
      upper_eccentric: 'Turet',
      bearings: 'Bearing',
      housing: 'Rumah',
      lower_drive: 'Penggerak'
    },
    detailsCta: 'Detail',
    optViewExplode: 'Mode Tampilan & Urai',
    explodeSliderLabel: 'Urai',
    optAppearanceQuality: 'Tampilan & Kualitas',
    paintFinishLabel: 'Warna Cat',
    paintOptions: {
      teka_modern: 'Abu-Abu Pabrik (7035)',
      teka_classic: 'Oranye TEKA (2004)',
      plant_blue: 'Biru Pabrik (5015)'
    },
    shadowQualityLabel: 'Kualitas Bayangan',
    qualityOptions: {
      eco: 'Hemat (Baterai)',
      balanced: 'Seimbang',
      high: 'Tinggi (2K)'
    },
    chkShowPins: 'Tampilkan Pin Callout 3D',
    chkOrbitRing: 'Cincin Laser Orbit Girasi',
    chkVBelts: '5× V-Belt Karet Penggerak',
    optDrawingSpecs: 'Spesifikasi Gambar Teknik (1:5 Section A-A)',
    drawingSpecs: [
      { label: 'Drum Pulley Box', value: '316,0 T × Ø459,0 mm' },
      { label: 'Tutup Drum Atas', value: '340,0 T + 4× Kuping 45°' },
      { label: 'V-Pulley Penggerak', value: 'Ø277,62 mm (47 Dasar)' },
      { label: 'Poros Penggerak Utama', value: '344,0 P · Kerah Ø90' },
      { label: 'Turet Eksentrik', value: '+20,73 mm (138 / 124)' },
      { label: 'Taper Shaft', value: 'Ø50 → 36,84 + Pin' },
      { label: 'Pelat Dasar & Skid', value: '470² · Ø115,7 · 2× L50' }
    ],
    inspectorEmpty:
      'Klik pin bernomor atau komponen gearbox 3D mana saja untuk memeriksa dimensi Section A-A PT. Asahimas, kode bearing, dan protokol pemeliharaan.',
    backAllParts: 'Semua Komponen',
    prevTooltip: 'Sebelumnya',
    nextTooltip: 'Berikutnya',
    focusViewBtn: 'Fokus Tampilan',
    isolateBtn: 'Isolasi',
    showAllBtn: 'Tampilkan Semua',
    subTabSpecs: 'Spesifikasi',
    subTabService: 'Perawatan & K3',
    sectionOverview: 'Ringkasan',
    sectionTechSpecs: 'Spesifikasi Teknis',
    sectionMaintChecklist: 'Daftar Periksa Perawatan',
    safetyProtocolTitle: 'Protokol Keselamatan'
  },
  en: {
    pageTitle: 'ROTEX GEARBOX 2D-to-3D CAD Twin — PT. Asahimas Flat Glass',
    brandTitle: 'Rotex Gearbox',
    brandSub: 'SS41 · Ø459 Drum · Ø277.62 Pulley',
    ariaCameraPresets: 'Camera Presets',
    ariaRenderMode: 'Render Mode',
    ariaLanguage: 'Language',
    presets: {
      overview: 'Overview',
      front: 'Belt Portal',
      section: 'Sec A-A',
      taper: 'Turret',
      underside: 'Under'
    },
    viewModes: {
      solid: 'Solid',
      section_aa: 'Section A-A',
      xray: 'X-Ray'
    },
    pinsTitle: 'Toggle 3D callout pins (P)',
    pinsOn: 'Pins ON',
    pinsOff: 'Pins OFF',
    panelTitle: 'Toggle panel (])',
    panelLabel: 'Panel',
    driveLabel: 'Drive',
    stopBtn: 'Stop',
    runBtn: 'Run',
    rpmUnit: 'RPM',
    inputSpeedLabel: 'Input Speed',
    explodedViewLabel: 'Exploded View',
    overlaysLabel: 'Overlays',
    orbitRingLabel: 'Orbit Ring',
    vBeltsLabel: 'V-Belts',
    tabParts: 'Parts',
    tabDisplay: 'Display',
    searchPlaceholder: 'Search assemblies #1–15, 6410Z, NF410, taper...',
    catPills: {
      all: 'All',
      upper_eccentric: 'Turret',
      bearings: 'Bearings',
      housing: 'Casing',
      lower_drive: 'Drive'
    },
    detailsCta: 'Details',
    optViewExplode: 'View Mode & Explode',
    explodeSliderLabel: 'Explode',
    optAppearanceQuality: 'Appearance & Quality',
    paintFinishLabel: 'Paint Finish',
    paintOptions: {
      teka_modern: 'Factory Grey (7035)',
      teka_classic: 'TEKA Orange (2004)',
      plant_blue: 'Plant Blue (5015)'
    },
    shadowQualityLabel: 'Shadow Quality',
    qualityOptions: {
      eco: 'Eco (Battery)',
      balanced: 'Balanced',
      high: 'High (2K)'
    },
    chkShowPins: 'Show 3D Callout Pins',
    chkOrbitRing: 'Gyratory Orbit Laser Ring',
    chkVBelts: '5× Driven Rubber V-Belts',
    optDrawingSpecs: 'Engineering Drawing Specs (1:5 Section A-A)',
    drawingSpecs: [
      { label: 'Pulley Box Drum', value: '316.0 H × Ø459.0 mm' },
      { label: 'Top Drum Cover', value: '340.0 H + 4× 45° Lugs' },
      { label: 'Driven V-Pulley', value: 'Ø277.62 mm (47 Base)' },
      { label: 'Main Drive Shaft', value: '344.0 L · Ø90 Collar' },
      { label: 'Eccentric Turret', value: '+20.73 mm (138 / 124)' },
      { label: 'Taper Shaft', value: 'Ø50 → 36.84 + Pin' },
      { label: 'Base & Skids', value: '470² · Ø115.7 · 2× L50' }
    ],
    inspectorEmpty:
      'Click any numbered pin or 3D gearbox part to inspect PT. Asahimas Section A-A dimensions, bearing codes, and maintenance protocols.',
    backAllParts: 'All Parts',
    prevTooltip: 'Previous',
    nextTooltip: 'Next',
    focusViewBtn: 'Focus View',
    isolateBtn: 'Isolate',
    showAllBtn: 'Show All',
    subTabSpecs: 'Specifications',
    subTabService: 'Maintenance & Safety',
    sectionOverview: 'Overview',
    sectionTechSpecs: 'Technical Specifications',
    sectionMaintChecklist: 'Maintenance Checklist',
    safetyProtocolTitle: 'Safety Protocol'
  }
};
