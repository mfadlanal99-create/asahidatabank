import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

export type DimensionGroup = 'key' | 'length' | 'width' | 'height' | 'parts' | 'all';
export type DimensionLevel = 'general' | 'detail';

interface DimItem {
  groups: Exclude<DimensionGroup, 'all'>[];
  level: DimensionLevel;
  groupObj: THREE.Group;
  labelObj: CSS2DObject;
  labelEl: HTMLDivElement;
}

const DIM_MAIN_COLOR = 0x38bdf8; // Crisp CAD ice-cyan
const DIM_EXT_COLOR = 0xbae6fd; // Thin sky-white extension lines
const DIM_CALLOUT_COLOR = 0xe0f2fe; // Subtle leader lines

/**
 * Clean SolidWorks / AutoCAD style Dimension Overlay matching
 * PT Asahimas / Shanghai Precision AS BUILT Drawing SP81515010 (Scale 1:30, mm).
 * Uses depthTest: true and outer datum planes so lines never bleed through the machine.
 */
export class ShuttleDimensions {
  public readonly conveyorGroup = new THREE.Group();
  public readonly worldGroup = new THREE.Group();

  private readonly items: DimItem[] = [];
  private readonly arrowGeo: THREE.ConeGeometry;
  private readonly arrowMat: THREE.MeshBasicMaterial;
  private readonly dotGeo: THREE.SphereGeometry;
  private readonly dotMat: THREE.MeshBasicMaterial;
  private readonly mainLineMat: THREE.LineBasicMaterial;
  private readonly extLineMat: THREE.LineBasicMaterial;
  private readonly leaderLineMat: THREE.LineBasicMaterial;

  private visible = false;
  private activeGroup: DimensionGroup = 'key';
  private activeLevel: DimensionLevel = 'general';

  constructor() {
    this.conveyorGroup.name = 'ShuttleDimensionsConveyor';
    this.worldGroup.name = 'ShuttleDimensionsWorld';

    this.arrowGeo = new THREE.ConeGeometry(0.015, 0.085, 6);
    this.arrowMat = new THREE.MeshBasicMaterial({
      color: DIM_MAIN_COLOR,
      depthTest: true,
      transparent: true,
      opacity: 0.94
    });
    this.dotGeo = new THREE.SphereGeometry(0.016, 8, 8);
    this.dotMat = new THREE.MeshBasicMaterial({
      color: DIM_CALLOUT_COLOR,
      depthTest: true,
      transparent: true,
      opacity: 0.95
    });
    this.mainLineMat = new THREE.LineBasicMaterial({
      color: DIM_MAIN_COLOR,
      depthTest: true,
      transparent: true,
      opacity: 0.92
    });
    this.extLineMat = new THREE.LineBasicMaterial({
      color: DIM_EXT_COLOR,
      depthTest: true,
      transparent: true,
      opacity: 0.42
    });
    this.leaderLineMat = new THREE.LineBasicMaterial({
      color: DIM_CALLOUT_COLOR,
      depthTest: true,
      transparent: true,
      opacity: 0.72
    });

    this.buildDimensions();
    this.applyVisibility();
  }

  private pushLine(buf: number[], a: THREE.Vector3, b: THREE.Vector3): void {
    buf.push(a.x, a.y, a.z, b.x, b.y, b.z);
  }

  private makeLineMesh(positions: number[], mat: THREE.LineBasicMaterial): THREE.LineSegments | null {
    if (positions.length === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const lines = new THREE.LineSegments(geo, mat);
    lines.renderOrder = 10;
    return lines;
  }

  private addArrow(parent: THREE.Group, tip: THREE.Vector3, dir: THREE.Vector3): void {
    const unit = dir.clone().normalize();
    const cone = new THREE.Mesh(this.arrowGeo, this.arrowMat);
    cone.position.copy(tip).addScaledVector(unit, -0.0425);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
    cone.renderOrder = 11;
    parent.add(cone);
  }

  private makeLabel(
    parent: THREE.Group,
    pos: THREE.Vector3,
    value: string,
    sub?: string,
    major = false,
    level: DimensionLevel = 'general'
  ): { obj: CSS2DObject; el: HTMLDivElement } {
    const el = document.createElement('div');
    const classes = ['cad-dim-tag'];
    if (major) classes.push('cad-dim-major');
    if (level === 'detail') classes.push('cad-dim-detail');
    el.className = classes.join(' ');
    el.style.pointerEvents = 'none';
    const valSpan = document.createElement('span');
    valSpan.textContent = value;
    el.appendChild(valSpan);
    if (sub) {
      const subSpan = document.createElement('span');
      subSpan.className = 'cad-dim-sub';
      subSpan.textContent = sub;
      el.appendChild(subSpan);
    }
    const obj = new CSS2DObject(el);
    obj.position.copy(pos);
    parent.add(obj);
    return { obj, el };
  }

  private addLinearDim(
    target: 'conveyor' | 'world',
    groups: Exclude<DimensionGroup, 'all'>[],
    p1: [number, number, number],
    p2: [number, number, number],
    d1Coord: [number, number, number],
    d2Coord: [number, number, number],
    value: string,
    sub?: string,
    major = false,
    labelPos?: [number, number, number],
    level: DimensionLevel = 'general'
  ): void {
    const parent = target === 'conveyor' ? this.conveyorGroup : this.worldGroup;
    const grp = new THREE.Group();
    const mainPos: number[] = [];
    const extPos: number[] = [];

    const a = new THREE.Vector3(...p1);
    const b = new THREE.Vector3(...p2);
    const d1 = new THREE.Vector3(...d1Coord);
    const d2 = new THREE.Vector3(...d2Coord);

    // Thin solid extension lines with crisp gap & small overshoot (ISO/JIS style)
    const addExt = (src: THREE.Vector3, dst: THREE.Vector3) => {
      const v = dst.clone().sub(src);
      const len = v.length();
      if (len < 0.03) return;
      const u = v.divideScalar(len);
      const start = src.clone().addScaledVector(u, Math.min(0.03, len * 0.2));
      const end = dst.clone().addScaledVector(u, 0.055);
      this.pushLine(extPos, start, end);
    };
    addExt(a, d1);
    addExt(b, d2);

    this.pushLine(mainPos, d1, d2);

    const dir = d2.clone().sub(d1);
    if (dir.length() > 0.22) {
      this.addArrow(grp, d1, dir.clone().negate());
      this.addArrow(grp, d2, dir);
    } else {
      // Architectural 45° / perpendicular tick for short spans (e.g., 90 mm rail height)
      const tick = new THREE.Vector3(0.035, 0, 0.02);
      this.pushLine(mainPos, d1.clone().sub(tick), d1.clone().add(tick));
      this.pushLine(mainPos, d2.clone().sub(tick), d2.clone().add(tick));
    }

    const mLines = this.makeLineMesh(mainPos, this.mainLineMat);
    const eLines = this.makeLineMesh(extPos, this.extLineMat);
    if (eLines) grp.add(eLines);
    if (mLines) grp.add(mLines);

    const mid = labelPos ? new THREE.Vector3(...labelPos) : d1.clone().add(d2).multiplyScalar(0.5);
    const { obj, el } = this.makeLabel(grp, mid, value, sub, major, level);

    parent.add(grp);
    this.items.push({ groups, level, groupObj: grp, labelObj: obj, labelEl: el });
  }

  private addCallout(
    groups: Exclude<DimensionGroup, 'all'>[],
    anchor: [number, number, number],
    elbow: [number, number, number],
    value: string,
    sub?: string,
    level: DimensionLevel = 'general'
  ): void {
    const grp = new THREE.Group();
    const leadPos: number[] = [];

    const a = new THREE.Vector3(...anchor);
    const e = new THREE.Vector3(...elbow);
    const dirSign = e.x >= a.x ? 1 : -1;
    const tail = new THREE.Vector3(e.x + dirSign * 0.2, e.y, e.z);

    this.pushLine(leadPos, a, e);
    this.pushLine(leadPos, e, tail);

    const dot = new THREE.Mesh(this.dotGeo, this.dotMat);
    dot.position.copy(a);
    dot.renderOrder = 11;
    grp.add(dot);

    const lLines = this.makeLineMesh(leadPos, this.leaderLineMat);
    if (lLines) grp.add(lLines);

    const labelAt = tail.clone().add(new THREE.Vector3(dirSign * 0.04, 0, 0));
    const { obj, el } = this.makeLabel(grp, labelAt, value, sub, false, level);

    this.conveyorGroup.add(grp);
    this.items.push({ groups, level, groupObj: grp, labelObj: obj, labelEl: el });
  }

  private buildDimensions(): void {
    // ==================================================================
    // LENGTH (X-AXIS) — Clean outer floor datum plane (y = 0.025) & overhead
    // ==================================================================
    // 1. Wheelbase: 4000 mm (inner floor tier)
    this.addLinearDim(
      'conveyor', ['length'],
      [-2.0, 0.09, 0.74], [2.0, 0.09, 0.74],
      [-2.0, 0.025, 1.06], [2.0, 0.025, 1.06],
      '4000', 'WB', false, [0.9, 0.025, 1.06]
    );
    // 2. Pulley Center-to-Center: 6000 mm (middle floor tier)
    this.addLinearDim(
      'conveyor', ['key', 'length'],
      [-3.0, 0.69, 0.54], [3.0, 0.69, 0.54],
      [-3.0, 0.025, 1.24], [3.0, 0.025, 1.24],
      '6000', 'C-C', true, [-0.9, 0.025, 1.24]
    );
    // 3. Total Frame Span: 6300 mm (outer floor tier)
    this.addLinearDim(
      'conveyor', ['key', 'length'],
      [-3.15, 0.69, 0.575], [3.15, 0.69, 0.575],
      [-3.15, 0.025, 1.58], [3.15, 0.025, 1.58],
      '6300', 'Total', true, [-0.25, 0.025, 1.58]
    );
    // 4. Skirtboard Length: 4300 mm (clean overhead datum)
    this.addLinearDim(
      'conveyor', ['key', 'length'],
      [-2.15, 1.183, 0.345], [2.15, 1.183, 0.345],
      [-2.15, 1.62, 0.345], [2.15, 1.62, 0.345],
      '4300', 'Skirt', false, [-1.15, 1.62, 0.345]
    );
    // 5. Return Roller Pitch: 2100 mm
    this.addLinearDim(
      'conveyor', ['length'],
      [-2.2, 0.405, 0.54], [-0.1, 0.405, 0.54],
      [-2.2, 0.24, 0.88], [-0.1, 0.24, 0.88],
      '2100', 'Ret'
    );
    // 6. Carrying Idler Pitch: 600 mm
    this.addLinearDim(
      'conveyor', ['length'],
      [-1.2, 0.96, 0.44], [-0.6, 0.96, 0.44],
      [-1.2, 1.24, 0.58], [-0.6, 1.24, 0.58],
      '600', 'Pitch'
    );

    // ==================================================================
    // WIDTH (Z-AXIS) — Outer tail, head & overhead stations
    // ==================================================================
    // 7. Rail Gauge: 1480 mm (world-space, stationary on rails)
    this.addLinearDim(
      'world', ['key', 'width'],
      [4.05, 0.09, -0.74], [4.05, 0.09, 0.74],
      [4.22, 0.09, -0.74], [4.22, 0.09, 0.74],
      '1480', 'Gauge', true
    );
    // 8. Frame Width: 1150 mm
    this.addLinearDim(
      'conveyor', ['width'],
      [3.15, 0.56, -0.575], [3.15, 0.56, 0.575],
      [3.68, 0.52, -0.575], [3.68, 0.52, 0.575],
      '1150', 'Frame'
    );
    // 9. Pulley Face Width: 950 mm
    this.addLinearDim(
      'conveyor', ['width'],
      [3.0, 0.89, -0.475], [3.0, 0.89, 0.475],
      [3.0, 1.20, -0.475], [3.0, 1.20, 0.475],
      '950', 'Pulley'
    );
    // 10. Belt Width: B 800
    this.addLinearDim(
      'conveyor', ['key', 'width'],
      [-2.6, 0.89, -0.4], [-2.6, 0.89, 0.4],
      [-2.6, 1.24, -0.4], [-2.6, 1.24, 0.4],
      'B 800', undefined, true
    );
    // 11. Skirtboard Top Width: 690 mm
    this.addLinearDim(
      'conveyor', ['width'],
      [1.45, 1.183, -0.345], [1.45, 1.183, 0.345],
      [1.45, 1.48, -0.345], [1.45, 1.48, 0.345],
      '690', 'Skirt'
    );
    // 12. SEW Motor Overhang: 981 mm
    this.addLinearDim(
      'conveyor', ['width'],
      [-3.0, 0.69, 0], [-3.0, 0.69, -0.981],
      [-3.68, 0.69, 0], [-3.68, 0.69, -0.981],
      '981', 'Motor'
    );

    // ==================================================================
    // HEIGHT (Y-AXIS) — Outer flanks only (zero overlap with chassis)
    // ==================================================================
    // 13. Total Height to Cable Mast Top: 1945 mm (-Z motor side)
    this.addLinearDim(
      'conveyor', ['key', 'height'],
      [-1.72, 0, -0.575], [-1.72, 1.945, -0.575],
      [-1.72, 0, -1.18], [-1.72, 1.945, -1.18],
      '1945', 'H', true
    );
    // 14. Mast Top Arm: 250 mm
    this.addLinearDim(
      'conveyor', ['height'],
      [-1.72, 1.945, -0.575], [-1.72, 1.945, -0.825],
      [-1.72, 2.08, -0.575], [-1.72, 2.08, -0.825],
      '250', 'Arm'
    );
    // 15. Skirtboard Top Height: 1183 mm
    this.addLinearDim(
      'conveyor', ['height'],
      [1.85, 0, 0.345], [1.85, 1.183, 0.345],
      [1.85, 0, 0.96], [1.85, 1.183, 0.96],
      '1183', 'Skirt'
    );
    // 16. Belt Top / Pulley Crown Height: 890 mm (head outer flank)
    this.addLinearDim(
      'conveyor', ['key', 'height'],
      [-3.0, 0, 0.475], [-3.0, 0.89, 0.475],
      [-3.78, 0, 0.58], [-3.78, 0.89, 0.58],
      '890', 'Crown', false
    );
    // 17. Pulley Centerline from Floor: 690 mm
    this.addLinearDim(
      'conveyor', ['height'],
      [-3.0, 0, 0.54], [-3.0, 0.69, 0.54],
      [-3.42, 0, 0.98], [-3.42, 0.69, 0.98],
      '690', 'CL'
    );
    // 18. Pulley CL above Rail Top: 600 mm (tail outer flank)
    this.addLinearDim(
      'conveyor', ['height'],
      [3.0, 0.09, 0.54], [3.0, 0.69, 0.54],
      [3.68, 0.09, 0.68], [3.68, 0.69, 0.68],
      '600', 'CL-Rail'
    );
    // 19. Vignoles Rail Height: 90 mm (world-space)
    this.addLinearDim(
      'world', ['height'],
      [-4.2, 0, 0.74], [-4.2, 0.09, 0.74],
      [-4.2, 0, 1.02], [-4.2, 0.09, 1.02],
      '90', 'Rail', false, [-4.2, 0.19, 1.02]
    );

    // ==================================================================
    // COMPONENT CALLOUTS (SP81515010 Roller & Pulley Table)
    // ==================================================================
    this.addCallout(['parts'], [-3.0, 0.86, 0.22], [-3.52, 1.40, 0.36], 'Ø400', 'Head');
    this.addCallout(['parts'], [3.0, 0.86, -0.22], [3.54, 1.42, -0.36], 'Ø400', 'Tail');
    this.addCallout(['parts'], [-2.0, 0.33, 0.74], [-2.55, 0.50, 1.12], 'Ø240', 'Wheel');
    this.addCallout(['parts'], [-0.9, 0.96, 0.29], [-1.35, 1.38, 0.72], 'Ø89×315', 'Idler');
    this.addCallout(['parts'], [2.0, 0.41, 0.46], [2.48, 0.22, 1.04], 'Ø108×950', 'Return');

    // ==================================================================
    // DETAIL DIMENSIONS — Complete SP81515010 PDF Drawing Coverage
    // ==================================================================
    // Length detail chain (frame overhangs, idler end span, return spans, rail bay)
    this.addLinearDim(
      'conveyor', ['length'],
      [-3.15, 1.183, 0.345], [-2.15, 1.183, 0.345],
      [-3.15, 1.62, 0.345], [-2.15, 1.62, 0.345],
      '1000', 'Head', false, [-2.65, 1.62, 0.345], 'detail'
    );
    this.addLinearDim(
      'conveyor', ['length'],
      [2.15, 1.183, 0.345], [3.15, 1.183, 0.345],
      [2.15, 1.62, 0.345], [3.15, 1.62, 0.345],
      '1000', 'Tail', false, [2.65, 1.62, 0.345], 'detail'
    );
    this.addLinearDim(
      'conveyor', ['length'],
      [2.7, 0.96, 0.44], [3.0, 0.96, 0.44],
      [2.7, 1.24, 0.58], [3.0, 1.24, 0.58],
      '300', 'End', false, [2.85, 1.32, 0.58], 'detail'
    );
    this.addLinearDim(
      'conveyor', ['length'],
      [-3.0, 0.405, 0.54], [-2.2, 0.405, 0.54],
      [-3.0, 0.24, 0.88], [-2.2, 0.24, 0.88],
      '800', 'Ret-H', false, [-2.6, 0.24, 0.88], 'detail'
    );
    this.addLinearDim(
      'conveyor', ['length'],
      [2.0, 0.405, 0.54], [3.0, 0.405, 0.54],
      [2.0, 0.24, 0.88], [3.0, 0.24, 0.88],
      '1000', 'Ret-T', false, [2.5, 0.24, 0.88], 'detail'
    );
    // Rail travel bay chain (world-space floor tier, z = 1.92)
    this.addLinearDim(
      'world', ['length'],
      [-3.95, 0.09, 0.74], [-2.7, 0.09, 0.74],
      [-3.95, 0.025, 1.92], [-2.7, 0.025, 1.92],
      '1250', 'Bay-H', false, [-3.32, 0.025, 1.92], 'detail'
    );
    this.addLinearDim(
      'world', ['length'],
      [-2.7, 0.09, 0.74], [2.7, 0.09, 0.74],
      [-2.7, 0.025, 1.92], [2.7, 0.025, 1.92],
      '5400', 'Rail Bay', false, [1.15, 0.025, 1.92], 'detail'
    );
    this.addLinearDim(
      'world', ['length'],
      [2.7, 0.09, 0.74], [4.0, 0.09, 0.74],
      [2.7, 0.025, 1.92], [4.0, 0.025, 1.92],
      '1300', 'Bay-T', false, [3.35, 0.025, 1.92], 'detail'
    );

    // Width detail (pedestal gauge & non-motor half-gauge)
    this.addLinearDim(
      'conveyor', ['key', 'width'],
      [2.0, 0.28, -0.535], [2.0, 0.28, 0.535],
      [2.0, 0.28, -0.535], [2.0, 0.28, 0.535],
      '1070', 'Pedestal', false, [2.0, 0.28, 0.0], 'detail'
    );
    this.addLinearDim(
      'conveyor', ['width'],
      [-3.0, 0.69, 0], [-3.0, 0.69, 0.74],
      [-3.68, 0.69, 0], [-3.68, 0.69, 0.74],
      '740', 'Half-G', false, [-3.68, 0.69, 0.37], 'detail'
    );

    // Height detail (lower frame clearance & cross-section reference height)
    this.addLinearDim(
      'conveyor', ['key', 'height'],
      [3.15, 0, -0.575], [3.15, 0.39, -0.575],
      [3.35, 0, -0.78], [3.35, 0.39, -0.78],
      '390', 'Lower', false, [3.35, 0.20, -0.78], 'detail'
    );
    this.addLinearDim(
      'conveyor', ['height'],
      [1.85, 0, -0.575], [1.85, 0.80, -0.575],
      [1.85, 0, -0.96], [1.85, 0.80, -0.96],
      '800', 'Deck', false, [1.85, 0.42, -0.96], 'detail'
    );

    // Roller Table detail callouts (Turnabout Drum & Small Guide Rollers)
    this.addCallout(['parts'], [-2.2, 0.42, -0.45], [-2.58, 0.22, -1.06], 'Ø133×950', 'Turnabout', 'detail');
    this.addCallout(['parts'], [-2.26, 0.94, 0.44], [-2.58, 1.38, 0.88], 'Ø38×130', 'Guide ×4', 'detail');
  }

  private applyVisibility(): void {
    this.conveyorGroup.visible = this.visible;
    this.worldGroup.visible = this.visible;
    for (const item of this.items) {
      const levelMatch = this.activeLevel === 'detail' || item.level === 'general';
      const groupMatch = this.activeGroup === 'all' || item.groups.includes(this.activeGroup);
      const match = this.visible && levelMatch && groupMatch;
      item.groupObj.visible = match;
      item.labelObj.visible = match;
      item.labelEl.style.display = match ? '' : 'none';
    }
  }

  public isVisible(): boolean {
    return this.visible;
  }

  public setVisible(visible: boolean): void {
    this.visible = visible;
    this.applyVisibility();
  }

  public getGroup(): DimensionGroup {
    return this.activeGroup;
  }

  public setGroup(group: DimensionGroup): void {
    this.activeGroup = group;
    this.applyVisibility();
  }

  public getLevel(): DimensionLevel {
    return this.activeLevel;
  }

  public setLevel(level: DimensionLevel): void {
    this.activeLevel = level;
    this.applyVisibility();
  }
}
