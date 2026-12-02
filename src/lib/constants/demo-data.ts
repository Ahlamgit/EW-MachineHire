/**
 * DEMO sample data for Phase 1 shell only.
 * Clearly labeled — never treat as real customer/machine records.
 */
export const DEMO_BANNER =
  "DEMO data — sample figures for UI layout only. Not real machines, customers, or hires. Auth/session may be live while this banner is shown; fleet numbers are still placeholders.";

export const DEMO_DASHBOARD_CARDS = [
  {
    id: "fleet",
    title: "Fleet size",
    value: "24",
    hint: "DEMO machines",
    tone: "blue" as const,
  },
  {
    id: "on-hire",
    title: "On hire",
    value: "11",
    hint: "DEMO active hires",
    tone: "green" as const,
  },
  {
    id: "available",
    title: "Available",
    value: "9",
    hint: "DEMO available",
    tone: "yellow" as const,
  },
  {
    id: "compliance-risk",
    title: "Compliance attention",
    value: "4",
    hint: "DEMO yellow/red/missing",
    tone: "black" as const,
  },
] as const;

export const DEMO_MACHINES = [
  {
    id: "demo-machine-001",
    code: "EXC-DEMO-01",
    name: "DEMO Excavator JCB",
    type: "Excavator",
    status: "Available",
    branch: "DEMO Ndola Yard",
  },
  {
    id: "demo-machine-002",
    code: "LDR-DEMO-02",
    name: "DEMO Front End Loader",
    type: "Loader",
    status: "On hire",
    branch: "DEMO Ndola Yard",
  },
  {
    id: "demo-machine-003",
    code: "ROL-DEMO-03",
    name: "DEMO Roller Compactor",
    type: "Roller",
    status: "In repair",
    branch: "DEMO Workshop",
  },
] as const;

/** DEMO layout samples for Machines by Site — not real hires or sites. */
export const DEMO_MACHINES_BY_SITE = [
  {
    siteKey: "demo-site-kitwe",
    siteId: "demo-site-kitwe",
    siteName: "DEMO Kitwe Roadworks",
    customerName: "DEMO Copperbelt Civil",
    machineCount: 2,
    machines: [
      {
        hireId: "demo-hire-001",
        machineId: "demo-machine-002",
        code: "LDR-DEMO-02",
        name: "DEMO Front End Loader",
        typeLabel: "Loader",
        startDate: "2026-10-01T08:00:00.000Z",
        plannedEndLabel: "Open-ended",
        status: "active" as const,
      },
      {
        hireId: "demo-hire-002",
        machineId: "demo-machine-001",
        code: "EXC-DEMO-01",
        name: "DEMO Excavator JCB",
        typeLabel: "Excavator",
        startDate: "2026-10-15T07:00:00.000Z",
        plannedEndLabel: "15/11/2026, 07:00:00",
        status: "active" as const,
      },
    ],
  },
  {
    siteKey: "demo-site-ndola",
    siteId: "demo-site-ndola",
    siteName: "DEMO Ndola Quarry Pad",
    customerName: "DEMO Quarry Co",
    machineCount: 1,
    machines: [
      {
        hireId: "demo-hire-003",
        machineId: "demo-machine-003",
        code: "ROL-DEMO-03",
        name: "DEMO Roller Compactor",
        typeLabel: "Roller",
        startDate: "2026-09-20T06:00:00.000Z",
        plannedEndLabel: "Open-ended",
        status: "active" as const,
      },
    ],
  },
] as const;

export const MACHINES_BY_SITE_LIVE_DEPS = [
  "Apply Phase 2 auth/RBAC migration (`20261104120000_phase2_auth_rbac.sql`)",
  "Apply core workflow migration (`20261104200000_core_workflow.sql`) — tables: sites, hire_agreements, machines, machine_types, customers",
  "Signed-in user with `hires:read` and `machines:read` (sites also via `customers:read` or `hires:read`)",
  "Active hire_agreements with optional site_id (work site = hire site, not machine.branch_id)",
  "Closed hires remain in hiring history; excluded from current site counts",
] as const;
