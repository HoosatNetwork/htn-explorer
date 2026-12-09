import { useEffect, useState } from "react";
import { getAddressTypesSummary } from "./htn-api-client";

// One address type's share of all addresses with a balance, from /addresses/types/summary.
// Returns null when the server does not report this type (older REST server) or no address holds a balance.
export function typeShare(summary, type) {
  const entry = summary?.types?.[type];
  const total = summary?.total;
  if (!entry || !total || !total.addresses || !total.sompi) return null;
  return {
    addresses: entry.addresses,
    htn: entry.sompi / 100000000,
    addressPercent: (entry.addresses / total.addresses) * 100,
    htnPercent: (entry.sompi / total.sompi) * 100,
  };
}

// The summary for any page or component; null until loaded or when the endpoint is missing.
export function useAddressTypesSummary() {
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    let live = true;
    getAddressTypesSummary()
      .then((s) => live && setSummary(s))
      .catch(() => live && setSummary(null));
    return () => {
      live = false;
    };
  }, []);
  return summary;
}
