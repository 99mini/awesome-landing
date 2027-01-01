import { PageHeader, Panel } from "@99mini/admin-ui";
import { FlowView } from "@99mini/admin-ui/flow";
import { useSyncExternalStore, useState } from "react";
import * as css from "../app.css";
import { APPROVAL_DETAILS, APPROVAL_EDGES, APPROVAL_NODES } from "../data";

const STATUS: Record<string, string> = {
  done: "Done",
  active: "In progress",
  pending: "Not started",
};

// 좁은 화면에서는 흐름도를 세로로 — 가로면 한 단계 반만 보이고 나머지는 옆으로 밀어야 한다
const NARROW = "(max-width: 640px)";
const subscribe = (change: () => void) => {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};
const isNarrow = () => window.matchMedia(NARROW).matches;

export function ApprovalsView() {
  const narrow = useSyncExternalStore(subscribe, isNarrow, () => false);
  const [selected, setSelected] = useState("finance");
  const node = APPROVAL_NODES.find((n) => n.id === selected) ?? APPROVAL_NODES[0];

  return (
    <>
      <PageHeader
        title="Approvals"
        titleClassName={css.title}
        description="Where the request for East warehouse shelving is now. Choose a step to read about it."
      />
      <Panel
        className={css.surface}
        title="Purchase approval"
        description="Arrows follow the steps"
      >
        <FlowView
          label="Purchase approval steps"
          nodes={APPROVAL_NODES}
          edges={APPROVAL_EDGES}
          direction={narrow ? "vertical" : "horizontal"}
          selectedNode={selected}
          onNodeSelect={(next) => setSelected(next.id)}
        />
      </Panel>
      {node && (
        <Panel
          className={css.surface}
          title={node.label}
          description={node.status ? STATUS[node.status] : undefined}
        >
          <p>{APPROVAL_DETAILS[node.id]}</p>
        </Panel>
      )}
    </>
  );
}
