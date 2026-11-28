from collections import defaultdict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset, BreakdownLog, WorkOrder
from ..schemas import (
    AreaReliabilityOut,
    BadActorOut,
    ReliabilityAnalyticsOut,
    TelemetryChannelOut,
)

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


_TELEMETRY_PROFILES: dict[str, dict] = {
    "ASH-FUR-101": {
        "metric_name": "Crown Temperature",
        "unit": "°C",
        "current_value": 1568.0,
        "warning_limit": 1575.0,
        "critical_limit": 1590.0,
        "status": "normal",
        "history": [1559.2, 1560.8, 1562.4, 1563.1, 1564.0, 1564.9, 1565.8, 1566.2, 1566.5, 1567.2, 1567.6, 1568.0],
    },
    "ASH-TIN-102": {
        "metric_name": "VFD Output Current",
        "unit": "A",
        "current_value": 242.0,
        "warning_limit": 235.0,
        "critical_limit": 260.0,
        "status": "warning",
        "history": [205.0, 210.0, 214.0, 218.0, 221.0, 224.0, 229.0, 233.0, 236.0, 238.0, 240.0, 242.0],
    },
    "ASH-PMP-405": {
        "metric_name": "DE Bearing Vibration",
        "unit": "mm/s",
        "current_value": 11.2,
        "warning_limit": 4.5,
        "critical_limit": 7.1,
        "status": "critical",
        "history": [3.5, 3.9, 4.2, 4.8, 5.1, 5.9, 6.8, 7.6, 8.4, 9.2, 9.9, 11.2],
    },
    "ASH-CUT-301": {
        "metric_name": "Pneumatic Line Pressure",
        "unit": "bar",
        "current_value": 6.4,
        "warning_limit": 5.5,
        "critical_limit": 4.8,
        "status": "normal",
        "history": [6.6, 6.6, 6.5, 6.5, 6.5, 6.5, 6.4, 6.4, 6.5, 6.4, 6.4, 6.4],
    },
    "ASH-FUR-201": {
        "metric_name": "Combustion Fan Speed",
        "unit": "rpm",
        "current_value": 1482.0,
        "warning_limit": 1520.0,
        "critical_limit": 1560.0,
        "status": "normal",
        "history": [1476.0, 1478.0, 1479.0, 1480.0, 1481.0, 1480.0, 1482.0, 1481.0, 1483.0, 1482.0, 1481.0, 1482.0],
    },
    "ASH-AUT-501": {
        "metric_name": "Flue Gas Residual O2",
        "unit": "% O2",
        "current_value": 2.4,
        "warning_limit": 3.5,
        "critical_limit": 4.5,
        "status": "normal",
        "history": [2.2, 2.3, 2.3, 2.4, 2.5, 2.4, 2.3, 2.4, 2.5, 2.4, 2.4, 2.4],
    },
}


@router.get("/reliability", response_model=ReliabilityAnalyticsOut)
def get_reliability_analytics(db: Session = Depends(get_db)):
    """Return plant-area reliability breakdown, top bad-actor assets, and live telemetry channels."""
    assets = db.query(Asset).order_by(Asset.tag_code.asc()).all()
    breakdowns = db.query(BreakdownLog).all()
    work_orders = db.query(WorkOrder).all()

    asset_by_id = {a.id: a for a in assets}

    area_stats: dict[str, dict] = defaultdict(
        lambda: {
            "asset_count": 0,
            "downtime_hours": 0.0,
            "open_work_orders": 0,
            "maintenance_cost": 0.0,
        }
    )

    bd_hours_by_asset: dict[int, float] = defaultdict(float)
    bd_count_by_asset: dict[int, int] = defaultdict(int)
    open_bd_by_asset: dict[int, int] = defaultdict(int)

    for a in assets:
        area_stats[a.plant_area]["asset_count"] += 1

    for bd in breakdowns:
        bd_hours_by_asset[bd.asset_id] += float(bd.downtime_hours or 0.0)
        bd_count_by_asset[bd.asset_id] += 1
        if bd.status != "resolved":
            open_bd_by_asset[bd.asset_id] += 1
        asset = asset_by_id.get(bd.asset_id)
        if asset:
            area_stats[asset.plant_area]["downtime_hours"] += float(bd.downtime_hours or 0.0)

    for wo in work_orders:
        asset = asset_by_id.get(wo.asset_id)
        if asset:
            if wo.status not in ("completed", "cancelled"):
                area_stats[asset.plant_area]["open_work_orders"] += 1
            area_stats[asset.plant_area]["maintenance_cost"] += float(wo.actual_cost_usd or 0.0)

    area_breakdown = []
    for area, st in sorted(area_stats.items()):
        count = max(1, st["asset_count"])
        downtime = round(st["downtime_hours"], 2)
        availability = round(max(0.0, 100.0 - (downtime / (count * 168.0)) * 100.0), 1)
        area_breakdown.append(
            AreaReliabilityOut(
                plant_area=area,
                asset_count=st["asset_count"],
                downtime_hours=downtime,
                open_work_orders=st["open_work_orders"],
                maintenance_cost=round(st["maintenance_cost"], 2),
                availability_pct=availability,
            )
        )

    ranked_assets = sorted(
        assets,
        key=lambda a: (bd_hours_by_asset[a.id] + open_bd_by_asset[a.id] * 4.0, bd_count_by_asset[a.id]),
        reverse=True,
    )
    bad_actors = [
        BadActorOut(
            asset_id=a.id,
            tag_code=a.tag_code,
            name=a.name,
            plant_area=a.plant_area,
            downtime_hours=round(bd_hours_by_asset[a.id], 2),
            breakdown_count=bd_count_by_asset[a.id],
            status=a.status,
        )
        for a in ranked_assets[:3]
    ]

    telemetry: list[TelemetryChannelOut] = []
    for a in assets:
        profile = _TELEMETRY_PROFILES.get(a.tag_code)
        if profile:
            telemetry.append(
                TelemetryChannelOut(
                    asset_id=a.id,
                    tag_code=a.tag_code,
                    asset_name=a.name,
                    metric_name=profile["metric_name"],
                    unit=profile["unit"],
                    current_value=profile["current_value"],
                    warning_limit=profile["warning_limit"],
                    critical_limit=profile["critical_limit"],
                    status=profile["status"],
                    history=profile["history"],
                )
            )

    return ReliabilityAnalyticsOut(
        area_breakdown=area_breakdown,
        bad_actors=bad_actors,
        telemetry=telemetry,
    )
