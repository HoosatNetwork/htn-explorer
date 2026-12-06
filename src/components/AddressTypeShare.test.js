import { act, render, screen } from "@testing-library/react";
import { getAddressTypesSummary } from "../htn-api-client";
import AddressTypeShare from "./AddressTypeShare";

jest.mock("../htn-api-client", () => ({ getAddressTypesSummary: jest.fn() }));

test("shows the ML-DSA share once the summary arrives", async () => {
  getAddressTypesSummary.mockResolvedValue({
    total: { addresses: 200, sompi: 1000 * 100000000 },
    types: { mldsa44: { addresses: 2, sompi: 5 * 100000000 } },
  });
  render(<AddressTypeShare />);
  await screen.findByText(/Post-quantum \(ML-DSA\) addresses: 2 \(1\.00 %/);
  screen.getByText(/holding 5 HTN \(0\.50 % of HTN on addresses\)/);
});

test("renders nothing when the server has no such endpoint", async () => {
  getAddressTypesSummary.mockRejectedValue(new Error("HTTP 404"));
  const { container } = render(<AddressTypeShare />);
  await act(async () => {});
  expect(container.textContent).toBe("");
});

test("shows a tiny balance with its decimals and names other types by their key", async () => {
  getAddressTypesSummary.mockResolvedValue({
    total: { addresses: 10, sompi: 1000 * 100000000 },
    types: { p2sh: { addresses: 1, sompi: 1 } },
  });
  render(<AddressTypeShare type="p2sh" />);
  await screen.findByText(/p2sh addresses: 1 .*holding 0\.00000001 HTN/);
});
