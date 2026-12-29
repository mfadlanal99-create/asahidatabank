# SOP REPLACEMENT MANUAL v2.0 — SHUTTLE CONVEYOR 3D DIGITAL TWIN
**Collision-Free Spatial, Geometric & Animation Specification (Single Source of Truth)**
**Referensi Unit:** Shuttle Belt Conveyor `SP81515010` (EP 200 × 800 mm, 6.0 m C-to-C, Gauge Rel 1.480 mm)
**Target Implementasi:**
- `@rig-props-fixer`: `src/sim/MaintenanceWorkerRig.ts`, `src/sim/SopStepCatalog.ts`
- `@sop-animator`: `src/sim/HeadPulleyReplacementSOP.ts`, `src/sim/ShuttleConveyorTwin.ts`

> **Status Revisi:** **v2.0 (Collision-Free Spatial & Animation Spec)** — Mempertahankan seluruh invarian *5-State Lifecycle* (`SopAssetPhase`) dari v1.0 dan menambahkan audit tabrakan 3D menyeluruh (AABB, jalur jalan kaki, gantry, troli, LOTO, lintasan cargo, dan IK tangan/alat) untuk **seluruh 12 SOP**.

---

## SECTION A — MASTER WORLD-SPACE AABB & SAFE CORRIDOR MAP

Seluruh koordinat di bawah ini adalah **World-Space (`this.root`, meter, Y-up)** pada posisi nominal `shuttleParkX = 0.00 m`. Ketika `shuttleParkX ≠ 0`, seluruh AABB *Moving Conveyor* bergeser `X + shuttleParkX`, sedangkan **Rails, Feed Chute, Gantry, Service Trolley, LOTO Pedestal, Hydraulic Jack, Belt Stand, dan Workers** tetap stasioner di lantai beton (`this.root`).

### A.1. Master Static & Conveyor Obstacle AABBs (No-Go Zones)

| Komponen / Rintangan | Parent | X Bounds (m) | Y Bounds (m) | Z Bounds (m) | Catatan Spasial & Bahaya Kliping |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Vignoles Steel Rails (×2)** | `this.root` (stasioner) | `[-5.70, +5.70]` | `[0.000, 0.090]` | `[-0.80, -0.68]` & `[+0.68, +0.80]` | Buffer stops di `X = ±5.58`. Dilarang berdiri pada `\|Z\| ∈ [0.64, 1.06]` (sepatu menembus rel!). |
| **Main C-Channel Frame** | `this.conveyor` | `[-3.36, +3.36]` | `[0.300, 0.690]` | `[-0.575, +0.575]` | `FRAME_W = 1.15 m`, `STR_Z = ±0.5375 m`, lower chord `Y = 0.300..0.365`. |
| **Head & Tail Deflectors** | `this.conveyor` | `[-3.54, -3.34]` & `[+3.34, +3.54]` | `[0.300, 0.890]` | `[-0.560, +0.560]` | Ujung fisik terluar konveyor = **`X = ±3.54 m`**. |
| **Rail Wheelsets (Front/Rear)** | `this.conveyor` | `-2.00 ± 0.12` & `+2.00 ± 0.12` | `[0.090, 0.330]` | `[-0.790, +0.790]` | Gauge 1.48 m (`Z = ±0.74`). Poros wheelset menonjol ke `±0.79 m`. |
| **Belt Drive Motor (SEW 4.0 kW)** | `this.conveyor` | `[-3.15, -2.34]` | `[0.515, 0.895]` | **`[-0.915, -0.575]`** | Menonjol ke `-0.915 m` (dan **`-1.195 m`** saat `motorSlideZ = -0.28` di `head_pulley`!). |
| **Travel Drive Motor (SEW 1.5 kW)** | `this.conveyor` | `[-2.12, -1.88]` | `[0.110, 0.780]` | **`[-1.070, -0.760]`** | **Tonjolan `-Z` terdalam!** Memaksa koridor `-Z` pada `X ∈ [-2.55, -1.45]` wajib `Z <= -1.38 m`. |
| **Cable Festoon Mast (`frame`)** | `this.conveyor` | `[-1.75, -1.69]` | `[0.420, 1.945]` | `[-0.863, -0.575]` | Tinggi **1.945 m**, lengan atas menjorok ke `Z = -0.863` pada `Y = 1.92 m`. |
| **Skirtboard & Posts** | `this.conveyor` | `[-2.15, +2.15]` | `[0.690, 1.183]` | `[-0.575, +0.575]` | Top rail baja `Y = 1.1705..1.183` di `Z = ±0.5375`; pelat liner di `Z = ±0.345`. |
| **Feed Chute (Hopper & Throat)** | `this.root` (stasioner!) | **`[-0.535, +0.535]`** | **`[1.190, 2.060]`** | **`[-0.485, +0.485]`** | **No-Fly Zone untuk Gantry & Hoist!** Gantry `skirtboard` DILARANG berada di `X ∈ [-0.75, +0.75]`. |
| **Belt Loop (Carry & Return)** | `this.conveyor` | `[-3.215, +3.215]` | `[0.475, 0.905]` | `[-0.400, +0.400]` | Carry top `Y = 0.905` (+0.068 saat lifted), Return bottom `Y = 0.475`. |
| **TRC Switch & Guide Roller** | `this.conveyor` | `[-2.40, -2.14]` | `[0.690, 0.920]` | `[+0.480, +0.620]` | Terpasang di flens atas stringer `+Z` (`X = -2.26, Z = +0.5375`). |

### A.2. Workshop Props & Humanoid Worker Envelopes

| Prop / Entitas | Dimensi / Radius | Local / World Bounds | Aturan Clearance Wajib |
| :--- | :--- | :--- | :--- |
| **Worker Humanoid (`MaintenanceWorkerRig`)** | Radius tubuh `R = 0.26 m`, tinggi `1.74 m`, sepatu `±0.14 m` | Cylinder `R = 0.26 m` | 1) **Worker-to-Worker:** jarak pusat `>= 0.72 m` (selalu).<br>2) **Worker-to-Conveyor (`+Z`):** `Z >= +1.12 m` (bebas rel `+0.80` + `0.32 m`).<br>3) **Worker-to-Conveyor (`-Z`):** `Z <= -1.16 m` umum, **`Z <= -1.38 m`** saat melintas `X ∈ [-3.30, -1.45]` (hindari `belt_motor` `-0.915` & `travel_motor` `-1.07`!), **`Z <= -1.48 m`** saat `motorSlideZ = -0.28` (`head_pulley`).<br>4) **Worker-to-Trolley:** jarak dari tepi troli `>= 0.28 m` (`\|Z\| <= 1.72 m` untuk troli di `Z = ±2.62`; `\|Z\| <= 1.54 m` untuk troli di `Z = +2.42`). |
| **Service Trolley (`trolleyGroup`)** | `cW = 1.56 m` (`±0.78`), `cD = 1.18 m` (`±0.59`), `deckTop = 0.766 m` | `X ∈ [tx-0.78, tx+0.78]`, `Y ∈ [0, 0.98]`, `Z ∈ [tz-0.59, tz+0.59]` | Handle dorong di `X = +0.73, Y = 0.98`. Semua cargo WAJIB diangkat ke **`liftY >= 1.12 m`** sebelum bergerak ke atas dek troli (mencegah menembus dinding troli!). |
| **Overhead A-Frame Gantry (`gantryGroup`)** | `beamY = 2.68 m` (bawah `2.58 m`), `zMin = -1.65`, `zMax = +3.58` (`yaw=0`) | **Kaki A-Frame:** `X ∈ [gx-0.70, gx+0.70]`, `Z = zMin ± 0.06` & `zMax ± 0.06` | `hookY` maks aman = `2.20 m` (spreader bar di `hookY - 0.055`, sling rings di `hookY - 0.39`). **Worker & LOTO DILARANG berada dalam radius `0.32 m` dari kaki A-frame (`Z = ±1.65` atau `±3.58`, `X ∈ [gx-0.70, gx+0.70]`)!** |
| **LOTO Isolator Pedestal (`lotoPedestalGroup`)** | Base `0.26 × 0.26 m`, box `Y = 0.89..1.27 m` | `X ∈ [lx-0.14, lx+0.14]`, `Z ∈ [lz-0.13, lz+0.13]` | Teknisi berdiri di `Z = lz - 0.56 m` menghadap `+Z` (`yaw = 0`). **LOTO WAJIB berjarak `>= 0.45 m` dari kaki Gantry & `>= 0.55 m` dari konveyor yang parkir!** |
| **Belt Roller Stand (`beltStandGroup`)** | `0.76 × 0.57 × 1.02 m` | `X ∈ [bx-0.38, bx+0.38]`, `Y ∈ [0, 0.57]`, `Z ∈ [-0.51, +0.51]` | Hanya aktif di SOP `belt` pada `X = -4.55, Z = 0`. |
| **Cold Splice Workbench (`spliceTableGroup`)** | `1.06 × 0.028 × 1.14 m`, `crossBeam` bawah | **FIX v2.0:** `crossBeam` di `Y = 1.204` (bawah `1.183`, duduk rata di atas top rail skirtboard!), `benchBoard` di `Y = 1.239`. | Mencegah interpenetrasi dengan `skirtFrame` top rail (`Y = 1.1705..1.183`). |

### A.3. Safe Perimeter Walkway Corridor Rules (Anti-Clipping Highway)

```
                         Z = -1.85 m  [LOTO & Outer -Z Transit Lane]
                         Z = -1.42 m  [-Z Motor-Clear Walkway (clears travel_motor -1.07)]
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ X = -4.30 m          CONVEYOR NO-GO ZONE (X ∈ [-3.54, +3.54])           │ X = +4.30 m
   │ (Head Wrap)     Rails Z=±0.74 | Frame Z=±0.575 | Chute X=±0.535         │ (Tail Wrap)
   │                 Belt Motor Z=-0.915 | Travel Motor Z=-1.07              │
   └─────────────────────────────────────────────────────────────────────────┘
                         Z = +1.18 m  [+Z Work & Transit Lane (clears rail +0.80 by 0.38 m)]
                         Z = +1.68 m  [Outer +Z Pass-By / Trolley Approach Lane]
                         Z = +2.03..+3.21 m  [SERVICE TROLLEY FOOTPRINT (No-Walk Zone)]
```

**HUKUM PERIMETER MUTLAK:**
1. **DILARANG menyeberang dari `-Z` ke `+Z` (atau sebaliknya) pada `X ∈ (-3.75, +3.75)`!** Setiap perpindahan sisi WAJIB memutar lewat **Head Wrap (`X <= -4.30 m`, atau `X <= -5.65 m` saat `belt` / `rails` parkir `-X`)** atau **Tail Wrap (`X >= +4.30 m`, atau `X >= +5.95 m` saat `rails`)**.
2. **DILARANG memotong garis kaki Gantry (`Z = -1.65` saat `yaw=0`, `Z = +1.65` saat `yaw=π`) di dalam rentang `X ∈ [gantryX - 0.85, gantryX + 0.85]`.**

### A.4. Master Trolley Slot, Gantry & LOTO Coordinates (All 12 SOPs — v2.0 Collision-Free)

| # | `PartId` | `gantryVisible` | `gantryX` / `yaw` | `trolleyPos` (m) | `lotoPos` (m) | `NEW` Slot Local `(lx, ly, lz)` | `OLD` Slot Local `(lx, ly, lz)` | `liftY` Aman (m) |
| :-: | :--- | :-: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | `head_pulley` | Ya | `-3.00` / `0` | `(-2.90, 0, +2.62)` | **`(-4.15, 0, -1.25)`** | `(-0.36, 0.96, 0)` | `(+0.36, 0.96, 0)` | `1.38` |
| 2 | `tail_pulley` | Ya | `+3.00` / `0` | `(+2.90, 0, +2.62)` | **`(+4.15, 0, -1.25)`** | `(-0.36, 0.96, 0)` | `(+0.36, 0.96, 0)` | `1.38` |
| 3 | `belt` | Ya | `-4.55` / `0` | `(-4.55, 0, +2.42)` | **`(-5.65, 0, -1.32)`** | `(-0.36, 1.004, 0)` | `(+0.36, 1.004, 0)` | `1.62` |
| 4 | `belt_motor` | Ya | `-3.00` / `π` | `(-2.90, 0, -2.62)` | `(-4.15, 0, -1.25)` | `(-0.18, 0.891, -0.26)` | `(-0.18, 0.891, +0.26)` | `1.48` |
| 5 | `travel_motor` | Ya | `-2.00` / `π` | `(-2.00, 0, -2.62)` | `(-4.15, 0, -1.25)` | `(-0.34, 0.891, 0)` | `(+0.26, 0.891, 0)` | `1.48` |
| 6 | `carry_idlers` | Tidak | `-0.60` / `0` | `(-0.60, 0, +2.55)` | `(-4.15, 0, -1.25)` | `(-0.34, 0.789, 0)` | `(+0.28, 0.789, 0)` | `1.20` |
| 7 | `return_rollers` | Tidak | `-0.10` / `0` | `(-0.10, 0, +2.55)` | `(-4.15, 0, -1.25)` | `(-0.32, 0.821, 0)` | `(+0.24, 0.821, 0)` | `1.12` |
| 8 | `wheels` | Tidak | `+2.00` / `0` | `(+2.00, 0, +2.62)` | `(+4.15, 0, -1.25)` | `(-0.34, 0.896, 0)` | `(+0.26, 0.896, 0)` | **`1.18`** *(FIX!)* |
| 9 | `rails` | Ya | `+4.05` / `0` | `(+4.05, 0, +2.62)` | **`(+4.15, 0, -1.25)`** *(FIX!)* | `(-0.06, 0.811, -0.24)` | `(-0.06, 0.811, +0.24)` | `1.28` |
| 10 | `skirtboard` | Ya | **`+1.15`** / `0` *(FIX!)* | **`(+1.15, 0, +2.62)`** | `(-4.15, 0, -1.25)` | `(-0.06, 0.778, -0.24)` | `(-0.06, 0.778, +0.24)` | `1.48` *(slide Z dulu!)* |
| 11 | `frame` | Ya | `-1.72` / `π` | `(-1.72, 0, -2.62)` | `(-4.15, 0, -1.25)` | `(-0.06, 0.794, -0.20)` | `(-0.06, 0.794, +0.20)` | **`1.32`** *(+rotasi 90°!)* |
| 12 | `guides_trc` | Tidak | `-2.26` / `0` | `(-2.26, 0, +2.55)` | `(-4.15, 0, -1.25)` | `(-0.32, 0.826, 0)` | `(+0.24, 0.826, 0)` | `1.12` |

---

## SECTION B — COMPLETE ITEMIZED COLLISION DEFECT LIST (EXACT `file:line` AUDIT)

Seluruh cacat tabrakan/kliping nyata yang ditemukan langsung dari pembacaan koordinat 3D pada kode saat ini:

| ID | Tingkat | SOP Terdampak | Lokasi Kode (`file:line`) | Deskripsi Tabrakan / Kliping Fisik Nyata | Solusi Wajib (v2.0) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **COL-01** | **KRITIS** | `skirtboard`, `rails` (Step terakhir) | `HeadPulleyReplacementSOP.ts:3821-3825` | **Lead berjalan diagonal MENEMBUS SELURUH KONVEYOR, SABUK, CHUTE & REL!** Di `u=0.86` Lead di LOTO `(-3.95, -1.81)` (`-Z`), lalu di `u=0.94` berjalan lurus ke `(2.45, +1.44)` atau `(-1.15, +1.44)` (`+Z`) tanpa waypoint perimeter! | Untuk `skirtboard`: tambah waypoint memutar `(-4.30, -1.78) -> (-4.30, +1.44) -> (-1.15, +1.44)`. Untuk `rails`: pindahkan `lotoPos` ke `TAIL_LOTO_POS (+4.15, 0, -1.25)` sehingga Lead memutar pendek lewat `(+5.95, -1.78) -> (+5.95, +1.44) -> (+3.20, +1.44)`! |
| **COL-02** | **KRITIS** | `wheels` (Step 3 & 4) | `HeadPulleyReplacementSOP.ts:4363-4370`, `2519`, `2549` | **Wheelset menembus badan baja troli & menyembul ke atas melalui dek troli!** `liftY = 0.52 m` lebih rendah dari `trolleyOldWorld.y = 0.896 m`! Selama `EXTRACTING`, poros roda bergerak horizontal di `Y=0.52` menembus rangka/tray troli lalu mendadak naik menembus dek atas; selama `INSTALLING`, turun menembus dek troli! | Naikkan `liftY` dari `0.52` menjadi **`1.18 m`** (`> 0.896 + 0.13` radius roda + margin), dan pastikan di `syncAltCargoTrajectories` `curY` selalu `>= Math.max(trolleyY, stationY) + 0.25` selama fase transit `pTrolley`. |
| **COL-03** | **KRITIS** | `skirtboard` (Step 3 & 4) | `SopStepCatalog.ts:1084-1094`, `HeadPulleyReplacementSOP.ts:3415-3456`, `ShuttleConveyorTwin.ts:3585-3664` | **Gantry, Spreader Bar & Panel Skirtboard 4.3 m MENABRAK FEED CHUTE!** Feed Chute stasioner menempati `X ∈ [-0.535, +0.535], Y ∈ [1.19, 2.06], Z ∈ [-0.485, +0.485]`. Gantry di `gantryX = 0.0` menurunkan hook/spreader (`1.08 m` Z) langsung menembus hopper chute, dan `skirtReplaceCarrier` (4.3 m) terangkat vertikal melalui dinding chute lalu menjorok 1.37 m melewati troli & memotong kaki gantry! | 1) Pindahkan `skirtboard` `gantryX` & `trolleyPos.x` ke **`+1.15 m`** (bebas Chute `X <= +0.535`).<br>2) Pada `EXTRACTING`, geser `skirtReplaceCarrier` keluar ke `+Z = +1.15 m` **di ketinggian `Y = 1.016 m` (di bawah tenggorokan chute `1.19 m`) SEBELUM diangkat (`pUp`) ke `liftY = 1.48 m`**.<br>3) Tukar mesh panjang ke proxy modular `1.24 m` saat diletakkan di troli (atau buat panel modular 1.24 m sebagai segmen aus di `X = +1.15 m`). |
| **COL-04** | **KRITIS** | `frame` (Step 3 & 5) | `HeadPulleyReplacementSOP.ts:3415-3438`, `2519`; `ShuttleConveyorTwin.ts:2274-2288` | **Tiang Festoon Vertikal (1.945 m) MENEMBUS HOIST BLOCK DI ATAS DAN MENUSUK DEK TROLI HINGGA LANTAI DI BAWAH!** Saat `liftY = 1.52`, puncak tiang naik ke `Y = 2.28 m` menembus hook (`2.13 m`) & spreader bar (`2.075 m`). Saat diturunkan ke troli (`Y = 0.794`), alas tiang turun ke **`Y = 0.031 m`**, menusuk tembus dek atas (`0.74`) dan tray bawah (`0.24`) troli sampai lantai beton! | 1) Turunkan `liftY` tiang ke **`1.32 m`** (`top <= 2.08 m`, `hookY = 2.20 m`).<br>2) Selama `pTrolley` & `pDown`, **rebahkan (rotasi Z = `Math.PI / 2`)** `mastCarrier` secara halus (`rotation.z = lerp(0, Math.PI/2, pTrolley)`) sehingga tiang terbaring horizontal rata di atas dek troli (`Y = 0.794`) — cocok 100% dengan `oldAltCargoGroup` tanpa menusuk dek & tanpa *visual pop*! |
| **COL-05** | **KRITIS** | `belt` (Step 2, 4, 6, 8) | `SopStepCatalog.ts:1039-1047`, `HeadPulleyReplacementSOP.ts:2880-2885`, `3008-3011`, `3128`, `3270-3274` | **3 Tabrakan Sekaligus pada LOTO & Kaki Gantry `belt`:**<br>1) Gantry di `X=-4.55` berkaki di `Z=-1.65, X∈[-5.25,-3.85]`; Partner jalan lewat `(-5.20, -1.84)` menembus kaki gantry lalu menjangkau LOTO `(-4.55, -1.32)` **menembus tiang & palang oranye gantry**.<br>2) Di Step 6 (`L3128`), Partner berdiri di `(-4.55, -1.04)` — **punggung & kakinya MENEMBUS PEDESTAL LOTO di `(-4.55, -1.32)`!**<br>3) Di Step 4 (`L3011`), Partner di `(-3.60, -1.08)` tertabrak kaki gantry yang bergeser `X = -2.93 → -4.19`. | 1) Pindahkan `belt` `lotoPos` ke **`(-5.65, 0, -1.32)`** (40 cm di luar kaki gantry `-5.25`).<br>2) Rutekan Partner memutar di `X = -5.95` saat ke LOTO.<br>3) Di Step 6, Partner kontrol rem roller stand dari **`(-4.55, -1.16)`** (kini 100% bebas karena LOTO sudah di `-5.65`!).<br>4) Di Step 4, Partner memandu dari **`(-3.45, -1.38)`** (di luar jalur kaki gantry `-1.65` dan jelas `|Z| >= 1.12`). |
| **COL-06** | **TINGGI** | `rails` (Step 1, 2, 5) | `SopStepCatalog.ts:1165`, `HeadPulleyReplacementSOP.ts:3350-3365`, `3541`, `3603` | **Konveyor parkir `-1.25 m` menabrak/mendesak zona LOTO + sprint 13 meter:** Saat `shuttleParkX = -1.25 m`, `belt_motor` bergeser ke `X ∈ [-4.40, -3.59], Z = -0.915` (hanya 20 cm dari `LOTO_POS (-3.95, -1.25)`) dan deflektor head mencapai `X = -4.79 m`. Lead juga dipaksa lari 13 m bolak-balik antara `X = -3.95` dan `X = +5.95`. | Ganti `PART_SOP_META.rails.lotoPos` menjadi **`TAIL_LOTO_POS (+4.15, 0, -1.25)`**! Jarak dari segmen rel hanya 3 m, 100% jauh dari konveyor yang parkir di `-X`, dan bebas kaki gantry (`+4.05, Z=-1.65` -> atur `lotoPos` `rails` di `(+5.15, 0, -1.25)` agar bebas kaki gantry `+4.75`!). |
| **COL-07** | **TINGGI** | `head_pulley`, `tail_pulley`, `belt`, `carry_idlers`, `belt_motor`, `frame` | `HeadPulleyReplacementSOP.ts` (63 waypoints! L1155, 1208, 1238, 1264, 1383, 1453, 1484, 1584, 1639, 1920, 2099, 2304, 2908, 2946, 3011, 3231, 3268, 3707) | **63 Waypoint Melanggar Clearance Minimum (`\|Z\| < 1.12 m`) — Sepatu Menembus Rel & Bahu Menabrak Motor:**<br>1) Di `belt` Step 3, 4, 8 (`L2908, 2946, 3231, 3268`): berdiri di `Z = ±0.90` & `±0.96` -> sepatu & tulang kering menembus rel baja (`Z = ±0.74..0.80`)!<br>2) Di `head_pulley` Step 2, 3, 7 (`L1265, 1334, 1644`) & `belt` Step 3, 4 (`L2941, 3009`): lintasan `-Z` di `Z = -1.24..-1.31` menabrak `travel_motor` (`Z = -1.07`, clearance hanya `0.17 m < 0.26 m`!).<br>3) Di `head_pulley` Step 5 (`L1484`): Partner di `(-3.38, -1.04)` menabrak `belt_motor` yang sudah digeser keluar (`Z = -1.04..-1.195`)!<br>4) Di `head_pulley` Step 4 (`L1383`) & `tail_pulley` Step 4 (`L2099`): Lead di `Z = +0.98` terserempet drum Ø400 yang ditarik aksial ke `Z = +1.08`! | **Aturan Global Wajib:**<br>- Semua standing/walking `+Z`: **`Z >= +1.14 m`** (nominal kerja `1.16..1.24 m`, transit `1.24..1.45 m`).<br>- Semua standing/walking `-Z`: **`Z <= -1.16 m`** (area tail), **`Z <= -1.38 m`** melintas `X ∈ [-3.30, -1.45]` (hindari `travel_motor` `-1.07`), dan **`Z <= -1.48 m`** saat `belt_motor` mundur (`head_pulley` Step 3–6).<br>- Di `head_pulley`/`tail_pulley` Step 4: Lead berdiri di `Z >= 1.18 m` (bukan `0.98`). |
| **COL-08** | **TINGGI** | `belt` (Step 7 Cold Splice) | `MaintenanceWorkerRig.ts:2562-2570`, `ShuttleConveyorTwin.ts:3013-3014` | **`spliceTableGroup` menembus & z-fighting dengan `skirtFrame` top rail!** `crossBeam` meja splice berada di `Y = 1.141..1.183`, tepat di ruang besi yang sama dengan `skirtFrameLeft/Right` top rail (`Y = 1.1705..1.183`, `Z = ±0.5375`). | Naikkan seluruh geometri `spliceTableGroup` + `spliceSeamGroup` sebesar **`+0.042 m`** (`crossBeam` center `1.204`, `benchBoard` center `1.238`, `beltClamps` on bench `Y = 1.266`) agar meja splice duduk rapi DI ATAS rel atas skirtboard tanpa tembus! |
| **COL-09** | **TINGGI** | `carry_idlers`, `return_rollers`, `wheels` (Step Ekstrak & Instal) | `HeadPulleyReplacementSOP.ts:4192-4198`, `4229-4235`, `4524-4529`, `4569-4574` | **Beban Melayang Telekinetik 1.13 Meter Tanpa Gantry!** Pada SOP manual-carry (tanpa gantry), Lead & Partner berhenti di `Z = 1.42 m` sementara idler/roller/wheelset terbang sendiri menuju dek troli di `Z = 2.55..2.62 m`! | Izinkan kru manual-carry melangkah mengikuti beban hingga **`Z = Math.min(trolleyPos.z - 0.84, cargoPos.z + 0.30)`** (yaitu `Z = 1.71 m` untuk troli `2.55`, `Z = 1.78 m` untuk troli `2.62` — tetap `>= 0.25 m` di luar tepi depan troli!), sehingga tangan kru benar-benar meletakkan & mengangkat part langsung di atas dek troli! |
| **COL-10** | **MENENGAH** | `head_pulley`, `belt_motor`, `travel_motor`, `frame` | `SopStepCatalog.ts:48-49`, `MaintenanceWorkerRig.ts:2270-2320` | **Jarak Sempit Kaki Gantry (`X = -3.70`) vs Lead di LOTO (`X = -3.95`):** Selisih hanya `0.25 m` (`< 0.26 m` radius bahu Lead) saat gantry di `X = -3.00`, berpotensi bahu kanan Lead menyenggol kaki oranye gantry. | Geser `LOTO_POS` ke **`(-4.15, 0, -1.25)`** dan `TAIL_LOTO_POS` ke **`(+4.15, 0, -1.25)`** (margin `0.45 m` bersih dari kaki gantry!). |
| **COL-11** | **MENENGAH** | `belt` (Step 7→8), `wheels` (Step 4→5→6), `sideGantry` (`frame` Step 2→3) | `HeadPulleyReplacementSOP.ts:3231, 3268, 4584, 4642, 3686` | **C0 Position Snaps (Lompatan Teleport Kecil Antar-Step):**<br>1) `belt` Step 7 berakhir di `Z = ±1.12`, Step 8 mulai di `Z = ±0.90` (lompat 22 cm ke atas rel!).<br>2) `wheels` Step 4 berakhir di `Lead (1.38, 1.22)`, Step 5 mulai di `(1.48, 1.28)` lalu Step 6 mulai di `(2.0, 1.14)`.<br>3) `frame` Step 3 (`extractIdx`) Partner di `chainStandX = -2.20, Z = -1.26` terlalu dekat `travel_motor` (`-2.00, -1.07`). | Samakan titik awal (`u = 0.0`) setiap step 100% identik dengan titik akhir (`u = 1.0`) step sebelumnya (`ΔX = 0, ΔZ = 0`). Untuk `frame`, geser `chainStandZ <= -1.38` agar bebas `travel_motor`. |
| **COL-12** | **MENENGAH** | `head_pulley`, `tail_pulley` (Spreader Bar & Non-Drum Cargo) | `MaintenanceWorkerRig.ts:2393-2405`, `HeadPulleyReplacementSOP.ts:564-680` | **Trolley V-Chocks & Gantry Spreader Bar Kliping:** 1) `trolleyChocksGroup` (ganjal V-kayu untuk drum) harus **disembunyikan** untuk semua cargo datar/motor/rel/tiang (`setTrolleyChocksVisible(kind === 'head_drum' || kind === 'tail_drum' || kind === 'belt_roll')`). 2) `hoistHookGroup` memiliki `hookBar` panjang `1.08 m` sejajar Z yang wajar untuk drum/belt, tetapi di `belt_motor`/`travel_motor`/`frame`/`rails` terlalu lebar jika `hoistZ` dekat rangka — pastikan `sideClearZ = sideSign * 1.22 m` agar spreader bar bebas dari rangka/chute. | Pastikan `setTrolleyChocksVisible` aktif HANYA untuk `head_drum`, `tail_drum`, `belt_roll`; naikkan `sideClearZ` ke `sideSign * 1.22 m` di `syncAltCargoTrajectories`. |

---

## SECTION C — COLLISION-FREE CHOREOGRAPHY SPEC (ALL 12 SOPs)

> **Kontrak Global yang Berlaku untuk Semua 12 SOP:**
> 1. **5-State Asset Lifecycle (`SopAssetPhase`)** dari v1.0 tetap wajib (`PRE_EXTRACT` → `EXTRACTING` → `EXTRACTED_WAITING` → `INSTALLING` → `INSTALLED_NEW`), total entitas fisik `1..2`, nol *ghosting*.
> 2. **World-Space Floor Anchoring:** `this.sop.props.root` adalah anak `this.root`.
> 3. **Arrival-Before-Motion:** Pergerakan beban (`extract`/`install`) baru mulai setelah kru tiba di posisi kerja.
> 4. **C0 Continuity:** Titik `(x, z)` di `u = 0.0` setiap step WAJIB sama dengan titik akhir step sebelumnya.
> 5. **Clearance Minimum:** `|Z| >= 1.14 m` (`+Z`), `Z <= -1.16 m` (`-Z` umum), `Z <= -1.38 m` (`-Z` di `X ∈ [-3.30, -1.45]`), `dist(Lead, Partner) >= 0.72 m`, `wrapX = ±4.30 m` (atau `-5.95 m` di `belt`, `+5.95 m` di `rails`).

---

### SOP 01: `head_pulley` (7 Steps)
- **Props:** Gantry `X = -3.00, yaw = 0` | Trolley `(-2.90, 0, +2.62)` (`chocks = ON`) | LOTO **`(-4.15, 0, -1.25)`**
- **Cargo & Lift:** `headDrumCarrier` / `newOemDrumGroup` | `sideClearZ = +1.18 m` | `liftY = 1.38 m` | `hookHeadroom = 0.39 m` (`hookY <= 2.18 m`).

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(-2.14, 1.42)` → `(-4.35, 1.20)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (`loto` kunci & pull-test) | `(-1.44, 1.20)` → `(-2.36, 1.20)` (`clipboard+pen`, cek `0 m/s`) | LOTO ON `t>0.68`. Deflektor Head `VISIBLE`. Semua `Z >= 1.20`. |
| **2** | `(-4.15, -1.81)` → `(-4.35, -1.40)` → `(-4.35, 1.20)` → `(2.54, 1.16)` (`wrench`, putar take-up `+Z`) | `(-2.36, 1.20)` → `(-4.35, 1.20)` → `(-4.35, -1.42)` → `(-1.35, -1.42)` → `(2.54, -1.16)` (`wrench`, take-up `-Z`) | Partner lewat `Z = -1.42` di `X ∈ [-4.35, -1.35]` -> **bebas `belt_motor` & `travel_motor`!** `tailSlackM: 0→0.075`. |
| **3** | `(2.54, 1.16)` → `(-3.00, 1.16)` (`wrench` lepas tutup SNL `+Z` & angkat ke troli) | `(2.54, -1.16)` → `(-1.35, -1.42)` → `(-2.98, -1.42)` → `(-2.98, -1.56)` (`wrench`, geser motor `-0.28 m`) | Partner mundur ke `-1.56` saat `motorSlideZ = -0.28` -> **nol tabrakan motor!** Deflektor `HIDDEN` `t>=0.60`. |
| **4** | `(-3.00, 1.16)` → `(-3.62, 1.18)` (`sling` `t<0.16`) → ikuti `(drumX - 0.62, clamp(drumZ+0.36, 1.18, 1.44))` | `(-2.98, -1.56)` → `(-4.35, -1.42)` → `(-4.35, 1.22)` → `(gantryX + 0.48, clamp(hoistZ, 1.16, 1.52))` (tarik rantai) | Lead tetap di `Z >= 1.18` (tidak terserempet drum & bebas rel!). `extractPhase` `t=0.20..0.96`. |
| **5** | `(akhir S4)` → `(-3.00, 1.16)` (`brush+rag`, sikat pedestal `+Z`) | `(akhir S4)` → `(-4.35, 1.26)` → `(-4.35, -1.48)` → `(-3.45, -1.48)` (`brush+rag`, sikat pedestal `-Z`) | Partner di `(-3.45, -1.48)` **bebas total dari `belt_motor` yang mundur (`-1.195`)!** `EXTRACTED_WAITING`. |
| **6** | `(-3.00, 1.16)` → `(-3.62, 1.38)` → ikuti `(np.x - 0.62, clamp(np.z+0.36, 1.18, 1.44))` | `(-3.45, -1.48)` → `(-4.35, -1.48)` → `(-4.35, 1.38)` → `(gantryX + 0.48, clamp(hoistZ, 1.16, 1.52))` (tarik rantai) | `INSTALLING` `t=0.24..0.95`. Gantry hook `<= 2.18`. |
| **7** | `(akhir S6)` → `(-3.00, 1.18)` (torsi) → `(2.54, 1.16)` (tegangkan) → `(-4.35, 1.20)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (buka LOTO) → `(-4.35, -1.45)` → `(-4.35, 1.30)` → `(-2.18, 1.44)` | `(akhir S6)` → `(-4.35, 1.24)` → `(-4.35, -1.48)` → `(-2.98, -1.48)` (torsi) → `(-1.35, -1.42)` → `(2.54, -1.16)` (tegangkan) → `(-1.35, -1.42)` → `(-4.35, -1.42)` → `(-4.35, 1.30)` → `(-1.54, 1.36)` | Deflektor `VISIBLE` `t>=0.22`. LOTO OFF `t>0.84`. `completeTestRun` `t>=0.88`. Kedua kru di `+Z >= 1.36`, jarak `0.65→0.74 m` (atur Lead `-2.30, 1.44`, Partner `-1.54, 1.36` -> `dist = 0.76 m >= 0.72 m`!). |

---

### SOP 02: `tail_pulley` (7 Steps)
- **Props:** Gantry `X = +3.00, yaw = 0` | Trolley `(+2.90, 0, +2.62)` (`chocks = ON`) | LOTO **`(+4.15, 0, -1.25)`**
- **Cargo & Lift:** `tailDrumCarrier` / `newOemDrumGroup` | `sideClearZ = +1.18 m` | `liftY = 1.38 m`.

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(2.18, 1.40)` → `(4.35, 1.20)` → `(4.35, -1.81)` → `(4.15, -1.81)` (`loto`) | `(3.55, 1.18)` → `(3.22, 1.16)` (`clipboard+pen`, cek RC `0 RPM`) | Semua `Z >= 1.16`. Deflektor Tail `VISIBLE`. |
| **2** | `(4.15, -1.81)` → `(2.54, -1.16)` (`wrench`, take-up `-Z`) | `(3.22, 1.16)` → `(2.54, 1.16)` (`wrench`, take-up `+Z`) | `tailSlackM: 0→0.085`. |
| **3** | `(2.54, -1.16)` → `(curTailX, -1.16)` (`wrench`, lepas tutup SNL `-Z`) | `(2.54, 1.16)` → `(curTailX, 1.16)` (`wrench`, lepas RC + tutup SNL `+Z`) | `rcDetachT: 0→1`, `capLiftT: 0→1`, Deflektor Tail `HIDDEN` `t>=0.62`. |
| **4** | `(curTailX, -1.16)` → `(4.35, -1.16)` → `(4.35, 1.18)` → `(curTailX + 0.62, 1.18)` (`sling` lalu pandu `Z ∈ [1.18, 1.44]`) | `(curTailX, 1.16)` → `(gantryX - 0.48, clamp(hoistZ, 1.16, 1.52))` (tarik rantai `-X` flank) | **`extractPhase` mulai `t>=0.28` setelah Lead tiba di `+Z`!** |
| **5** | `(akhir S4)` → `(4.35, 1.22)` → `(4.35, -1.16)` → `(curTailX, -1.16)` (`brush+rag`) | `(akhir S4)` → `(curTailX, 1.16)` (`brush+rag`) | `EXTRACTED_WAITING`, `cleanGlow` aktif. |
| **6** | `(curTailX, -1.16)` → `(4.35, -1.16)` → `(4.35, 1.38)` → ikuti `(np.x + 0.62, clamp(np.z+0.36, 1.18, 1.44))` | `(curTailX, 1.16)` → `(gantryX - 0.48, clamp(hoistZ, 1.16, 1.52))` (tarik rantai) | `INSTALLING` `t=0.24..0.95`. |
| **7** | `(akhir S6)` → `(4.35, 1.18)` → `(4.35, -1.18)` → `(curTailX, -1.18)` (torsi) → `(2.54, -1.16)` (tegangkan) → `(4.15, -1.81)` (buka LOTO) → `(4.35, -1.38)` | `(akhir S6)` → `(curTailX, 1.18)` (torsi + RC) → `(2.54, 1.16)` (tegangkan) → `(3.92, 1.36)` (`clipboard+pen`) | Deflektor `VISIBLE` `t>=0.22`. LOTO OFF `t>0.84`. `completeTestRun` `t>=0.88`. |

---

### SOP 03: `belt` (8 Steps — Cold Splicing)
- **Props (semua di `this.root`!):** Gantry `X = -4.55, yaw = 0` | Trolley `(-4.55, 0, +2.42)` (`chocks = ON`) | **LOTO `(-5.65, 0, -1.32)` *(FIX COL-05!)*** | Roller Stand `(-4.55, 0, 0)` | Splice Table `(+1.20, +0.042, 0)` *(FIX COL-08!)*.
- **Shuttle Park:** `shuttleParkX = +0.65 m` (`headWorldX = -2.35`, `travel_motor` di `X = -1.35, Z = -1.07`, `chockX = +2.65`).

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(0.25, 1.45)` → `(1.20, 1.18)` (`clipboard+pen`, inspeksi splice) | `(-3.25, 1.50)` → `(-2.85, 1.45)` (`clipboard+pen`, cek roll baru di troli) | `shuttleParkX: 0→+0.65`. `Z >= 1.18`. |
| **2** | `(1.20, 1.18)` → `(2.65, 1.18)` (berlutut pasang wheel chocks `t=0.28..0.72`) | `(-2.85, 1.45)` → **`(-5.95, 1.45)` → `(-5.95, -1.88)` → `(-5.65, -1.88)`** (`loto` kunci & try-start) | **Partner memutar di `X = -5.95` -> 100% BEBAS kaki gantry (`-5.25`)!** `wheelChocks` `VISIBLE` `t>=0.34`. |
| **3** | `(2.65, 1.18)` → `(3.20, 1.16)` (`wrench`, kendur take-up) → `(1.20, 1.14)` (`knife`, potong 90°) | `(-5.65, -1.88)` → `(-2.65, -1.42)` → `(-0.35, -1.42)` → `(3.20, -1.16)` (`wrench`) → `(1.20, -1.14)` (tahan klem) | **FIX COL-07:** Kedua kru di `Z = ±1.14` (bukan `±0.96`!) & Partner lewat `Z = -1.42` bebas `travel_motor` (`X=-1.35`). |
| **4** | `(1.20, 1.14)` → `(gantryX + 0.48, clamp(hoistZ, 1.18, 1.48))` (tarik rantai hoist `t>=0.34`) | `(1.20, -1.14)` → `(-0.35, -1.42)` → `(-2.40, -1.42)` → **`(-3.45, -1.38)`** (pandu roll scrap) | **FIX COL-05:** Partner di `(-3.45, -1.38)` bebas kaki gantry `-1.65` & rel `-0.80`! `partVisible = t < 0.16`, `oldAltCargo.visible = t >= 0.16` (nol overlap). |
| **5** | `(akhir S4)` → `(-0.45, 1.18)` → `(0.65, 1.18)` (`brush`) → `(gantryX + 0.48, clamp(hoistZ, 1.18, 1.48))` (hoist roll baru `t>=0.48`) | `(-3.45, -1.38)` → `(-0.35, -1.40)` (`brush`) → `(-2.40, -1.42)` → **`(-3.95, -1.36)`** (pandu roll ke Stand) | Roll baru naik ke `liftArc` mulus ke `(-4.55, 0.612, 0)`. |
| **6** | `(akhir S5)` → `(headWorldX, 1.22)` → `(2.95, 1.22)` → `(1.20, 1.16)` (tarik pita belt baru) | `(-3.95, -1.36)` → **`(-4.55, -1.16)`** (kontrol rem stand `t<0.24`) → `(-2.35, -1.42)` → `(0.0, -1.42)` → `(2.95, -1.22)` → `(1.20, -1.16)` | **FIX COL-05:** `(-4.55, -1.16)` kini 100% bebas karena LOTO di `-5.65`! `beltFeedStrapMesh` sinkron `t<0.92`. |
| **7** | `(1.20, 1.16)` (`knife` → `brush` → `roller` di meja splice `Y = 1.238`) | `(1.20, -1.16)` (`wrench` → `rag` → `clipboard+pen` di meja splice) | **FIX COL-08:** `spliceTableGroup` dinaikkan `+0.042 m` duduk rapi di atas top rail skirtboard! |
| **8** | **`(1.20, 1.16)`** *(FIX COL-11!)* → `(3.20, 1.16)` (`wrench`, tegangkan) → `(2.65, 1.18)` (lepas ganjal `t=0.48..0.60`) → `(1.10, 1.56)` (`clipboard+pen`) | **`(1.20, -1.16)`** → `(3.20, -1.16)` (`wrench`) → `(-0.35, -1.42)` → `(-2.65, -1.42)` → **`(-5.65, -1.88)`** (buka LOTO `t=0.68..0.75`) → `(-3.65, -1.52)` | `wheelChocks` `HIDDEN` `t>=0.56`. LOTO OFF `t>0.72`. `completeTestRun` `t>=0.74` (FWD/REV). |

---

### SOP 04: `belt_motor` (6 Steps — SEW KA77 4.0 kW)
- **Props:** Gantry `X = -3.00, yaw = π` (`legs Z = +1.65, -3.58`) | Trolley `(-2.90, 0, -2.62)` (`chocks = OFF`) | LOTO `(-4.15, 0, -1.25)`
- **Cargo & Lift:** `stationWorld = (-3.00, 0.72, -0.78)` | `sideClearZ = -1.22 m` | `liftY = 1.48 m` | `slingXOff = +0.16 m`.

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(-2.38, -1.40)` → `(-4.15, -1.81)` (`loto` kunci breaker) | `(-3.46, -1.38)` → `(-3.28, -1.38)` (`clipboard+pen`, cek `0 VAC`) | `PRE_EXTRACT`. Keduanya di `Z <= -1.38` (bebas `belt_motor` `-0.915` & `travel_motor` `-1.07`!). |
| **2** | `(-4.15, -1.81)` → `(-2.45, -1.38)` (`wrench`, lepas torque arm & shrink disc) | `(-3.28, -1.38)` (`wrench`, lepas guard & baut) | Jarak Lead–Partner `0.83 m >= 0.72 m`. `boltBackoutM: 0→0.032`. |
| **3** | `(-2.45, -1.38)` → ikuti `(cargoPos.x + 0.72, clamp(cargoPos.z - 0.30, -1.52, -1.24))` | `(-3.28, -1.38)` → `(gantryX - 0.48, clamp(hoistZ, -1.52, -1.26))` (tarik rantai hoist) | `EXTRACTING` `t=0.18..0.94`. Lead tidak pernah lebih dekat dari `Z = -1.24` (FIX COL-07). |
| **4** | `(akhir S3)` → `(-2.45, -1.38)` (`brush+rag`, poles poros Ø64) | `(akhir S3)` → `(-3.28, -1.38)` (`brush+rag`, oles anti-seize) | **`EXTRACTED_WAITING` (BUG-01 FIXED):** `beltMotorSlideGroup = HIDDEN`, `oldAltCargo = ON_TROLLEY_OLD`, `newAltCargo = ON_TROLLEY_NEW`. |
| **5** | `(-2.45, -1.38)` → ikuti `(cargoPos.x + 0.72, clamp(cargoPos.z - 0.30, -1.52, -1.24))` | `(-3.28, -1.38)` → `(gantryX - 0.48, clamp(hoistZ, -1.52, -1.26))` (tarik rantai) | `INSTALLING` `t=0.18..0.94`. |
| **6** | `(akhir S5)` → `(-2.45, -1.38)` (torsi) → `(-4.15, -1.81)` (buka LOTO `t=0.78..0.86`) → `(-4.10, -1.50)` | `(akhir S5)` → `(-3.28, -1.38)` (torsi) → `(-2.15, -1.50)` (`clipboard+pen`) | `INSTALLED_NEW` (material SEW baru). LOTO OFF `t>0.80`. `completeTestRun` `t>=0.86`. |

---

### SOP 05: `travel_motor` (5 Steps — SEW KA77 1.5 kW Vertikal)
- **Props:** Gantry `X = -2.00, yaw = π` | Trolley `(-2.00, 0, -2.62)` (`chocks = OFF`) | LOTO `(-4.15, 0, -1.25)` | Chocks `(+2.00, 0, -0.74)`
- **Cargo & Lift:** `stationWorld = (-2.00, 0.46, -0.92)` | `sideClearZ = -1.26 m` | `liftY = 1.48 m` | `hookHeadroom = 0.46 m`.

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(-1.38, -1.42)` → `(-4.15, -1.81)` (`loto`) | `(-2.62, -1.42)` → `(-1.20, -1.42)` → `(2.00, -1.18)` (berlutut pasang chocks `t>=0.36`) | `wheelChocks` `VISIBLE` `t>=0.40`. Partner lewat `Z = -1.42` bebas `travel_motor` (`-1.07`)! |
| **2** | `(-4.15, -1.81)` → `(-1.60, -1.40)` (`wrench`, lepas braket torsi) | `(2.00, -1.18)` → `(-1.20, -1.42)` → `(-2.42, -1.40)` (`wrench`, lepas shrink ring) | Jarak Lead–Partner `0.82 m >= 0.72 m`. `boltBackoutM: 0→0.032`. |
| **3** | `(-1.60, -1.40)` → ikuti `(cargoPos.x + 0.68, clamp(cargoPos.z - 0.30, -1.52, -1.32))` | `(-2.42, -1.40)` → `(gantryX - 0.48, clamp(hoistZ, -1.52, -1.38))` (tarik rantai) | `EXTRACTING` `t=0.18..0.94`. Bebas dari `cable mast` (`X = -1.72`). |
| **4** | `(akhir S3)` → `(-1.60, -1.40)` (`brush` `t<0.22`) → ikuti `(cargoPos.x + 0.68, clamp(cargoPos.z - 0.30, -1.52, -1.32))` | `(akhir S3)` → `(gantryX - 0.48, clamp(hoistZ, -1.52, -1.38))` (tarik rantai) | `INSTALLING` `t=0.22..0.94`, `cleanGlow` `t<0.22`. |
| **5** | `(akhir S4)` → `(-1.60, -1.40)` (torsi) → `(-4.15, -1.81)` (buka LOTO `t=0.78..0.86`) → `(-3.10, -1.50)` | `(akhir S4)` → `(-2.42, -1.40)` (torsi) → `(-1.20, -1.42)` → `(2.00, -1.18)` (lepas chocks `t=0.62..0.76`) → `(-1.05, -1.45)` (`clipboard+pen`) | `wheelChocks` `HIDDEN` `t>=0.72`. LOTO OFF `t>0.80`. `completeTestRun` `t>=0.86`. |

---

### SOP 06: `carry_idlers` (5 Steps — Stasiun #4, Ø89 mm 35°)
- **Props:** Tanpa Gantry (`gantryVisible = false`) | Trolley `(-0.60, 0, +2.55)` (`chocks = OFF`) | LOTO `(-4.15, 0, -1.25)`
- **Cargo & Lift:** `stationWorld = (-0.60, 0.88, 0.00)` | `sideClearZ = +1.18 m` | `liftY = 1.20 m`.

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(-1.15, 1.32)` → `(-4.35, 1.22)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (`loto`) | `(-0.05, 1.24)` → `(-0.22, 1.16)` (`clipboard+pen`, cek roller macet) | `PRE_EXTRACT`. |
| **2** | `(-4.15, -1.81)` → `(-2.45, -1.42)` → `(-0.78, -1.18)` (`wrench`, baut transom `-Z`) | `(-0.22, 1.16)` → `(-0.36, 1.16)` (`wrench`, baut transom `+Z`) | `beltCarryLiftM: 0→0.068`. Lead melintas `Z = -1.42` bebas `travel_motor`! |
| **3** | `(-0.78, -1.18)` → `(-2.45, -1.42)` → `(-4.35, -1.42)` → `(-4.35, 1.24)` → `(-1.22, 1.24)` (`t<0.34`) → **berjalan mengikuti `(cargoPos.x - 0.62, clamp(cargoPos.z + 0.30, 1.22, 1.71))`** | `(-0.36, 1.16)` → `(-0.00, 1.24)` → **berjalan mengikuti `(cargoPos.x + 0.62, clamp(cargoPos.z + 0.30, 1.22, 1.71))`** | **FIX COL-09:** Kru berjalan menggotong hingga `Z = 1.71 m` (tepi depan troli `1.96 m` — nol levitasi telekinetik!). `EXTRACTING` `t=0.36..0.94`. |
| **4** | `(akhir S3)` → **ambil dari troli di `Z = 1.71` & bawa ke `Z = 1.22`** (`cargoPos.x - 0.62`) | `(akhir S3)` → `(-0.00, 1.24)` (`brush` `t<0.26`) → **ambil bersama dari `Z = 1.71` ke `1.22`** (`cargoPos.x + 0.62`) | `INSTALLING` `t=0.26..0.94`, `cleanGlow` `t<0.26`. Jarak kru `1.24 m >= 0.72 m`. |
| **5** | `(-1.22, 1.22)` → `(-0.99, 1.16)` (torsi) → `(-4.35, 1.22)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (buka LOTO) → `(-2.45, -1.42)` → `(-1.85, -1.44)` | `(0.02, 1.22)` → `(-0.21, 1.16)` (torsi) → `(0.35, 1.38)` (`clipboard+pen`) | `beltCarryLiftM: 0.068→0`. LOTO OFF `t>0.78`. `completeTestRun` `t>=0.84`. |

---

### SOP 07: `return_rollers` (4 Steps — Return Roller Ø110 × 950 mm)
- **Props:** Tanpa Gantry (`gantryVisible = false`) | Trolley `(-0.10, 0, +2.55)` (`chocks = OFF`) | LOTO `(-4.15, 0, -1.25)`
- **Cargo & Lift:** `stationWorld = (-0.10, 0.463, 0.00)` | `sideClearZ = +1.18 m` | `liftY = 1.12 m`.

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(-0.65, 1.32)` → `(-4.35, 1.22)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (`loto`) | `(0.45, 1.24)` → `(0.28, 1.16)` (berlutut pasang baji return) | `beltRetLiftM: 0→0.062`. |
| **2** | `(-4.15, -1.81)` → `(-4.35, -1.42)` → `(-4.35, 1.22)` → `(-0.72, 1.24)` (`t<0.36`) → **gotong bersama hingga `Z = 1.71 m`** | `(0.28, 1.16)` → `(0.52, 1.24)` → **gotong bersama hingga `Z = 1.71 m`** | **FIX COL-09:** `EXTRACTING` `t=0.38..0.94`, kru jalan sampai `Z = 1.71 m` menaruh di troli. |
| **3** | `(akhir S2)` → **ambil dari troli `Z = 1.71` & pasang ke `Z = 1.22`** | `(akhir S2)` → `(0.52, 1.24)` (`brush` `t<0.26`) → **ambil bersama dari `Z = 1.71` ke `1.22`** | `INSTALLING` `t=0.26..0.94`, `cleanGlow` `t<0.28`. |
| **4** | `(-0.72, 1.22)` → `(-0.49, 1.16)` (torsi) → `(-4.35, 1.22)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (buka LOTO) → `(-2.45, -1.42)` → `(-1.35, -1.44)` | `(0.52, 1.22)` → `(0.29, 1.16)` (torsi + lepas baji) → `(0.85, 1.38)` (`clipboard+pen`) | `beltRetLiftM: 0.062→0`. LOTO OFF `t>0.78`. `completeTestRun` `t>=0.84`. |

---

### SOP 08: `wheels` (6 Steps — Rail Wheelset Ø240 mm, Bogie Belakang)
- **Props:** Tanpa Gantry | Hydraulic Jack `(+2.00, 0, +0.44)` (stasioner di `this.root`!) | Trolley `(+2.00, 0, +2.62)` (`chocks = OFF`) | LOTO `(+4.15, 0, -1.25)` | Chocks di Bogie Depan `(-2.00, 0, +0.74)`.
- **Cargo & Lift (FIX COL-02!):** `stationWorld = (+2.00, 0.21, 0.00)` | `sideClearZ = +1.18 m` | **`liftY = 1.18 m`** (`> trolleyOldWorld.y 0.896 + 0.13` -> 100% BEBAS dek & dinding troli!).

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(1.48, 1.38)` → `(4.35, 1.22)` → `(4.35, -1.81)` → `(4.15, -1.81)` (`loto`) | `(2.52, 1.24)` → `(-2.00, 1.16)` (berlutut pasang chocks bogie depan) | `wheelChocks` `VISIBLE` `t>=0.45` di `(-2.00, 0, +0.74)`. |
| **2** | `(4.15, -1.81)` → `(4.35, -1.45)` → `(4.35, 1.20)` → `(1.78, 1.20)` (berlutut pompa dongkrak `t>=0.42`) | `(-2.00, 1.16)` → `(2.75, 1.24)` (pantau celah +45 mm) | `jackRaiseM: 0→0.052`. Dongkrak & kru tetap rata di lantai! |
| **3** | `(1.78, 1.20)` → `(1.78, 1.72)` → `(4.35, 1.72)` → `(4.35, -1.22)` → `(2.00, -1.22)` (`wrench` `t=0.34..0.50`, lalu dorong roda `t>=0.52`) | `(2.75, 1.24)` → `(2.00, 1.24)` (`wrench` `t=0.22..0.50`) → **tarik & angkat roda hingga `Z = 1.76 m`** (`t=0.52..0.96`) | **FIX COL-02 & COL-09:** `liftY = 1.18 m` bebas troli, Partner jalan sampai `Z = 1.76 m`. |
| **4** | `(2.00, -1.22)` → `(4.35, -1.18)` → `(4.35, 1.72)` → `(1.38, 1.72)` → **gotong bersama dari `Z = 1.76` ke `1.22`** | `(akhir S3)` → **ambil bersama dari `Z = 1.76` ke `1.22`** (`cargoPos.x + 0.62`) | `INSTALLING` `t=0.34..0.94`, `cleanGlow` `t<0.34`. |
| **5** | **`(1.38, 1.22)`** *(FIX COL-11!)* → `(2.00, 1.22)` (`wrench` `t<0.55`, lalu rilis dongkrak `t=0.55..0.94`) | **`(2.62, 1.22)`** → `(4.35, 1.24)` → `(4.35, -1.22)` → `(2.00, -1.22)` (`wrench`, torsi `-Z`) | `INSTALLED_NEW`. `jackRaiseM: 0.052→0`. |
| **6** | **`(2.00, 1.22)`** → `(4.35, 1.22)` → `(4.35, -1.81)` → `(4.15, -1.81)` (buka LOTO `t=0.52..0.80`) → `(4.35, -1.38)` | **`(2.00, -1.22)`** → `(4.35, -1.22)` → `(4.35, 1.24)` → `(-2.00, 1.16)` (lepas chocks `t=0.52..0.72`) → `(-1.45, 1.48)` (`clipboard+pen`) | `wheelChocks` `HIDDEN` `t>=0.72`. LOTO OFF `t>0.80`. `completeTestRun` `t>=0.86`. |

---

### SOP 09: `rails` (5 Steps — Segmen Rel Vignoles U71Mn, 3.3 m)
- **Props (FIX COL-06!):** Gantry `X = +4.05, yaw = 0` (`legs X ∈ [3.35, 4.75]`) | Trolley `(+4.05, 0, +2.62)` (`chocks = OFF`) | **LOTO `(+5.15, 0, -1.25)`** *(bebas kaki gantry `+4.75` & jauh dari shuttle parkir `-1.25 m`!)* | Chocks `(-3.25, 0, +0.74)`.
- **Cargo & Lift:** `stationWorld = (+4.05, 0.045, +0.74)` | `sideClearZ = +1.22 m` | `liftY = 1.28 m`.

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(3.43, 1.38)` → `(5.95, 1.26)` → `(5.95, -1.81)` → **`(5.15, -1.81)`** (`loto`) | `(4.67, 1.32)` → `(4.65, 1.30)` (`clipboard+pen`, cek shuttle parkir) | `shuttleParkX: 0→-1.25`. `wheelChocks` `VISIBLE` `t>=0.72`. Jarak jalan Lead dipangkas dari 13 m menjadi 3.8 m! |
| **2** | `(5.15, -1.81)` → `(5.95, -1.81)` → `(5.95, 1.30)` → `(3.30, 1.30)` (berlutut buka klip rel) | `(4.65, 1.30)` (berlutut buka klip & buffer stop) | `boltBackoutM: 0→0.032`. |
| **3** | `(3.30, 1.30)` → `(3.20, 1.24)` → ikuti `(cargoPos.x - 0.85, clamp(cargoPos.z + 0.30, 1.22, 1.48))` | `(4.65, 1.30)` → `(gantryX + 0.48, clamp(hoistZ, 1.18, 1.52))` (tarik rantai) | `EXTRACTING` `t=0.18..0.94`. |
| **4** | `(akhir S3)` → `(3.30, 1.30)` (`brush` `t<0.22`) → ikuti `(cargoPos.x - 0.85, clamp(cargoPos.z + 0.30, 1.22, 1.48))` | `(akhir S3)` → `(gantryX + 0.48, clamp(hoistZ, 1.18, 1.52))` (tarik rantai) | `INSTALLING` `t=0.22..0.94`, `cleanGlow` `t<0.22`. |
| **5** | `(akhir S4)` → `(3.30, 1.30)` (torsi) → `(5.95, 1.30)` → `(5.95, -1.81)` → `(5.15, -1.81)` (buka LOTO `t=0.72..0.80`) → **`(5.95, -1.81)` → `(5.95, 1.44)` → `(3.20, 1.44)`** | `(akhir S4)` → `(4.65, 1.30)` (torsi) → `(5.10, 1.44)` (`clipboard+pen`) | **FIX COL-01:** Lead kembali ke `+Z` memutar lewat `X = +5.95` — **NOL menembus konveyor!** `wheelChocks` `HIDDEN` `t>=0.74`. `shuttleParkX: -1.25→0` (`t=0.80..0.98`). |

---

### SOP 10: `skirtboard` (5 Steps — Liner AR400 & Karet Seal `+Z`)
- **Props (FIX COL-03!):** **Gantry `X = +1.15, yaw = 0`** *(bebas total dari Feed Chute `X ∈ [-0.535, +0.535]`!)* | **Trolley `(+1.15, 0, +2.62)`** (`chocks = OFF`) | LOTO `(-4.15, 0, -1.25)`.
- **Cargo & Lift (FIX COL-03!):** `stationWorld = (+1.15, 1.016, +0.328)` | **Slide horizontal keluar ke `sideClearZ = +1.18 m` pada `Y = 1.016 m` (di bawah chute `1.19 m`) SEBELUM diangkat ke `liftY = 1.48 m`!**

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(0.55, 1.38)` → `(-4.35, 1.24)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (`loto`) | `(1.75, 1.32)` → `(1.55, 1.22)` (`clipboard+pen`, cek gate chute) | `PRE_EXTRACT`. |
| **2** | `(-4.15, -1.81)` → `(-4.35, -1.81)` → `(-4.35, 1.22)` → `(0.73, 1.22)` (`wrench`, buka baut M12) | `(1.55, 1.22)` (`wrench`, buka baut M12) | Jarak Lead–Partner `0.82 m >= 0.72 m`. `boltBackoutM: 0→0.032`. |
| **3** | `(0.73, 1.22)` → ikuti `(cargoPos.x - 0.68, clamp(cargoPos.z + 0.30, 1.22, 1.48))` | `(1.55, 1.22)` → `(gantryX + 0.48, clamp(hoistZ, 1.18, 1.52))` (tarik rantai) | `EXTRACTING` `t=0.18..0.94`. Gantry di `X = +1.15` **100% bebas Chute!** |
| **4** | `(akhir S3)` → `(0.73, 1.22)` (`brush` `t<0.22`) → ikuti `(cargoPos.x - 0.68, clamp(cargoPos.z + 0.30, 1.22, 1.48))` | `(akhir S3)` → `(gantryX + 0.48, clamp(hoistZ, 1.18, 1.52))` (tarik rantai) | `INSTALLING` `t=0.22..0.94`, `cleanGlow` `t<0.22`. |
| **5** | `(akhir S4)` → `(0.73, 1.22)` (torsi) → `(-4.35, 1.22)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (buka LOTO `t=0.72..0.80`) → **`(-4.35, -1.81)` → `(-4.35, 1.44)` → `(-0.85, 1.44)`** | `(akhir S4)` → `(1.55, 1.22)` (torsi) → `(2.20, 1.42)` (`clipboard+pen`) | **FIX COL-01:** Lead kembali ke `+Z` memutar lewat `X = -4.35` — **NOL menembus konveyor!** LOTO OFF `t>0.80`. `completeTestRun` `t>=0.86`. |

---

### SOP 11: `frame` (6 Steps — Cable Festoon Mast 1.945 m `-Z`)
- **Props:** Gantry `X = -1.72, yaw = π` | Trolley `(-1.72, 0, -2.62)` (`chocks = OFF`) | LOTO `(-4.15, 0, -1.25)` | Chocks `(+2.00, 0, -0.74)`.
- **Cargo & Lift (FIX COL-04!):** `stationWorld = (-1.72, 1.1825, -0.613)` | `sideClearZ = -1.22 m` | **`liftY = 1.32 m`** (`top <= 2.08 m`, `hookY = 2.20 m`) + **rotasi rebah horizontal `mastCarrier.rotation.z = lerp(0, Math.PI / 2, pTrolley)`** selama transit ke troli agar duduk rata di `Y = 0.794` tanpa menusuk dek troli!

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(-1.16, -1.40)` → `(-2.45, -1.42)` → `(-4.15, -1.81)` (`loto`) | `(-0.42, -1.36)` → `(2.00, -1.18)` (berlutut pasang chocks `t>=0.36`) | `wheelChocks` `VISIBLE` `t>=0.40`. |
| **2** | `(-4.15, -1.81)` → `(-2.45, -1.42)` → `(-1.60, -1.30)` (`wrench`, buka klem mast) | `(2.00, -1.18)` → `(-0.88, -1.26)` (`clipboard+pen`, amankan kabel) | Jarak Lead–Partner `0.72 m`. `boltBackoutM: 0→0.032`. |
| **3** | `(-1.60, -1.30)` → ikuti `(cargoPos.x + 0.68, clamp(cargoPos.z - 0.30, -1.52, -1.26))` | `(-0.88, -1.26)` → `(gantryX - 0.48, clamp(hoistZ, -1.52, -1.38))` (tarik rantai) | **FIX COL-04 & COL-11:** Tiang rebah horizontal saat ke troli; Partner di `Z <= -1.38` bebas `travel_motor` (`-2.00, -1.07`). |
| **4** | `(akhir S3)` → `(-1.60, -1.30)` (`brush+rag`, sikat web C-channel) | `(akhir S3)` → `(-0.88, -1.26)` (`brush+rag`, bersihkan dudukan) | **`EXTRACTED_WAITING` (BUG-01 FIXED):** `mastCarrier = HIDDEN`, `oldAltCargo = ON_TROLLEY_OLD`, `newAltCargo = ON_TROLLEY_NEW`. |
| **5** | `(-1.60, -1.30)` → ikuti `(cargoPos.x + 0.68, clamp(cargoPos.z - 0.30, -1.52, -1.26))` | `(-0.88, -1.26)` → `(gantryX - 0.48, clamp(hoistZ, -1.52, -1.38))` (tarik rantai) | `INSTALLING` `t=0.18..0.94` (tiang tegak kembali dari horizontal saat masuk web!). |
| **6** | `(akhir S5)` → `(-1.60, -1.30)` (torsi) → `(-2.45, -1.42)` → `(-4.15, -1.81)` (buka LOTO) → `(-2.85, -1.50)` | `(akhir S5)` → `(-0.88, -1.26)` → `(2.00, -1.18)` (lepas chocks `t=0.62..0.76`) → `(-0.78, -1.45)` (`clipboard+pen`) | `INSTALLED_NEW`. `wheelChocks` `HIDDEN` `t>=0.72`. LOTO OFF `t>0.80`. `completeTestRun` `t>=0.86`. |

---

### SOP 12: `guides_trc` (4 Steps — TRC Alignment Safety Switch & Edge Roller Ø38)
- **Props:** Tanpa Gantry | Trolley `(-2.26, 0, +2.55)` (`chocks = OFF`) | LOTO `(-4.15, 0, -1.25)`
- **Cargo & Lift:** `stationWorld = (-2.26, 0.776, +0.5375)` | `liftY = 1.12 m` (dibawa tangan Lead langsung).

| Step | Lead Waypoints `(x, z)` & Pose/Tool | Partner Waypoints `(x, z)` & Pose/Tool | Props, Cargo & Clearance Notes |
| :-: | :--- | :--- | :--- |
| **1** | `(-2.81, 1.32)` → `(-4.35, 1.22)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (`loto`) | `(-1.71, 1.24)` → `(-1.88, 1.18)` (`clipboard+pen`, cek box IP65) | `PRE_EXTRACT`. |
| **2** | `(-4.15, -1.81)` → `(-4.35, -1.42)` → `(-4.35, 1.22)` → `(-2.64, 1.22)` (`wrench` `t=0.34..0.48`), lalu **bawa unit TRC jalan ke `(-2.34, 1.72)`** (`t=0.48..0.92`) | `(-1.88, 1.18)` (`t<0.48` bantu tahan) → `(-1.88, 1.22)` (amati) | Lead berjalan mengantar unit TRC hingga `Z = 1.72 m` (24 cm di depan troli `1.96 m` — nol tembus troli & nol melayang!). |
| **3** | `(-2.34, 1.72)` → ambil unit TRC baru di troli (`t<0.22`) → **bawa kembali ke `(-2.64, 1.22)`** (`t=0.22..0.72`) → pasang (`t>=0.72`) | `(-1.88, 1.22)` (`brush` `t<0.35`, bantu sejajarkan +5 mm dari tepi sabuk) | Jarak Lead–Partner `0.76 m >= 0.72 m`. `INSTALLING` `t=0.22..0.94`. |
| **4** | `(-2.64, 1.22)` → `(-2.65, 1.18)` (torsi) → `(-4.35, 1.22)` → `(-4.35, -1.81)` → `(-4.15, -1.81)` (buka LOTO `t=0.74..0.84`) → `(-3.55, -1.46)` | `(-1.88, 1.22)` → `(-1.87, 1.18)` (kalibrasi 12°/20°) → `(-1.31, 1.38)` (`clipboard+pen`) | `INSTALLED_NEW` (beacon hijau). LOTO OFF `t>0.78`. `completeTestRun` `t>=0.84`. |

---

## SECTION D — ACTIONABLE IMPLEMENTATION HANDOFF CHECKLIST

### Untuk `@rig-props-fixer` (`MaintenanceWorkerRig.ts` + `SopStepCatalog.ts`)
1. **`src/sim/SopStepCatalog.ts`:**
   - Ubah `LOTO_POS` ke `(-4.15, 0, -1.25)` dan `TAIL_LOTO_POS` ke `(+4.15, 0, -1.25)` (**COL-10**).
   - Ubah `PART_SOP_META.belt.lotoPos` ke `(-5.65, 0, -1.32)` (**COL-05**).
   - Ubah `PART_SOP_META.rails.lotoPos` ke `(+5.15, 0, -1.25)` (**COL-06**).
   - Ubah `PART_SOP_META.skirtboard.gantryX` ke `+1.15` dan `trolleyPos` ke `(+1.15, 0, +2.62)` (**COL-03**).
2. **`src/sim/MaintenanceWorkerRig.ts`:**
   - Naikkan seluruh geometri `spliceTableGroup` (`benchBoard`, `crossBeam`, `toolTray`, kaleng lem, T-square) dan `spliceSeamGroup` sebesar **`+0.042 m`** pada Y agar `crossBeam` duduk rata di atas `skirtFrame` top rail (`Y = 1.183`) tanpa interpenetrasi (**COL-08**).

### Untuk `@sop-animator` (`HeadPulleyReplacementSOP.ts` + `ShuttleConveyorTwin.ts`)
1. **`src/sim/HeadPulleyReplacementSOP.ts`:**
   - **COL-01 (`evaluateSideGantrySOP` `s === testIdx`):** Tambah waypoint perimeter `wrapX` saat Lead kembali dari LOTO (`-Z`) ke sisi `+Z` pada `skirtboard` (`-4.35`) dan `rails` (`+5.95`).
   - **COL-02 (`evaluateWheelsetSOP` + `syncAltCargoTrajectories`):** Naikkan `wheels` `liftY` dari `0.52` → **`1.18 m`** dan pastikan `syncAltCargoTrajectories` mengangkat di atas `Math.max(trolleyY, stationY) + 0.25`.
   - **COL-03 (`evaluateSideGantrySOP` `skirtboard`):** Gunakan `tx = +1.15`, geser `pSlide` keluar ke `+Z = 1.18` di `Y = 1.016` sebelum `pUp` ke `liftY = 1.48`.
   - **COL-04 (`evaluateSideGantrySOP` `frame`):** Turunkan `liftY` ke `1.32 m`, ekspor `partRotZ` pada `SopEvaluationOutput` (rebahkan `0 → Math.PI / 2` selama `pTrolley` pada `EXTRACTING` dan `Math.PI / 2 → 0` pada `INSTALLING`).
   - **COL-05 (`evaluateBeltSOP`):** Rutekan Partner ke LOTO `(-5.65, -1.88)` lewat `X = -5.95`, rem stand di `(-4.55, -1.16)`, panduan Step 4 di `(-3.45, -1.38)`, dan `beltClamps` di bench `Y = 1.266`.
   - **COL-07 & COL-11 (Seluruh 12 SOP):** Perbaiki seluruh 63 waypoint yang melanggar `|Z| < 1.12` (gunakan `>= 1.16` di `+Z`, `<= -1.16` di `-Z` umum, `<= -1.38` melintas `X ∈ [-3.30, -1.45]`, `<= -1.48` saat `belt_motor` mundur) dan tutup semua *C0 step-to-step position snaps*.
   - **COL-09 (`evaluateCartAssemblySOP` & `evaluateWheelsetSOP`):** Izinkan kru manual-carry berjalan hingga `Z = 1.71..1.76 m` saat menaruh/mengambil beban di troli (nol levitasi 1.13 m).
   - **COL-12:** Panggil `this.props.setTrolleyChocksVisible(kind === 'head_drum' || kind === 'tail_drum' || kind === 'belt_roll')` di `start()` dan naikkan `sideClearZ = sideSign * 1.22`.
2. **`src/sim/ShuttleConveyorTwin.ts`:**
   - Terapkan `this.mastCarrier.rotation.z = sopOut.partRotZ` saat SOP `frame` aktif (reset ke `0` saat selesai/stop) agar tiang 1.945 m rebah rata di atas troli tanpa menusuk dek (**COL-04**).
