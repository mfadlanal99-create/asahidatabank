import type { CameraPresetId, FaultId, PartCategory, PartId } from './data/partsData';

export type Lang = 'id' | 'en';

const STORAGE_KEY = 'asahi3d_lang';
const listeners = new Set<(lang: Lang) => void>();

function detectInitialLang(): Lang {
  try {
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'en' || q === 'id') return q;
    if (window.localStorage.getItem(STORAGE_KEY) === 'en') return 'en';
  } catch {
    // ignore storage restrictions
  }
  return 'id';
}

let currentLang: Lang = detectInitialLang();
document.documentElement.lang = currentLang;

export function getLang(): Lang {
  return currentLang;
}

export function setLang(next: Lang, notifyParent = true): void {
  if (next === currentLang) return;
  currentLang = next;
  document.documentElement.lang = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore
  }
  if (notifyParent && window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'asahi3d:langChanged', lang: next }, '*');
  }
  listeners.forEach((fn) => fn(next));
}

export function subscribeLang(fn: (lang: Lang) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

window.addEventListener('message', (ev: MessageEvent) => {
  const data = ev.data;
  if (data && typeof data === 'object' && data.type === 'asahi3d:setLang' && (data.lang === 'id' || data.lang === 'en')) {
    setLang(data.lang, false);
  }
});

window.addEventListener('storage', (ev: StorageEvent) => {
  if (ev.key === STORAGE_KEY && (ev.newValue === 'id' || ev.newValue === 'en')) {
    setLang(ev.newValue, false);
  }
});

export interface UiCopy {
  brandSub: string;
  camPresets: Record<CameraPresetId, string>;
  modes: { realistic: string; thermal: string; health: string; xray: string };
  pinsOn: string;
  pinsOff: string;
  pinsTitle: string;
  dimsOn: string;
  dimsOff: string;
  dimsTitle: string;
  dimLegend: string;
  dimTitleBlock: {
    docTitle: string;
    verifiedTag: string;
    beltLine: string;
    gaugeLine: string;
    driveLine: string;
  };
  dimLevels: Record<'general' | 'detail', string>;
  dimGroups: Record<'key' | 'length' | 'width' | 'height' | 'parts' | 'all', string>;
  panelBtn: string;
  panelTitle: string;
  langTitle: string;
  tel: {
    flow: string;
    beltV: string;
    slip: string;
    te: string;
    pwr: string;
    vib: string;
    healthy: string;
    plcTripped: string;
    resetPlc: string;
  };
  dock: {
    drive: string;
    stop: string;
    run: string;
    beltSpeed: string;
    shuttleTravel: string;
    shuttleOn: string;
    shuttleOff: string;
    fwd: string;
    rev: string;
    explodedView: string;
  };
  tabs: { parts: string; breakdown: string; display: string };
  searchPlaceholder: string;
  catPills: Record<'all' | PartCategory, string>;
  catHeaders: Record<PartCategory, string>;
  detailsCta: string;
  inspEmpty: string;
  allPartsBack: string;
  prevTitle: string;
  nextTitle: string;
  focusView: string;
  isolate: string;
  showAll: string;
  sopActiveBtn: string;
  sopLaunchBtn: string;
  sopCrewSteps: (n: number) => string;
  subTabs: { specs: string; service: string };
  overview: string;
  liveTemp: string;
  limitLabel: (maxTemp: number) => string;
  estLifeLeft: string;
  wearCorrLine: (wear: number, corr: number) => string;
  techSpecs: string;
  maintChecklist: string;
  safetyProtocol: string;
  sopSectionTitle: (n: number) => string;
  watchAutoDemo: string;
  interactiveMode: string;
  breakdown: {
    modeObserve: string;
    modeAutoTrip: string;
    focusFault: string;
    selectTitle: string;
    liveDiagnosis: string;
    impactTitle: string;
    mttrLabel: string;
    impactLabel: string;
    rcaLabel: string;
    pmLabel: string;
    badgeNominal: string;
    badgeFault: string;
    badgeTrip: string;
    activeTag: string;
    healthySummary: string;
  };
  display: {
    viewAndExplode: string;
    explode: string;
    appearanceQuality: string;
    paintFinish: string;
    paintGrey: string;
    paintOrange: string;
    paintBlue: string;
    shadowQuality: string;
    shadowEco: string;
    shadowBalanced: string;
    shadowHigh: string;
    showPins: string;
    showDims: string;
    processEnv: string;
    feedRate: string;
    culletRatio: string;
    culletUnit: string;
    materialTemp: string;
    roomTemp: string;
    materialMoisture: string;
    ambientHumidity: string;
    timeAccel: string;
    dewPoint: string;
    carrybackThreshold: string;
    carrybackValue: string;
    ep200Limit: string;
    ep200Value: string;
    resetWear: string;
    healthGood: string;
    healthCritical: string;
  };
  sop: {
    stagedBadge: string;
    readyLabel: string;
    stagedDesc: string;
    startCrewBtn: string;
    startSopBtn: string;
    replaySopBtn: string;
    pauseBtn: string;
    playStepBtn: string;
    stepWord: string;
    toolsLabel: string;
    specLabel: string;
    safetyLabel: string;
    autoMode: string;
    interactiveMode: string;
    autoCam: string;
    autoCamTitle: string;
    panelBtn: string;
    panelTitle: string;
    prevBtn: string;
    nextBtn: string;
    exitBtn: string;
    exitTitle: string;
  };
}

export const UI_COPY: Record<Lang, UiCopy> = {
  id: {
    brandSub: 'SP81515010 · Lebar Rel 1.480 mm',
    camPresets: {
      iso: 'Ikhtisar',
      side: 'Samping',
      section: 'Penampang',
      head: 'Head',
      tail: 'Tail',
      underside: 'Bawah'
    },
    modes: {
      realistic: 'Padat',
      thermal: 'Termal',
      health: 'Kesehatan',
      xray: 'Sinar-X'
    },
    pinsOn: 'Pin AKTIF',
    pinsOff: 'Pin NONAKTIF',
    pinsTitle: 'Tampilkan/Sembunyikan Pin 3D (P)',
    dimsOn: 'Dimensi AKTIF',
    dimsOff: 'Dimensi',
    dimsTitle: 'Tampilkan/Sembunyikan Mode Dimensi SP81515010 (D)',
    dimLegend: 'SP81515010 · mm · 1:30',
    dimTitleBlock: {
      docTitle: 'SP81515010 · AS BUILT (Skala 1:30)',
      verifiedTag: 'TERVERIFIKASI',
      beltLine: 'Sabuk: EP200 × 800 mm · C-C 6.000 mm',
      gaugeLine: 'Gauge Rel: 1.480 mm · Tinggi Total: 1.945 mm',
      driveLine: 'Penggerak: SEW 4,0 kW / 1,5 kW · Kap. 115 m³/h'
    },
    dimLevels: { general: 'General', detail: 'Detail' },
    dimGroups: { key: 'Utama', length: 'Panjang', width: 'Lebar', height: 'Tinggi', parts: 'Komponen', all: 'Semua' },
    panelBtn: 'Panel',
    panelTitle: 'Buka/Tutup Panel (])',
    langTitle: 'Ganti Bahasa (Bahasa Indonesia / English)',
    tel: {
      flow: 'ALIRAN',
      beltV: 'KEC. SABUK',
      slip: 'SLIP',
      te: 'Te',
      pwr: 'DAYA',
      vib: 'GETARAN',
      healthy: 'NORMAL',
      plcTripped: 'PLC TRIP',
      resetPlc: 'Reset PLC Trip'
    },
    dock: {
      drive: 'Penggerak',
      stop: 'Berhenti',
      run: 'Jalankan',
      beltSpeed: 'Kecepatan Sabuk',
      shuttleTravel: 'Gerak Shuttle',
      shuttleOn: 'Shuttle AKTIF',
      shuttleOff: 'Shuttle MATI',
      fwd: 'Maju →',
      rev: '← Mundur',
      explodedView: 'Tampilan Bongkar'
    },
    tabs: {
      parts: 'Komponen',
      breakdown: 'Kerusakan',
      display: 'Tampilan'
    },
    searchPlaceholder: 'Cari komponen, EP200, SEW, rel...',
    catPills: {
      all: 'Semua',
      belt_pulleys: 'Sabuk',
      idlers: 'Idler',
      frame_chute: 'Rangka',
      drive_rails: 'Penggerak'
    },
    catHeaders: {
      belt_pulleys: 'Sabuk & Pulley',
      idlers: 'Idler & Roller',
      frame_chute: 'Rangka & Chute',
      drive_rails: 'Penggerak & Rel'
    },
    detailsCta: 'Detail ›',
    inspEmpty:
      'Klik pin bernomor atau komponen konveyor 3D untuk memeriksa spesifikasi teknik, kondisi termal langsung, dan prosedur perawatan.',
    allPartsBack: '‹ Semua Komponen',
    prevTitle: 'Sebelumnya',
    nextTitle: 'Berikutnya',
    focusView: 'Fokus Kamera',
    isolate: 'Isolasi',
    showAll: 'Tampilkan Semua',
    sopActiveBtn: 'SOP Penggantian Aktif',
    sopLaunchBtn: 'SOP Penggantian Komponen 3D',
    sopCrewSteps: (n) => `2 TEKNISI · ${n} LANGKAH`,
    subTabs: {
      specs: 'Spesifikasi',
      service: 'Perawatan & K3'
    },
    overview: 'Ringkasan',
    liveTemp: 'Suhu Aktual',
    limitLabel: (maxTemp) => `Batas ${maxTemp} °C`,
    estLifeLeft: 'Sisa Umur Pakai',
    wearCorrLine: (wear, corr) => `Aus ${wear.toFixed(1)}% · Korosi ${corr.toFixed(1)}%`,
    techSpecs: 'Spesifikasi Teknis',
    maintChecklist: 'Daftar Periksa Perawatan',
    safetyProtocol: 'Protokol Keselamatan (K3)',
    sopSectionTitle: (n) => `SOP Penggantian Teknisi 3D (${n} Langkah)`,
    watchAutoDemo: 'Putar Demo Otomatis',
    interactiveMode: 'Mode Interaktif',
    breakdown: {
      modeObserve: 'Mode: Pantau',
      modeAutoTrip: 'Mode: Trip Otomatis',
      focusFault: 'Fokus Kerusakan',
      selectTitle: 'Pilih Simulasi Kerusakan (1 Aktif)',
      liveDiagnosis: 'Diagnosis Fisika Langsung',
      impactTitle: 'Dampak Operasional & RCA',
      mttrLabel: 'Estimasi MTTR',
      impactLabel: 'Dampak Produksi',
      rcaLabel: 'Akar Masalah (RCA)',
      pmLabel: 'Tindakan Pencegahan',
      badgeNominal: 'NORMAL',
      badgeFault: 'GANGGUAN AKTIF',
      badgeTrip: 'PLC TRIP',
      activeTag: 'AKTIF',
      healthySummary:
        'Seluruh 27 carrying idler, head pulley berlapis lagging, tail pulley sejajar, 3 return roller Ø110, 4 guide roller, roda Ø240, dan rel 1.480 mm dalam kondisi normal.'
    },
    display: {
      viewAndExplode: 'Mode Tampilan & Bongkar',
      explode: 'Bongkar',
      appearanceQuality: 'Tampilan & Kualitas',
      paintFinish: 'Warna Cat',
      paintGrey: 'Abu-abu Pabrik (7035)',
      paintOrange: 'Oranye TEKA (2004)',
      paintBlue: 'Biru Pabrik (5015)',
      shadowQuality: 'Kualitas Bayangan',
      shadowEco: 'Hemat Daya',
      shadowBalanced: 'Seimbang',
      shadowHigh: 'Tinggi (2K)',
      showPins: 'Tampilkan Pin Penanda 3D',
      showDims: 'Tampilkan Dimensi CAD SP81515010 (D)',
      processEnv: 'Proses & Lingkungan',
      feedRate: 'Laju Umpan',
      culletRatio: 'Rasio Cullet',
      culletUnit: 'Cullet',
      materialTemp: 'Suhu Material',
      roomTemp: 'Suhu Ruangan',
      materialMoisture: 'Kelembapan Material',
      ambientHumidity: 'Kelembapan Udara',
      timeAccel: 'Percepatan Waktu & Kondisi',
      dewPoint: 'Titik Embun',
      carrybackThreshold: 'Ambang Material Lengket',
      carrybackValue: '> 3,0% Kelembapan',
      ep200Limit: 'Batas Termal Sabuk EP200',
      ep200Value: 'Maks. 110°C',
      resetWear: 'Atur Ulang Keausan & Jam Kerja',
      healthGood: 'Baik',
      healthCritical: 'Kritis'
    },
    sop: {
      stagedBadge: 'SIAGA · TIM 2 TEKNISI',
      readyLabel: 'SIAP',
      stagedDesc:
        'Teknisi Utama (Helm Putih) dan Rekan Kerja (Helm Kuning) telah bersiap di bawah Gantry Crane A-Frame. Klik Mulai untuk menjalankan simulasi pergerakan teknisi.',
      startCrewBtn: '▶ Mulai Simulasi Penggantian',
      startSopBtn: '▶ Mulai SOP',
      replaySopBtn: 'Ulangi SOP',
      pauseBtn: 'Jeda',
      playStepBtn: 'Putar Langkah',
      stepWord: 'LANGKAH',
      toolsLabel: 'Peralatan',
      specLabel: 'Spesifikasi',
      safetyLabel: 'KESELAMATAN K3',
      autoMode: 'Otomatis',
      interactiveMode: 'Interaktif',
      autoCam: 'Kamera Oto',
      autoCamTitle: 'Arahkan Kamera Otomatis ke Titik Kerja',
      panelBtn: 'Panel',
      panelTitle: 'Buka/Tutup Panel Inspeksi',
      prevBtn: '‹ Seb',
      nextBtn: 'Lanjut ›',
      exitBtn: '✕ Keluar',
      exitTitle: 'Keluar dari SOP Perawatan'
    }
  },
  en: {
    brandSub: 'SP81515010 · 1,480 mm Gauge',
    camPresets: {
      iso: 'Overview',
      side: 'Side',
      section: 'Section',
      head: 'Head',
      tail: 'Tail',
      underside: 'Under'
    },
    modes: {
      realistic: 'Solid',
      thermal: 'Thermal',
      health: 'Health',
      xray: 'X-Ray'
    },
    pinsOn: 'Pins ON',
    pinsOff: 'Pins OFF',
    pinsTitle: 'Toggle 3D callout pins (P)',
    dimsOn: 'Dims ON',
    dimsOff: 'Dimensions',
    dimsTitle: 'Toggle SP81515010 CAD Dimension Mode (D)',
    dimLegend: 'SP81515010 · mm · 1:30',
    dimTitleBlock: {
      docTitle: 'SP81515010 · AS BUILT (Scale 1:30)',
      verifiedTag: 'VERIFIED',
      beltLine: 'Belt: EP200 × 800 mm · C-C 6,000 mm',
      gaugeLine: 'Rail Gauge: 1,480 mm · Total Height: 1,945 mm',
      driveLine: 'Drives: SEW 4.0 kW / 1.5 kW · Cap. 115 m³/h'
    },
    dimLevels: { general: 'General', detail: 'Detail' },
    dimGroups: { key: 'Key', length: 'Length', width: 'Width', height: 'Height', parts: 'Parts', all: 'All' },
    panelBtn: 'Panel',
    panelTitle: 'Toggle panel (])',
    langTitle: 'Switch Language (Bahasa Indonesia / English)',
    tel: {
      flow: 'FLOW',
      beltV: 'BELT V',
      slip: 'SLIP',
      te: 'Te',
      pwr: 'PWR',
      vib: 'VIB',
      healthy: 'HEALTHY',
      plcTripped: 'PLC TRIPPED',
      resetPlc: 'Reset PLC Trip'
    },
    dock: {
      drive: 'Drive',
      stop: 'Stop',
      run: 'Run',
      beltSpeed: 'Belt Speed',
      shuttleTravel: 'Shuttle Travel',
      shuttleOn: 'Shuttle ON',
      shuttleOff: 'Shuttle OFF',
      fwd: 'Fwd →',
      rev: '← Rev',
      explodedView: 'Exploded View'
    },
    tabs: {
      parts: 'Parts',
      breakdown: 'Breakdown',
      display: 'Display'
    },
    searchPlaceholder: 'Search assemblies, EP200, SEW, rails...',
    catPills: {
      all: 'All',
      belt_pulleys: 'Belt',
      idlers: 'Idlers',
      frame_chute: 'Frame',
      drive_rails: 'Drives'
    },
    catHeaders: {
      belt_pulleys: 'Belt & Pulleys',
      idlers: 'Idlers & Rollers',
      frame_chute: 'Frame & Chute',
      drive_rails: 'Drives & Rails'
    },
    detailsCta: 'Details ›',
    inspEmpty:
      'Click any numbered pin or 3D conveyor component to inspect engineering specifications, live thermal state, and maintenance protocols.',
    allPartsBack: '‹ All Parts',
    prevTitle: 'Previous',
    nextTitle: 'Next',
    focusView: 'Focus View',
    isolate: 'Isolate',
    showAll: 'Show All',
    sopActiveBtn: 'Replacement SOP Active',
    sopLaunchBtn: '3D Part Replacement SOP',
    sopCrewSteps: (n) => `2 CREW · ${n} STEPS`,
    subTabs: {
      specs: 'Specifications',
      service: 'Maintenance & Safety'
    },
    overview: 'Overview',
    liveTemp: 'Live Temp',
    limitLabel: (maxTemp) => `Limit ${maxTemp} °C`,
    estLifeLeft: 'Est. Life Left',
    wearCorrLine: (wear, corr) => `Wear ${wear.toFixed(1)}% · Corr ${corr.toFixed(1)}%`,
    techSpecs: 'Technical Specifications',
    maintChecklist: 'Maintenance Checklist',
    safetyProtocol: 'Safety Protocol',
    sopSectionTitle: (n) => `3D Technician Replacement SOP (${n} Steps)`,
    watchAutoDemo: 'Watch Auto Demo',
    interactiveMode: 'Interactive Mode',
    breakdown: {
      modeObserve: 'Mode: Observe',
      modeAutoTrip: 'Mode: Auto-Trip',
      focusFault: 'Focus Fault',
      selectTitle: 'Select Breakdown (Exclusive — 1 Active)',
      liveDiagnosis: 'Live Physics Diagnosis',
      impactTitle: 'Operational Impact & RCA',
      mttrLabel: 'Est. MTTR',
      impactLabel: 'Production Impact',
      rcaLabel: 'Root Cause (RCA)',
      pmLabel: 'Preventive Action',
      badgeNominal: 'NOMINAL',
      badgeFault: 'FAULT ACTIVE',
      badgeTrip: 'PLC TRIP',
      activeTag: 'ACTIVE',
      healthySummary:
        'All 27 carrying idlers, crowned lagged head pulley, aligned tail pulley, 3 Ø110 return rollers, 4 guide rollers, Ø240 wheels, and 1480 mm rails are nominal.'
    },
    display: {
      viewAndExplode: 'View Mode & Explode',
      explode: 'Explode',
      appearanceQuality: 'Appearance & Quality',
      paintFinish: 'Paint Finish',
      paintGrey: 'Factory Grey (7035)',
      paintOrange: 'TEKA Orange (2004)',
      paintBlue: 'Plant Blue (5015)',
      shadowQuality: 'Shadow Quality',
      shadowEco: 'Eco (Battery)',
      shadowBalanced: 'Balanced',
      shadowHigh: 'High (2K)',
      showPins: 'Show 3D Callout Pins',
      showDims: 'Show SP81515010 CAD Dimensions (D)',
      processEnv: 'Process & Environment',
      feedRate: 'Feed Rate',
      culletRatio: 'Cullet Ratio',
      culletUnit: 'Cullet',
      materialTemp: 'Material Temp',
      roomTemp: 'Room Temp',
      materialMoisture: 'Material Moisture',
      ambientHumidity: 'Ambient Humidity',
      timeAccel: 'Time Acceleration & Conditions',
      dewPoint: 'Dew Point',
      carrybackThreshold: 'Carryback Threshold',
      carrybackValue: '> 3.0% Moisture',
      ep200Limit: 'EP200 Thermal Limit',
      ep200Value: '110°C Max',
      resetWear: 'Reset Cumulative Wear & Clock',
      healthGood: 'Good',
      healthCritical: 'Critical'
    },
    sop: {
      stagedBadge: 'STAGED · 2-PERSON CREW',
      readyLabel: 'READY',
      stagedDesc:
        'Lead Millwright (White Hat) and Partner Rigger (Yellow Hat) are staged beneath the Overhead A-Frame Gantry Crane. Click Start to begin character movement.',
      startCrewBtn: '▶ Start Replacement Crew',
      startSopBtn: '▶ Start SOP',
      replaySopBtn: 'Replay SOP',
      pauseBtn: 'Pause',
      playStepBtn: 'Play Step',
      stepWord: 'STEP',
      toolsLabel: 'Tools',
      specLabel: 'Spec',
      safetyLabel: 'SAFETY',
      autoMode: 'Auto',
      interactiveMode: 'Interactive',
      autoCam: 'Auto-Cam',
      autoCamTitle: 'Auto-Frame Active Station',
      panelBtn: 'Panel',
      panelTitle: 'Toggle Inspector Panel',
      prevBtn: '‹ Prev',
      nextBtn: 'Next ›',
      exitBtn: '✕ Exit',
      exitTitle: 'Exit Maintenance SOP'
    }
  }
};

export const FAULT_COPY_ID: Record<FaultId, { label: string; sub: string }> = {
  healthy: { label: 'Operasi Normal', sub: 'Seluruh subsistem berfungsi normal' },
  jam: { label: 'Carry Roller Aus & Macet', sub: 'Permukaan aus rata + panas berlebih' },
  hard_batch: { label: 'Kerak Batch Keras di Rangka Bawah', sub: 'Kerak di atas roda · menggores sabuk' },
  tail_skew: { label: 'Tail Pulley Tidak Sejajar', sub: 'Setelan baut take-up miring' },
  head_wear: { label: 'Head Pulley Aus (Crowned)', sub: 'Lagging aus + slip kapstan' },
  mis: { label: 'Sabuk Meleset (Misalignment)', sub: 'Pergeseran jalur sabuk menyamping' },
  skirt_ride: { label: 'Sabuk Naik ke Skirtboard', sub: 'Salah jalur parah · tepi sabuk naik ke skirt' },
  wheel: { label: 'Roda Rel Aus (Flat-Spot)', sub: 'Tumbukan titik rata pada roda Ø240' },
  rail: { label: 'Rel Vignoles Aus (Sisi Dalam)', sub: 'Sisi dalam rel aus · shuttle berjalan zigzag' },
  ret: { label: 'Return Roller Hilang', sub: 'Sabuk melendut & menggesek rangka' },
  guide: { label: 'Guide Roller Hilang', sub: 'Roller Ø38 dilepas · sabuk berayun' }
};

export const PART_COPY_ID: Record<
  PartId,
  {
    name: string;
    summary: string;
    maintenance: string[];
    safetyNote: string;
  }
> = {
  belt: {
    name: 'Sabuk Konveyor EP 200 × 800',
    summary:
      'Sabuk karet 2-ply tipe EP200 tahan abrasi dengan lebar 800 mm, membentang sejauh 6.000 mm antar pusat pulley pada sudut trough 35° untuk mengangkut campuran pasir silika dan cullet kaca tanpa tumpah.',
    maintenance: [
      'Periksa sambungan cold splicing, keausan tepi sabuk, serta goresan akibat cullet setiap minggu.',
      'Jaga suhu permukaan sabuk di bawah 110°C dan pantau kerak lengket (carryback) saat kelembapan material > 3%.',
      'Saat penggantian, gunakan metode Cold Splicing (buffing + lem dingin SC2000) dan uji jalan bolak-balik.'
    ],
    safetyNote: 'Terapkan LOTO ganda (motor sabuk & motor travel) serta pasang ganjal roda rel sebelum menyentuh sabuk.'
  },
  head_pulley: {
    name: 'Head Drive Pulley (Ø400)',
    summary:
      'Drum penggerak baja ST37 berdiameter Ø400 mm × panjang 900 mm dengan profil mahkota (crowned) dan lapisan karet diamond-grooved lagging untuk mencegah slip, ditopang sepasang plummer block UCP/SNL.',
    maintenance: [
      'Ukur ketebalan karet lagging diamond setiap bulan; ganti bila alur aus atau mulai terjadi slip kapstan.',
      'Lumasi bantalan plummer block dengan gemuk EP2 sesuai jadwal dan periksa torsi baut dudukan.'
    ],
    safetyNote: 'Pastikan pelindung area jepit (nip-guard) terpasang rapat sebelum motor dioperasikan kembali.'
  },
  tail_pulley: {
    name: 'Tail Pulley & Take-Up Adjuster',
    summary:
      'Drum balik polos Ø400 mm yang dilengkapi mekanisme ulir pengencang (take-up adjuster) kiri-kanan untuk mengatur ketegangan sabuk dan kelurusan (tracking), serta sensor kecepatan putar (RC).',
    maintenance: [
      'Setel baut take-up kiri (-Z) dan kanan (+Z) secara seimbang agar sabuk tetap berada di tengah.',
      'Periksa jarak sensor induktif RC terhadap target pelat putar agar alarm underspeed bekerja akurat.'
    ],
    safetyNote: 'Kendurkan ulir take-up secara bertahap dan merata untuk melepaskan tegangan sabuk dengan aman.'
  },
  frame: {
    name: 'Rangka Utama & Sasis Shuttle',
    summary:
      'Struktur rangka baja kanal UNP/C-channel lebar 1.150 mm yang dirancang kaku untuk menahan beban dinamis tumpukan batch, gaya tarik sabuk, dan beban gerak bolak-balik di atas rel.',
    maintenance: [
      'Bersihkan tumpukan serbuk batch yang mengeras pada palang bawah (crossbeam) agar tidak menggesek sabuk balik.',
      'Periksa keretakan las pada dudukan bogie roda dan kekencangan baut struktur setiap 3 bulan.'
    ],
    safetyNote: 'Gunakan dongkrak hidraulis dan ganjal pengaman saat mengangkat sasis shuttle dari rel.'
  },
  skirtboard: {
    name: 'Feed Chute & Skirtboard',
    summary:
      'Corong pemasukan baja tahan aus dan dinding pengarah (skirtboard) berlapis karet peredam di zona muat untuk memusatkan aliran material batch ke tengah sabuk dan mencegah debu/tumpahan.',
    maintenance: [
      'Periksa celah karet skirtboard terhadap permukaan sabuk; setel ulang bila celah melebihi 3 mm.',
      'Pastikan tidak ada pecahan cullet besar yang terselip di bawah karet skirtboard yang dapat menyobek sabuk.'
    ],
    safetyNote: 'Pastikan aliran material dari hopper atas sudah ditutup dan terkunci sebelum membersihkan chute.'
  },
  carry_idlers: {
    name: 'Carrying Idler Trough 35° (27 Roller)',
    summary:
      'Sembilan stasiun idler pembawa masing-masing berisi 3 roller (tengah & sayap miring 35°) berdiameter Ø89 mm untuk menopang sabuk bermuatan secara mulus dengan hambatan gulir rendah.',
    maintenance: [
      'Dengarkan suara bantalan kasar dan gunakan kamera termal untuk mendeteksi roller yang macet/panas.',
      'Segera ganti roller yang macet agar permukaan baja tidak tergerus rata dan membakar sabuk.'
    ],
    safetyNote: 'Jangan membersihkan atau mengetuk roller saat konveyor sedang berjalan.'
  },
  return_rollers: {
    name: 'Return Roller & Tensioner (3 Roller)',
    summary:
      'Tiga buah roller balik Ø110 mm yang menopang sisi bawah sabuk agar tetap tegang, tidak melendut (catenary sag), dan bebas gesekan terhadap palang baja rangka bawah.',
    maintenance: [
      'Bersihkan kerak batch basah (carryback) yang menempel pada permukaan return roller secara berkala.',
      'Pastikan ketiga return roller terpasang lengkap untuk mencegah sabuk balik menggesek crossbeam.'
    ],
    safetyNote: 'Hati-hati terhadap titik jepit di antara sabuk balik dan return roller.'
  },
  belt_motor: {
    name: 'Motor Penggerak Sabuk SEW (4,0 kW)',
    summary:
      'Geared motor SEW-Eurodrive 4,0 kW berkecepatan variabel yang terkopel langsung ke poros head pulley untuk memutar sabuk maju maupun mundur secara responsif.',
    maintenance: [
      'Pantau arus motor, suhu rumah gearbox (maks. 85°C), dan level oli pelumas roda gigi setiap bulan.',
      'Periksa karet kopling/torque arm terhadap keausan atau kelonggaran baut.'
    ],
    safetyNote: 'Putuskan MCC breaker dan pasang gembok LOTO sebelum membuka tutup terminal motor.'
  },
  travel_motor: {
    name: 'Motor Penggerak Shuttle SEW (1,5 kW)',
    summary:
      'Unit geared motor SEW 1,5 kW penggerak poros roda depan yang memindahkan seluruh rangka shuttle maju-mundur di atas rel Vignoles sepanjang lintasan distribusi silo.',
    maintenance: [
      'Periksa fungsi rem elektromagnetik agar shuttle berhenti presisi tanpa meluncur saat diparkir.',
      'Pantau lonjakan daya motor travel yang mengindikasikan roda aus atau rel sisi dalam tergerus.'
    ],
    safetyNote: 'Pastikan lintasan rel bebas dari personel dan hambatan sebelum mengaktifkan gerak shuttle.'
  },
  wheels: {
    name: 'Roda Rel Flensa Ganda (4× Ø240)',
    summary:
      'Empat roda baja tempa berdiameter Ø240 mm dengan flensa ganda (double-flanged) pada jarak sumbu roda (wheelbase) 4.000 mm untuk menjaga keselarasan shuttle di atas rel.',
    maintenance: [
      'Periksa profil tapak roda terhadap titik rata (flat-spot) dan keausan flensa sisi dalam.',
      'Lumasi bantalan blok roda secara teratur dan periksa keselarasan poros depan-belakang.'
    ],
    safetyNote: 'Pasang ganjal roda (wheel chock) di kedua sisi roda sebelum melakukan pekerjaan di bawah rangka.'
  },
  rails: {
    name: 'Rel Vignoles 90 mm (Gauge 1.480 mm)',
    summary:
      'Sepasang rel baja U71Mn profil Vignoles tinggi 90 mm dengan jarak antar sumbu 1.480 mm, dilengkapi pelat pengikat, klip jangkar, dan stopper ujung berwarna kuning.',
    maintenance: [
      'Jaga sisi dalam kepala rel bebas dari pecahan cullet dan periksa keausan sisi dalam akibat gesekan flensa roda yang memicu gerak zigzag shuttle.',
      'Kencangkan kembali baut klip pengikat rel setelah terjadi getaran atau tumbukan berat.'
    ],
    safetyNote: 'Pertahankan jarak aman minimal 500 mm di sepanjang lintasan rel saat shuttle beroperasi.'
  },
  guides_trc: {
    name: 'Edge Guide Roller & Sakelar TRC',
    summary:
      'Empat roller pengarah tepi Ø38 × 130 mm dipadukan dengan sepasang sakelar batas kelurusan sabuk IP65 (TRC Tahap-1 Peringatan >12°, Tahap-2 Trip >20°) serta tali darurat pull-cord.',
    maintenance: [
      'Pastikan keempat roller pengarah berputar bebas tanpa mengikis tepi sabuk.',
      'Uji lengan tuas TRC dan lampu indikator hijau/kuning/merah secara berkala setiap kuartal.'
    ],
    safetyNote: 'Dilarang keras mengikat, mengganjal, atau mem-bypass sakelar TRC maupun tali darurat pull-cord.'
  }
};

export const SOP_HEADLINE_ID: Record<PartId, string> = {
  belt: 'Penggantian Sabuk EP 200 × 800 (Metode Cold Splicing)',
  head_pulley: 'Penggantian Head Drive Pulley (Ø400)',
  tail_pulley: 'Penggantian Tail Pulley & Take-Up',
  frame: 'Perbaikan & Pelurusan Rangka Utama',
  skirtboard: 'Penggantian Karet & Panel Skirtboard',
  carry_idlers: 'Penggantian Stasiun Carrying Idler 35°',
  return_rollers: 'Penggantian Return Roller (Ø110)',
  belt_motor: 'Penggantian Motor Penggerak Sabuk SEW',
  travel_motor: 'Penggantian Motor Travel Shuttle SEW',
  wheels: 'Penggantian Rakitan Roda Rel (Ø240)',
  rails: 'Penggantian Segmen Rel Vignoles (U71Mn)',
  guides_trc: 'Penggantian Edge Guide Roller & Sakelar TRC'
};

const SPEC_LABEL_ID: Record<string, string> = {
  Specification: 'Spesifikasi',
  Dimensions: 'Dimensi',
  'Trough Angle': 'Sudut Trough',
  'Thermal Limit': 'Batas Termal',
  'Drum Size': 'Ukuran Drum',
  Lagging: 'Lapisan Lagging',
  'Crown Profile': 'Profil Mahkota',
  Adjustment: 'Penyetelan',
  Protection: 'Proteksi',
  'Center-to-Center': 'Jarak Antar Pusat',
  'Frame Width': 'Lebar Rangka',
  Wheelbase: 'Jarak Sumbu Roda',
  'Cable Mast Height': 'Tinggi Tiang Kabel',
  'Skirt Length': 'Panjang Skirtboard',
  'Liner Plate': 'Pelat Pelapis',
  'Edge Seal': 'Karet Perapat Tepi',
  'Station Count': 'Jumlah Stasiun',
  'Pitch / Angle': 'Jarak / Sudut',
  'Shell & Bearing': 'Tabung & Bantalan',
  'Roller Count': 'Jumlah Roller',
  'Bearings / Shaft': 'Bantalan / Poros',
  'Critical Clearance': 'Batas Lendutan Kritis',
  'Motor Rating': 'Daya Motor',
  'Gear Unit': 'Unit Gearbox',
  'Mounting Side': 'Sisi Pemasangan',
  'Travel Speed': 'Kecepatan Travel',
  'Mounting Axis': 'Sumbu Pemasangan',
  'Tread Diameter': 'Diameter Tapak Roda',
  'Wheel Material': 'Material Roda',
  'Gauge / Wheelbase': 'Lebar Rel / Sumbu Roda',
  'Track Gauge': 'Lebar Jalur Rel',
  'Rail Section': 'Profil Rel',
  'End Protection': 'Pengaman Ujung',
  'Edge Rollers': 'Roller Pengarah Tepi',
  'TRC Location': 'Lokasi Sakelar TRC',
  'TRC Thresholds': 'Ambang Sakelar TRC',
  'Emergency Stop': 'Henti Darurat'
};

const SPEC_VALUE_ID: Record<string, string> = {
  '800 mm W × 12 mm Thick': 'Lebar 800 mm × Tebal 12 mm',
  '35° Carry / Flat Return': 'Trough 35° (Atas) / Datar (Balik)',
  '110 °C Max (Warn 85 °C)': 'Maks. 110 °C (Peringatan 85 °C)',
  'Ø400 × 950 mm Face': 'Ø400 × Lebar Muka 950 mm',
  '12 mm Diamond Rubber (μ=0.38)': 'Karet Diamond 12 mm (μ=0,38)',
  'Symmetric Self-Centering': 'Simetris Pemusat Otomatis',
  'Ø400 × 950 mm Plain Shell': 'Ø400 × 950 mm Baja Polos',
  'Twin M30 Screw Take-Up (±40 mm)': 'Ulir Take-Up Ganda M30 (±40 mm)',
  'Inductive RC Underspeed Switch': 'Sakelar Induktif RC Underspeed',
  '6,000 mm Length': 'Panjang 6.000 mm',
  '1,150 mm C-Channel': 'Kanal-C 1.150 mm',
  '4,000 mm · 1,070 mm Pedestals': '4.000 mm · Dudukan 1.070 mm',
  '1,945 mm Structural Post': 'Tiang Struktural 1.945 mm',
  '4,300 mm Continuous': '4.300 mm Menerus',
  'AR400 Quenched & Tempered': 'Baja AR400 Quenched & Tempered',
  'NR/SBR 60 Shore A Rubber': 'Karet NR/SBR 60 Shore A',
  '9 Stations × 3 Rollers (27 pcs)': '9 Stasiun × 3 Roller (27 buah)',
  '600 mm Pitch · 35° Wing Angle': 'Jarak 600 mm · Sudut Sayap 35°',
  '3× Ø110 × 950 mm Assemblies': '3× Rakitan Ø110 × 950 mm',
  '6205-2RS on Ø28 mm Shaft': '6205-2RS pada Poros Ø28 mm',
  '8–12 mm max catenary sag': 'Lendutan maks. 8–12 mm',
  '4.0 kW · 380V / 50Hz · Class F': '4,0 kW · 380V / 50Hz · Kelas F',
  'Head Pulley Left (-Z)': 'Head Pulley Sisi Kiri (-Z)',
  '1.5 kW Brake Gearmotor': 'Gearmotor Rem 1,5 kW',
  '0.55 m/s Reversible': '0,55 m/s Bolak-Balik',
  'Front Axle (-Z) Vertical': 'Poros Depan (-Z) Vertikal',
  'Ø240 mm Double-Flanged': 'Ø240 mm Flensa Ganda',
  '42CrMo4 Forged (320 HB)': 'Baja Tempa 42CrMo4 (320 HB)',
  '1,480 mm × 4,000 mm': '1.480 mm × 4.000 mm',
  '1,480 mm Center-to-Center': '1.480 mm Pusat ke Pusat',
  '90 mm Height U71Mn Steel': 'Baja U71Mn Tinggi 90 mm',
  'Dual Yellow Buffer Stops': 'Stopper Penahan Kuning Ganda',
  '4× Ø38 × 130 mm Vertical': '4× Ø38 × 130 mm Vertikal',
  'X = -2.26 m Top Frame Flange': 'X = -2,26 m Flensa Rangka Atas',
  'Stage-1 >12° / Stage-2 >20°': 'Tahap-1 >12° / Tahap-2 >20°',
  'Pull-Cord RSW Outboard Web': 'Tali Darurat RSW Sisi Luar Rangka'
};

export function translateSpecLabel(label: string, lang: Lang): string {
  if (lang === 'en') return label;
  return SPEC_LABEL_ID[label] ?? label;
}

export function translateSpecValue(value: string, lang: Lang): string {
  if (lang === 'en') return value;
  return SPEC_VALUE_ID[value] ?? value;
}

export function translateManualRef(ref: string, lang: Lang): string {
  if (lang === 'en') return ref;
  return ref
    .replace(/\bSec\./g, 'Bag.')
    .replace('Reversible Carrying Belt', 'Sabuk Pembawa Bolak-Balik')
    .replace('Primary Drive Drum', 'Drum Penggerak Utama')
    .replace('Tension & Tracking Unit', 'Unit Tegangan & Kelurusan')
    .replace('Structural Shuttle Frame', 'Rangka Struktural Shuttle')
    .replace('Fixed Feed Chute & Skirt', 'Corong Masuk & Skirtboard')
    .replace('35° Troughing Stations', 'Stasiun Idler Trough 35°')
    .replace('Return Strand Support', 'Penopang Sisi Balik Sabuk')
    .replace('Belt Drive Geared Motor', 'Motor Gearbox Penggerak Sabuk')
    .replace('Shuttle Travel Geared Motor', 'Motor Gearbox Travel Shuttle')
    .replace('Shuttle Bogie Wheelsets', 'Rakitan Roda Bogie Shuttle')
    .replace('Shuttle Travel Track', 'Lintasan Rel Travel Shuttle')
    .replace('Belt Tracking & Trip Protection', 'Pelurusan Sabuk & Proteksi Trip');
}
