from datetime import date, datetime, timezone
from fastapi.testclient import TestClient

from app.main import app


def test_health_and_dashboard():
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"

        summary = client.get("/api/dashboard/summary")
        assert summary.status_code == 200
        data = summary.json()
        assert data["total_assets"] >= 10
        assert data["total_documents"] >= 6
        assert data["total_schedules"] >= 6
        assert data["total_breakdowns"] >= 5
        assert data["open_work_orders"] >= 3
        assert data["low_stock_parts"] >= 3
        assert data["active_vendors"] >= 5
        assert data["total_maintenance_cost"] > 0
        assert 0.0 <= data["pm_compliance_pct"] <= 100.0


def test_asset_schedule_and_breakdown_flow():
    with TestClient(app) as client:
        tag = f"ASH-TST-{int(datetime.now(timezone.utc).timestamp())}"
        asset_res = client.post(
            "/api/assets",
            json={
                "tag_code": tag,
                "name": "Test Cullet Crusher",
                "plant_area": "Batch & Cullet",
                "production_line": "Line 2",
                "category": "Crusher",
                "criticality": "high",
                "status": "operational",
            },
        )
        assert asset_res.status_code == 201
        asset_id = asset_res.json()["id"]

        sched_res = client.post(
            "/api/schedules",
            json={
                "title": "Inspect Crusher Hammers",
                "maintenance_type": "PM",
                "frequency_days": 30,
                "asset_id": asset_id,
                "next_due_date": str(date.today()),
            },
        )
        assert sched_res.status_code == 201
        sched_id = sched_res.json()["id"]

        complete_res = client.post(f"/api/schedules/{sched_id}/complete")
        assert complete_res.status_code == 200
        assert complete_res.json()["status"] == "scheduled"

        bd_res = client.post(
            "/api/breakdowns",
            json={
                "incident_code": f"INC-{tag}",
                "asset_id": asset_id,
                "title": "Belt Slippage",
                "severity": "minor",
                "status": "open",
                "occurred_at": datetime.now(timezone.utc).isoformat(),
                "downtime_hours": 1.5,
            },
        )
        assert bd_res.status_code == 201
        bd_id = bd_res.json()["id"]

        # Cleanup created test records
        assert client.delete(f"/api/breakdowns/{bd_id}").status_code == 204
        assert client.delete(f"/api/schedules/{sched_id}").status_code == 204
        assert client.delete(f"/api/assets/{asset_id}").status_code == 204


def test_vendor_part_and_work_order_lifecycle():
    with TestClient(app) as client:
        ts = int(datetime.now(timezone.utc).timestamp() * 1000)

        # 1. Create Vendor
        v_res = client.post(
            "/api/vendors",
            json={
                "vendor_code": f"VND-TST-{ts}",
                "name": "PT Test Refractory Services",
                "category": "Refractory & Furnace",
                "specialty": "Hot Repair",
                "contact_person": "Andi",
                "email": "andi@test.co.id",
                "contract_status": "active",
                "sla_response_hours": 12,
                "rating": 4.8,
            },
        )
        assert v_res.status_code == 201
        vendor_id = v_res.json()["id"]

        # Duplicate vendor code -> 409
        dup_v = client.post(
            "/api/vendors",
            json={
                "vendor_code": f"VND-TST-{ts}",
                "name": "Dup",
                "category": "Refractory & Furnace",
            },
        )
        assert dup_v.status_code == 409

        # 2. Create SparePart & test stock adjust
        p_res = client.post(
            "/api/parts",
            json={
                "part_number": f"PRT-TST-{ts}",
                "name": "Test Ceramic Roller",
                "category": "Refractory",
                "vendor_id": vendor_id,
                "quantity_on_hand": 2,
                "reorder_point": 3,
                "unit": "pcs",
                "unit_cost_usd": 450.0,
            },
        )
        assert p_res.status_code == 201
        part_id = p_res.json()["id"]

        # Verify low_stock=true filter includes it
        low_res = client.get("/api/parts", params={"low_stock": True})
        assert low_res.status_code == 200
        assert any(p["id"] == part_id for p in low_res.json())

        # Restock +5 -> 7
        adj_up = client.post(
            f"/api/parts/{part_id}/adjust",
            json={"delta": 5, "reason": "PO-9912 received"},
        )
        assert adj_up.status_code == 200
        assert adj_up.json()["quantity_on_hand"] == 7

        # Issue -2 -> 5
        adj_down = client.post(
            f"/api/parts/{part_id}/adjust",
            json={"delta": -2, "reason": "Issued to Furnace line"},
        )
        assert adj_down.status_code == 200
        assert adj_down.json()["quantity_on_hand"] == 5

        # Over-issue -> 400
        adj_fail = client.post(
            f"/api/parts/{part_id}/adjust",
            json={"delta": -99, "reason": "Invalid"},
        )
        assert adj_fail.status_code == 400

        # 3. Create WorkOrder & complete it
        assets = client.get("/api/assets").json()
        asset_id = assets[0]["id"]

        wo_res = client.post(
            "/api/work-orders",
            json={
                "wo_number": f"WO-TST-{ts}",
                "title": "Test Roller Replacement",
                "work_type": "corrective",
                "priority": "high",
                "status": "open",
                "asset_id": asset_id,
                "vendor_id": vendor_id,
                "assigned_to": "Furnace Mechanical",
                "due_date": str(date.today()),
                "estimated_hours": 4.0,
                "estimated_cost_usd": 900.0,
            },
        )
        assert wo_res.status_code == 201
        wo_id = wo_res.json()["id"]

        comp_res = client.post(
            f"/api/work-orders/{wo_id}/complete",
            json={
                "actual_hours": 3.5,
                "actual_cost_usd": 850.0,
                "completion_notes": "Roller replaced and aligned.",
            },
        )
        assert comp_res.status_code == 200
        comp_data = comp_res.json()
        assert comp_data["status"] == "completed"
        assert comp_data["completed_at"] is not None
        assert comp_data["actual_cost_usd"] == 850.0

        # Cleanup
        assert client.delete(f"/api/work-orders/{wo_id}").status_code == 204
        assert client.delete(f"/api/parts/{part_id}").status_code == 204
        assert client.delete(f"/api/vendors/{vendor_id}").status_code == 204


def test_ai_maintenance_queries():
    with TestClient(app) as client:
        prompts = [
            ("Which PM schedules are overdue?", "overdue_pm"),
            ("Show open work orders", "open_work_orders"),
            ("Which spare parts are low on stock?", "low_stock_parts"),
            ("Are any critical assets down?", "down_critical_assets"),
            ("List active vendors and SLA", "vendors"),
            ("What is our current MTTR and breakdown status?", "mttr_breakdowns"),
            ("Furnace", "general_overview"),
        ]
        for query_text, expected_intent in prompts:
            res = client.post("/api/ai/query", json={"query": query_text})
            assert res.status_code == 200
            body = res.json()
            assert body["intent"] == expected_intent
            assert isinstance(body["answer"], str) and len(body["answer"]) > 10
            assert isinstance(body["metrics"], dict)
            assert isinstance(body["records"], list)
            assert len(body["records"]) >= 1


def test_purchase_order_receive_and_activity_and_csv_exports():
    with TestClient(app) as client:
        ts = int(datetime.now(timezone.utc).timestamp() * 1000)

        # Create a test vendor and part so stock increment doesn't mutate seeded parts
        v_res = client.post(
            "/api/vendors",
            json={
                "vendor_code": f"VND-PO-{ts}",
                "name": "PT PO Test Supplier",
                "category": "Spare Parts Supplier",
            },
        )
        assert v_res.status_code == 201
        vendor_id = v_res.json()["id"]

        p_res = client.post(
            "/api/parts",
            json={
                "part_number": f"PRT-PO-{ts}",
                "name": "Test Bearing for PO",
                "category": "Bearing",
                "vendor_id": vendor_id,
                "quantity_on_hand": 2,
                "reorder_point": 3,
                "unit_cost_usd": 120.0,
            },
        )
        assert p_res.status_code == 201
        part_id = p_res.json()["id"]

        # Create Purchase Order for qty 5 @ $120 = $600
        po_res = client.post(
            "/api/purchase-orders",
            json={
                "po_number": f"PO-TST-{ts}",
                "vendor_id": vendor_id,
                "part_id": part_id,
                "quantity": 5,
                "unit_cost": 120.0,
                "status": "ordered",
                "expected_date": str(date.today()),
                "notes": "Test PO",
            },
        )
        assert po_res.status_code == 201
        po_data = po_res.json()
        assert po_data["total_cost"] == 600.0
        po_id = po_data["id"]

        # Receive PO -> status becomes received and part stock becomes 2 + 5 = 7
        recv_res = client.post(f"/api/purchase-orders/{po_id}/receive")
        assert recv_res.status_code == 200
        assert recv_res.json()["status"] == "received"

        part_after = client.get(f"/api/parts/{part_id}").json()
        assert part_after["quantity_on_hand"] == 7

        # Receiving again must fail with 400
        recv_again = client.post(f"/api/purchase-orders/{po_id}/receive")
        assert recv_again.status_code == 400

        # Activity feed should include multiple entity types and our PO
        act_res = client.get("/api/activity", params={"limit": 30})
        assert act_res.status_code == 200
        act_items = act_res.json()
        assert len(act_items) >= 4
        assert any(item["code"] == f"PO-TST-{ts}" and item["entity_type"] == "purchase_order" for item in act_items)

        # CSV exports
        for endpoint, expected_col in [
            ("/api/export/assets", "tag_code"),
            ("/api/export/work-orders", "wo_number"),
            ("/api/export/parts", "part_number"),
            ("/api/export/breakdowns", "incident_code"),
        ]:
            csv_res = client.get(endpoint)
            assert csv_res.status_code == 200
            assert "text/csv" in csv_res.headers["content-type"]
            lines = csv_res.text.strip().splitlines()
            assert len(lines) >= 2
            assert expected_col in lines[0]

        # Cleanup
        assert client.delete(f"/api/purchase-orders/{po_id}").status_code == 204
        assert client.delete(f"/api/parts/{part_id}").status_code == 204
        assert client.delete(f"/api/vendors/{vendor_id}").status_code == 204


def test_safety_permits_and_reliability_analytics():
    with TestClient(app) as client:
        ts = int(datetime.now(timezone.utc).timestamp() * 1000)

        # Seeded permits exist
        permits_res = client.get("/api/permits")
        assert permits_res.status_code == 200
        assert len(permits_res.json()) >= 3

        assets = client.get("/api/assets").json()
        asset_id = assets[0]["id"]

        # Create permit
        create_res = client.post(
            "/api/permits",
            json={
                "permit_number": f"PTW-TST-{ts}",
                "permit_type": "Electrical LOTO",
                "asset_id": asset_id,
                "hazard_summary": "400V panel isolation",
                "isolation_points": "MCC-01 Breaker #2",
                "issued_to": "Test Tech",
                "approved_by": "HSE Lead",
            },
        )
        assert create_res.status_code == 201
        permit_id = create_res.json()["id"]
        assert create_res.json()["status"] == "active"

        # Clear LOTO
        clear_res = client.post(f"/api/permits/{permit_id}/clear")
        assert clear_res.status_code == 200
        assert clear_res.json()["status"] == "cleared"
        assert clear_res.json()["cleared_at"] is not None

        # Double clear -> 400
        assert client.post(f"/api/permits/{permit_id}/clear").status_code == 400

        # Cleanup permit
        assert client.delete(f"/api/permits/{permit_id}").status_code == 204

        # Reliability analytics
        rel_res = client.get("/api/analytics/reliability")
        assert rel_res.status_code == 200
        rel = rel_res.json()
        assert len(rel["area_breakdown"]) >= 4
        assert len(rel["bad_actors"]) == 3
        assert len(rel["telemetry"]) == 6
        assert any(t["status"] == "critical" for t in rel["telemetry"])
        assert all(len(t["history"]) == 12 for t in rel["telemetry"])


def test_auth_login_and_me():
    with TestClient(app) as client:
        # Missing/invalid token -> 401
        assert client.get("/api/auth/me").status_code == 401
        assert client.get("/api/auth/me", headers={"Authorization": "Bearer invalid.token"}).status_code == 401

        # Invalid password -> 401
        bad_res = client.post("/api/auth/login", json={"username": "admin", "password": "wrong"})
        assert bad_res.status_code == 401

        # Valid login for all 3 seeded users
        for username, password, expected_name in [
            ("admin", "asahimas2026", "Asahimas Engineering"),
            ("operator", "shift2026", "Budi Santoso"),
            ("manager", "plant2026", "Siti Rahma"),
        ]:
            login_res = client.post("/api/auth/login", json={"username": username, "password": password})
            assert login_res.status_code == 200
            body = login_res.json()
            assert body["token_type"] == "bearer"
            assert body["user"]["username"] == username
            assert body["user"]["full_name"] == expected_name
            token = body["access_token"]

            me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
            assert me_res.status_code == 200
            assert me_res.json()["username"] == username
            assert me_res.json()["full_name"] == expected_name


def test_system_backup_status_and_trigger():
    with TestClient(app) as client:
        status_res = client.get("/api/system/backup-status")
        assert status_res.status_code == 200
        s_data = status_res.json()
        assert s_data["db_engine"] in ("sqlite", "postgresql")
        assert isinstance(s_data["backup_count"], int)

        trigger_res = client.post("/api/system/backup")
        assert trigger_res.status_code == 200
        t_data = trigger_res.json()
        assert t_data["status"] == "ok"
        assert t_data["backup"]["filename"].startswith("asahi_backup_")
        assert t_data["backup"]["filename"].endswith(".zip")
        assert t_data["backup"]["size_bytes"] > 0

        after_res = client.get("/api/system/backup-status")
        assert after_res.status_code == 200
        assert after_res.json()["backup_count"] >= 1
        assert after_res.json()["latest_backup"]["filename"] == t_data["backup"]["filename"]


def test_shift_handover_lifecycle():
    with TestClient(app) as client:
        # Seeded handovers exist
        list_res = client.get("/api/handovers")
        assert list_res.status_code == 200
        assert len(list_res.json()) >= 3

        # Create handover
        create_res = client.post(
            "/api/handovers",
            json={
                "shift_code": "Shift A",
                "plant_area": "Cold End & Cutting",
                "outgoing_lead": "Test Outgoing",
                "summary": "Cutting bridge calibration completed.",
                "critical_alerts": "None",
                "standby_equipment": "Stacker #2 ready",
            },
        )
        assert create_res.status_code == 201
        ho_id = create_res.json()["id"]
        assert create_res.json()["status"] == "pending_ack"

        # Acknowledge handover
        ack_res = client.post(
            f"/api/handovers/{ho_id}/acknowledge",
            json={"incoming_lead": "Test Incoming"},
        )
        assert ack_res.status_code == 200
        ack_data = ack_res.json()
        assert ack_data["status"] == "acknowledged"
        assert ack_data["incoming_lead"] == "Test Incoming"
        assert ack_data["acknowledged_at"] is not None

        # Double acknowledge -> 400
        assert client.post(f"/api/handovers/{ho_id}/acknowledge").status_code == 400

        # Cleanup handover
        assert client.delete(f"/api/handovers/{ho_id}").status_code == 204

        # Verify inline document preview header
        docs = client.get("/api/documents").json()
        assert len(docs) >= 1
        dl_res = client.get(f"/api/documents/{docs[0]['id']}/download", params={"inline": 1})
        assert dl_res.status_code == 200
        assert dl_res.headers.get("content-disposition", "").startswith("inline;")
