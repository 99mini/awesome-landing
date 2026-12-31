import {
  type ActivityFeedItem,
  AdminNav,
  AdminShell,
  CommandMenu,
  ShortcutHelp,
  navigationCommands,
  type AdminCommand,
  type AdminNavSection,
} from "@99mini/admin-ui";
import { ToastStack, type Toast } from "@99mini/interactions";
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { NAV_ICONS } from "./nav-icons";
import { hashPath } from "./url-state";
import * as css from "./app.css";
import {
  DEMO_NOW,
  ORDERS,
  count,
  initialActivity,
  toCsv,
  type Order,
  type OrderStatus,
} from "./data";
import { ThemeToggle } from "./theme-toggle";
import { DEFAULT_SETTINGS, type StoreSettings } from "./settings-data";
import { OverviewView } from "./views/overview";

// 첫 화면(개요)이 아닌 화면은 처음 열 때 받는다 — 첫 로드 번들 예산(check:bundle)
const OrdersView = lazy(() => import("./views/orders").then((m) => ({ default: m.OrdersView })));
const CalendarView = lazy(() =>
  import("./views/calendar-view").then((m) => ({ default: m.CalendarView })),
);
const ApprovalsView = lazy(() =>
  import("./views/approvals").then((m) => ({ default: m.ApprovalsView })),
);
const SettingsView = lazy(() =>
  import("./views/settings").then((m) => ({ default: m.SettingsView })),
);

const VIEWS = ["overview", "orders", "calendar", "approvals", "settings"] as const;
type View = (typeof VIEWS)[number];

const isView = (value: string): value is View => (VIEWS as readonly string[]).includes(value);

/** 화면은 # 주소로 — 어느 하위 경로(GitHub Pages)에 놓여도 새로고침하면 같은 화면 */
function read(): View {
  const path = hashPath(window.location.hash);
  return isView(path) ? path : "overview";
}

/**
 * 지금 화면과, 주소가 바깥에서 바뀐 횟수(뒤로 가기·직접 입력) — 화면은 그 값을 key 로 받아 주소를 다시 읽는다.
 * 화면이 스스로 고치는 쿼리는 replaceState 라 hashchange 가 나지 않는다.
 */
function useView(): [View, (view: View) => void, number] {
  const [view, setView] = useState<View>(read);
  const [visit, setVisit] = useState(0);
  useEffect(() => {
    const sync = () => {
      setView(read());
      setVisit((n) => n + 1);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  // 다른 화면으로 가면 쿼리는 버린다
  const go = (next: View) => {
    if (window.location.hash !== `#${next}`) window.location.hash = next;
    setView(next);
  };
  return [view, go, visit];
}

function download(rows: readonly Order[]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "orders-december.csv";
  link.click();
  URL.revokeObjectURL(url);
}

// 사이드바 접힘은 보는 사람마다 — 막힌 저장소(사생활 창 등)에서도 그냥 펼친 채로 동작한다
const RAIL_KEY = "admin-demo-sidebar";
function readRail() {
  try {
    return localStorage.getItem(RAIL_KEY) === "collapsed";
  } catch {
    return false;
  }
}

export function App() {
  const [railed, setRailed] = useState(readRail);
  const rail = (next: boolean) => {
    setRailed(next);
    try {
      if (next) localStorage.setItem(RAIL_KEY, "collapsed");
      else localStorage.removeItem(RAIL_KEY);
    } catch {
      // 저장하지 못해도 이번 방문 동안은 접혀 있다
    }
  };
  const [view, go, visit] = useView();
  // 주문 상태는 여기서 들고 있다 — 일괄 작업이 바꾸면 개요의 숫자도 따라 바뀐다
  const [orders, setOrders] = useState<Order[]>(ORDERS);
  const [activity, setActivity] = useState<ActivityFeedItem[]>(() => initialActivity(ORDERS));
  // 바꾼 횟수 — 같은 렌더 안에서 두 번 바꿔도 기록 id · 시각이 겹치지 않게 ref 로 센다
  const changes = useRef(0);

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  // 내가 한 일을 활동 기록 맨 앞에 — 기록 시각은 데모의 "지금"에서 1분씩 뒤로
  const record = (action: string, tone?: ActivityFeedItem["tone"]) => {
    changes.current += 1;
    const seq = changes.current;
    const time = new Date(Date.parse(DEMO_NOW) + seq * 60_000).toISOString();
    setActivity((all) => [{ id: `change-${seq}`, time, actor: "You", action, tone }, ...all]);
  };

  // 끝난 작업의 결과 — 화면 구석 알림. 그 자리에서 고칠 안내(입력 검증)는 폼 옆에 둔다
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastSeq = useRef(0);
  const notify = (title: string) => {
    toastSeq.current += 1;
    const id = `toast-${toastSeq.current}`;
    setToasts((all) => [...all, { id, title }]);
  };

  // 상태를 바꾸면 주문과 활동 기록을 함께 고친다
  const changeStatus = (ids: string[], status: OrderStatus) => {
    const chosen = new Set(ids);
    setOrders((all) => all.map((o) => (chosen.has(o.id) ? { ...o, status } : o)));
    record(
      ids.length === 1
        ? `marked ${ids[0]} as ${status.toLowerCase()}`
        : `marked ${ids.length} orders as ${status.toLowerCase()}`,
      status === "Paid" ? "success" : status === "Refunded" ? "danger" : "warning",
    );
    notify(
      `${ids.length} ${ids.length === 1 ? "order" : "orders"} marked as ${status.toLowerCase()}.`,
    );
  };

  const changeNote = (id: string, note: string) => {
    setOrders((all) => all.map((o) => (o.id === id ? { ...o, note } : o)));
    record(note ? `added a note to ${id}` : `removed the note from ${id}`, "info");
    notify(note ? "Note saved." : "Note removed.");
  };

  const saveSettings = (next: StoreSettings, changed: (keyof StoreSettings)[]) => {
    setSettings(next);
    notify("Settings saved.");
    record(
      changed.length === 1 ? "updated a store setting" : `updated ${changed.length} store settings`,
      "info",
    );
  };

  const sections: AdminNavSection[] = [
    {
      id: "store",
      label: "Store",
      items: [
        { id: "overview", label: "Overview", href: "#overview", icon: NAV_ICONS.overview },
        {
          id: "orders",
          label: "Orders",
          href: "#orders",
          icon: NAV_ICONS.orders,
          badge: count(orders, "Pending"),
        },
      ],
    },
    {
      id: "team",
      label: "Team",
      items: [
        { id: "calendar", label: "Calendar", href: "#calendar", icon: NAV_ICONS.calendar },
        { id: "approvals", label: "Approvals", href: "#approvals", icon: NAV_ICONS.approvals },
        { id: "settings", label: "Settings", href: "#settings", icon: NAV_ICONS.settings },
      ],
    },
  ];

  const commands: AdminCommand[] = [
    ...navigationCommands(sections),
    {
      id: "download",
      label: "Download orders as CSV",
      group: "Actions",
      keywords: ["export"],
      shortcut: "mod+shift+e",
      perform: () => download(orders),
    },
    {
      id: "pending",
      label: "Show pending orders",
      group: "Actions",
      shortcut: "g p",
      href: "#orders",
    },
    {
      id: "shortcuts",
      label: "Show keyboard shortcuts",
      group: "Help",
      keywords: ["keys", "hotkeys"],
      shortcut: "?",
      perform: () => setShortcutsOpen(true),
    },
  ];

  const navigate = (href: string) => {
    const target = href.slice(1);
    if (isView(target)) go(target);
  };

  const screens: Record<View, ReactNode> = {
    overview: (
      <OverviewView
        orders={orders}
        activity={activity}
        goal={Number(settings.goal)}
        onOpenOrders={() => go("orders")}
        onOpenSettings={() => go("settings")}
      />
    ),
    orders: (
      <OrdersView
        key={visit}
        orders={orders}
        activity={activity}
        onStatusChange={changeStatus}
        onNoteChange={changeNote}
      />
    ),
    calendar: <CalendarView />,
    approvals: <ApprovalsView />,
    settings: <SettingsView saved={settings} onSave={saveSettings} />,
  };

  return (
    <>
      <AdminShell
        collapsible
        sidebarCollapsed={railed}
        onSidebarCollapsedChange={rail}
        className={css.shell}
        headerClassName={css.header}
        sidebarClassName={css.sidebar}
        mainClassName={css.main}
        brand={
          <span className={css.brand}>
            <span className={css.mark} aria-hidden="true" />
            <span className={css.brandName}>{settings.name}</span>
          </span>
        }
        header={
          <div className={css.headerTools}>
            <span className={css.sample}>Sample data</span>
            <CommandMenu
              commands={commands}
              trigger="Search"
              storageKey="admin-demo-recent"
              onNavigate={navigate}
              className={css.palette}
            />
            <ThemeToggle />
            {/* ? 는 위 명령의 단축키가 연다 — 여기서 다시 묶지 않는다 */}
            <ShortcutHelp
              className={css.shortcuts}
              shortcuts={[
                ...commands,
                { label: "Open the command menu", shortcut: "mod+k", group: "Help" },
              ]}
              hotkey={false}
              open={shortcutsOpen}
              onOpenChange={setShortcutsOpen}
            />
          </div>
        }
        sidebar={
          <AdminNav
            label="Main"
            sections={sections}
            current={view}
            linkClassName={css.navLink}
            onNavigate={(item, event) => {
              event.preventDefault();
              navigate(item.href);
            }}
          />
        }
      >
        <div className={css.page}>
          {/* 조각을 받는 동안에는 빈 자리 — 받은 뒤에 제목부터 한 번에 그린다 */}
          <Suspense fallback={null}>{screens[view]}</Suspense>
        </div>
      </AdminShell>
      <ToastStack
        className={css.toasts}
        toastClassName={css.toast}
        toasts={toasts}
        onDismiss={(id) => setToasts((all) => all.filter((t) => t.id !== id))}
      />
    </>
  );
}
