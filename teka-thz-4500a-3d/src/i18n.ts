export type Lang = 'id' | 'en';

const STORAGE_KEY = 'asahi3d_lang';

type LangListener = (lang: Lang) => void;

const listeners = new Set<LangListener>();

function readInitialLang(): Lang {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('lang');
    if (q === 'en' || q === 'id') return q;
  } catch {
    // ignore URL parsing errors
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'id') return stored;
  } catch {
    // ignore storage access errors in restricted iframes
  }

  return 'id';
}

let currentLang: Lang = readInitialLang();

export const UI_TEXT = {
  id: {
    pageTitle: 'TEKA THZ 4500 A — Pelatih Mixer Interaktif 3D',
    brandSub: '4.500 L · 110 kW',
    ariaCamera: 'Kamera',
    ariaRenderMode: 'Mode Tampilan',
    ariaLanguage: 'Bahasa',
    presets: {
      overview: 'Ikhtisar',
      inside: 'Dalam',
      underside: 'Bawah',
      discharge: 'Pintu',
      top: 'Atas'
    } as Record<string, string>,
    viewSolid: 'Solid',
    viewOpenHood: 'Tudung Terbuka',
    viewXray: 'X-Ray',
    pinsTitle: 'Tampilkan/sembunyikan pin penanda 3D (P)',
    pinsOn: 'Pin AKTIF',
    pinsOff: 'Pin MATI',
    panelTitle: 'Tampilkan/sembunyikan panel (])',
    panelBtn: 'Panel',
    ctrlDrive: 'Penggerak',
    btnRun: 'Jalankan',
    btnStop: 'Hentikan',
    interlock: 'INTERLOCK',
    ctrlFoldingHood: 'Tudung Lipat',
    chkHatch: 'Palka',
    ctrlDischargeGate: 'Pintu Pembuangan',
    gateClosed: 'TERTUTUP',
    gatePartial: 'SEBAGIAN',
    gateOpen: 'TERBUKA',
    ctrlLoad: 'Muatan',
    chkConcreteBatch: 'Adonan beton',
    tabParts: 'Komponen',
    tabDisplay: 'Tampilan',
    searchPlaceholder: 'Cari rakitan, Gbr., spesifikasi...',
    catAll: 'Semua',
    catTank: 'Tangki',
    catHood: 'Tudung',
    catRotor: 'Rotor',
    catDrive: 'Penggerak',
    catDischarge: 'Pintu',
    detailsCta: 'Detail',
    optViewExplode: 'Mode Tampilan & Bongkar',
    lblExplode: 'Tampilan Bongkar',
    optAppearanceQuality: 'Tampilan & Kualitas',
    lblPaintFinish: 'Warna Cat',
    paintModern: 'Abu-Abu Pabrik (7035)',
    paintClassic: 'Oranye TEKA (2004)',
    paintBlue: 'Biru Pabrik (5015)',
    lblShadowQuality: 'Kualitas Bayangan',
    qualEco: 'Hemat (Baterai)',
    qualBalanced: 'Seimbang',
    qualHigh: 'Tinggi (2K)',
    chkShowPins: 'Tampilkan Pin Penanda 3D',
    optCutaways: 'Mode Potongan Inspeksi',
    chkRotorCover: 'Penutup Debu Rotor',
    chkHideGuard: 'Sembunyikan Pelindung Kopling',
    chkCardanDoor: 'Buka Pintu Pelumasan Kardan',
    chkDisGhost: 'Pelindung Pembuangan Transparan',
    optEquipment: 'Opsi Peralatan',
    chkVoith: 'Kopling Turbo Voith',
    chkSepUnit: 'Unit Hidraulik Terpisah (#12)',
    chkWetConcrete: 'Adonan Beton Basah 3,0 m³',
    chkSubframe: 'Gelagar Rangka Penopang Pabrik',
    backAllParts: 'Semua Komponen',
    prevTitle: 'Sebelumnya',
    nextTitle: 'Berikutnya',
    btnFocusView: 'Fokus Tampilan',
    btnIsolate: 'Isolasi',
    btnShowAll: 'Tampilkan Semua',
    subTabSpecs: 'Spesifikasi',
    subTabService: 'Perawatan & Keselamatan',
    secOverview: 'Ringkasan',
    secTechSpecs: 'Spesifikasi Teknis',
    secMaintChecklist: 'Daftar Periksa Perawatan',
    secSafetyProtocol: 'Protokol Keselamatan'
  },
  en: {
    pageTitle: 'TEKA THZ 4500 A — 3D Interactive Mixer Trainer',
    brandSub: '4,500 L · 110 kW',
    ariaCamera: 'Camera',
    ariaRenderMode: 'Render mode',
    ariaLanguage: 'Language',
    presets: {
      overview: 'Overview',
      inside: 'Inside',
      underside: 'Under',
      discharge: 'Gate',
      top: 'Top'
    } as Record<string, string>,
    viewSolid: 'Solid',
    viewOpenHood: 'Open Hood',
    viewXray: 'X-Ray',
    pinsTitle: 'Toggle 3D callout pins (P)',
    pinsOn: 'Pins ON',
    pinsOff: 'Pins OFF',
    panelTitle: 'Toggle panel (])',
    panelBtn: 'Panel',
    ctrlDrive: 'Drive',
    btnRun: 'Run',
    btnStop: 'Stop',
    interlock: 'INTERLOCK',
    ctrlFoldingHood: 'Folding Hood',
    chkHatch: 'Hatch',
    ctrlDischargeGate: 'Discharge Gate',
    gateClosed: 'CLOSED',
    gatePartial: 'PARTIAL',
    gateOpen: 'OPEN',
    ctrlLoad: 'Load',
    chkConcreteBatch: 'Concrete batch',
    tabParts: 'Parts',
    tabDisplay: 'Display',
    searchPlaceholder: 'Search assemblies, Fig., spec...',
    catAll: 'All',
    catTank: 'Tank',
    catHood: 'Hood',
    catRotor: 'Rotor',
    catDrive: 'Drive',
    catDischarge: 'Gate',
    detailsCta: 'Details',
    optViewExplode: 'View Mode & Explode',
    lblExplode: 'Explode',
    optAppearanceQuality: 'Appearance & Quality',
    lblPaintFinish: 'Paint Finish',
    paintModern: 'Factory Grey (7035)',
    paintClassic: 'TEKA Orange (2004)',
    paintBlue: 'Plant Blue (5015)',
    lblShadowQuality: 'Shadow Quality',
    qualEco: 'Eco (Battery)',
    qualBalanced: 'Balanced',
    qualHigh: 'High (2K)',
    chkShowPins: 'Show 3D Callout Pins',
    optCutaways: 'Inspection Cutaways',
    chkRotorCover: 'Rotor Dust Cover',
    chkHideGuard: 'Hide Coupling Guard',
    chkCardanDoor: 'Open Cardan Grease Door',
    chkDisGhost: 'Ghost Discharge Protector',
    optEquipment: 'Equipment Options',
    chkVoith: 'Voith Turbo Coupling',
    chkSepUnit: 'Separate Hydraulic Unit (#12)',
    chkWetConcrete: '3.0 m³ Wet Concrete Batch',
    chkSubframe: 'Plant Subframe Girders',
    backAllParts: 'All Parts',
    prevTitle: 'Previous',
    nextTitle: 'Next',
    btnFocusView: 'Focus View',
    btnIsolate: 'Isolate',
    btnShowAll: 'Show All',
    subTabSpecs: 'Specifications',
    subTabService: 'Maintenance & Safety',
    secOverview: 'Overview',
    secTechSpecs: 'Technical Specifications',
    secMaintChecklist: 'Maintenance Checklist',
    secSafetyProtocol: 'Safety Protocol'
  }
} as const;

export type UiStrings = (typeof UI_TEXT)[Lang];

function applyDocumentMeta(lang: Lang): void {
  document.documentElement.lang = lang;
  document.title = UI_TEXT[lang].pageTitle;
}

applyDocumentMeta(currentLang);

export function getLang(): Lang {
  return currentLang;
}

export function getUiText(lang: Lang = currentLang): UiStrings {
  return UI_TEXT[lang];
}

export function setLang(lang: Lang): void {
  const changed = lang !== currentLang;
  currentLang = lang;

  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore storage access errors
  }

  applyDocumentMeta(lang);

  if (changed) {
    try {
      window.parent?.postMessage({ type: 'asahi3d:langChanged', lang }, '*');
    } catch {
      // ignore postMessage errors
    }

    listeners.forEach((fn) => fn(lang));
  }
}

export function onLangChange(listener: LangListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

window.addEventListener('message', (ev: MessageEvent) => {
  const data = ev.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'asahi3d:setLang' && (data.lang === 'id' || data.lang === 'en')) {
    setLang(data.lang);
  }
});

window.addEventListener('storage', (ev: StorageEvent) => {
  if (ev.key === STORAGE_KEY && (ev.newValue === 'id' || ev.newValue === 'en')) {
    setLang(ev.newValue);
  }
});
