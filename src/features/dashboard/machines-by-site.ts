import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { oneRelation } from "@/lib/supabase/normalize";
import { formatPlannedEnd } from "@/lib/hires/planned-end";
import {
  DEMO_MACHINES_BY_SITE,
  MACHINES_BY_SITE_LIVE_DEPS,
} from "@/lib/constants/demo-data";
import type {
  HireDurationType,
  HireStatus,
  MachinesBySiteGroup,
  MachinesBySiteMachine,
  MachinesBySiteResult,
} from "@/types";

export const UNASSIGNED_SITE_KEY = "unassigned";

type HireJoinRow = {
  id: string;
  machine_id: string;
  customer_id: string;
  site_id: string | null;
  duration_type: HireDurationType;
  planned_duration_value: number | null;
  status: HireStatus;
  activated_at: string | null;
  closed_at: string | null;
  machines:
    | {
        id: string;
        code: string;
        name: string;
        machine_types: { label: string } | { label: string }[] | null;
      }
    | {
        id: string;
        code: string;
        name: string;
        machine_types: { label: string } | { label: string }[] | null;
      }[]
    | null;
  customers: { name: string } | { name: string }[] | null;
  sites:
    | {
        id: string;
        name: string;
        address: string | null;
        deleted_at: string | null;
        customers: { name: string } | { name: string }[] | null;
      }
    | {
        id: string;
        name: string;
        address: string | null;
        deleted_at: string | null;
        customers: { name: string } | { name: string }[] | null;
      }[]
    | null;
};

function mapMachine(row: HireJoinRow): MachinesBySiteMachine {
  const machine = oneRelation(row.machines);
  const type = oneRelation(machine?.machine_types ?? null);
  return {
    hireId: row.id,
    machineId: row.machine_id,
    code: machine?.code ?? row.machine_id.slice(0, 8),
    name: machine?.name ?? "Unknown machine",
    typeLabel: type?.label ?? "—",
    startDate: row.activated_at,
    plannedEndLabel: formatPlannedEnd({
      durationType: row.duration_type,
      plannedDurationValue: row.planned_duration_value,
      activatedAt: row.activated_at,
    }),
    status: row.status,
  };
}

function groupActiveHires(rows: HireJoinRow[]): MachinesBySiteGroup[] {
  const map = new Map<string, MachinesBySiteGroup>();

  for (const row of rows) {
    const site = oneRelation(row.sites);
    const customer =
      oneRelation(site?.customers ?? null) ?? oneRelation(row.customers);
    const siteKey = row.site_id ?? UNASSIGNED_SITE_KEY;
    const existing = map.get(siteKey);
    const machine = mapMachine(row);

    if (existing) {
      existing.machines.push(machine);
      existing.machineCount = existing.machines.length;
      continue;
    }

    map.set(siteKey, {
      siteKey,
      siteId: row.site_id,
      siteName: site?.name ?? "No site assigned",
      customerName: customer?.name ?? null,
      machineCount: 1,
      machines: [machine],
    });
  }

  return Array.from(map.values()).sort((a, b) =>
    a.siteName.localeCompare(b.siteName),
  );
}

function demoResult(siteKey?: string): MachinesBySiteResult {
  const sites = DEMO_MACHINES_BY_SITE.map((s) => ({
    siteKey: s.siteKey,
    siteId: s.siteId,
    siteName: s.siteName,
    customerName: s.customerName,
    machineCount: s.machineCount,
    machines: s.machines.map((m) => ({ ...m })),
  }));

  if (!siteKey) {
    return {
      source: "demo",
      sites,
      history: [],
      message:
        "DEMO Machines by Site — sample layout only. Not real hires or work sites.",
      liveDataDeps: [...MACHINES_BY_SITE_LIVE_DEPS],
    };
  }

  const site = sites.find((s) => s.siteKey === siteKey);
  if (!site) {
    return {
      source: "demo",
      sites: [],
      history: [],
      message: "DEMO site not found in sample data.",
      liveDataDeps: [...MACHINES_BY_SITE_LIVE_DEPS],
    };
  }

  return {
    source: "demo",
    sites: [site],
    history: [],
    siteMeta: {
      siteKey: site.siteKey,
      siteId: site.siteId,
      siteName: site.siteName,
      customerName: site.customerName,
      address: null,
    },
    message:
      "DEMO Machines by Site — sample layout only. Not real hires or work sites.",
    liveDataDeps: [...MACHINES_BY_SITE_LIVE_DEPS],
  };
}

const HIRE_SELECT =
  "id, machine_id, customer_id, site_id, duration_type, planned_duration_value, status, activated_at, closed_at, machines(id, code, name, machine_types(label)), customers(name), sites(id, name, address, deleted_at, customers(name))";

/**
 * Active work sites from hire_agreements (status=active).
 * Work site = hire.site_id — not machines.branch_id (yard).
 * Closed hires are excluded from current counts; use getSiteMachines for history.
 */
export async function listMachinesBySite(): Promise<MachinesBySiteResult> {
  if (!isSupabaseConfigured()) {
    return demoResult();
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return demoResult();
  }

  const { data, error } = await supabase
    .from("hire_agreements")
    .select(HIRE_SELECT)
    .eq("status", "active")
    .order("activated_at", { ascending: false });

  if (error) {
    return {
      source: "unavailable",
      sites: [],
      history: [],
      message: `Machines by Site unavailable: ${error.message}. Apply core_workflow migration and grant hires:read.`,
      liveDataDeps: [...MACHINES_BY_SITE_LIVE_DEPS],
    };
  }

  return {
    source: "supabase",
    sites: groupActiveHires((data ?? []) as HireJoinRow[]),
    history: [],
  };
}

export async function getSiteMachines(
  siteKey: string,
): Promise<MachinesBySiteResult> {
  if (!siteKey) {
    return {
      source: "unavailable",
      sites: [],
      history: [],
      message: "Missing site.",
      liveDataDeps: [...MACHINES_BY_SITE_LIVE_DEPS],
    };
  }

  if (!isSupabaseConfigured()) {
    return demoResult(siteKey);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return demoResult(siteKey);
  }

  const isUnassigned = siteKey === UNASSIGNED_SITE_KEY;

  let activeQuery = supabase
    .from("hire_agreements")
    .select(HIRE_SELECT)
    .eq("status", "active")
    .order("activated_at", { ascending: false });

  let historyQuery = supabase
    .from("hire_agreements")
    .select(HIRE_SELECT)
    .eq("status", "closed")
    .order("closed_at", { ascending: false });

  if (isUnassigned) {
    activeQuery = activeQuery.is("site_id", null);
    historyQuery = historyQuery.is("site_id", null);
  } else {
    activeQuery = activeQuery.eq("site_id", siteKey);
    historyQuery = historyQuery.eq("site_id", siteKey);
  }

  const [activeRes, historyRes, siteRes] = await Promise.all([
    activeQuery,
    historyQuery,
    isUnassigned
      ? Promise.resolve({ data: null, error: null })
      : supabase
          .from("sites")
          .select("id, name, address, deleted_at, customers(name)")
          .eq("id", siteKey)
          .maybeSingle(),
  ]);

  if (activeRes.error) {
    return {
      source: "unavailable",
      sites: [],
      history: [],
      message: `Site machines unavailable: ${activeRes.error.message}`,
      liveDataDeps: [...MACHINES_BY_SITE_LIVE_DEPS],
    };
  }

  const activeRows = (activeRes.data ?? []) as HireJoinRow[];
  const historyRows = historyRes.error
    ? []
    : ((historyRes.data ?? []) as HireJoinRow[]);
  const groups = groupActiveHires(activeRows);

  let siteMeta: MachinesBySiteResult["siteMeta"];
  if (isUnassigned) {
    siteMeta = {
      siteKey: UNASSIGNED_SITE_KEY,
      siteId: null,
      siteName: "No site assigned",
      customerName: groups[0]?.customerName ?? null,
      address: null,
    };
  } else if (siteRes.data) {
    const siteRow = siteRes.data as {
      id: string;
      name: string;
      address: string | null;
      customers: { name: string } | { name: string }[] | null;
    };
    const customer = oneRelation(siteRow.customers);
    siteMeta = {
      siteKey,
      siteId: siteRow.id,
      siteName: siteRow.name,
      customerName: customer?.name ?? groups[0]?.customerName ?? null,
      address: siteRow.address,
    };
  } else if (groups[0]) {
    siteMeta = {
      siteKey: groups[0].siteKey,
      siteId: groups[0].siteId,
      siteName: groups[0].siteName,
      customerName: groups[0].customerName,
      address: null,
    };
  } else {
    return {
      source: "supabase",
      sites: [],
      history: historyRows.map(mapMachine),
      message: "No active machines at this site (and site record not found).",
      siteMeta: {
        siteKey,
        siteId: siteKey,
        siteName: "Unknown site",
        customerName: null,
        address: null,
      },
    };
  }

  return {
    source: "supabase",
    sites: groups.length
      ? groups
      : [
          {
            siteKey: siteMeta.siteKey,
            siteId: siteMeta.siteId,
            siteName: siteMeta.siteName,
            customerName: siteMeta.customerName,
            machineCount: 0,
            machines: [],
          },
        ],
    history: historyRows.map(mapMachine),
    siteMeta,
  };
}
