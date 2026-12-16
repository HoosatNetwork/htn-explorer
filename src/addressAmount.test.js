import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { getAddressAmount } from "./addressAmount";
import TransactionItem from "./components/TransactionItem";

const ADDR = "hoosat:mine";
const HASH = "ab".repeat(32);
const out = (address, amount) => ({ script_public_key_address: address, amount });
const inp = (address, amount, index = 0) => ({
  previous_outpoint_hash: HASH,
  previous_outpoint_index: index,
  previous_outpoint_address: address,
  previous_outpoint_amount: amount,
});

describe("getAddressAmount", () => {
  test("counts what was received", () => {
    expect(getAddressAmount(ADDR, [out(ADDR, 150000000), out("hoosat:other", 7)], [inp("hoosat:other", 9)])).toBe(1.5);
  });

  test("counts what was spent, with all its digits", () => {
    expect(getAddressAmount(ADDR, [out("hoosat:other", 1)], [inp(ADDR, 123456712345678)])).toBe(-1234567.12345678);
  });

  test("takes the change off what was spent", () => {
    const inputs = Array.from({ length: 88 }, (_, i) => inp(ADDR, 10000000, i));
    expect(getAddressAmount(ADDR, [out(ADDR, 879120000)], inputs)).toBe(-0.0088);
  });

  test("counts a coinbase, which has no inputs", () => {
    expect(getAddressAmount(ADDR, [out(ADDR, 100000000)], null)).toBe(1);
  });

  test("is null when an input came without its amount", () => {
    expect(getAddressAmount(ADDR, [out(ADDR, 5)], [inp(ADDR, 3), inp(null, null, 1)])).toBeNull();
    expect(getAddressAmount(ADDR, [out(ADDR, 5)], [{ previous_outpoint_hash: HASH, previous_outpoint_index: 0 }])).toBeNull();
  });
});

describe("TransactionItem on the address page", () => {
  const show = (outputs, inputs) =>
    render(
      <MemoryRouter>
        <TransactionItem
          transaction={{ transaction_id: "cd".repeat(32), block_time: 0, is_accepted: true, outputs, inputs }}
          addr={ADDR}
          price={1}
          blueScore={0}
          getAmount={(o, i) => getAddressAmount(ADDR, o, i)}
          detailedView={true}
        />
      </MemoryRouter>,
    );

  test("shows the whole amount and the inputs with their address", () => {
    show([out("hoosat:other", 123456712145678)], [inp(ADDR, 123456712345678)]);
    expect(screen.getAllByText("-1,234,567.12345678 HTN")).toHaveLength(2);
    screen.getByText(ADDR);
  });

  test("shows an amount of zero as zero", () => {
    show([out(ADDR, 5)], [inp(ADDR, 5)]);
    screen.getByText("0 HTN");
  });

  test("shows an amount it cannot tell as unknown", () => {
    show([out(ADDR, 5)], [inp(null, null)]);
    expect(screen.getAllByText("Unknown")).toHaveLength(2);
    screen.getByText(`${HASH} #0`);
  });
});
