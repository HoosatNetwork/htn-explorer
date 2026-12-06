import React from "react";
import { typeShare, useAddressTypesSummary } from "../addressTypes";
import { numberWithCommas } from "../helper";

// Default view of one address type's share. Renders nothing until data exists, so it is safe anywhere.
// Other pages can use useAddressTypesSummary() and typeShare() from ../addressTypes for their own layout.
const AddressTypeShare = ({ type = "mldsa44", label }) => {
  const name = label || (type === "mldsa44" ? "Post-quantum (ML-DSA) addresses" : `${type} addresses`);
  const share = typeShare(useAddressTypesSummary(), type);
  if (!share) return null;
  const pct = (x) => (x > 0 && x < 0.01 ? "< 0.01" : x.toFixed(2));
  return (
    <p className="text-center w-100 mt-4">
      {name}: {numberWithCommas(share.addresses)} ({pct(share.addressPercent)} % of addresses with a balance), holding{" "}
      {share.htn.toLocaleString("en-US", { maximumFractionDigits: share.htn >= 1 ? 0 : 8 })} HTN ({pct(share.htnPercent)} % of HTN on addresses)
    </p>
  );
};

export default AddressTypeShare;
