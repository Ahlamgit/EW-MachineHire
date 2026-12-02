import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { MachinesBySiteMachine } from "@/types";

export function SiteMachinesTable({
  machines,
  demo = false,
  emptyMessage = "No machines.",
}: {
  machines: MachinesBySiteMachine[];
  demo?: boolean;
  emptyMessage?: string;
}) {
  if (machines.length === 0) {
    return <p className="text-sm text-[var(--ew-muted)]">{emptyMessage}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="text-[var(--ew-muted)]">
          <tr>
            <th className="py-2 pr-3">Code</th>
            <th className="py-2 pr-3">Name</th>
            <th className="py-2 pr-3">Type</th>
            <th className="py-2 pr-3">Start</th>
            <th className="py-2 pr-3">Planned end</th>
            <th className="py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {machines.map((m) => {
            const href = demo ? "#" : `/machines/${m.machineId}`;
            return (
              <tr key={m.hireId} className="border-t border-[var(--ew-border)]">
                <td className="py-2 pr-3">
                  {demo ? (
                    <span className="font-semibold">{m.code}</span>
                  ) : (
                    <Link
                      href={href}
                      className="font-semibold text-[var(--ew-blue)] hover:underline"
                    >
                      {m.code}
                    </Link>
                  )}
                </td>
                <td className="py-2 pr-3">
                  {demo ? (
                    m.name
                  ) : (
                    <Link
                      href={href}
                      className="text-[var(--ew-blue)] hover:underline"
                    >
                      {m.name}
                    </Link>
                  )}
                </td>
                <td className="py-2 pr-3">{m.typeLabel}</td>
                <td className="py-2 pr-3 text-xs">
                  {m.startDate ? new Date(m.startDate).toLocaleString() : "—"}
                </td>
                <td className="py-2 pr-3 text-xs">{m.plannedEndLabel}</td>
                <td className="py-2">
                  <Badge
                    tone={
                      m.status === "active"
                        ? "green"
                        : m.status === "closed"
                          ? "neutral"
                          : "yellow"
                    }
                  >
                    {m.status}
                  </Badge>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
