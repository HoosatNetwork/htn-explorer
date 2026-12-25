import { useEffect, useState } from "react";
import { getAddressTypesSummary } from "./htn-api-client";

// Every address type the node can encode, by the address's version byte (HTND util/address.go).
// A new type is one new row here: the badge, its tooltip and the lookup below all read this table.
// `key` is the name the REST server uses for the type in /addresses/types/summary.
// `tone` picks the badge's colour: "key-visible" (amber) where the public key can be read from the
// address itself, "post-quantum" (teal) for a post-quantum signature scheme, none (grey) for the rest,
// where a hash hides the key or script until the address spends.
export const ADDRESS_TYPES = {
  0x00: {
    key: "schnorr",
    label: "Schnorr public key",
    description: "Pays to a Schnorr public key. The key is part of the address.",
    tone: "key-visible",
  },
  0x01: {
    key: "ecdsa",
    label: "ECDSA public key",
    description: "Pays to an ECDSA public key. The key is part of the address.",
    tone: "key-visible",
  },
  0x02: {
    key: "schnorr_hash",
    label: "Schnorr key hash",
    description: "Pays to the BLAKE2b hash of a Schnorr public key. The key is published when the address spends.",
  },
  0x03: {
    key: "ecdsa_hash",
    label: "ECDSA key hash",
    description: "Pays to the BLAKE2b hash of an ECDSA public key. The key is published when the address spends.",
  },
  0x04: {
    key: "mldsa44",
    label: "ML-DSA-44 key hash",
    description: "Pays to the BLAKE2b hash of an ML-DSA-44 public key, a post-quantum signature scheme (FIPS 204).",
    tone: "post-quantum",
  },
  0x08: { key: "p2sh", label: "Script hash", description: "Pays to the BLAKE2b hash of a script (P2SH)." },
  0x09: {
    key: "multisig",
    label: "Multisig script",
    description: "Pays to a multisig script. The script, with its public keys, is part of the address.",
    tone: "key-visible",
  },
  0x0a: { key: "multisig_hash", label: "Multisig script hash", description: "Pays to the BLAKE2b hash of a multisig script." },
};

const BECH32_CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

// The version byte of an address, read from the two characters after "<prefix>:". Bech32 packs the byte
// into them: the first holds its top 5 bits, the second its low 3 bits. Works for any prefix (hoosat:,
// hoosattest:). Returns null for anything that is not an address.
export function addressVersion(address) {
  if (typeof address !== "string") return null;
  const body = address.slice(address.indexOf(":") + 1).toLowerCase();
  const high = BECH32_CHARSET.indexOf(body[0]);
  const low = BECH32_CHARSET.indexOf(body[1]);
  if (body.length < 2 || high < 0 || low < 0) return null;
  return (high << 3) | (low >> 2);
}

// The table row for an address, with its version. A version without a row (a type newer than this
// explorer) still gets a plain entry, so the page says what it sees instead of hiding it.
export function addressType(address) {
  const version = addressVersion(address);
  if (version === null) return null;
  const known = ADDRESS_TYPES[version];
  if (known) return { version, ...known };
  return { version, key: "other", label: `Address version ${version}`, description: "This explorer does not know this address type yet." };
}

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
