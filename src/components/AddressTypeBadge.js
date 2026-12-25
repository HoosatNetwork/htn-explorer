import React from "react";
import { addressType } from "../addressTypes";
import "./AddressTypeBadge.scss";

// The type of an address as a small label, from the table in ../addressTypes.
// Renders nothing for a missing or malformed address, so it is safe next to any address.
const AddressTypeBadge = ({ address, className = "" }) => {
  const type = addressType(address);
  if (!type) return null;
  return (
    <span
      className={`address-type-badge ${type.tone ? `address-type-badge-${type.tone}` : ""} ${className}`.trim()}
      title={`${type.description} Address version ${type.version}.`}
      data-address-type={type.key}
    >
      {type.label}
    </span>
  );
};

export default React.memo(AddressTypeBadge);
