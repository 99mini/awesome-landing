import { PageHeader, Panel } from "@99mini/admin-ui";
import { FlowView } from "@99mini/admin-ui/flow";
import { useState } from "react";
import * as css from "../app.css";
import { APPROVAL_DETAILS, APPROVAL_EDGES, APPROVAL_NODES } from "../data";

const STATUS: Record<string, string> = {
  done: "Done",
  active: "In progress",
  pending: "Not started",
};

export function ApprovalsView() {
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
          selected={selected}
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
