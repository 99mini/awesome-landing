import {
  AdminNav,
  AdminShell,
  CommandMenu,
  navigationCommands,
  type AdminCommand,
  type AdminNavSection,
} from "@99mini/admin-ui";
import { useEffect, useState, type ReactNode } from "react";
import * as css from "./app.css";
import { ORDERS, count, toCsv, type Order } from "./data";
import { ThemeToggle } from "./theme-toggle";
import { ApprovalsView } from "./views/approvals";
import { CalendarView } from "./views/calendar-view";
import { OrdersView } from "./views/orders";
import { OverviewView } from "./views/overview";

const VIEWS = ["overview", "orders", "calendar", "approvals"] as const;
type View = (typeof VIEWS)[number];

const isView = (value: string): value is View => (VIEWS as readonly string[]).includes(value);

/** 화면은 # 주소로 — 어느 하위 경로(GitHub Pages)에 놓여도 새로고침하면 같은 화면 */
function read(): View {
  const hash = window.location.hash.slice(1);
  return isView(hash) ? hash : "overview";
}

function useView(): [View, (view: View) => void] {
  const [view, setView] = useState<View>(read);
  useEffect(() => {
    const sync = () => setView(read());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const go = (next: View) => {
    if (window.location.hash !== `#${next}`) window.location.hash = next;
    setView(next);
  };
  return [view, go];
}

function download(rows: readonly Order[]) {
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "orders-december.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function App() {
  const [view, go] = useView();
  // 주문 상태는 여기서 들고 있다 — 일괄 작업이 바꾸면 개요의 숫자도 따라 바뀐다
  const [orders, setOrders] = useState<Order[]>(ORDERS);

  const sections: AdminNavSection[] = [
    {
      id: "store",
      label: "Store",
      items: [
        { id: "overview", label: "Overview", href: "#overview" },
        { id: "orders", label: "Orders", href: "#orders", badge: count(orders, "Pending") },
      ],
    },
    {
      id: "team",
      label: "Team",
      items: [
        { id: "calendar", label: "Calendar", href: "#calendar" },
        { id: "approvals", label: "Approvals", href: "#approvals" },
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
  ];

  const navigate = (href: string) => {
    const target = href.slice(1);
    if (isView(target)) go(target);
  };

  const screens: Record<View, ReactNode> = {
    overview: <OverviewView orders={orders} onOpenOrders={() => go("orders")} />,
    orders: <OrdersView orders={orders} onOrdersChange={setOrders} />,
    calendar: <CalendarView />,
    approvals: <ApprovalsView />,
  };

  return (
    <AdminShell
      className={css.shell}
      headerClassName={css.header}
      sidebarClassName={css.sidebar}
      mainClassName={css.main}
      brand={
        <span className={css.brand}>
          <span className={css.mark} aria-hidden="true" />
          <span className={css.brandName}>Larkspur Goods</span>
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
      <div className={css.page}>{screens[view]}</div>
    </AdminShell>
  );
}
