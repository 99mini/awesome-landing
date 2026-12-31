import {
  AdminNav,
  AdminShell,
  Breadcrumbs,
  CommandMenu,
  DashboardGrid,
  DashboardGridItem,
  DataTable,
  MetricCard,
  ConfirmDialog,
  Drawer,
  PageHeader,
  Panel,
  SettingsSection,
  ShortcutHelp,
  type AdminNavSection,
  type DataTableColumn,
  navigationCommands,
} from "@99mini/admin-ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";

interface Order {
  id: string;
  customer: string;
  status: "Paid" | "Refunded" | "Pending";
  total: number;
  week: 1 | 2;
}

const CUSTOMERS = ["Ada", "Grace", "Linus", "Margaret"];
const STATUSES: Order["status"][] = ["Paid", "Pending", "Paid", "Refunded"];

// 예시 데이터 — 규칙으로 만든 값이라 매번 같다. 카드의 숫자는 모두 이 행들에서 계산한다
const ORDERS: Order[] = Array.from({ length: 28 }, (_, i) => ({
  id: `ORD-${1001 + i}`,
  customer: CUSTOMERS[i % CUSTOMERS.length] ?? "",
  status: STATUSES[i % STATUSES.length] ?? "Paid",
  total: ((i * 37) % 50) * 10 + 5,
  week: i < 12 ? 1 : 2,
}));

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 });

const of = (week: 1 | 2) => ORDERS.filter((o) => o.week === week);
const revenue = (rows: Order[]) =>
  rows.filter((o) => o.status === "Paid").reduce((sum, o) => sum + o.total, 0);
const refunds = (rows: Order[]) => rows.filter((o) => o.status === "Refunded").length;
const change = (now: number, before: number) => {
  const ratio = before === 0 ? 0 : (now - before) / before;
  return {
    value: percent.format(Math.abs(ratio)),
    trend: ratio > 0 ? ("up" as const) : ratio < 0 ? ("down" as const) : ("flat" as const),
  };
};

const COLUMNS: DataTableColumn<Order>[] = [
  { id: "id", header: "Order", cell: (o) => o.id },
  { id: "customer", header: "Customer", cell: (o) => o.customer },
  { id: "status", header: "Status", cell: (o) => o.status },
  { id: "total", header: "Total", cell: (o) => money.format(o.total), align: "end" },
];

const NAV: AdminNavSection[] = [
  {
    id: "main",
    items: [
      { id: "overview", label: "Overview", href: "#overview" },
      { id: "orders", label: "Orders", href: "#orders", badge: of(2).length },
      { id: "customers", label: "Customers", href: "#customers" },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    items: [
      { id: "team", label: "Team", href: "#team" },
      { id: "billing", label: "Billing", href: "#billing" },
    ],
  },
];

function Dashboard() {
  const [current, setCurrent] = useState("overview");
  const [week1, week2] = [of(1), of(2)];
  return (
    <AdminShell
      brand={<strong>Storefront</strong>}
      header={
        <>
          <CommandMenu
            commands={navigationCommands(NAV)}
            trigger="Search"
            onNavigate={(href) => setCurrent(href.slice(1))}
          />
          <button type="button">Account</button>
        </>
      }
      sidebar={
        <AdminNav
          label="Main"
          sections={NAV}
          current={current}
          onNavigate={(item, event) => {
            event.preventDefault();
            setCurrent(item.id);
          }}
        />
      }
    >
      <div style={{ display: "grid", gap: 24 }}>
        <PageHeader
          title="Overview"
          description="Orders and revenue for this week, compared with last week."
          breadcrumbs={
            <Breadcrumbs items={[{ label: "Storefront", href: "#home" }, { label: "Overview" }]} />
          }
          actions={<button type="button">Export</button>}
        />
        <DashboardGrid>
          <MetricCard
            label="Revenue"
            value={money.format(revenue(week2))}
            delta={change(revenue(week2), revenue(week1))}
            comparison="vs last week"
          />
          <MetricCard
            label="Orders"
            value={week2.length}
            delta={change(week2.length, week1.length)}
            comparison="vs last week"
          />
          <MetricCard
            label="Refunds"
            value={refunds(week2)}
            // 환불은 줄어야 좋은 수치
            delta={{
              ...change(refunds(week2), refunds(week1)),
              sentiment: refunds(week2) > refunds(week1) ? "negative" : "positive",
            }}
            comparison="vs last week"
          />
          <MetricCard label="Customers" value={new Set(week2.map((o) => o.customer)).size} />
          <DashboardGridItem span={4}>
            <Panel
              title="Recent orders"
              description="This week, newest last."
              actions={<a href="#orders">All orders</a>}
            >
              <DataTable
                label="Orders this week"
                rows={week2}
                columns={COLUMNS}
                getRowId={(o) => o.id}
              />
            </Panel>
          </DashboardGridItem>
        </DashboardGrid>
      </div>
    </AdminShell>
  );
}

const meta = {
  title: "Admin/Layout",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

const wide = () => window.matchMedia("(min-width: 960px)").matches;

export const DashboardPage: StoryObj = {
  render: () => <Dashboard />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("banner")).toBeInTheDocument();
    await expect(canvas.getByRole("main")).toBeInTheDocument();
    await expect(canvas.getByRole("heading", { level: 1, name: "Overview" })).toBeInTheDocument();
    // 패널은 제목으로 이름이 붙은 영역
    await expect(canvas.getByRole("region", { name: "Recent orders" })).toBeInTheDocument();
    const crumbs = within(canvas.getByRole("navigation", { name: "Breadcrumb" }));
    await expect(crumbs.getByText("Overview")).toHaveAttribute("aria-current", "page");
  },
};

export const MetricCardSpellsOutTheTrend: StoryObj = {
  render: () => (
    <div style={{ padding: 16, maxWidth: 280 }}>
      <MetricCard
        label="Errors"
        value="31"
        delta={{ value: "8%", trend: "up", sentiment: "negative" }}
        comparison="vs yesterday"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const delta = canvasElement.querySelector("[data-trend]");
    await expect(delta).toHaveAttribute("data-trend", "up");
    await expect(delta).toHaveAttribute("data-sentiment", "negative");
    // 화살표는 숨기고 방향을 말로 읽힌다
    await expect(delta).toHaveTextContent("Up 8%vs yesterday");
    await expect(canvas.getByText("Errors").tagName).toBe("DT");
  },
};

export const SkipLinkJumpsToTheMain: StoryObj = {
  render: () => <Dashboard />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const skip = canvas.getByRole("link", { name: "Skip to content" });
    await expect(skip).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByRole("main")).toHaveFocus();
  },
};

export const NavMarksTheCurrentPage: StoryObj = {
  render: () => <Dashboard />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    if (!wide()) await userEvent.click(canvas.getByRole("button", { name: "Menu" }));
    const nav = within(canvas.getByRole("navigation", { name: "Main" }));
    await expect(nav.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    // 배지는 링크 이름의 일부
    await expect(nav.getByRole("link", { name: "Orders 16" })).toBeInTheDocument();
    await expect(nav.getByRole("list", { name: "Settings" })).toBeInTheDocument();

    // onNavigate 가 라우터 대신 상태를 바꾼다 (기본 이동은 막았다)
    await userEvent.click(nav.getByRole("link", { name: "Team" }));
    if (!wide()) await userEvent.click(canvas.getByRole("button", { name: "Menu" }));
    const after = within(canvas.getByRole("navigation", { name: "Main" }));
    await expect(after.getByRole("link", { name: "Team" })).toHaveAttribute("aria-current", "page");
    await expect(after.getByRole("link", { name: "Overview" })).not.toHaveAttribute("aria-current");
  },
};

export const MenuFoldsOnNarrowScreens: StoryObj = {
  // 폰 폭으로 — 테스트도 이 viewport 로 돈다
  globals: { viewport: { value: "mobile2", isRotated: false } },
  render: () => <Dashboard />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    if (wide()) {
      // 넓은 화면은 사이드바가 늘 보이고 메뉴 버튼이 없다
      await expect(canvas.queryByRole("button", { name: "Menu" })).toBeNull();
      await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
      return;
    }
    const button = canvas.getByRole("button", { name: "Menu" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByRole("navigation", { name: "Main" })).toBeNull();

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "true");
    const nav = canvas.getByRole("navigation", { name: "Main" });
    // 링크를 따라가면 접힌다
    await userEvent.click(within(nav).getByRole("link", { name: "Customers" }));
    await expect(button).toHaveAttribute("aria-expanded", "false");

    // Esc 로 접고 버튼으로 돌아온다
    await userEvent.click(button);
    within(canvas.getByRole("navigation", { name: "Main" }))
      .getByRole("link", { name: "Billing" })
      .focus();
    await userEvent.keyboard("{Escape}");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toHaveFocus();
  },
};

const box = (name: string) => (
  <div data-testid={name} style={{ border: "1px solid", padding: 8 }}>
    {name}
  </div>
);

const columnsOf = (el: HTMLElement) =>
  getComputedStyle(el).gridTemplateColumns.split(" ").filter(Boolean).length;

export const GridFollowsItsOwnWidth: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: 24, padding: 16 }}>
      {[1000, 700, 360].map((width) => (
        <div key={width} style={{ width }} data-width={width}>
          <DashboardGrid>
            {box(`a${width}`)}
            {box(`b${width}`)}
            <DashboardGridItem span={3}>{box(`wide${width}`)}</DashboardGridItem>
          </DashboardGrid>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = (width: number) => canvas.getByTestId(`a${width}`).parentElement as HTMLElement;
    await expect(columnsOf(grid(1000))).toBe(4);
    await expect(columnsOf(grid(700))).toBe(2);
    await expect(columnsOf(grid(360))).toBe(1);
    // span 은 지금 열 수로 잘린다 — 가로로 넘치지 않는다
    const overflow = [1000, 700, 360].filter(
      (width) =>
        canvas.getByTestId(`wide${width}`).getBoundingClientRect().right >
        grid(width).getBoundingClientRect().right + 0.5,
    );
    await expect(overflow).toEqual([]);
  },
};

// 카드의 값 줄(dd) 높이
const valueRow = (card: HTMLElement) => card.querySelector("dd")!.getBoundingClientRect().height;

function LoadingCard({ loading }: { loading: boolean }) {
  return (
    <div style={{ width: 240 }}>
      <MetricCard
        label="Revenue"
        value="$3,270"
        loading={loading}
        delta={{ value: "6%", trend: "up" }}
        comparison="vs last week"
      >
        <p style={{ margin: 0 }}>Trend</p>
      </MetricCard>
    </div>
  );
}

export const MetricCardWhileLoading: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: 16 }}>
      <LoadingCard loading />
      <LoadingCard loading={false} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [busy, ready] = Array.from(canvasElement.querySelectorAll<HTMLElement>("dl")).map(
      (dl) => dl.parentElement as HTMLElement,
    );
    // 바쁨 표시, 값 대신 "Loading…" 이 읽히고, 변화와 children 은 숨는다
    await expect(busy).toHaveAttribute("aria-busy", "true");
    await expect(within(busy!).getByText("Loading…")).toBeInTheDocument();
    await expect(within(busy!).queryByText("$3,270")).toBeNull();
    await expect(within(busy!).queryByText("6%")).toBeNull();
    await expect(within(busy!).queryByText("Trend")).toBeNull();
    // 값 줄의 높이는 같다 — 값이 들어와도 숫자 줄이 튀지 않는다
    await expect(valueRow(busy!)).toBe(valueRow(ready!));
    await expect(ready).not.toHaveAttribute("aria-busy");
  },
};

export const PanelCollapses: StoryObj = {
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <Panel title="Shipping rules" description="Rarely changed" collapsible defaultOpen={false}>
        <p style={{ margin: 0 }}>Free shipping over $50.</p>
      </Panel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // 영역 이름은 제목 그대로, 제목이 접기 버튼
    const region = canvas.getByRole("region", { name: "Shipping rules" });
    const toggle = within(region).getByRole("button", { name: "Shipping rules" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText("Free shipping over $50.")).not.toBeVisible();
    // 설명은 접혀도 보인다
    await expect(canvas.getByText("Rarely changed")).toBeVisible();
    toggle.focus();
    await userEvent.keyboard("{Enter}");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("Free shipping over $50.")).toBeVisible();
    await expect(
      document.getElementById(toggle.getAttribute("aria-controls") ?? ""),
    ).toHaveTextContent("Free shipping over $50.");
    await userEvent.keyboard(" ");
    await expect(canvas.getByText("Free shipping over $50.")).not.toBeVisible();
  },
};

export const DeepHeadingLevels: StoryObj = {
  render: () => (
    <Panel title="Nested panel" headingLevel={5}>
      <p>Inside a page that already uses h2 to h4.</p>
    </Panel>
  ),
  play: async ({ canvasElement }) => {
    // 2–6 단계 모두 — 깊은 곳에 둔 패널도 제목 단계를 건너뛰지 않게
    await expect(
      within(canvasElement).getByRole("heading", { level: 5, name: "Nested panel" }),
    ).toBeInTheDocument();
  },
};

export const PartClassNamesLand: StoryObj = {
  render: () => (
    <>
      <Panel title="Revenue" titleClassName="custom-title">
        <p>Body</p>
      </Panel>
      <SettingsSection
        title="Store"
        footer={<button type="button">Save</button>}
        footerClassName="custom-footer"
      >
        <input aria-label="Name" />
      </SettingsSection>
      <Drawer
        open
        onOpenChange={() => {}}
        title="ORD-1"
        footer={<button type="button">Refund</button>}
        footerClassName="custom-drawer-footer"
      >
        <p>Details</p>
      </Drawer>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(canvasElement.ownerDocument.body);
    // 부품 안쪽 조각에도 클래스를 줄 수 있다 — 기본 구조 클래스와 함께 붙는다
    await expect(canvas.getByRole("heading", { name: "Revenue" })).toHaveClass("custom-title");
    await expect(canvas.getByRole("button", { name: "Save" }).parentElement).toHaveClass(
      "custom-footer",
    );
    await expect(page.getByRole("button", { name: "Refund" }).parentElement).toHaveClass(
      "custom-drawer-footer",
    );
  },
};

export const SidebarCollapsesToARail: StoryObj = {
  // 넓은 화면(960px 이상)에서만 접힌다 — 테스트 기본 창이 그보다 넓다. 좁으면 메뉴 버튼이 사이드바를 연다
  render: () => (
    <div style={{ width: 1100 }}>
      <AdminShell
        collapsible
        brand={<strong>Storefront</strong>}
        sidebar={<AdminNav label="Main" sections={NAV} current="orders" />}
      >
        <p>Page</p>
      </AdminShell>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Main" });
    const sidebar = nav.parentElement!;
    const full = sidebar.getBoundingClientRect().width;
    await userEvent.click(canvas.getByRole("button", { name: "Collapse sidebar" }));
    // 아이콘 줄만큼 좁아지고, 링크 이름·현재 페이지·배지는 그대로 읽힌다
    await waitFor(() => expect(sidebar.getBoundingClientRect().width).toBeLessThan(80));
    await expect(within(nav).getByRole("link", { name: /^Orders/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(within(nav).getByRole("link", { name: "Billing" })).toBeInTheDocument();
    // 아이콘이 없는 항목은 첫 글자로 보인다
    await expect(within(nav).getByRole("link", { name: "Billing" })).toHaveTextContent(/^B/);
    // 배지가 있는 항목에는 귀퉁이 점이 보인다 (숫자는 이름으로 읽힌다)
    const orders = within(nav).getByRole("link", { name: /^Orders/ });
    await expect(getComputedStyle(orders, "::after").content).toBe('""');
    await expect(
      getComputedStyle(within(nav).getByRole("link", { name: "Billing" }), "::after").content,
    ).not.toBe('""');
    await userEvent.click(canvas.getByRole("button", { name: "Expand sidebar" }));
    await waitFor(() => expect(sidebar.getBoundingClientRect().width).toBe(full));
    // 펼치면 점은 없다
    await expect(getComputedStyle(orders, "::after").content).not.toBe('""');
  },
};

export const CollapsedLinksShowTheirNameOnFocus: StoryObj = {
  render: () => (
    <div style={{ width: 1100 }}>
      <AdminShell
        collapsible
        defaultSidebarCollapsed
        brand={<strong>Storefront</strong>}
        sidebar={<AdminNav label="Main" sections={NAV} current="orders" />}
      >
        <p>Page</p>
      </AdminShell>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("navigation", { name: "Main" });
    // 접혀 있으면 이름은 화면에서 감춰져 있다가, 키보드로 포커스하면 아이콘 옆 풍선으로 보인다
    const team = within(nav).getByRole("link", { name: "Team" });
    const label = within(team).getByText("Team");
    await expect(label.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    // 코드로 준 포커스는 :focus-visible 이 아닐 수 있어, 한 칸 뒤로 갔다가 Tab 으로 돌아온다
    team.focus();
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}{Tab}");
    await waitFor(() => expect(team).toHaveFocus());
    await waitFor(() => expect(label.getBoundingClientRect().width).toBeGreaterThan(20));
    // 풍선은 사이드바(아이콘 줄) 밖, 본문 쪽에 놓인다
    await expect(label.getBoundingClientRect().left).toBeGreaterThan(
      nav.getBoundingClientRect().right,
    );
    await userEvent.click(canvas.getByRole("button", { name: "Expand sidebar" }));
  },
};

export const DialogPanelClassNamesLand: StoryObj = {
  render: () => (
    <>
      <Drawer open onOpenChange={() => {}} title="Drawer title" panelClassName="drawer-panel">
        <p>Drawer body</p>
      </Drawer>
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        title="Confirm title"
        onConfirm={() => {}}
        panelClassName="confirm-panel"
      />
      <ShortcutHelp
        shortcuts={[{ label: "Search", shortcut: "mod+k" }]}
        hotkey={false}
        defaultOpen
        panelClassName="help-panel"
        bodyClassName="help-body"
      />
    </>
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    // 대화상자 안쪽 패널·본문에도 클래스를 줄 수 있다 — 제목을 감싼 요소에 붙는다
    const panelOf = (name: string) =>
      page.getByRole("heading", { name }).closest(".drawer-panel, .confirm-panel, .help-panel");
    await expect(panelOf("Drawer title")).toHaveClass("drawer-panel");
    await expect(panelOf("Confirm title")).toHaveClass("confirm-panel");
    await expect(panelOf("Keyboard shortcuts")).toHaveClass("help-panel");
    await expect(page.getByText("Search").closest(".help-body")).not.toBeNull();
  },
};
