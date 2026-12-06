import { typeShare } from "./addressTypes";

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
