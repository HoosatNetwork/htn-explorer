import { render, screen } from "@testing-library/react";
import AddressTypeBadge from "./AddressTypeBadge";

test("names the type of an address and explains it in the tooltip", () => {
  render(<AddressTypeBadge address="hoosat:qr0000000000000000000000000000000000000000000000000000000000" />);
  const badge = screen.getByText("Schnorr public key");
  expect(badge.getAttribute("title")).toMatch(/Schnorr public key\. .*Address version 0\./);
  expect(badge.className).toBe("address-type-badge address-type-badge-key-visible");
});

test("gives an ML-DSA address the post-quantum colour and a hash type none", () => {
  render(<AddressTypeBadge address="hoosat:qs0000000000000000000000000000000000000000000000000000000000" />);
  expect(screen.getByText("ML-DSA-44 key hash").className).toBe("address-type-badge address-type-badge-post-quantum");
  render(<AddressTypeBadge address="hoosat:pz0000000000000000000000000000000000000000000000000000000000" />);
  expect(screen.getByText("Script hash").className).toBe("address-type-badge");
});

test("renders nothing without a usable address", () => {
  const { container } = render(
    <div>
      <AddressTypeBadge address={undefined} />
      <AddressTypeBadge address="" />
      <AddressTypeBadge address="hoosat:" />
      <AddressTypeBadge address="hoosat:b1" />
    </div>,
  );
  expect(container.textContent).toBe("");
});
