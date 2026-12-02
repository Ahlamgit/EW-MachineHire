import type { HireDurationType } from "@/types";

/**
 * Display planned end from activated_at + duration fields.
 * open_ended → "Open-ended". Pricing/billing remain Open — display only.
 */
export function formatPlannedEnd(options: {
  durationType: HireDurationType;
  plannedDurationValue: number | null;
  activatedAt: string | null;
}): string {
  if (options.durationType === "open_ended") {
    return "Open-ended";
  }

  if (!options.activatedAt || options.plannedDurationValue == null) {
    return "—";
  }

  const start = new Date(options.activatedAt);
  if (Number.isNaN(start.getTime())) {
    return "—";
  }

  const value = Number(options.plannedDurationValue);
  if (!Number.isFinite(value) || value <= 0) {
    return "—";
  }

  const end = new Date(start.getTime());
  switch (options.durationType) {
    case "hours":
      end.setTime(end.getTime() + value * 60 * 60 * 1000);
      break;
    case "days":
      end.setUTCDate(end.getUTCDate() + value);
      break;
    case "months": {
      const months = Math.trunc(value);
      end.setUTCMonth(end.getUTCMonth() + months);
      break;
    }
    default:
      return "—";
  }

  return end.toLocaleString();
}
