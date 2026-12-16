// What a transaction moved for addr, in HTN: its outputs to addr minus the outputs of addr
// that it spends. The inputs need previous_outpoint_address and previous_outpoint_amount
// (resolve_previous_outpoints=light). Returns null when an input came without its amount,
// because the sum would be wrong. Adds up sompi, so that no float error builds up.
export function getAddressAmount(addr, outputs, inputs) {
  let sompi = 0;
  for (const output of outputs || []) {
    if (output.script_public_key_address === addr) {
      sompi += output.amount;
    }
  }
  for (const input of inputs || []) {
    if (input.previous_outpoint_amount == null) {
      return null;
    }
    if (input.previous_outpoint_address === addr) {
      sompi -= input.previous_outpoint_amount;
    }
  }
  return sompi / 100000000;
}
