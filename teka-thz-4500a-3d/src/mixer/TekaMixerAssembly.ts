import * as THREE from 'three';
import { MIXER_PARTS, type PartId } from '../data/partsData';
import {
  applyPaintTheme,
  createMaterialPalette,
  type MaterialPalette,
  type PaintTheme
} from '../scene/materials';
import { buildTankAndWear } from './buildTankAndWear';
import { buildHoodAndSafety } from './buildHoodAndSafety';
import { buildRotorAndTools } from './buildRotorAndTools';
import { buildDriveSystem } from './buildDriveSystem';
import { buildDischargeAndHydraulics } from './buildDischargeAndHydraulics';

export type ViewMode = 'solid' | 'open_hood' | 'xray';

export interface SimulationState {
  running: boolean;
  interlockTripped: boolean;
  rpm: number;
  foldingDeg: number;
  inspectionOpen: boolean;
  dischargeDeg: number;
  explodeRatio: number;
  viewMode: ViewMode;
  paintTheme: PaintTheme;
  rotorCoverVisible: boolean;
  fluidCouplingVisible: boolean;
  couplingGuardVisible: boolean;
  separateUnitVisible: boolean;
  supportStandVisible: boolean;
  cardanGuardOpen: boolean;
  dischargeProtectorGhost: boolean;
  concreteBatchVisible: boolean;
}

interface ExplodableEntry {
  group: THREE.Object3D;
  basePos: THREE.Vector3;
  offset: THREE.Vector3;
}

export class TekaMixerAssembly {
  public readonly root = new THREE.Group();
  public readonly mats: MaterialPalette;
  public readonly occluderMeshes: THREE.Mesh[] = [];

  private readonly partGroups = new Map<PartId, THREE.Object3D>();
  private readonly explodables: ExplodableEntry[] = [];
  private readonly originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private readonly highlightMaterials = new Map<THREE.Material, THREE.MeshStandardMaterial>();

  private supportStandGroup: THREE.Group;
  private rotorCoverMesh: THREE.Group;
  private fluidCouplingGroup: THREE.Group;
  private couplingSpinGroup: THREE.Group;
  private couplingGuardGroup: THREE.Group;
  private separateHydraulicGroup: THREE.Group;
  private concreteBatchGroup: THREE.Group;
  private dischargeProtectorShells: THREE.Mesh[];

  private foldingSegmentGroup: THREE.Group;
  private foldingHingePivot: THREE.Group;
  private inspectionFlapPivot: THREE.Group;
  private safetySwitchLed: THREE.Mesh;
  private winchCableMesh: THREE.Mesh;
  private winchAnchorWorld: THREE.Vector3;
  private foldLugLocal: THREE.Vector3;
  private safetyChainGroup: THREE.Group;

  private rotorSpinGroup: THREE.Group;
  private cardanSpinGroup: THREE.Group;
  private cardanGuardPivot: THREE.Group;
  private transmissionFanGroup: THREE.Group;
  private dischargePivotGroup: THREE.Group;
  private limitSwitchLeds: {
    closed: THREE.Mesh;
    partial: THREE.Mesh;
    open: THREE.Mesh;
  };

  private curExplode = 0;
  private curFoldingRad = 0;
  private curInspectionRad = 0;
  private curDischargeRad = 0;
  private curCardanGuardRad = 0;
  private curRpm = 0;
  private concreteLevel = 1;

  private selectedPartId: PartId | null = null;
  private hoveredPartId: PartId | null = null;
  private isolatedPartId: PartId | null = null;
  private flashPartId: PartId | null = null;
  private flashColorHex = 0x22c55e;
  private flashTimer = 0;

  private readonly tmpVecA = new THREE.Vector3();
  private readonly tmpVecB = new THREE.Vector3();
  private readonly upVec = new THREE.Vector3(0, 1, 0);

  public state: SimulationState = {
    running: false,
    interlockTripped: false,
    rpm: 0,
    foldingDeg: 0,
    inspectionOpen: false,
    dischargeDeg: 0,
    explodeRatio: 0,
    viewMode: 'solid',
    paintTheme: 'teka_modern',
    rotorCoverVisible: true,
    fluidCouplingVisible: true,
    couplingGuardVisible: true,
    separateUnitVisible: true,
    supportStandVisible: false,
    cardanGuardOpen: false,
    dischargeProtectorGhost: false,
    concreteBatchVisible: false
  };

  constructor() {
    this.mats = createMaterialPalette();

    const tankRes = buildTankAndWear(this.mats);
    const hoodRes = buildHoodAndSafety(this.mats);
    const rotorRes = buildRotorAndTools(this.mats);
    const driveRes = buildDriveSystem(this.mats);
    const disRes = buildDischargeAndHydraulics(this.mats);

    this.supportStandGroup = tankRes.supportStandGroup;
    this.rotorCoverMesh = rotorRes.rotorCoverMesh;
    this.fluidCouplingGroup = driveRes.fluidCouplingGroup;
    this.couplingSpinGroup = driveRes.couplingSpinGroup;
    this.couplingGuardGroup = driveRes.couplingGuardGroup;
    this.separateHydraulicGroup = disRes.separateHydraulicGroup;
    this.concreteBatchGroup = rotorRes.concreteBatchGroup;
    this.dischargeProtectorShells = disRes.dischargeProtectorShells;

    this.foldingSegmentGroup = hoodRes.foldingSegmentGroup;
    this.foldingHingePivot = hoodRes.foldingHingePivot;
    this.inspectionFlapPivot = hoodRes.inspectionFlapPivot;
    this.safetySwitchLed = hoodRes.safetySwitchLed;
    this.winchCableMesh = hoodRes.winchCableMesh;
    this.winchAnchorWorld = hoodRes.winchAnchorWorld;
    this.foldLugLocal = hoodRes.foldLugLocal;
    this.safetyChainGroup = hoodRes.safetyChainGroup;

    this.rotorSpinGroup = rotorRes.rotorSpinGroup;
    this.cardanSpinGroup = driveRes.cardanSpinGroup;
    this.cardanGuardPivot = driveRes.cardanGuardPivot;
    this.transmissionFanGroup = driveRes.transmissionFanGroup;
    this.dischargePivotGroup = disRes.dischargePivotGroup;
    this.limitSwitchLeds = disRes.limitSwitchLeds;

    this.registerPart('tank_frame', tankRes.tankFrameGroup);
    this.registerPart('wear_floor', tankRes.wearFloorGroup);
    this.registerPart('wear_walls', tankRes.wearWallsGroup);
    this.registerPart('hood_fixed', hoodRes.hoodFixedGroup);
    this.registerPart('folding_segment', hoodRes.foldingSegmentGroup);

    const inspGroup = this.findSubPart(hoodRes.foldingSegmentGroup, 'inspection_flap');
    if (inspGroup) this.partGroups.set('inspection_flap', inspGroup);

    this.registerPart('rotor_hub', rotorRes.rotorHubGroup);
    this.registerPart('mixing_arms', rotorRes.mixingArmsGroup);
    this.registerPart('mixing_paddles', rotorRes.mixingPaddlesGroup);
    this.registerPart('wall_scrapers', rotorRes.wallScrapersGroup);

    this.registerPart('drive_motor', driveRes.driveMotorGroup);
    this.registerPart('fluid_coupling', driveRes.fluidCouplingGroup);
    this.registerPart('cardan_shaft', driveRes.cardanShaftGroup);
    this.registerPart('transmission', driveRes.transmissionGroup);

    this.registerPart('discharge_slide', disRes.dischargeSlideGroup);
    this.registerPart('discharge_protector', disRes.dischargeProtectorGroup);
    this.registerPart('hydraulics_integrated', disRes.hydraulicsIntegratedGroup);
    this.registerPart('separate_hydraulic_unit', disRes.separateHydraulicGroup);

    this.root.add(
      tankRes.supportStandGroup,
      tankRes.tankFrameGroup,
      tankRes.wearFloorGroup,
      tankRes.wearWallsGroup,
      hoodRes.hoodFixedGroup,
      hoodRes.foldingSegmentGroup,
      rotorRes.rotorSpinGroup,
      driveRes.driveMotorGroup,
      driveRes.fluidCouplingGroup,
      driveRes.cardanShaftGroup,
      driveRes.transmissionGroup,
      disRes.dischargeSlideGroup,
      disRes.dischargeProtectorGroup,
      disRes.hydraulicsIntegratedGroup,
      disRes.separateHydraulicGroup
    );

    // Snapshot original materials and collect lightweight outer hull occluders for fast pin raycasts
    [tankRes.tankFrameGroup, hoodRes.hoodFixedGroup, hoodRes.foldingSegmentGroup, disRes.dischargeProtectorGroup].forEach(
      (grp) => {
        grp.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) this.occluderMeshes.push(o as THREE.Mesh);
        });
      }
    );

    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        this.originalMaterials.set(mesh, mesh.material);
      }
    });
  }

  private findSubPart(root: THREE.Object3D, partId: PartId): THREE.Object3D | null {
    let found: THREE.Object3D | null = null;
    root.traverse((obj) => {
      if (!found && obj.userData.partId === partId) {
        found = obj;
      }
    });
    return found;
  }

  private registerPart(id: PartId, group: THREE.Object3D): void {
    this.partGroups.set(id, group);
    const spec = MIXER_PARTS.find((p) => p.id === id);
    if (spec) {
      this.explodables.push({
        group,
        basePos: group.position.clone(),
        offset: new THREE.Vector3(...spec.explodeOffset)
      });
    }
  }

  public hasActiveAnimation(): boolean {
    if (this.state.running || this.curRpm > 0.05 || this.flashTimer > 0) return true;
    const eps = 0.002;
    if (Math.abs(this.curExplode - this.state.explodeRatio) > eps) return true;
    if (Math.abs(this.curFoldingRad - THREE.MathUtils.degToRad(this.state.foldingDeg)) > eps) return true;
    if (Math.abs(this.curInspectionRad - THREE.MathUtils.degToRad(this.state.inspectionOpen ? 105 : 0)) > eps) return true;
    if (Math.abs(this.curDischargeRad - THREE.MathUtils.degToRad(this.state.dischargeDeg)) > eps) return true;
    if (Math.abs(this.curCardanGuardRad - THREE.MathUtils.degToRad(this.state.cardanGuardOpen ? 95 : 0)) > eps) return true;
    if (this.state.concreteBatchVisible && this.state.dischargeDeg > 15 && this.concreteLevel > 0.09) return true;
    if (this.state.concreteBatchVisible && this.state.dischargeDeg <= 15 && this.concreteLevel < 0.99) return true;
    return false;
  }

  public setPaintTheme(theme: PaintTheme): void {
    this.state.paintTheme = theme;
    applyPaintTheme(this.mats, theme);
    this.highlightMaterials.clear();
    this.originalMaterials.forEach((mat) => {
      if (mat instanceof THREE.MeshStandardMaterial) {
        if (mat !== this.mats.bodyMain && mat !== this.mats.tekaOrange && mat !== this.mats.tekaGrey) {
          if (mat.bumpMap === this.mats.bodyMain.bumpMap) {
            if (Math.abs(mat.roughness - this.mats.bodyMain.roughness) < 0.01) {
              mat.color.copy(this.mats.bodyMain.color);
            } else if (Math.abs(mat.roughness - this.mats.tekaGrey.roughness) < 0.01) {
              mat.color.copy(this.mats.tekaGrey.color);
            } else if (Math.abs(mat.roughness - this.mats.tekaOrange.roughness) < 0.01) {
              mat.color.copy(this.mats.tekaOrange.color);
            }
          }
        }
      }
    });
    this.refreshMaterials();
  }

  public setSelectedPart(id: PartId | null): void {
    this.selectedPartId = id;
    this.refreshMaterials();
  }

  public setHoveredPart(id: PartId | null): void {
    if (this.hoveredPartId === id) return;
    this.hoveredPartId = id;
    this.refreshMaterials();
  }

  public setIsolatedPart(id: PartId | null): void {
    this.isolatedPartId = id;
    this.refreshMaterials();
  }

  public flashPart(id: PartId, correct: boolean): void {
    this.flashPartId = id;
    this.flashColorHex = correct ? 0x22c55e : 0xef4444;
    this.flashTimer = 1.3;
    this.refreshMaterials();
  }

  public setViewMode(mode: ViewMode): void {
    this.state.viewMode = mode;
    if (mode === 'open_hood') {
      this.state.foldingDeg = 65;
      this.state.rotorCoverVisible = false;
      this.enforceSafetyInterlock();
    } else if (mode === 'solid') {
      this.state.foldingDeg = 0;
      this.state.rotorCoverVisible = true;
    }
    this.refreshMaterials();
  }

  public enforceSafetyInterlock(): void {
    if (this.state.foldingDeg > 3) {
      if (this.state.running) {
        this.state.running = false;
        this.state.interlockTripped = true;
      }
    } else {
      this.state.interlockTripped = false;
    }
  }

  public toggleRunning(): boolean {
    if (this.state.foldingDeg > 3) {
      this.state.running = false;
      this.state.interlockTripped = true;
      return false;
    }
    this.state.interlockTripped = false;
    this.state.running = !this.state.running;
    return true;
  }

  public applyVisibilityToggles(): void {
    this.supportStandGroup.visible = this.state.supportStandVisible;
    this.rotorCoverMesh.visible = this.state.rotorCoverVisible;
    this.fluidCouplingGroup.visible = this.state.fluidCouplingVisible;
    this.couplingGuardGroup.visible = this.state.couplingGuardVisible;
    this.separateHydraulicGroup.visible = this.state.separateUnitVisible;
    this.concreteBatchGroup.visible = this.state.concreteBatchVisible;
    if (this.state.concreteBatchVisible && this.concreteLevel < 0.25) {
      this.concreteLevel = 1;
    }
    this.refreshMaterials();
  }

  private getEmissiveVariant(
    baseMat: THREE.Material,
    colorHex: number,
    intensity: number
  ): THREE.Material {
    if (!(baseMat instanceof THREE.MeshStandardMaterial)) return baseMat;
    let clone = this.highlightMaterials.get(baseMat);
    if (!clone) {
      clone = baseMat.clone();
      this.highlightMaterials.set(baseMat, clone);
    }
    clone.color.copy(baseMat.color);
    clone.emissive.setHex(colorHex);
    clone.emissiveIntensity = intensity;
    return clone;
  }

  public refreshMaterials(): void {
    const isXray = this.state.viewMode === 'xray';

    this.originalMaterials.forEach((origMat, mesh) => {
      if (
        mesh === this.safetySwitchLed ||
        mesh === this.limitSwitchLeds.closed ||
        mesh === this.limitSwitchLeds.partial ||
        mesh === this.limitSwitchLeds.open
      ) {
        return;
      }

      if (this.state.dischargeProtectorGhost && this.dischargeProtectorShells.includes(mesh)) {
        mesh.material = this.mats.xrayGhost;
        return;
      }

      const partId = mesh.userData.partId as PartId | undefined;
      const skipHighlight = Boolean(mesh.userData.skipSelectionHighlight);
      const isSelected = !skipHighlight && partId !== undefined && partId === this.selectedPartId;
      const isHovered = !skipHighlight && partId !== undefined && partId === this.hoveredPartId;
      const isFlashed =
        !skipHighlight && partId !== undefined && partId === this.flashPartId && this.flashTimer > 0;

      if (this.isolatedPartId && partId !== this.isolatedPartId) {
        mesh.material = this.mats.xrayGhost;
        return;
      }

      if (
        isXray &&
        (partId === 'tank_frame' ||
          partId === 'hood_fixed' ||
          partId === 'folding_segment' ||
          partId === 'discharge_protector')
      ) {
        mesh.material = this.mats.xrayGhost;
        return;
      }

      if (isFlashed && !Array.isArray(origMat)) {
        mesh.material = this.getEmissiveVariant(origMat, this.flashColorHex, 0.75);
        return;
      }

      if (isSelected && !Array.isArray(origMat)) {
        mesh.material = this.getEmissiveVariant(origMat, 0xea580c, 0.42);
        return;
      }

      if (isHovered && !Array.isArray(origMat)) {
        mesh.material = this.getEmissiveVariant(origMat, 0x38bdf8, 0.28);
        return;
      }

      mesh.material = origMat;
    });
  }

  public update(dt: number): boolean {
    const k = Math.min(1, dt * 8);
    let geometryMoved = false;

    const prevExplode = this.curExplode;
    this.curExplode = THREE.MathUtils.lerp(this.curExplode, this.state.explodeRatio, k);
    if (Math.abs(this.curExplode - prevExplode) > 0.0005) {
      for (const entry of this.explodables) {
        entry.group.position.copy(entry.basePos).addScaledVector(entry.offset, this.curExplode);
      }
      geometryMoved = true;
    }

    const targetFoldRad = THREE.MathUtils.degToRad(this.state.foldingDeg);
    const prevFold = this.curFoldingRad;
    this.curFoldingRad = THREE.MathUtils.lerp(this.curFoldingRad, targetFoldRad, k);
    this.foldingHingePivot.rotation.x = -this.curFoldingRad;
    if (Math.abs(this.curFoldingRad - prevFold) > 0.0005) geometryMoved = true;

    this.foldingHingePivot.updateMatrixWorld(true);
    this.tmpVecA.copy(this.foldLugLocal).applyMatrix4(this.foldingHingePivot.matrixWorld);
    this.foldingSegmentGroup.worldToLocal(this.tmpVecA);
    this.tmpVecB.copy(this.winchAnchorWorld);
    const cableDir = this.tmpVecA.clone().sub(this.tmpVecB);
    const cableLen = Math.max(0.05, cableDir.length());
    this.winchCableMesh.position.copy(this.tmpVecB).addScaledVector(cableDir, 0.5);
    this.winchCableMesh.scale.set(1, cableLen, 1);
    this.winchCableMesh.quaternion.setFromUnitVectors(this.upVec, cableDir.normalize());
    this.safetyChainGroup.visible = this.state.foldingDeg > 15;

    const targetInspRad = THREE.MathUtils.degToRad(this.state.inspectionOpen ? 105 : 0);
    const prevInsp = this.curInspectionRad;
    this.curInspectionRad = THREE.MathUtils.lerp(this.curInspectionRad, targetInspRad, k);
    this.inspectionFlapPivot.rotation.x = -this.curInspectionRad;
    if (Math.abs(this.curInspectionRad - prevInsp) > 0.0005) geometryMoved = true;

    const targetCardanRad = THREE.MathUtils.degToRad(this.state.cardanGuardOpen ? 95 : 0);
    const prevCardan = this.curCardanGuardRad;
    this.curCardanGuardRad = THREE.MathUtils.lerp(this.curCardanGuardRad, targetCardanRad, k);
    this.cardanGuardPivot.rotation.x = this.curCardanGuardRad;
    if (Math.abs(this.curCardanGuardRad - prevCardan) > 0.0005) geometryMoved = true;

    const targetDisRad = THREE.MathUtils.degToRad(this.state.dischargeDeg);
    const prevDis = this.curDischargeRad;
    this.curDischargeRad = THREE.MathUtils.lerp(this.curDischargeRad, targetDisRad, k);
    // Positive slider angle swings the flush lid outward around the wall-corner swivel pivot
    this.dischargePivotGroup.rotation.y = -this.curDischargeRad;
    if (Math.abs(this.curDischargeRad - prevDis) > 0.0005) geometryMoved = true;

    if (this.state.concreteBatchVisible) {
      if (this.state.dischargeDeg > 15) {
        this.concreteLevel = Math.max(0.08, this.concreteLevel - dt * 0.14);
      } else {
        this.concreteLevel = Math.min(1, this.concreteLevel + dt * 0.25);
      }
      this.concreteBatchGroup.scale.y = this.concreteLevel;
    }

    const closedActive = this.state.dischargeDeg <= 2;
    const partialActive = this.state.dischargeDeg >= 20 && this.state.dischargeDeg <= 68;
    const openActive = this.state.dischargeDeg >= 78;
    (this.limitSwitchLeds.closed.material as THREE.MeshStandardMaterial).emissiveIntensity =
      closedActive ? 2.0 : 0.15;
    (this.limitSwitchLeds.partial.material as THREE.MeshStandardMaterial).emissiveIntensity =
      partialActive ? 2.0 : 0.15;
    (this.limitSwitchLeds.open.material as THREE.MeshStandardMaterial).emissiveIntensity =
      openActive ? 2.2 : 0.15;

    const ledMat = this.safetySwitchLed.material as THREE.MeshStandardMaterial;
    if (this.state.foldingDeg > 3) {
      ledMat.color.setHex(0xef4444);
      ledMat.emissive.setHex(0xef4444);
    } else {
      ledMat.color.setHex(0x22c55e);
      ledMat.emissive.setHex(0x22c55e);
    }

    const targetRpm = this.state.running ? 22 : 0;
    this.curRpm = THREE.MathUtils.lerp(this.curRpm, targetRpm, dt * 3.5);
    this.state.rpm = this.curRpm;
    if (this.curRpm > 0.05) {
      const omega = (this.curRpm * Math.PI * 2) / 60;
      this.rotorSpinGroup.rotation.y -= omega * dt;
      this.couplingSpinGroup.rotation.x += omega * 14 * dt;
      this.cardanSpinGroup.rotation.x += omega * 14 * dt;
      this.transmissionFanGroup.rotation.x += omega * 14 * dt;
    }

    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) {
        this.flashTimer = 0;
        this.flashPartId = null;
        this.refreshMaterials();
      }
    }

    return geometryMoved;
  }
}
