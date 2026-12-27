# ASAHIDATABANK — Project Map

> **Read this first** before scanning directories or opening large files.
> Use `Select-String -Path <file> -Pattern "<symbol>"` to confirm exact lines, then read a 20–80 line window.

## Workspace Layout & Scoped Build Commands

| Folder | Role | Scoped Build Command (PowerShell 5.1) |
|---|---|---|
| `shuttle-conveyor-3d/` | Three.js + Vite Shuttle Conveyor 3D Digital Twin & Maintenance SOP Simulator (port `5177`) | `Push-Location shuttle-conveyor-3d; npm run build; $ec=$LASTEXITCODE; Pop-Location; exit $ec` |
| `teka-thz-4500a-3d/` | Three.js + Vite Teka THZ-4500A Concrete Mixer 3D Twin (port `5175`) | `Push-Location teka-thz-4500a-3d; npm run build; $ec=$LASTEXITCODE; Pop-Location; exit $ec` |
| `rotex-gearbox-3d/` | Three.js + Vite Rotex Gearbox 3D Assembly Twin (port `5176`) | `Push-Location rotex-gearbox-3d; npm run build; $ec=$LASTEXITCODE; Pop-Location; exit $ec` |
| `frontend/` | React 18 + Vite + TypeScript Asahimas Maintenance Databank & Portal UI | `Push-Location frontend; npm run build; $ec=$LASTEXITCODE; Pop-Location; exit $ec` |
| `backend/` | Backend API service | — |
| `shuttle/`, `teka/`, `rotex/`, `smts/`, `tools/`, `assets/`, `fonts/` | Built/static publish directories & shared assets | — |

---

## 1. `shuttle-conveyor-3d`

### File Overview
| File | Lines | Purpose |
|---|---:|---|
| `src/main.ts` | 113 | Entry point: mounts `ShuttleConveyorTwin`, `StudioScene`, `AppController`, iframe bridge |
| `src/data/partsData.ts` | 429 | `PartId`, `PartCategory`, `PARTS_SPEC` (L48–389), `FAULT_META` (L411), `CAMERA_PRESETS` (L433) |
| `src/scene/materials.ts` | 196 | `PaintTheme`, `makeBumpTexture` (L33), `makeRollerTexture` (L42), `createConveyorMaterials` (L78), `applyConveyorPaintTheme` (L187) |
| `src/scene/StudioScene.ts` | 503 | `StudioScene` (L10): lighting (L144), floor (L174), callout pins (L226), `setQuality` (L247), `flyTo` (L302), raycast `pickPartAt` (L335), `bindEvents` (L348), render loop (L429–555) |
| `src/styles/main.css` | 2058 | Full HUD, workbench drawer, SOP dock, inspector, and responsive styles |
| `src/i18n.ts` | 772 | Language state & UI/part/fault translations (`id` / `en`) |
| `src/i18nSop.ts` | 882 | Localized Indonesian SOP steps per `PartId` |
| `src/sim/ShuttleConveyorTwin.ts` | 5668 | Core 3D conveyor assembly, DEM/continuum material stream, wear/fault physics (incl. `skirt_ride`), explode, dimensions & SOP hook |
| `src/sim/ShuttleDimensions.ts` | 260 | CAD Dimension Mode (`SP81515010` AS BUILT, `mm`, blueprint lines, arrowheads & CSS2D pills) |
| `src/sim/HeadPulleyReplacementSOP.ts` | 4487 | Multi-part animated replacement SOP state machine & kinematics |
| `src/sim/SopStepCatalog.ts` | 1187 | Declarative SOP step definitions, trolley/LOTO coordinates, and part SOP metadata |
| `src/sim/MaintenanceWorkerRig.ts` | 2656 | Articulated 2-worker humanoid rig, IK/pose solver, hand tools, and workshop props |
| `src/ui/AppController.ts` | 1648 | HUD shell, tabs, part inspector, SOP playback dock, fault controls, live telemetry |

### Detailed Symbol & Line Index (`shuttle-conveyor-3d`)

#### `src/sim/ShuttleConveyorTwin.ts` (4911 lines)
- **Types & Exports:** `RenderMode` (L25), `PartTelemetry` (L27), `EnvState` (L34), `FaultsState` (L53), `TelemetrySnapshot` (L92), `export class ShuttleConveyorTwin` (L293)
- **Lifecycle & Public Controls:** `constructor` (L522), `setPaintTheme` (L828), `setSelectedPart` (L852), `setIsolatedPart` (L874), `setRenderMode` (L884), `setBreakdown` (L900), `getShuttleOffsetX` (L916), `startPartReplacementSOP` (L920), `stopReplacementSOP` (L955), `resetWear` (L1032), `getFaultCameraPose` (L1051), `getPickableMeshes` (L1095), `getPinWorldPosition` (L1100)
- **Explode & Surface Wear:** `resetExplodeVisuals` (L1113), `applyExplodeTransforms` (L1134), `updateExplodeGuides` (L1199), `tagPart` (L1341), `updateHeadLaggingTexture` (L1359), `updateHeadPulleyProfile` (L1406), `updateBeltTexture` (L1433)
- **3D Part Builders:**
  - `buildRails` (L1494)
  - `buildWheelsAndFrame` (L1657)
  - `buildHardBatchMound` (L1908)
  - `createPillowBlock` (L1957)
  - `buildHeadPulley` (L2087)
  - `buildTailPulley` (L2115)
  - `buildCarryIdlers` (L2203) & `applyCarryFlatWear` (L2272)
  - `buildReturnRollers` (L2291)
  - `buildSkirtboard` (L2438)
  - `buildClosedLoopBelt` (L2504)
  - `buildMotors` (L2580)
  - `buildGuidesAndTrc` (L2657)
  - `buildChute` (L2849)
- **Material Stream, DEM & Belt Kinematics:** `beltSurfaceY` (L2886), `getBulkDensity` (L2892), `computeStreamSlice` (L2898), `evalStreamTopY` (L2911), `initStream` (L2924), `updateStreamContinuum` (L2936), `spawnInChute` (L3199), `initDEM` (L3220), `emitSmoke` (L3270), `emitSpark` (L3283), `getBeltArcShift` (L3296), `sampleRailLateralHunt` (L3328), `evalReturnLift` (L3350), `evalReturnSag` (L3365), `updateBeltGeometry` (L3390), `stepDEM` (L3524)
- **SOP Bridge, Engineering Physics & Frame Loop:** `animateCapsToTrolley` (L3966), `stepEngineering` (L3988), `update` (L4825 — tail of file)

#### `src/sim/HeadPulleyReplacementSOP.ts` (4487 lines)
- **Exports:** `SopEvaluationOutput` (L40), `SopUiSnapshot` (L69), `export class HeadPulleyReplacementSOP` (L439)
- **Setup & Playback API:** `constructor` (L480), `ensureAltCargo` (L554), `start` (L669), `beginWork` (L741), `stop` (L753), `setMode` (L773), `togglePlay` (L791), `triggerInteractiveStep` (L806), `goToStep` (L828), `setSpeed` (L841), `getUiSnapshot` (L846), `emitUi` (L864), `positionGantryHoist` (L871)
- **Per-Part SOP Evaluators:**
  - `update` / Head Pulley SOP (L902–1670)
  - `updateTailPulleySOP` (L1671–2370)
  - `syncLotoHardware` (L2371), `getAltCargoTrolleyRest` (L2383), `syncAltCargoTrajectories` (L2444)
  - `evaluateBeltSOP` (L2520–3242)
  - `evaluateSideGantrySOP` (L3243–3822)
  - `evaluateCartAssemblySOP` (L3823–4147)
  - `evaluateWheelsetSOP` (L4148–end)

#### `src/sim/SopStepCatalog.ts` (1187 lines)
- **Types & Constants:** `SopPartId` (L4), `SopPlaybackMode` (L5), `SopStepSpec` (L7), `PartSopConfig` (L21), `TROLLEY_POS` (L46), `TAIL_TROLLEY_POS` (L47), `LOTO_POS` (L48), `TAIL_LOTO_POS` (L49)
- **Step Tables & Helpers:** `HEAD_PULLEY_SOP_STEPS` (L51–151), `TAIL_PULLEY_SOP_STEPS` (L152–252), `PART_SOP_STEPS` (L253–1033), `PART_SOP_META` (L1034–1180), `getSopSteps` (L1181), `getSopTrolleyPos` (L1185)

#### `src/sim/MaintenanceWorkerRig.ts` (2656 lines)
- **Types:** `WorkerToolId` (L4), `WorkerRole` (L15), `WorkerPoseParams` (L17)
- **Worker Rig (`MaintenanceWorkerRig`, L451):** `constructor` (L571), `setTools` (L1360), `setTool` (L1375), `resetSmoothing` (L1383), `pushOutOfTorso` (L1447), `applyPose` (L1698)
- **Workshop Props:** `MaintenanceWorkshopProps` (L2122), `buildMaintenanceWorkshopProps` (L2156–end)

#### `src/ui/AppController.ts` (1648 lines)
- **Class:** `export class AppController` (L42), `constructor` (L80)
- **i18n & Shell:** `getPartCopy` (L103), `getFaultCopy` (L113), `applyLanguage` (L119), `renderShell` (L226)
- **Bindings & View State:** `bindStudioCallbacks` (L507), `bindUIEvents` (L561), `bindKeyboardShortcuts` (L708), `syncRunButtons` (L740), `syncShuttleButtons` (L746), `setPinsVisible` (L752), `setWorkbenchCollapsed` (L761), `setDetailOpen` (L768), `updateDirActiveBar` (L774), `setWorkbenchTab` (L795), `setRenderMode` (L812), `applyCameraPreset` (L820), `stepPart` (L834), `selectPart` (L840)
- **Panels & Telemetry:** `renderPartsList` (L859), `renderInspector` (L903), `renderSopDock` (L1065), `refreshPartLiveStats` (L1254), `selectBreakdown` (L1265), `renderFaultGrid` (L1279), `renderContextualControls` (L1305), `updateDiagnosisCard` (L1522), `updateTelemetry` (L1601)

#### `src/i18n.ts` (772 lines) & `src/i18nSop.ts` (882 lines)
- **`i18n.ts`:** `Lang` (L3), `getLang` (L22), `setLang` (L26), `subscribeLang` (L41), `UiCopy` (L59), `UI_COPY` (L186–506), `FAULT_COPY_ID` (L507–519), `PART_COPY_ID` (L520–651), `SOP_HEADLINE_ID` (L652–745), `translateSpecLabel` (L746), `translateSpecValue` (L751), `translateManualRef` (L756)
- **`i18nSop.ts`:** `SopStepCopy` (L5), `SOP_STEPS_ID` (L16–869), `getLocalizedSopStep` (L870)

---

## 2. `teka-thz-4500a-3d`

| File | Lines | Key Exports & Approximate Line Ranges |
|---|---:|---|
| `src/main.ts` | 118 | Bootstrap: `TekaMixerAssembly`, `StudioScene`, `AppController` |
| `src/i18n.ts` | 227 | `Lang` (L1), `UI_TEXT` (L30), `UiStrings` (L189), `getLang` (L198), `getUiText` (L202), `setLang` (L206), `onLangChange` (L229) |
| `src/data/partsData.ts` | 1076 | `PartId` (L3), `PartCategory` (L23), `PartSpec` (L25), `QuizQuestion` (L45), `MIXER_PARTS` (L73), `QUIZ_QUESTIONS` (L525), `getLocalizedPart` (L1066), `getLocalizedParts` (L1081), `getLocalizedQuizQuestions` (L1085) |
| `src/mixer/TekaMixerAssembly.ts` | 457 | `ViewMode` (L15), `SimulationState` (L17), `TekaMixerAssembly` (L43): `constructor` (L121), `setPaintTheme` (L249), `setSelectedPart` (L271), `setHoveredPart` (L276), `setIsolatedPart` (L282), `setViewMode` (L294), `update` (L419) |
| `src/mixer/buildTankAndWear.ts` | 354 | `TankAndWearResult` (L19), `buildTankAndWear` (L26) |
| `src/mixer/buildRotorAndTools.ts` | 393 | `RotorAndToolsResult` (L14), `buildRotorAndTools` (L80) |
| `src/mixer/buildDriveSystem.ts` | 442 | `DriveSystemResult` (L11), `buildDriveSystem` (L23) |
| `src/mixer/buildHoodAndSafety.ts` | 500 | `HoodAndSafetyResult` (L11), `buildHoodAndSafety` (L91) |
| `src/mixer/buildDischargeAndHydraulics.ts` | 517 | `DischargeAndHydraulicsResult` (L15), `buildDischargeAndHydraulics` (L29) |
| `src/mixer/geometryHelpers.ts` | 466 | `MIXER_CONSTANTS` (L5), `computeGateOutline` (L84), `createFloorWithGateNotch` (L155), `tagPart` (L227), `optimizeStaticGroup` (L262), bolt/spring/I-beam/fitting/wall helpers (L337–483) |
| `src/scene/materials.ts` | 622 | `PaintTheme` (L3), `MaterialPalette` (L414), `createMaterialPalette` (L450), `applyPaintTheme` (L658) |
| `src/scene/StudioScene.ts` | 513 | `QualityPreset` (L8), `CAMERA_PRESETS` (L17), `StudioScene` (L25) |
| `src/ui/AppController.ts` | 831 | Mixer HUD, tabs, inspector, quiz & telemetry controller |
| `src/styles/main.css` | 1241 | Theme & layout stylesheet |

---

## 3. `rotex-gearbox-3d`

| File | Lines | Key Exports & Approximate Line Ranges |
|---|---:|---|
| `src/main.ts` | 124 | Bootstrap: `RotexGearboxAssembly`, `StudioScene`, `AppController` |
| `src/i18n.ts` | 329 | `Lang` (L1), `getLang` (L40), `setLang` (L44), `onLangChange` (L71), `UiStrings` (L98), `UI_TEXT` (L171) |
| `src/data/partsData.ts` | 711 | `PartId` (L3), `PartCategory` (L20), `PartSpec` (L22), `ROTEX_PARTS` (L73), `PARTS_BY_ID` (L434), `ROTEX_PARTS_ID` (L442), `getLocalizedPart` (L708) |
| `src/gearbox/RotexGearboxAssembly.ts` | 1405 | `ViewMode` (L20), `RotexGearboxAssembly` (L45): `buildDudukanAndPulleyBox` (L173), `buildDriveShaftPulleyAndStopper` (L439), `buildMidDeckBearingPedestal` (L700), `buildTutupBoxAndUpperHousing2` (L811), `buildEccentricTurretAndTaperShaft` (L1016), `alignToSectionPlane` (L1350), `setTheme` (L1361), `setViewMode` (L1366), `setSelectedPart` (L1419), `applyVisibilityToggles` (L1443), `update` (L1480) |
| `src/gearbox/geometryHelpers.ts` | 566 | Procedural shaft, bearing, gear, bolt, and housing geometry helpers |
| `src/scene/materials.ts` | 262 | `PaintTheme` (L3), `MaterialLibrary` (L123), `setTheme` (L278) |
| `src/scene/StudioScene.ts` | 474 | `QualityPreset` (L8), `CAMERA_PRESETS` (L17), `StudioScene` (L25): `setQuality` (L233), `flyTo` (L312), `bindEvents` (L324), `renderOnce` (L427) |
| `src/ui/AppController.ts` | 720 | `AppController` (L17): `renderShell` (L61), `bindEvents` (L346), `bindKeyboardShortcuts` (L500), `setViewMode` (L610), `renderPartList` (L650), `renderEmptyOrSelectedInspector` (L710) |
| `src/styles/main.css` | 1241 | Theme & layout stylesheet |

---

## 4. `frontend`

### Core Files
| File | Lines | Key Exports & Approximate Line Ranges |
|---|---:|---|
| `src/main.tsx` | 9 | React root mount |
| `src/App.tsx` | 807 | `export default function App` (L81): top-level portal routing, auth state, tab switching, modals |
| `src/api.ts` | 320 | `export const api` (L65): REST client for assets, WOs, parts, POs, permits, handovers, admin, AI |
| `src/types.ts` | 320 | Domain interfaces: `Asset` (L1), `DocumentItem` (L18), `MaintenanceSchedule` (L33), `BreakdownLog` (L48), `Vendor` (L66), `SparePart` (L84), `WorkOrder` (L106), `PurchaseOrder` (L133), `SafetyPermit` (L159), `ReliabilityAnalytics` (L206), `ShiftHandover` (L212), `UserProfile` (L226), `AdminOverview` (L297), `DashboardSummary` (L330) |
| `src/demoFallback.ts` | 607 | Offline/demo seed datasets |
| `src/utils.ts` | 78 | `Tab` (L1), `formatLabel` (L15), `formatActivityTitle` (L22), `chipClass` (L30) |
| `src/index.css` | 924 | Global styles & theme tokens |

### Components (`frontend/src/components/`)
| File | Lines | Exported Component(s) |
|---|---:|---|
| `TekaMachineHub.tsx` | 1368 | `TekaMachineHub` (L252) — 3D Machine Hub embedding Teka / Rotex / Shuttle iframes & language sync |
| `AdminControlView.tsx` | 1081 | `AdminControlView` (L113) — Users, roles, config, audit log, backups |
| `VaultScheduleRcaViews.tsx` | 939 | `DocumentsView` (L55), `SchedulesView` (L253), `BreakdownsView` (L832) |
| `CommandCenter.tsx` | 888 | `CommandCenter` (L40) — Main KPI & reliability dashboard |
| `CreateModal.tsx` | 624 | `CreateModal` (L19) — Universal create/edit modal |
| `ChaoticFerrofluid.tsx` | 414 | `ChaoticFerrofluid` (L123) — 3D visual backdrop |
| `PortalSelector.tsx` | 386 | `PortalSelector` (L15) — Portal landing switcher |
| `WorkOrdersView.tsx` | 307 | `WorkOrdersView` (L38) |
| `PartsView.tsx` | 274 | `PartsView` (L15) |
| `AssetsView.tsx` | 263 | `AssetsView` (L79) |
| `LockedMachinePreview.tsx` | 238 | `LockedMachinePreview` (L8) |
| `LoginPage.tsx` | 227 | `LoginPage` (L14) |
| `NotificationPanel.tsx` | 213 | `NotificationPanel` (L21) |
| `PermitsView.tsx` | 177 | `PermitsView` (L16) |
| `HandoversView.tsx` | 172 | `HandoversView` (L15) |
| `GeminiCommandBar.tsx` | 166 | `GeminiCommandBar` (L32) |
| `AntigravityCanvas.tsx` | 155 | `AntigravityCanvas` (L18) |
| `VendorsView.tsx` | 153 | `VendorsView` (L23) |
| `PurchaseOrdersView.tsx` | 148 | `PurchaseOrdersView` (L24) |
