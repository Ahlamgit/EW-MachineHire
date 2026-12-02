import Link from "next/link";
import { DemoBanner } from "@/components/shared/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MachinesBySiteResult } from "@/types";

export function MachinesBySitePanel({ data }: { data: MachinesBySiteResult }) {
  const live = data.source === "supabase";
  const demo = data.source === "demo";

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Machines by Site</CardTitle>
            <p className="mt-1 text-xs text-[var(--ew-muted)]">
              Work sites from <strong>active hires</strong> (hire site), not
              machine yard/branch. Closed hires stay in history only.
            </p>
          </div>
          <Badge tone={live ? "green" : demo ? "yellow" : "yellow"}>
            {live ? "Live data" : demo ? "DEMO" : "Unavailable"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {demo ? (
          <div className="space-y-3">
            <DemoBanner />
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ew-muted)]">
              DEMO section — layout sample only
            </p>
            {data.liveDataDeps?.length ? (
              <div className="rounded-md border border-[var(--ew-border)] bg-[var(--ew-background)] px-3 py-2 text-xs text-[var(--ew-muted)]">
                <p className="font-semibold text-[var(--ew-black)]">
                  Live data dependencies
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {data.liveDataDeps.map((dep) => (
                    <li key={dep}>{dep}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {!live && !demo && data.message ? (
          <div className="space-y-2">
            <p className="rounded-md border border-[var(--ew-yellow)] bg-[var(--ew-yellow-soft)] px-3 py-2 text-sm">
              {data.message}
            </p>
            {data.liveDataDeps?.length ? (
              <ul className="list-disc space-y-0.5 pl-4 text-xs text-[var(--ew-muted)]">
                {data.liveDataDeps.map((dep) => (
                  <li key={dep}>{dep}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}

        {data.sites.length === 0 && live ? (
          <p className="text-sm text-[var(--ew-muted)]">
            No active work sites. Activate a hire with a customer site to see
            machines here.
          </p>
        ) : null}

        {data.sites.length > 0 ? (
          <ul className="divide-y divide-[var(--ew-border)]">
            {data.sites.map((site) => (
              <li
                key={site.siteKey}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <Link
                    href={`/sites/${site.siteKey}`}
                    className="truncate text-sm font-semibold text-[var(--ew-blue)] hover:underline"
                  >
                    {demo ? `DEMO · ${site.siteName}` : site.siteName}
                  </Link>
                  {site.customerName ? (
                    <p className="truncate text-xs text-[var(--ew-muted)]">
                      {site.customerName}
                    </p>
                  ) : null}
                </div>
                <Badge tone="blue">
                  {site.machineCount}{" "}
                  {site.machineCount === 1 ? "machine" : "machines"}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}
