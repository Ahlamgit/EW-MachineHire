import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteMachinesTable } from "@/components/dashboard/site-machines-table";
import { DemoBanner } from "@/components/shared/demo-banner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSiteMachines } from "@/features/dashboard/machines-by-site";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const data = await getSiteMachines(id);
  const name = data.siteMeta?.siteName ?? "Work site";
  return { title: `${name} · Machines by Site` };
}

export default async function SiteMachinesPage({ params }: PageProps) {
  const { id } = await params;
  const data = await getSiteMachines(id);

  if (!data.siteMeta && data.sites.length === 0) {
    notFound();
  }

  const demo = data.source === "demo";
  const meta = data.siteMeta ?? {
    siteKey: id,
    siteId: id,
    siteName: data.sites[0]?.siteName ?? "Work site",
    customerName: data.sites[0]?.customerName ?? null,
    address: null,
  };
  const current = data.sites[0]?.machines ?? [];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[var(--ew-muted)]">
            <Link href="/" className="text-[var(--ew-blue)] hover:underline">
              Dashboard
            </Link>
            {" · Machines by Site"}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ew-black)]">
            {demo ? `DEMO · ${meta.siteName}` : meta.siteName}
          </h1>
          <p className="text-sm text-[var(--ew-muted)]">
            {meta.customerName ? `${meta.customerName} · ` : null}
            Current machines from <strong>active hires</strong> at this work
            site (not yard/branch).
          </p>
          {meta.address ? (
            <p className="text-xs text-[var(--ew-muted)]">{meta.address}</p>
          ) : null}
        </div>
        <Badge tone={demo ? "yellow" : data.source === "supabase" ? "green" : "yellow"}>
          {demo ? "DEMO" : data.source === "supabase" ? "Live data" : "Unavailable"}
        </Badge>
      </div>

      {demo ? (
        <div className="space-y-2">
          <DemoBanner />
          {data.liveDataDeps?.length ? (
            <div className="rounded-md border border-[var(--ew-border)] px-3 py-2 text-xs text-[var(--ew-muted)]">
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

      {data.message && data.source === "unavailable" ? (
        <p className="rounded-md border border-[var(--ew-yellow)] bg-[var(--ew-yellow-soft)] px-3 py-2 text-sm">
          {data.message}
        </p>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Current machines</CardTitle>
            <Badge tone="blue">
              {current.length} {current.length === 1 ? "machine" : "machines"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <SiteMachinesTable
            machines={current}
            demo={demo}
            emptyMessage="No active hires at this site."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>History (closed hires)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-xs text-[var(--ew-muted)]">
            Closed hires are excluded from current counts and remain here for
            history.
          </p>
          <SiteMachinesTable
            machines={data.history}
            demo={demo}
            emptyMessage="No closed hires for this site yet."
          />
          {!demo ? (
            <p className="mt-3 text-xs text-[var(--ew-muted)]">
              Full fleet history also on{" "}
              <Link
                href="/hiring-history"
                className="text-[var(--ew-blue)] hover:underline"
              >
                Hiring history
              </Link>
              .
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
