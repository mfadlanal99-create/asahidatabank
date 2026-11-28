import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CalendarClock, ClipboardList, ShieldAlert, ShoppingCart, X } from "lucide-react";
import type { ActivityItem } from "../types";
import { formatActivityTitle, type Tab } from "../utils";

interface NotificationPanelProps {
  open: boolean;
  activity: ActivityItem[];
  onClose: () => void;
  onNavigate: (tab: Tab) => void;
}

const ENTITY_TO_TAB: Record<string, Tab> = {
  work_order: "work_orders",
  breakdown: "breakdowns",
  purchase_order: "purchase_orders",
  schedule: "schedules",
};

export function NotificationPanel({
  open,
  activity,
  onClose,
  onNavigate,
}: NotificationPanelProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const keyOf = (item: ActivityItem) => `${item.entity_type}-${item.id}`;
  const isUnread = (item: ActivityItem) =>
    !readIds.has(keyOf(item)) && item.status !== "completed" && item.status !== "received";

  const allItems = activity;
  const unreadItems = activity.filter(isUnread);
  const pmOpsItems = activity.filter(
    (i) => i.entity_type === "schedule" || i.entity_type === "work_order" || i.entity_type === "breakdown"
  );
  const orderItems = activity.filter((i) => i.entity_type === "purchase_order");

  const tabs = [
    { label: "All", items: allItems },
    { label: "Unread", items: unreadItems },
    { label: "PM & Ops", items: pmOpsItems },
    { label: "Orders", items: orderItems },
  ];

  const markAllRead = () => {
    setReadIds(new Set(activity.map(keyOf)));
  };

  const renderIcon = (type: string) => {
    if (type === "breakdown") return <AlertTriangle size={15} color="#E84D28" />;
    if (type === "schedule") return <CalendarClock size={15} color="#6366F1" />;
    if (type === "purchase_order") return <ShoppingCart size={15} color="#10B981" />;
    if (type === "permit") return <ShieldAlert size={15} color="#F59E0B" />;
    return <ClipboardList size={15} color="var(--text-primary)" />;
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="th-notif-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            className="th-notif-panel"
            aria-label="Notifications"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="th-notif-header">
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Notifications</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button className="gm-btn gm-btn-ghost gm-btn-sm" onClick={markAllRead}>
                  Mark all read
                </button>
                <button className="gm-btn gm-btn-ghost gm-btn-sm" onClick={onClose} aria-label="Close">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="th-notif-tabs">
              {tabs.map((t, idx) => (
                <button
                  key={t.label}
                  className={`th-notif-tab ${activeTab === idx ? "active" : ""}`}
                  onClick={() => setActiveTab(idx)}
                >
                  <span>{t.label}</span>
                  <span className="th-notif-count">{t.items.length}</span>
                </button>
              ))}
              <div
                className="th-notif-underline"
                style={{ transform: `translateX(${activeTab * 100}%)` }}
              />
            </div>

            <div className="th-notif-viewport">
              <div
                className="th-notif-track"
                style={{ transform: `translateX(-${activeTab * 25}%)` }}
              >
                {tabs.map((pane) => (
                  <div key={pane.label} className="th-notif-pane">
                    {pane.items.length > 0 && (
                      <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8 }}>
                        Today
                      </div>
                    )}
                    {pane.items.slice(0, 6).map((item) => (
                      <div
                        key={keyOf(item)}
                        className="th-notif-item"
                        onClick={() => {
                          setReadIds((prev) => new Set(prev).add(keyOf(item)));
                          onNavigate(ENTITY_TO_TAB[item.entity_type] ?? "dashboard");
                          onClose();
                        }}
                      >
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 10,
                            background: "var(--bg-tonal)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          {renderIcon(item.entity_type)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>
                            {formatActivityTitle(item.code, item.title)}
                          </div>
                          <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2, lineHeight: 1.4 }}>
                            {item.summary}
                          </div>
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                            {item.actor}
                          </div>
                        </div>
                        {isUnread(item) && (
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: "#E84D28",
                              flexShrink: 0,
                              marginTop: 6,
                            }}
                          />
                        )}
                      </div>
                    ))}

                    {pane.items.length > 6 && (
                      <>
                        <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--text-muted)", margin: "14px 0 8px" }}>
                          Earlier
                        </div>
                        {pane.items.slice(6).map((item) => (
                          <div
                            key={keyOf(item)}
                            className="th-notif-item"
                            onClick={() => {
                              onNavigate(ENTITY_TO_TAB[item.entity_type] ?? "dashboard");
                              onClose();
                            }}
                          >
                            <div
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: 10,
                                background: "var(--bg-tonal)",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                flexShrink: 0,
                              }}
                            >
                              {renderIcon(item.entity_type)}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>
                                {formatActivityTitle(item.code, item.title)}
                              </div>
                              <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>
                                {item.summary}
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}

                    {pane.items.length === 0 && (
                      <div style={{ padding: "32px 12px", textAlign: "center", color: "var(--text-muted)", fontSize: 13 }}>
                        No notifications in this category.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
