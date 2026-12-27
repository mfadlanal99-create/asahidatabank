import type { FaultId } from './partsData';
import type { Lang } from '../i18n';

export type FaultRiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface FaultImpactCopy {
  riskLabel: string;
  mttr: string;
  impact: string;
  rca: string;
  pm: string;
}

export interface FaultImpactRecord {
  risk: FaultRiskLevel;
  id: FaultImpactCopy;
  en: FaultImpactCopy;
}

export const FAULT_RISK_LABELS: Record<Lang, Record<FaultRiskLevel, string>> = {
  id: {
    low: 'NORMAL',
    medium: 'MENENGAH',
    high: 'TINGGI',
    critical: 'KRITIS'
  },
  en: {
    low: 'NOMINAL',
    medium: 'MEDIUM',
    high: 'HIGH',
    critical: 'CRITICAL'
  }
};

export const FAULT_IMPACT_DATA: Record<FaultId, FaultImpactRecord> = {
  healthy: {
    risk: 'low',
    id: {
      riskLabel: 'NORMAL',
      mttr: '0 mnt (operasi optimal)',
      impact: 'Kapasitas desain 115 m³/h terjaga · efisiensi daya & umur sabuk EP200 maksimal',
      rca: 'Seluruh roller, pulley, pelurusan sabuk, roda rel Ø240, dan rel Vignoles berada dalam toleransi standar pabrik.',
      pm: 'Lanjutkan inspeksi visual harian, pelumasan berkala bearing, dan pencatatan getaran ISO 20816 per minggu.'
    },
    en: {
      riskLabel: 'NOMINAL',
      mttr: '0 min (optimal operation)',
      impact: 'Design capacity 115 m³/h maintained · peak drive efficiency & EP200 belt life',
      rca: 'All idlers, pulleys, belt tracking, Ø240 rail wheels, and Vignoles rails are operating within plant tolerance.',
      pm: 'Continue daily visual rounds, scheduled bearing lubrication, and weekly ISO 20816 vibration logging.'
    }
  },
  jam: {
    risk: 'high',
    id: {
      riskLabel: 'TINGGI',
      mttr: '45–90 mnt (ganti roller) · 4–6 jam (jika sabuk robek)',
      impact: 'Beban gesek & arus motor naik drastis · risiko gesekan panas >120 °C yang membakar karet penutup sabuk EP200',
      rca: 'Bearing carry roller macet akibat intrusi debu batch/cullet atau pelumasan kering, memicu aus rata pada selubung pipa.',
      pm: 'Deteksi dini via termografi IR (<60 °C) & inspeksi putaran roller saat inspeksi rutin; ganti segera sebelum aus rata tajam.'
    },
    en: {
      riskLabel: 'HIGH',
      mttr: '45–90 min (idler swap) · 4–6 hr (if belt tears)',
      impact: 'Sliding drag & motor load spike · frictional heat >120 °C risks scorching EP200 belt cover rubber',
      rca: 'Carry roller bearing seized from fine batch/cullet dust ingress or dry grease, creating a sharp flat-chord wear face.',
      pm: 'Catch early with IR thermography (<60 °C) and routine rotation checks; replace before sharp shell wear cuts the belt.'
    }
  },
  hard_batch: {
    risk: 'critical',
    id: {
      riskLabel: 'KRITIS',
      mttr: '30 mnt (bersihkan kerak) · 6–8 jam (sambung ulang sabuk)',
      impact: 'Goresan memanjang merusak lapisan tekstil sabuk EP200 · potensi sobek total & henti jalur pasokan furnace',
      rca: 'Tumpahan material batch lembap menumpuk dan mengeras di rangka bawah dekat roda rel hingga menyentuh sisi balik sabuk.',
      pm: 'Pembersihan rutin area rangka bawah setiap shift, perbaikan karet perapat skirtboard, dan pemeriksaan pembersih (scraper) head pulley.'
    },
    en: {
      riskLabel: 'CRITICAL',
      mttr: '30 min (crust removal) · 6–8 hr (belt splice repair)',
      impact: 'Longitudinal gouging damages EP200 carcass plies · high risk of full belt tear & furnace feed line stop',
      rca: 'Spilled moist batch builds up and cures into a rock-hard crust on the lower steel frame, scraping the return belt.',
      pm: 'Enforce per-shift housekeeping on the lower frame, maintain skirtboard rubber seals, and verify head scraper contact.'
    }
  },
  tail_skew: {
    risk: 'high',
    id: {
      riskLabel: 'TINGGI',
      mttr: '20–30 mnt (setel baut take-up)',
      impact: 'Sabuk lari ke satu sisi hingga memicu trip sakelar TRC & henti jalur otomatis · tepi sabuk cepat terkikis',
      rca: 'Penyetelan ulir take-up sisi kiri dan kanan tidak simetris pasca perawatan atau mur pengunci kendur akibat getaran.',
      pm: 'Ukur jarak blok take-up kiri–kanan dengan mistar baja (±1 mm), kencangkan mur pengunci, dan uji lari tanpa beban.'
    },
    en: {
      riskLabel: 'HIGH',
      mttr: '20–30 min (take-up screw alignment)',
      impact: 'Belt drifts to one side triggering TRC misalignment trip & line stop · rapid belt edge fraying',
      rca: 'Asymmetric left/right take-up screw adjustment after maintenance or loosened locknuts under operating vibration.',
      pm: 'Measure left vs. right take-up block distance to ±1 mm, torque locknuts, and verify tracking under no-load run.'
    }
  },
  head_wear: {
    risk: 'high',
    id: {
      riskLabel: 'TINGGI',
      mttr: '4–6 jam (ganti / relagging head pulley)',
      impact: 'Slip kapstan menurunkan kapasitas kirim batch, memicu alarm underspeed RC & panas tinggi pada sisi dalam sabuk',
      rca: 'Alur keramik/karet lagging head pulley aus halus (μ turun <0,25) akibat abrasi cullet dan beban tegangan tinggi.',
      pm: 'Periksa kedalaman alur lagging tiap 3 bulan; jadwalkan penggantian pulley cadangan terencana sebelum slip melampaui 5%.'
    },
    en: {
      riskLabel: 'HIGH',
      mttr: '4–6 hr (head pulley swap / relagging)',
      impact: 'Capstan slip cuts batch throughput, triggers RC underspeed alarm & overheats the belt bottom cover',
      rca: 'Head pulley rubber/ceramic lagging worn smooth (μ < 0.25) from abrasive cullet carryback and high belt tension.',
      pm: 'Inspect lagging groove depth quarterly; schedule planned spare-pulley swap before belt slip exceeds 5%.'
    }
  },
  mis: {
    risk: 'medium',
    id: {
      riskLabel: 'MENENGAH',
      mttr: '20–40 mnt (kalibrasi kelurusan sabuk)',
      impact: 'Gesekan tepi sabuk pada struktur rangka & potensi trip sakelar TRC jika pergeseran melebihi batas aman',
      rca: 'Pembebanan chute tidak terpusat, penumpukan material pada roller balik, atau dudukan idler sedikit bergeser.',
      pm: 'Periksa kesenteran jatuhan material di chute, bersihkan kerak pada pulley/roller, dan cek kesikuan rangka idler.'
    },
    en: {
      riskLabel: 'MEDIUM',
      mttr: '20–40 min (tracking calibration)',
      impact: 'Belt edge rubbing against frame structure & potential TRC switch trip if lateral drift exceeds threshold',
      rca: 'Off-center chute loading, carryback buildup on return rollers, or slightly skewed carrying idler brackets.',
      pm: 'Verify centered chute discharge onto belt, remove pulley/roller buildup, and square idler frames to centerline.'
    }
  },
  skirt_ride: {
    risk: 'critical',
    id: {
      riskLabel: 'KRITIS',
      mttr: '15–30 mnt (deteksi dini) · 4–6 jam (ganti sabuk sobek)',
      impact: 'Potensi henti jalur & tumpahan batch ~12 t/h · tepi sabuk terlipat/terpotong pelat skirtboard & memicu trip TRC',
      rca: 'Salah jalur sabuk ekstrem dikombinasikan dengan celah karet perapat skirtboard longgar sehingga tepi sabuk naik menaiki dinding skirt.',
      pm: 'Pastikan sensor TRC aktif, setel ulang kelurusan tail/idler, dan periksa jarak karet skirtboard (3–5 mm di atas sabuk).'
    },
    en: {
      riskLabel: 'CRITICAL',
      mttr: '15–30 min (early catch) · 4–6 hr (torn belt swap)',
      impact: 'High risk of line stop & ~12 t/h batch spillage · belt edge folds/slices against skirtboard & trips TRC',
      rca: 'Severe lateral belt drift combined with worn skirtboard seal gap allows the belt edge to climb the steel skirt wall.',
      pm: 'Keep TRC interlock active, realign tail pulley/idlers immediately, and maintain 3–5 mm skirtboard rubber clearance.'
    }
  },
  wheel: {
    risk: 'medium',
    id: {
      riskLabel: 'MENENGAH',
      mttr: '2–3 jam (ganti set roda Ø240)',
      impact: 'Tumbukan periodik meningkatkan getaran rangka & beban motor travel SEW 1,5 kW · mempercepat keausan rel',
      rca: 'Titik rata (flat-spot) pada roda baja Ø240 akibat selip pengereman mendadak atau roda macet saat shuttle bergerak.',
      pm: 'Pantau getaran & suara ketukan saat gerak shuttle; ukur kebulatan roda tiap 6 bulan dan periksa fungsi rem motor travel.'
    },
    en: {
      riskLabel: 'MEDIUM',
      mttr: '2–3 hr (Ø240 wheelset replacement)',
      impact: 'Periodic impact spikes frame vibration & 1.5 kW SEW travel motor load · accelerates Vignoles rail wear',
      rca: 'Flat-spot formed on the Ø240 forged steel wheel from sudden braking skid or seized wheel bearing during shuttle travel.',
      pm: 'Monitor rhythmic knocking during shuttle travel; inspect wheel roundness semi-annually and verify travel brake release.'
    }
  },
  rail: {
    risk: 'high',
    id: {
      riskLabel: 'TINGGI',
      mttr: '4–8 jam (perbaikan / penyetelan gauge rel)',
      impact: 'Shuttle berjalan zigzag (yaw), flens roda menggerus kepala rel, risiko anjlok & lonjakan arus motor travel',
      rca: 'Keausan sisi dalam kepala rel Vignoles (gauge 1.480 mm melebar) akibat gaya lateral berulang dan kurangnya pelumasan flens.',
      pm: 'Ukur lebar gauge rel 1.480 mm (±2 mm) dan profil kepala rel berkala; lakukan penyetelan kelurusan rel saat perawatan besar terencana.'
    },
    en: {
      riskLabel: 'HIGH',
      mttr: '4–8 hr (rail gauge & alignment repair)',
      impact: 'Shuttle hunts in a zigzag yaw, wheel flanges grind rail heads · derailment risk & travel motor current spikes',
      rca: 'Inner-side Vignoles rail head wear widening the 1,480 mm gauge from repeated lateral thrust and unlubricated flanges.',
      pm: 'Measure 1,480 mm rail gauge (±2 mm) and head profile periodically; realign or replace worn rail sections during shutdown.'
    }
  },
  ret: {
    risk: 'medium',
    id: {
      riskLabel: 'MENENGAH',
      mttr: '30–45 mnt (pasang return roller Ø110)',
      impact: 'Lendutan katenari sabuk menyentuh palang baja rangka, mengikis lapisan karet penutup atas sabuk saat kembali',
      rca: 'Return roller Ø110 lepas atau dilepas sementara akibat dudukan braket patah/aus tanpa pemasangan ulang segera.',
      pm: 'Pasang kembali return roller Ø110 beserta pin pengaman braket; periksa seluruh 3 stasiun return roller setiap inspeksi mingguan.'
    },
    en: {
      riskLabel: 'MEDIUM',
      mttr: '30–45 min (install Ø110 return roller)',
      impact: 'Excessive catenary belt sag rubs against frame crossbeams, abrading the clean top cover on the return run',
      rca: 'Ø110 return roller dropped or removed due to fatigued drop-bracket without immediate replacement.',
      pm: 'Reinstall Ø110 return roller with retention clips; inspect all 3 return idler stations during weekly rounds.'
    }
  },
  guide: {
    risk: 'medium',
    id: {
      riskLabel: 'MENENGAH',
      mttr: '30–45 mnt (pasang 4 guide roller Ø38)',
      impact: 'Sabuk berayun liar ke kiri–kanan tanpa penahan tepi, meningkatkan risiko gesekan rangka & trip sakelar TRC',
      rca: 'Keempat guide roller vertikal Ø38×130 dilepas atau aus parah sehingga redaman pelurusan tepi sabuk hilang.',
      pm: 'Pasang lengkap 4 unit guide roller Ø38×130 dengan putaran bearing bebas dan celah 5–10 mm dari tepi sabuk nominal.'
    },
    en: {
      riskLabel: 'MEDIUM',
      mttr: '30–45 min (install 4× Ø38 guide rollers)',
      impact: 'Unrestrained belt snaking increases frame edge contact & nuisance TRC misalignment trips',
      rca: 'All four Ø38×130 vertical edge guide rollers removed or seized, eliminating lateral edge damping.',
      pm: 'Restore all 4 free-spinning Ø38×130 guide rollers positioned 5–10 mm off the nominal belt edge.'
    }
  }
};
