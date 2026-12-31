import { ADDRESS_TYPES, addressType, addressVersion, typeShare } from "./addressTypes";

const summary = {
  total: { addresses: 200, sompi: 1000 * 100000000 },
  types: { mldsa44: { addresses: 2, sompi: 5 * 100000000 }, schnorr: { addresses: 198, sompi: 995 * 100000000 } },
};

test("computes one type's share of addresses and HTN", () => {
  expect(typeShare(summary, "mldsa44")).toEqual({ addresses: 2, htn: 5, addressPercent: 1, htnPercent: 0.5 });
});

test("returns null for a missing type, a missing summary or an empty total", () => {
  expect(typeShare(summary, "nosuchtype")).toBeNull();
  expect(typeShare(null, "mldsa44")).toBeNull();
  expect(typeShare({ total: { addresses: 0, sompi: 0 }, types: summary.types }, "mldsa44")).toBeNull();
});

// The two characters bech32 makes of a version byte (payload bits 0), as HTND's util/address.go encodes it.
const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const lead = (version, payloadBits = 0) => CHARSET[version >> 3] + CHARSET[((version & 7) << 2) | payloadBits];

test("reads the version byte from the first two characters", () => {
  expect(addressVersion("hoosat:qqxyz")).toBe(0);
  expect(addressVersion("hoosat:qpxyz")).toBe(0); // the second character's low two bits are payload
  expect(addressVersion("hoosat:qyxyz")).toBe(1);
  expect(addressVersion("hoosat:qsxyz")).toBe(4);
  expect(addressVersion("HOOSAT:QNXYZ")).toBe(4);
  expect(addressVersion("hoosat:pzxyz")).toBe(8);
});

test("finds every row of the table, whatever the payload's first bits and the prefix", () => {
  for (const [version, row] of Object.entries(ADDRESS_TYPES)) {
    for (let bits = 0; bits < 4; bits++) {
      for (const prefix of ["hoosat", "hoosattest"]) {
        const type = addressType(`${prefix}:${lead(Number(version), bits)}xyz`);
        expect(type).toEqual({ version: Number(version), ...row });
      }
    }
  }
});

test("names an unknown version by its number", () => {
  expect(addressType(`hoosat:${lead(11)}xyz`)).toMatchObject({ version: 11, key: "other", label: "Address version 11" });
});

test("gives null for anything that is not an address", () => {
  for (const bad of [undefined, null, "", 42, "hoosat:", "hoosat:q", "hoosat:b1xyz"]) {
    expect(addressVersion(bad)).toBeNull();
    expect(addressType(bad)).toBeNull();
  }
});

test("the table's keys are the REST server's type names, each once", () => {
  const keys = Object.values(ADDRESS_TYPES).map((t) => t.key);
  expect(keys).toEqual(["schnorr", "ecdsa", "schnorr_hash", "ecdsa_hash", "mldsa44", "p2sh", "multisig", "multisig_hash"]);
});

test("only the types with a readable public key are marked key-visible, only ML-DSA post-quantum", () => {
  const withTone = (tone) => Object.values(ADDRESS_TYPES).filter((t) => t.tone === tone).map((t) => t.key);
  expect(withTone("key-visible")).toEqual(["schnorr", "ecdsa", "multisig"]);
  expect(withTone("post-quantum")).toEqual(["mldsa44"]);
  expect(withTone(undefined)).toEqual(["schnorr_hash", "ecdsa_hash", "p2sh", "multisig_hash"]);
});
