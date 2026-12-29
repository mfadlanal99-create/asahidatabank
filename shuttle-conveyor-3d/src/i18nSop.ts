import type { PartId } from './data/partsData';
import type { Lang } from './i18n';
import type { SopStepSpec } from './sim/SopStepCatalog';

export interface SopStepCopy {
  title: string;
  shortLabel: string;
  phaseTag: string;
  tools: string[];
  torqueSpec: string;
  safetyCheck: string;
  description: string;
  actionLabel: string;
}

export const SOP_STEPS_ID: Record<PartId, SopStepCopy[]> = {
  belt: [
    {
      title: 'Kosongkan Chute, Parkir Shuttle & Inspeksi Sabuk',
      shortLabel: 'Parkir',
      phaseTag: 'PERSIAPAN · 2 TEKNISI',
      tools: ['Izin Kerja / TBM / JSA', 'Pengukur Spek & Kamera'],
      torqueSpec: 'EP 200 × 800 mm · 4-Ply DIN-Y',
      safetyCheck:
        'Kosongkan sabuk dan hopper umpan sepenuhnya; pastikan rel bersih sebelum memarkir shuttle ke area perawatan.',
      description:
        'Operator mengosongkan sabuk serta feed chute dan memarkir shuttle (+0,65 m) menjauhi area kerja tetap X = -4,55 m. Rekan Kerja memeriksa spesifikasi gulungan EP 200 × 800 baru dan orientasi top-cover sementara Teknisi Utama memeriksa keausan serta tanda take-up.',
      actionLabel: 'Parkir Shuttle & Cek Persiapan'
    },
    {
      title: 'LOTO Ganda (1 Orang 1 Kunci), Uji Start & Ganjal Roda',
      shortLabel: 'LOTO/Ganjal',
      phaseTag: 'ISOLASI ENERGI · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', '2× Klem Rel / Ganjal Roda'],
      torqueSpec: '0 VAC · Panel Sabuk + Travel',
      safetyCheck:
        'Kunci KEDUA panel penggerak sabuk dan travel shuttle (1 orang 1 kunci), verifikasi uji start energi nol, lalu pasang ganjal roda bogie belakang.',
      description:
        'Rekan Kerja menerapkan LOTO 1 orang 1 kunci pada kedua panel penggerak di X = -4,55 m dan melakukan verifikasi try-start, sementara Teknisi Utama memasang klem rel / ganjal roda pada bogie belakang (X = +2,65 m).',
      actionLabel: 'Jalankan LOTO & Ganjal Rel'
    },
    {
      title: 'Kendurkan Take-Up, Lepas Skirt, Klem & Potong 90°',
      shortLabel: 'Potong 90°',
      phaseTag: 'BONGKAR BAG.1 · 2 TEKNISI',
      tools: ['2× Kunci Ratchet 30 mm', '2× Klem Sabuk', 'Pemotong Sabuk'],
      torqueSpec: 'Kendur 85 mm · Potong Siku 90°',
      safetyCheck:
        'Kendurkan take-up sepenuhnya dan kunci klem sabuk pada sisi muat SEBELUM memotong sabuk EP200 aus; wajib kenakan sarung tangan anti-sayat.',
      description:
        'Tim menandai dan mengendurkan ulir take-up tail kiri & kanan secara merata (X = +3,226 m, 85 mm), melepas pelindung skirt/scraper dari area kerja, mengunci sepasang klem sabuk, lalu memotong sabuk aus secara siku 90°.',
      actionLabel: 'Kendurkan, Klem & Potong Sabuk'
    },
    {
      title: 'Tarik Keluar dengan Winch / Gantry & Gulung Sabuk Aus',
      shortLabel: 'Lepas Lama',
      phaseTag: 'BONGKAR BAG.2 · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Chain Block / Tirfor'],
      torqueSpec: 'EP200/4 · 13,4 m Gulungan Scrap',
      safetyCheck:
        'Lepaskan klem sabuk secara bertahap dan angkat gulungan scrap keluar jalur pejalan tanpa berdiri di bawah beban gantung.',
      description:
        'Rekan Kerja mengoperasikan chain hoist / winch atas di X = -4,55 m sementara Teknisi Utama memandu dan menggulung rapi sabuk EP 200 × 800 aus dari rangka idler menuju dudukan scrap.',
      actionLabel: 'Tarik & Gulung Sabuk Lama'
    },
    {
      title: 'Bersihkan Idler, Cek Roller & Angkat Gulungan ke Stand',
      shortLabel: 'Set Stand',
      phaseTag: 'INSPEKSI & RIGGING · 2 TEKNISI',
      tools: ['Gantry A-Frame', 'Sikat Kawat', 'Belt Roller Stand'],
      torqueSpec: 'Top Cover ATAS · Idler Putar Bebas',
      safetyCheck:
        'Ganti roller macet sebelum menarik sabuk; periksa SWL alat angkat dan pastikan sisi top cover tebal menghadap ke ATAS pada stand.',
      description:
        'Teknisi Utama membersihkan serbuk cullet dari carry/return roller serta memeriksa putaran idler, sementara Rekan Kerja mengangkat gulungan EP 200 × 800 baru ke roller stand segaris dengan gantry atas.',
      actionLabel: 'Bersihkan Rangka & Pasang Stand'
    },
    {
      title: 'Tarik Sabuk EP200 Baru Melewati Carry, Tail & Return',
      shortLabel: 'Tarik Baru',
      phaseTag: 'PASANG SABUK · 2 TEKNISI',
      tools: ['Rem Roller Stand', 'Pulling Sock & Tirfor'],
      torqueSpec: '800 mm Sentris · Bebas Puntir',
      safetyCheck:
        'Jauhkan tangan dari titik jepit carrying idler dan drum tail saat menarik rangka sabuk EP200 baru melintasi dek.',
      description:
        'Tim menarik sabuk EP 200 × 800 baru dengan mulus dari roller stand melewati head pulley dan carrying roller, melingkari tail pulley, lalu kembali ke meja sambungan.',
      actionLabel: 'Tarik Sabuk EP200 Baru'
    },
    {
      title: 'Cold Splicing: Kupas Ply, Buffing, Solvent & Lem SC2000',
      shortLabel: 'Cold Splice',
      phaseTag: 'COLD SPLICING · 2 TEKNISI',
      tools: ['Meja & Klem Splicing', 'SC2000 + Hardener', 'Stitch Roller'],
      torqueSpec: 'Step-Lap 4-Ply 22° · Cold Cure',
      safetyCheck:
        'Wajib gunakan respirator uap organik dan ventilasi baik; patuhi waktu kering sentuh (tack-dry) 2 lapis SC2000 sebelum pengerolan stitch.',
      description:
        'Tim mengunci ujung sabuk di meja splicing, memotong siku 90°, mengupas step-lap 4-ply, melakukan buffing dan cuci solvent, mengoleskan 2 lapis lem dingin SC2000 + hardener, lalu merol sambungan hingga rata.',
      actionLabel: 'Laksanakan Sambungan Cold Splicing'
    },
    {
      title: 'Tegangkan L=R, Pasang Skirt, Lepas LOTO, Uji 2 Arah & 5S',
      shortLabel: 'Uji & 5S',
      phaseTag: 'KOMISIONING & 5S · 2 TEKNISI',
      tools: ['Kunci 30 mm', 'Cek IR / Suara', 'Kunci LOTO'],
      torqueSpec: 'L=R 85 mm · Uji Jalan Maju + Mundur',
      safetyCheck:
        'Bersihkan peralatan, lepas ganjal roda, dan buka gembok LOTO pribadi sebelum uji tracking arah Maju & Mundur serta pelaksanaan 5S.',
      description:
        'Tim melepas meja dan klem, menegangkan ulir take-up tail secara merata, memasang kembali skirt & pelindung, melepas ganjal roda serta LOTO, memverifikasi tracking sabuk Maju + Mundur, dan menuntaskan 5S.',
      actionLabel: 'Tegangkan, Uji 2 Arah & 5S'
    }
  ],

  head_pulley: [
    {
      title: 'Terapkan LOTO & Verifikasi Energi Nol Berpasangan',
      shortLabel: 'LOTO',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', 'Daftar Periksa SOP'],
      torqueSpec: '0 VAC Terverifikasi · Tanda Tangan 2 Orang',
      safetyCheck:
        'Teknisi Utama mengunci isolator penggerak dan melakukan uji tarik, sementara Rekan Kerja memastikan sabuk 0,00 m/s.',
      description:
        'Teknisi Utama menuju Isolator MCC sisi penggerak untuk mematikan sakelar dan memasang gembok LOTO merah, sedangkan Rekan Kerja memverifikasi kondisi berhenti total dan menandatangani daftar periksa.',
      actionLabel: 'Jalankan Penguncian LOTO'
    },
    {
      title: 'Kendurkan Kedua Ulir Take-Up Tail Secara Merata',
      shortLabel: 'Kendur',
      phaseTag: 'PELEPASAN TEGANGAN · 2 TEKNISI',
      tools: ['2× Kunci Ratchet 30 mm'],
      torqueSpec: 'Mundur 75 mm Merata (Kiri & Kanan)',
      safetyCheck:
        'Kedua teknisi memutar mur heksagonal take-up kiri dan kanan secara serempak agar tail drum tidak miring.',
      description:
        'Teknisi Utama (+Z) dan Rekan Kerja (-Z) berpindah ke kedua sisi take-up tail dan mengendurkan mur penyetel secara seimbang sehingga tail pulley bergeser 75 mm ke dalam.',
      actionLabel: 'Kendurkan Tegangan Sabuk'
    },
    {
      title: 'Lepas Tutup Bearing & Geser Gearbox SEW',
      shortLabel: 'Bongkar',
      phaseTag: 'PEMBONGKARAN MEKANIS · 2 TEKNISI',
      tools: ['2× Kunci Ratchet 24 mm', 'Kunci Pas 19 mm'],
      torqueSpec: '4× Baut Tutup M16 + Torque Arm',
      safetyCheck:
        'Rekan Kerja menahan reduktor poros berongga SEW KA77 dengan kedua tangan saat menggesernya keluar dari jurnal penggerak.',
      description:
        'Teknisi Utama melepas baut dan mengangkat tutup plummer block SNL depan (+Z), sementara Rekan Kerja melepas tutup sisi penggerak (-Z) dan menggeser gearbox SEW KA77 keluar.',
      actionLabel: 'Lepas Tutup & Kopling'
    },
    {
      title: 'Tarik Aksial & Angkat dengan Gantry Atas',
      shortLabel: 'Angkat',
      phaseTag: 'RIGGING GANTRY · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Chain Block 1T', 'Sling Jurnal'],
      torqueSpec: 'Massa Drum ~98 kg · Tarik Aksial Bebas',
      safetyCheck:
        'Pastikan pelat deflektor buang head dilepas (X = -3,32..-3,60 m) lalu tarik drum secara aksial ke sisi +Z; Rekan Kerja menarik rantai tangan di luar lintasan beban.',
      description:
        'Teknisi Utama memandu pulley Ø400 aus keluar secara aksial lewat sisi +Z sabuk (deflektor head dilepas sementara) sementara Rekan Kerja mengangkatnya ke atas troli.',
      actionLabel: 'Tarik & Angkat Pulley'
    },
    {
      title: 'Bersihkan Kedua Dudukan Bearing & Cek Kerataan',
      shortLabel: 'Bersih Cek',
      phaseTag: 'INSPEKSI · 2 TEKNISI',
      tools: ['2× Sikat Kawat Kuningan', 'Kain Bebas Serat'],
      torqueSpec: 'Kerataan Dudukan <= 0,15 mm',
      safetyCheck:
        'Pastikan tidak ada sisa debu cullet maupun gram tajam di dalam kedua pedestal bearing besi cor bagian bawah.',
      description:
        'Teknisi Utama (+Z) dan Rekan Kerja (-Z) secara bersamaan menyikat dan mengelap kedua dudukan plummer block bawah serta memeriksa kerataan permukaan dudukan bearing.',
      actionLabel: 'Bersihkan Dudukan Bearing'
    },
    {
      title: 'Angkat dengan Gantry & Pasang Head Pulley OEM Baru',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Chain Block 1T'],
      torqueSpec: 'Q345B + Lagging Baru 12 mm',
      safetyCheck:
        'Saat deflektor buang head masih dilepas (X = -3,32..-3,60 m), pandu drum secara aksial dan sejajarkan jurnal Ø64 mm tanpa menjepit V-seal.',
      description:
        'Rekan Kerja mengoperasikan chain hoist gantry untuk mengangkat pulley OEM baru dari troli, sementara Teknisi Utama memandunya masuk secara aksial ke lengkung sabuk kendur.',
      actionLabel: 'Pasang Head Pulley OEM Baru'
    },
    {
      title: 'Torsi Tutup, Tegangkan Ulang, Lepas LOTO & Uji Jalan',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['2× Kunci Torsi Terkalibrasi', 'Kunci 30 mm'],
      torqueSpec: 'Baut Tutup M16 @ 180 N·m',
      safetyCheck:
        'Kedua teknisi memastikan semua perkakas disingkirkan dan berdiri di luar batas rel sebelum uji putar.',
      description:
        'Tim mengencangkan tutup bearing ke 180 N·m dengan tarikan dua tangan, menegangkan ulang kedua ulir tail, melepas gembok LOTO, dan mengamati uji jalan langsung pada 1,25 m/s.',
      actionLabel: 'Torsi, Lepas LOTO & Uji'
    }
  ],

  tail_pulley: [
    {
      title: 'Terapkan LOTO & Verifikasi Energi Nol Sisi Tail',
      shortLabel: 'LOTO',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', 'Daftar Periksa SOP'],
      torqueSpec: '0 VAC Terverifikasi · Sensor RC 0 RPM',
      safetyCheck:
        'Teknisi Utama mengunci isolator lokal tail dan melakukan uji tarik, sementara Rekan Kerja memastikan 0 RPM pada sensor Rotary-Check.',
      description:
        'Teknisi Utama menuju Pedestal Isolator Lapangan Tail untuk memutus daya dan memasang gembok LOTO, sedangkan Rekan Kerja memeriksa sensor kecepatan Rotary-Check dan menandatangani daftar periksa.',
      actionLabel: 'Jalankan Penguncian LOTO'
    },
    {
      title: 'Kendurkan Kedua Ulir Take-Up Tail Secara Merata',
      shortLabel: 'Kendur',
      phaseTag: 'PELEPASAN TEGANGAN · 2 TEKNISI',
      tools: ['2× Kunci Ratchet 30 mm'],
      torqueSpec: 'Mundur 85 mm Merata (Kiri & Kanan)',
      safetyCheck:
        'Kedua teknisi memutar mur take-up M24 kiri dan kanan secara sinkron untuk melepaskan tegangan lilitan tail.',
      description:
        'Teknisi Utama (-Z) dan Rekan Kerja (+Z) mengendurkan kedua mur ulir take-up tail secara serempak, menggeser plummer block tail 85 mm ke dalam untuk mengendurkan sabuk konveyor.',
      actionLabel: 'Kendurkan Tegangan Sabuk'
    },
    {
      title: 'Lepas Sensor RC & Buka Baut Tutup Bearing',
      shortLabel: 'Bongkar',
      phaseTag: 'PEMBONGKARAN MEKANIS · 2 TEKNISI',
      tools: ['2× Kunci Ratchet 24 mm', 'Kunci Pas 13 mm'],
      torqueSpec: 'Braket Sensor RC + 4× Baut M16',
      safetyCheck:
        'Rekan Kerja melepas sambungan sensor kecepatan Rotary-Check +Z sebelum mengangkat tutup plummer block ke troli.',
      description:
        'Rekan Kerja melepas braket sensor Rotary-Check +Z dan tutup bearing SNL, sementara Teknisi Utama melepas tutup bearing SNL -Z lalu menaruhnya dengan aman di troli.',
      actionLabel: 'Lepas Sensor RC & Tutup'
    },
    {
      title: 'Tarik Aksial & Angkat dengan Gantry Atas',
      shortLabel: 'Angkat',
      phaseTag: 'RIGGING GANTRY · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Chain Block 1T', 'Sling Jurnal'],
      torqueSpec: 'Drum Q345B ~86 kg · Tarik Aksial',
      safetyCheck:
        'Tarik drum secara aksial ke sisi +Z bebas dari pelat deflektor buang tail (X = +3,32..+3,60 m); Rekan Kerja menarik rantai tangan di luar lintasan beban.',
      description:
        'Teknisi Utama memandu tail drum baja Ø400 yang tergores cullet keluar secara aksial lewat lengkung sabuk +Z, bebas dari deflektor tail, sementara Rekan Kerja mengangkatnya ke troli tail.',
      actionLabel: 'Tarik & Angkat Pulley'
    },
    {
      title: 'Bersihkan Rel Geser Take-Up & Dudukan Bearing',
      shortLabel: 'Bersih Cek',
      phaseTag: 'INSPEKSI · 2 TEKNISI',
      tools: ['2× Sikat Kawat Kuningan', 'Kain Bebas Serat'],
      torqueSpec: 'Dudukan & Rel Bersih <= 0,15 mm',
      safetyCheck:
        'Bersihkan kerak debu batch dan pecahan kaca halus dari kedua pedestal SNL serta rel geser ulir take-up.',
      description:
        'Teknisi Utama (-Z) dan Rekan Kerja (+Z) menyikat debu cullet dari kedua dudukan plummer block bawah serta memeriksa kesejajaran rel geser take-up sebelum memasang drum baru.',
      actionLabel: 'Bersihkan Dudukan & Rel'
    },
    {
      title: 'Angkat dengan Gantry & Pasang Tail Pulley OEM Baru',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Chain Block 1T'],
      torqueSpec: 'Q345B Polos Crowned · Terbalans',
      safetyCheck:
        'Pandu drum secara aksial bebas dari pelat deflektor buang tail (X = +3,32..+3,60 m) dan pusatkan jurnal Ø64 mm tanpa menjepit seal debu.',
      description:
        'Rekan Kerja mengoperasikan chain block atas untuk mengangkat tail pulley Q345B OEM baru dari troli, sementara Teknisi Utama memandunya masuk melewati deflektor tail ke lengkung sabuk kendur.',
      actionLabel: 'Pasang Tail Pulley OEM Baru'
    },
    {
      title: 'Torsi Tutup, Pasang Sensor RC, Tegangkan & Uji Jalan',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['2× Kunci Torsi Terkalibrasi', 'Kunci 30 mm'],
      torqueSpec: 'M16 @ 180 N·m · Sejajar Siku',
      safetyCheck:
        'Pastikan celah udara sensor kecepatan RC tepat, tegangan take-up seimbang, dan area rel bebas sebelum uji jalan 1,25 m/s.',
      description:
        'Tim mengencangkan tutup bearing SNL, memasang kembali sensor kecepatan RC, menegangkan kedua ulir take-up secara merata, melepas LOTO, dan memverifikasi tracking lurus pada 1,25 m/s.',
      actionLabel: 'Torsi, Tegangkan & Uji'
    }
  ],

  frame: [
    {
      title: 'Ganjal Roda Rel & LOTO Penggerak Travel',
      shortLabel: 'LOTO/Ganjal',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['2× Ganjal Roda Rel', 'Gembok LOTO Merah'],
      torqueSpec: 'Bogie Terkunci · 0 VAC',
      safetyCheck:
        'Pasang ganjal poliuretan di depan dan belakang roda bogie belakang pada rel -Z sebelum melepas klem tiang kabel.',
      description:
        'Teknisi Utama mengunci isolator LOTO sisi -Z sementara Rekan Kerja memasang ganjal roda rel kuning pada rel Vignoles -Z (bogie belakang X = +2,00 m) dan mencatat hasil isolasi.',
      actionLabel: 'Ganjal & Terapkan LOTO'
    },
    {
      title: 'Lepas Jalur Kabel Festoon & Buka Klem Tiang',
      shortLabel: 'Lepas Klem',
      phaseTag: 'BONGKAR STRUKTUR · 2 TEKNISI',
      tools: ['Kunci Sok 24 mm', 'Kunci Pas 17 mm'],
      torqueSpec: '4× Baut Klem Kanal-C M16',
      safetyCheck:
        'Topang bobot tiang kabel 1.945 mm sebelum mengendurkan pelat klem web -Z atas (y = 0,66 m) dan bawah (y = 0,56 m).',
      description:
        'Tim menopang lengan festoon sisi -Z, melepas klip kotak sambung kabel daya, dan mengendurkan sepasang pelat klem web baja gelap pada X = -1,72 m, Z = -0,591 m.',
      actionLabel: 'Buka Baut Klem Tiang'
    },
    {
      title: 'Angkat Tiang Festoon 1.945 mm Rusak dengan Gantry',
      shortLabel: 'Angkat',
      phaseTag: 'RIGGING GANTRY · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Sling Angkat Nilon'],
      torqueSpec: 'Massa Tiang ~42 kg · Angkat Vertikal',
      safetyCheck:
        'Pandu tiang bebas dari motor travel -Z (X = -2,00 m), edge roller sabuk, dan profil rel -Z saat mengangkatnya ke troli.',
      description:
        'Rekan Kerja mengoperasikan rantai tangan gantry -Z sementara Teknisi Utama menahan keseimbangan tiang festoon Q235B 1.945 mm yang bengkok (Z = -0,613 m) ke atas Troli Servis sisi -Z.',
      actionLabel: 'Angkat Tiang Rusak'
    },
    {
      title: 'Sikat Kawat Web Kanal-C Samping & Dudukan',
      shortLabel: 'Bersih Web',
      phaseTag: 'INSPEKSI · 2 TEKNISI',
      tools: ['Sikat Kawat Kuningan', 'Kain Primer Anti-Korosi'],
      torqueSpec: 'Kerataan Web Terverifikasi',
      safetyCheck:
        'Bersihkan kerak cat epoxy-zinc terkelupas dan debu batch dari web luar kanal-C utama 1.150 mm di sisi motor (-Z).',
      description:
        'Tim menyikat kedua bos penjepit (y = 0,56 & 0,66 m) sepanjang web kanal-C sisi -Z dan memeriksa integritas las struktur pada pedestal roda 1.070 mm.',
      actionLabel: 'Bersihkan & Cek Rangka'
    },
    {
      title: 'Angkat & Klem Tiang Kabel Epoxy-Zinc Baru',
      shortLabel: 'Pasang',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Waterpass'],
      torqueSpec: 'Tegak Lurus ±0,2°',
      safetyCheck:
        'Pastikan lengan festoon atas 250 mm sejajar siku ke arah -Z (hingga Z = -0,863 m) di luar batas ruang bebas.',
      description:
        'Rekan Kerja menurunkan tiang kabel Q235B berlapis epoxy-zinc baru memakai gantry -Z, sementara Teknisi Utama mendudukkan kedua pelat klem pada web kanal-C sisi -Z di X = -1,72 m.',
      actionLabel: 'Pasang Tiang Baru'
    },
    {
      title: 'Torsi Klem, Lepas Ganjal & Uji Gerak Travel',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Kunci Torsi Terkalibrasi', 'Kunci LOTO'],
      torqueSpec: 'Baut Klem M16 @ 145 N·m',
      safetyCheck:
        'Lepas ganjal roda rel -Z dan buka LOTO hanya setelah lengkung kabel festoon sisi -Z tergantung bebas.',
      description:
        'Tim mengencangkan pelat klem web -Z ke 145 N·m, melepas ganjal rel dan gembok LOTO, lalu memverifikasi ruang bebas gerak travel shuttle.',
      actionLabel: 'Torsi & Uji Travel'
    }
  ],

  skirtboard: [
    {
      title: 'LOTO Penggerak & Isolasi Gerbang Chute Batch',
      shortLabel: 'LOTO/Chute',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', 'Pin Kunci Gerbang'],
      torqueSpec: '0 VAC · Chute Hulu Tertutup',
      safetyCheck:
        'Pastikan tidak ada aliran pasir atau cullet kaca dari leher hopper umpan stasioner sebelum mengendurkan skirt.',
      description:
        'Teknisi Utama memasang gembok LOTO di MCC penggerak, sementara Rekan Kerja memastikan isolasi umpan batch hulu dan memeriksa liner skirtboard +Z yang aus.',
      actionLabel: 'Isolasi Chute & LOTO'
    },
    {
      title: 'Lepas Klem Seal Skirt & Liner AR400 Aus',
      shortLabel: 'Lepas Skirt',
      phaseTag: 'PEMBONGKARAN · 2 TEKNISI',
      tools: ['2× Kunci Ratchet 19 mm', 'Linggis'],
      torqueSpec: '11× Baut Klem Skirt M12',
      safetyCheck:
        'Topang pelat aus AR400 4.300 mm yang berat sebelum melepas mur klem ujung terakhir.',
      description:
        'Teknisi Utama dan Rekan Kerja menyusuri rangka skirtboard +Z (baut klem di y = 1,02 m, z = 0,33 m) untuk mengendurkan baut M12 dan melepaskan liner AR400 beralur serta seal karet aus.',
      actionLabel: 'Lepas Liner Aus'
    },
    {
      title: 'Geser Keluar Bebas Chute, Angkat Liner & Bersihkan Rangka',
      shortLabel: 'Angkat/Cek',
      phaseTag: 'ANGKAT GANTRY · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Sikat Kawat', 'Scraper'],
      torqueSpec: 'Panel Skirt 4,3 m · Kemiringan 21,4°',
      safetyCheck:
        'Geser liner skirt horizontal keluar ke sisi +Z hingga bebas dari chute umpan stasioner sebelum diangkat ke atas troli.',
      description:
        'Rekan Kerja menggeser rakitan liner AR400 + seal karet aus keluar bebas chute di X = +1,15 m lalu mengangkatnya ke atas troli sementara Teknisi Utama memandu dengan aman.',
      actionLabel: 'Angkat Skirt & Bersihkan'
    },
    {
      title: 'Angkat & Pasang Liner AR400 Baru + Seal Karet 60A',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Pin Penjajar'],
      torqueSpec: 'Liner AR400 + Seal NR/SBR 60A',
      safetyCheck:
        'Tempelkan bibir bawah karet secara lembut di atas sayap sabuk EP200 cekung tanpa menjepit.',
      description:
        'Rekan Kerja menurunkan liner aus AR400 baru dan strip seal 60 Shore A ke posisinya, sementara Teknisi Utama meluruskan lubang gusset skirt 21,4°.',
      actionLabel: 'Pasang Liner Baru'
    },
    {
      title: 'Torsi Batang Klem, Setel Kontak Halus & Uji Jalan',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Kunci Torsi Terkalibrasi', 'Feeler Gauge'],
      torqueSpec: 'M12 @ 65 N·m · Bebas Seret Skirt',
      safetyCheck:
        'Pastikan nihil kebocoran cullet dan tekanan sentuh seal ringan di sepanjang 4.300 mm sebelum uji putar.',
      description:
        'Tim mengencangkan baut batang klem ke 65 N·m, melepas gembok LOTO, dan menjalankan uji kerapatan seal tanpa bocor pada 1,25 m/s.',
      actionLabel: 'Torsi & Uji Jalan'
    }
  ],

  carry_idlers: [
    {
      title: 'LOTO Penggerak & Tandai Stasiun Macet #4',
      shortLabel: 'LOTO',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', 'Pirometer IR'],
      torqueSpec: '0 VAC · Roller Panas Ditandai',
      safetyCheck:
        'Kunci LOTO penggerak sabuk sebelum menyelipkan penopang pengangkat sabuk di bawah sisi muat cekung.',
      description:
        'Teknisi Utama menerapkan LOTO di pedestal MCC sementara Rekan Kerja menandai Stasiun #4 (X = -0,60 m) yang panas berlebih di samping walkway +Z.',
      actionLabel: 'Kunci LOTO Konveyor'
    },
    {
      title: 'Angkat Sabuk Lokal (+65 mm) & Buka Baut Stasiun',
      shortLabel: 'Topang/Buka',
      phaseTag: 'PEMBONGKARAN · 2 TEKNISI',
      tools: ['Penopang Angkat Sabuk', '2× Kunci Ratchet 19 mm'],
      torqueSpec: 'Celah Sabuk +65 mm · 4× Baut M12',
      safetyCheck:
        'Pastikan dudukan pengangkat sabuk kayu/baja bertumpu mantap di flens kanal-C sebelum menjangkau kolong sabuk.',
      description:
        'Tim menopang sabuk EP200 +65 mm di atas Stasiun #4 lalu mengendurkan baut flens transom (y = 0,74 m, z = ±0,538 m) pada kedua stringer.',
      actionLabel: 'Topang Sabuk & Buka Baut'
    },
    {
      title: 'Tarik Keluar Stasiun Garland 3-Roll Ø89 mm Rusak',
      shortLabel: 'Tarik',
      phaseTag: 'PELEPASAN · 2 TEKNISI',
      tools: ['Gagang Angkat', 'Troli Servis'],
      torqueSpec: '3× Ø89 STKM11A · 6204-2RS',
      safetyCheck:
        'Geser transom lurus ke samping arah +Z tanpa menyangkut sisi bawah sayap roller trough.',
      description:
        'Teknisi Utama dan Rekan Kerja mengangkat stasiun garland 3-roll yang rata-aus (flat-spot) keluar secara aksial ke sisi +Z menuju Troli Servis lalu menyikat kerak halus.',
      actionLabel: 'Keluarkan Stasiun Aus'
    },
    {
      title: 'Geser & Baut Stasiun Carrying Idler 35° Baru',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Kunci Torsi', 'Mal Sudut Trough 35°'],
      torqueSpec: 'Baut M12 @ 70 N·m · Jarak 600 mm',
      safetyCheck:
        'Periksa putaran tangan bebas pada ketiga roller STKM11A sebelum menurunkan sabuk EP200 ke dudukannya.',
      description:
        'Tim menggeser stasiun 3-roll Ø89 mm baru di bawah sabuk yang terangkat, meluruskan lubang baut transom berjarak 600 mm, dan mendudukkan roller secara presisi.',
      actionLabel: 'Pasang Stasiun Baru'
    },
    {
      title: 'Turunkan Sabuk, Torsi Transom, Lepas LOTO & Uji',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Kunci Torsi Terkalibrasi', 'Kunci LOTO'],
      torqueSpec: 'Putar Bebas · Profil Termal Stabil',
      safetyCheck:
        'Singkirkan balok penopang sabuk dan kosongkan koridor rel sebelum uji putar termal 1,25 m/s.',
      description:
        'Tim menurunkan sabuk ke Stasiun #4, mengencangkan baut flens ke 70 N·m, melepas gembok LOTO, dan memastikan putaran roller mulus serta dingin.',
      actionLabel: 'Turunkan Sabuk & Uji'
    }
  ],

  return_rollers: [
    {
      title: 'Terapkan LOTO & Ganjal Sisi Balik Sabuk',
      shortLabel: 'LOTO/Ganjal',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', 'Baji Kayu Keras'],
      torqueSpec: '0 VAC · Angkat Bawah +55 mm',
      safetyCheck:
        'Ganjal sabuk sisi balik dengan lembut ke web bawah sebelum mengendurkan braket gantung return roller tengah.',
      description:
        'Teknisi Utama mengisolasi dan menggembok daya MCC, sementara Rekan Kerja mengganjal sabuk balik bagian bawah agar bebas dari roller Ø110 tengah (X = -0,10 m, Y = 0,463 m).',
      actionLabel: 'LOTO & Ganjal Sabuk Balik'
    },
    {
      title: 'Lepas Braket Gantung & Tarik Return Roller Ø110 Aus',
      shortLabel: 'Lepas',
      phaseTag: 'EKSTRAKSI · 2 TEKNISI',
      tools: ['2× Kunci Pas 17 mm', 'Troli Servis'],
      torqueSpec: 'Ø110 × 950 mm · 6205-2RS',
      safetyCheck:
        'Pegang rakitan roller 14 kg dengan mantap saat tutup U braket gantung dilepas di bawah rangka utama.',
      description:
        'Rekan Kerja dan Teknisi Utama melepas baut tutup gantung beralur di bawah kedua kanal samping lalu menggeser return roller Ø110 berkerak ke atas troli.',
      actionLabel: 'Keluarkan Roller Aus'
    },
    {
      title: 'Bersihkan Alur Braket & Pasang Roller OEM Baru',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Sikat Kawat Kuningan', 'Klip Poros Ø28'],
      torqueSpec: 'Lendutan Balik Maks. 8–12 mm',
      safetyCheck:
        'Pastikan kedua ujung pipih poros Ø28 mm masuk penuh ke alur braket gantung di sisi -Z dan +Z.',
      description:
        'Tim menyikat kerak batch lembap dari alur gantungan, mengangkat roller Q235B Ø110 baru ke posisinya, dan mengunci kedua tutup U.',
      actionLabel: 'Pasang Return Roller Baru'
    },
    {
      title: 'Torsi Mur Kunci, Cabut Baji & Uji Putar',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Kunci Torsi Terkalibrasi', 'Kunci LOTO'],
      torqueSpec: 'Mur Kunci M10 @ 45 N·m · Nihil Gesek',
      safetyCheck:
        'Cabut baji kayu keras dan pastikan ruang bebas penuh 8–12 mm di atas balok melintang bawah pada 1,25 m/s.',
      description:
        'Tim mengencangkan mur kunci gantungan, menarik baji sabuk keluar, melepas LOTO, dan memverifikasi kelancaran tracking sabuk balik.',
      actionLabel: 'Torsi & Uji Putar'
    }
  ],

  belt_motor: [
    {
      title: 'Terapkan LOTO & Kunci Breaker Feeder Penggerak',
      shortLabel: 'LOTO',
      phaseTag: 'KESELAMATAN LISTRIK · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', 'Detektor Tegangan'],
      torqueSpec: '0 VAC · 380V / 50Hz Padam',
      safetyCheck:
        'Verifikasi tegangan fase nol pada kotak terminal SEW KA77 sebelum menyentuh torque arm atau shrink disc.',
      description:
        'Teknisi Utama memutus dan menggembok isolator MCC sementara Rekan Kerja menguji energi nol pada unit penggerak SEW KA77 4,0 kW di sisi -Z.',
      actionLabel: 'Jalankan LOTO Penggerak'
    },
    {
      title: 'Lepas Pelindung, Torque Arm & Kendurkan Shrink Disc',
      shortLabel: 'Bongkar',
      phaseTag: 'PEMBONGKARAN MEKANIS · 2 TEKNISI',
      tools: ['Kunci Sok 19 mm & 24 mm', 'Kunci L'],
      torqueSpec: 'Torque Arm + Baut Shrink Disc',
      safetyCheck:
        'Pastikan reduktor SEW sudah ditopang sling gantry sebelum melepas cengkeraman shrink disc poros berongga.',
      description:
        'Tim melepas baut batang torque arm yang tertambat di web samping -Z dan mengendurkan sekrup penjepit shrink disc secara merata.',
      actionLabel: 'Lepas Shrink Disc'
    },
    {
      title: 'Pasang Sling Gantry & Tarik SEW KA77 dari Poros',
      shortLabel: 'Angkat',
      phaseTag: 'ANGKAT GANTRY · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Chain Block 1T', 'Sling Eyebolt'],
      torqueSpec: 'Massa Unit ~78 kg · Tarik Aksial -Z',
      safetyCheck:
        'Tarik reduktor lurus sepanjang sumbu jurnal -Z tanpa membuat bushing perunggu miring atau terjepit.',
      description:
        'Teknisi Utama memandu unit helical-bevel SEW 4,0 kW lurus keluar ke arah -Z dari poros head Ø64, sementara Rekan Kerja mengangkatnya ke troli sisi -Z.',
      actionLabel: 'Angkat Penggerak Rusak'
    },
    {
      title: 'Poles Poros Head Ø64 & Oleskan Anti-Seize',
      shortLabel: 'Siap Poros',
      phaseTag: 'PERSIAPAN PRESISI · 2 TEKNISI',
      tools: ['Amplas Halus', 'Anti-Seize MoS2'],
      torqueSpec: 'Jurnal Ø64 mm Bebas Gram',
      safetyCheck:
        'Bersihkan oli dari cincin luar penjepit shrink disc — oleskan anti-seize hanya pada lubang poros berongga.',
      description:
        'Tim memoles ujung poros head pulley sisi -Z, memeriksa bushing karet torque arm, dan mengelap selongsong pasangan hingga bersih.',
      actionLabel: 'Bersihkan Poros Penggerak'
    },
    {
      title: 'Angkat Gantry & Pasang Unit SEW KA77 4,0 kW Baru',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Chain Block 1T'],
      torqueSpec: 'SEW KA77 Helical-Bevel Kelas F',
      safetyCheck:
        'Dorong poros berongga hingga menyentuh bahu kerah dan sejajarkan sambungan karet torque arm secara siku.',
      description:
        'Rekan Kerja mengoperasikan chain hoist gantry -Z untuk mengangkat gearmotor SEW 4,0 kW baru, sementara Teknisi Utama memandunya masuk rapi ke ujung poros head.',
      actionLabel: 'Pasang Motor Baru'
    },
    {
      title: 'Torsi Shrink Disc, Baut Torque Arm & Uji Beban',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Kunci Torsi', 'Mata Sok Pola Bintang', 'Kunci LOTO'],
      torqueSpec: 'Shrink Disc @ 85 N·m Pola Bintang',
      safetyCheck:
        'Pastikan rumah kipas bebas hambatan dan pelindung poros putar kuning terpasang sebelum memberi daya 380V untuk uji jalan.',
      description:
        'Tim mengencangkan shrink disc secara menyilang pola bintang, membaut torque arm, melepas gembok LOTO, dan melakukan uji penggerak 1,25 m/s.',
      actionLabel: 'Torsi & Uji Penggerak'
    }
  ],

  travel_motor: [
    {
      title: 'Ganjal Roda Rel & LOTO VFD Penggerak Travel',
      shortLabel: 'Ganjal/LOTO',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['2× Ganjal Roda Rel', 'Gembok LOTO Merah'],
      torqueSpec: '0 VAC · Rem Parkir Terkunci',
      safetyCheck:
        'Pasang ganjal roda rapat di depan dan belakang roda Ø240 belakang pada rel -Z sebelum melepas kopling penggerak travel vertikal.',
      description:
        'Teknisi Utama menggembok isolator LOTO sisi -Z sementara Rekan Kerja mengganjal roda rapat dengan baji kuning pada rel -Z (bogie belakang X = +2,00 m).',
      actionLabel: 'Ganjal & Kunci VFD'
    },
    {
      title: 'Lepas Braket Torsi Vertikal & Kopling Gandar',
      shortLabel: 'Bongkar',
      phaseTag: 'PEMBONGKARAN · 2 TEKNISI',
      tools: ['Kunci Sok 24 mm', 'Kunci Pas 17 mm'],
      torqueSpec: 'Cincin Shrink Gandar + Braket Web',
      safetyCheck:
        'Pastikan rantai gantry sudah menegang pada eyebolt atas sebelum melepas baut braket gantung torque arm.',
      description:
        'Tim melepas konduit kotak terminal, mencopot lengan reaksi pada kanal-C -Z, dan membebaskan kopling gandar depan.',
      actionLabel: 'Bongkar Penggerak Travel'
    },
    {
      title: 'Angkat Penggerak Travel SEW 1,5 kW Vertikal dengan Gantry',
      shortLabel: 'Angkat',
      phaseTag: 'ANGKAT GANTRY · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Chain Block 1T'],
      torqueSpec: 'Unit Rem 1,5 kW Vertikal ~52 kg',
      safetyCheck:
        'Pastikan motor bebas dari puncak rel Vignoles -Z dan tiang festoon kabel sisi -Z (X = -1,72 m) sebelum memutarnya ke troli.',
      description:
        'Rekan Kerja mengoperasikan rantai tangan gantry -Z sementara Teknisi Utama memandu gearmotor rem travel SEW vertikal keluar dari ujung gandar, bebas dari tiang -Z, ke atas troli.',
      actionLabel: 'Angkat Motor Travel'
    },
    {
      title: 'Bersihkan Ujung Gandar Depan & Turunkan Motor Rem Baru',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Sikat Spline'],
      torqueSpec: 'Gearmotor Rem SEW 1,5 kW',
      safetyCheck:
        'Jaga jarak aman dari tiang festoon kabel -Z (X = -1,72 m) dan sejajarkan braket reaksi siku terhadap web kanal-C -Z sebelum mendudukkan kopling.',
      description:
        'Tim mengelap bersih ujung gandar roda depan, menurunkan unit rem SEW 1,5 kW baru via gantry bebas dari tiang -Z, lalu menghubungkan braket torsinya.',
      actionLabel: 'Pasang Motor Baru'
    },
    {
      title: 'Torsi Baut, Lepas Ganjal & Uji Travel 0,55 m/s',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Kunci Torsi', 'Feeler Celah Udara Rem'],
      torqueSpec: 'Baut M12 @ 75 N·m · 0,55 m/s',
      safetyCheck:
        'Singkirkan seluruh ganjal roda rel dan pastikan rem menahan dengan mantap saat menyentuh limit switch travel.',
      description:
        'Tim mengencangkan baut braket dan kopling, melepas ganjal roda serta LOTO, lalu memantau uji jalan bolak-balik di atas rel.',
      actionLabel: 'Torsi & Uji Travel'
    }
  ],

  wheels: [
    {
      title: 'Ganjal Bogie Depan & LOTO Penggerak Travel',
      shortLabel: 'Ganjal/LOTO',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['2× Ganjal Roda Rel', 'Gembok LOTO Merah'],
      torqueSpec: 'Bogie Depan Terganjal · 0 VAC',
      safetyCheck:
        'Amankan kedua roda rel depan (X = -2,00 m) di sisi muka dan belakang sebelum menempatkan dongkrak hidrolik di bawah pedestal belakang.',
      description:
        'Teknisi Utama menggembok isolator LOTO sementara Rekan Kerja mengganjal rapat roda bogie depan Ø240 dengan ganjal kuning.',
      actionLabel: 'Ganjal & Isolasi Travel'
    },
    {
      title: 'Pasang Dongkrak Botol Hidrolik & Angkat Rangka Belakang',
      shortLabel: 'Dongkrak',
      phaseTag: 'ANGKAT & GANJAL · 2 TEKNISI',
      tools: ['Dongkrak Botol Hidrolik 20T', 'Balok Kayu Cribbing'],
      torqueSpec: 'Celah Rel Belakang +45 mm',
      safetyCheck:
        'Dudukkan pelat baja dongkrak tepat di bawah bos balok melintang belakang dengan balok cribbing pengaman di samping pedestal.',
      description:
        'Tim memposisikan dongkrak botol hidrolik pada balok melintang bogie belakang (X = +2,00 m) dan memompanya halus hingga flens roda Ø240 bebas dari kepala rel.',
      actionLabel: 'Angkat Bogie Belakang'
    },
    {
      title: 'Buka Baut Kaki Pedestal & Gulirkan Keluar Gandar',
      shortLabel: 'Tarik Roda',
      phaseTag: 'PEMBONGKARAN · 2 TEKNISI',
      tools: ['2× Kunci Ratchet 24 mm', 'Kereta Roda'],
      torqueSpec: '4× Baut Pedestal M16 · Gandar Ø240',
      safetyCheck:
        'Jauhkan jari dari flens rel saat menggeser set roda 42CrMo4 yang rata-aus keluar menuju troli +Z.',
      description:
        'Teknisi Utama (-Z) dan Rekan Kerja (+Z) melepas baut kaki kedua plummer block terbalik lalu menggulirkan set gandar Ø240 yang aus ke atas Troli Servis.',
      actionLabel: 'Lepas Set Roda Aus'
    },
    {
      title: 'Cek Bearing Terbalik & Pasang Set Roda Baru',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Sikat Kawat Kuningan', 'Pompa Gemuk NLGI-2'],
      torqueSpec: '42CrMo4 320 HB · Lebar Rel 1.480 mm',
      safetyCheck:
        'Sejajarkan flens ganda secara simetris pada kedua kepala rel U71Mn 90 mm sebelum menurunkan rangka.',
      description:
        'Tim mengelap pelat dudukan SNL terbalik, menggulirkan set roda tempa Ø240 42CrMo4 baru di bawah pedestal, lalu memasang awal seluruh baut stud.',
      actionLabel: 'Pasang Set Roda Baru'
    },
    {
      title: 'Torsi Baut Kaki & Turunkan Dongkrak Hidrolik',
      shortLabel: 'Turun Jack',
      phaseTag: 'PENGENCANGAN · 2 TEKNISI',
      tools: ['Kunci Torsi Terkalibrasi', 'Kunci Pelepas Dongkrak'],
      torqueSpec: 'Baut Pedestal M16 @ 180 N·m',
      safetyCheck:
        'Turunkan dongkrak botol hidrolik perlahan dan pastikan seluruh flens roda duduk sempurna di kedua rel.',
      description:
        'Tim mengencangkan seluruh mur kaki bearing terbalik ke 180 N·m, menurunkan tekanan dongkrak hidrolik secara halus, dan menyingkirkan balok cribbing.',
      actionLabel: 'Torsi & Turunkan Bogie'
    },
    {
      title: 'Lepas Ganjal, Buka LOTO & Uji Jalan Rel',
      shortLabel: 'Uji Jalan',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Kunci LOTO', 'Daftar Periksa SOP'],
      torqueSpec: 'Nihil Hentakan · Jalan 0,55 m/s',
      safetyCheck:
        'Pastikan tidak ada ganjal roda tertinggal pada kedua rel Vignoles sebelum uji gerak shuttle langsung.',
      description:
        'Tim menyingkirkan ganjal rel dan melepas gembok LOTO, lalu memantau guliran roda yang senyap dan bebas getaran saat uji travel shuttle dan sabuk.',
      actionLabel: 'Lepas Ganjal & Uji'
    }
  ],

  rails: [
    {
      title: 'Parkir Shuttle Bebas (-X) & LOTO Penggerak Travel',
      shortLabel: 'Parkir/LOTO',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', 'Ganjal Roda Rel'],
      torqueSpec: 'Shuttle Parkir Bebas + 0 VAC',
      safetyCheck:
        'Parkir kereta shuttle mundur ke X = -1,25 m agar zona sambungan rel tail +Z (X = +2,4..+5,7 m) sepenuhnya bebas hambatan.',
      description:
        'Shuttle diparkir bebas ke arah ujung head, Rekan Kerja memastikan jalur rel aman, dan Teknisi Utama memutar ujung tail untuk memasang LOTO pada pedestal tail (+5,15 m).',
      actionLabel: 'Parkir Shuttle & LOTO'
    },
    {
      title: 'Buka Klip Pelat Dasar & Stopper Penyangga Kuning',
      shortLabel: 'Lepas Klip',
      phaseTag: 'BONGKAR REL · 2 TEKNISI',
      tools: ['2× Impact/Ratchet 24 mm', 'Linggis'],
      torqueSpec: 'Klip Pelat Dasar + Stopper (X = +5,58 m)',
      safetyCheck:
        'Tandai shim elevasi pelat dasar di sepanjang X = +2,4..+5,7 m sebelum mengangkat rel yang aus di sisi dalam kepala rel.',
      description:
        'Teknisi Utama dan Rekan Kerja membuka baut klip jangkar rel serta stopper penyangga ujung kuning (X = +5,58 m) sepanjang segmen rel Vignoles +Z yang aus di sisi dalam.',
      actionLabel: 'Lepas Klip Rel'
    },
    {
      title: 'Angkat Segmen Rel U71Mn Aus Sisi Dalam dengan Gantry',
      shortLabel: 'Angkat Rel',
      phaseTag: 'ANGKAT GANTRY · 2 TEKNISI',
      tools: ['Gantry Crane A-Frame', 'Penjepit Rel'],
      torqueSpec: 'U71Mn 90 mm · Segmen 3,3 m',
      safetyCheck:
        'Jauhkan kaki dari lintasan ayun crane saat segmen rel U71Mn yang aus sisi dalam akibat gesekan flens diangkat ke Troli Servis.',
      description:
        'Rekan Kerja mengoperasikan chain block atas di X = +4,05 m sementara Teknisi Utama memandu potongan rel 3,3 m yang aus sisi dalam ke atas troli.',
      actionLabel: 'Angkat Rel Aus'
    },
    {
      title: 'Sikat Pelat Dasar & Pasang Rel U71Mn Baru dengan Gantry',
      shortLabel: 'Pasang OEM',
      phaseTag: 'UKUR & PASANG · 2 TEKNISI',
      tools: ['Mistar Lebar Rel', 'Sikat Kawat'],
      torqueSpec: 'Lebar Gauge 1.480 mm ±1,0 mm',
      safetyCheck:
        'Verifikasi jarak as kepala rel tepat 1.480 mm terhadap jalur -Z di seberangnya sebelum mengencangkan klip.',
      description:
        'Tim menyikat pelat dasar lantai, menurunkan segmen rel baja mangan tinggi U71Mn baru ke dalam klip, lalu memeriksa lebar rel 1.480 mm.',
      actionLabel: 'Pasang & Ukur Rel Baru'
    },
    {
      title: 'Torsi Klip Jangkar, Pasang Stopper & Uji Lintasan',
      shortLabel: 'Torsi/Uji',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Kunci Torsi', 'Kunci LOTO'],
      torqueSpec: 'Baut Jangkar M16 @ 160 N·m',
      safetyCheck:
        'Pastikan kedua stopper penyangga kuning terbaut rapat di X = +5,58 m dan ganjal dilepas sebelum uji lintas melintasi sambungan.',
      description:
        'Tim mengencangkan klip rel ke 160 N·m, membaut stopper penyangga ujung kuning, melepas ganjal serta LOTO, lalu mengembalikan shuttle dengan mulus.',
      actionLabel: 'Torsi & Uji Jalur Rel'
    }
  ],

  guides_trc: [
    {
      title: 'Terapkan LOTO & Isolasi Interlock Kelurusan TRC',
      shortLabel: 'LOTO',
      phaseTag: 'KUNCI KESELAMATAN · 2 TEKNISI',
      tools: ['Gembok LOTO Merah', 'Multimeter'],
      torqueSpec: '0 VAC + Sinyal 24 VDC Aman',
      safetyCheck:
        'Hubungi ruang kontrol sebelum memutus rangkaian trip PLC Tahap-2 TRC IP65.',
      description:
        'Teknisi Utama menggembok isolator MCC sementara Rekan Kerja membuka rumah terminal kelurusan TRC dan memeriksa roller pemandu tepi yang rusak.',
      actionLabel: 'Isolasi Sakelar Pengaman'
    },
    {
      title: 'Lepas Sakelar TRC Rusak & Edge Roller Ø38',
      shortLabel: 'Lepas Unit',
      phaseTag: 'PEMBONGKARAN · 2 TEKNISI',
      tools: ['Kunci Pas 17 mm & 13 mm', 'Penanda Kabel'],
      torqueSpec: 'Rumah IP65 + Braket Ø38×130',
      safetyCheck:
        'Beri label ferrule kabel alarm tahap-1 (>12°) & trip tahap-2 (>20°) dengan rapi sebelum melepas sakelar.',
      description:
        'Teknisi Utama dan Rekan Kerja bekerja di rangka head +Z (X = -2,26 m) untuk melepas sakelar kelurusan TRC yang rusak dan pelacak tepi Ø38 macet ke troli.',
      actionLabel: 'Lepas TRC & Roller'
    },
    {
      title: 'Pasang TRC IP65 Baru & Guide Roller Diperkeras',
      shortLabel: 'Pasang OEM',
      phaseTag: 'PEMASANGAN PRESISI · 2 TEKNISI',
      tools: ['Baut Pemasang M10', 'Obeng Torx'],
      torqueSpec: 'Flens Atas Siku · Celah +5 mm',
      safetyCheck:
        'Jaga celah 5 mm antara edge roller dan jalur nominal sabuk sentris agar tepi sabuk tidak tergores.',
      description:
        'Tim membersihkan flens atas kanal-C, memasang sakelar kelurusan TRC IP65 baru dan edge roller Ø38×130 yang diperkeras, lalu menyambung kembali ferrule kabel.',
      actionLabel: 'Pasang TRC & Roller Baru'
    },
    {
      title: 'Kalibrasi Tuas Trip 12°/20° & Uji Tracking',
      shortLabel: 'Kalibrasi',
      phaseTag: 'KOMISIONING · 2 TEKNISI',
      tools: ['Busur Derajat', 'Kunci LOTO'],
      torqueSpec: 'Tahap-1 >12° / Tahap-2 >20°',
      safetyCheck:
        'Pastikan lampu indikator hijau TRC sehat dan sabuk berjalan lurus di antara pemandu Ø38 baru pada 1,25 m/s.',
      description:
        'Rekan Kerja menguji kalibrasi simpangan tuas sementara Teknisi Utama melepas gembok LOTO dan memastikan tracking sabuk mulus pada 1,25 m/s.',
      actionLabel: 'Kalibrasi & Uji Jalan'
    }
  ]
};

export function getLocalizedSopStep(partId: PartId, step: SopStepSpec, lang: Lang): SopStepSpec {
  if (lang === 'en') {
    return step;
  }
  const localized = SOP_STEPS_ID[partId]?.[step.stepIndex];
  if (!localized) {
    return step;
  }
  return {
    ...step,
    ...localized
  };
}
