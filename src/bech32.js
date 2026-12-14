/* global BigInt */

const charset = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

const fromHex = (hex) => {
  let arr = [];
  for (let n = 0; n < hex.length; n += 2) {
    arr.push(parseInt(hex.substr(n, 2), 16));
  }
  return arr;
};

const toWords = (data) => {
  let value = 0;
  let bits = 0;
  const maxV = (1 << 5) - 1;
  const result = [];
  for (let i = 0; i < data.length; ++i) {
    value = (value << 8) | data[i];
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      result.push((value >> bits) & maxV);
    }
  }
  if (bits > 0) {
    result.push((value << (5 - bits)) & maxV);
  }
  return result;
};

const polymod = (values) => {
  let c = 1n;
  for (let d of values) {
    let c0 = c >> 35n;
    c = ((c & 0x07ffffffffn) << 5n) ^ BigInt(d);
    if (c0 & 0x01n) c ^= 0x98f2bc8e61n;
    if (c0 & 0x02n) c ^= 0x79b76d99e2n;
    if (c0 & 0x04n) c ^= 0xf33e5fb3c4n;
    if (c0 & 0x08n) c ^= 0xae2eabe2a8n;
    if (c0 & 0x10n) c ^= 0x1e4f43e470n;
  }
  return c ^ 1n;
};

const encodeAddress = (prefix, payload, version) => {
  let data = [version].concat(payload);

  let address = toWords(data);
  let checksum_num = polymod([...Array.from(prefix).map((c) => c.charCodeAt(0) & 0x1f), 0, ...address, 0, 0, 0, 0, 0, 0, 0, 0]);
  let checksum = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 8; i++) {
    checksum[7 - i] = Number((checksum_num >> (5n * BigInt(i))) & 0x1fn);
  }
  return prefix + ":" + [...address, ...checksum].map((c) => charset[c]).join("");
};

// From block version 8 on, HTND puts 8 bytes of entropy after the blue score
// and subsidy, so the miner's script starts 8 bytes later (HTND
// coinbasemanager/payload.go, coinbaseEntropyActivationVersion).
const COINBASE_ENTROPY_VERSION = 8;

// The payout scripts HTND turns into an address and the address version of
// each (txscript/standard.go ExtractScriptPubKeyAddress, util/address.go).
// The address type follows from the script's shape alone: the script version
// in the payload is 0 for every type. Any other script, multisig included,
// has no address.
const PAYOUT_SCRIPTS = [
  // <32-byte key> OP_CHECKSIG
  { version: 0x00, before: [0x20], size: 32, after: [0xac] },
  // <33-byte key> OP_CHECKSIGECDSA
  { version: 0x01, before: [0x21], size: 33, after: [0xab] },
  // OP_DUP OP_BLAKE2B <32-byte hash> OP_EQUALVERIFY OP_CHECKSIG
  { version: 0x02, before: [0x76, 0xaa, 0x20], size: 32, after: [0x88, 0xac] },
  // ... OP_EQUALVERIFY OP_CHECKSIGECDSA
  { version: 0x03, before: [0x76, 0xaa, 0x20], size: 32, after: [0x88, 0xab] },
  // ... OP_EQUALVERIFY OP_CHECKSIGMLDSA44
  { version: 0x04, before: [0x76, 0xaa, 0x20], size: 32, after: [0x88, 0xa6] },
  // OP_BLAKE2B <32-byte hash> OP_EQUAL
  { version: 0x08, before: [0xaa, 0x20], size: 32, after: [0x87] },
];

const payoutAddress = (script) => {
  for (const { version, before, size, after } of PAYOUT_SCRIPTS) {
    if (script.length !== before.length + size + after.length) continue;
    const matches = (ops, at) => ops.every((op, i) => script[at + i] === op);
    if (matches(before, 0) && matches(after, before.length + size)) {
      return encodeAddress("hoosat", script.slice(before.length, before.length + size), version);
    }
  }
  return "";
};

// Pools write their tag as UTF-8; bytes that are not valid UTF-8 come out as
// U+FFFD instead of breaking the rest of the tag.
const decodeTag = (bytes) => new TextDecoder("utf-8").decode(Uint8Array.from(bytes));

// Returns [miner address, miner tag] of a coinbase payload. The address is ""
// when the payload cannot be read or pays to a script without an address.
// blockVersion is the version in the block's own header: it decides the
// payload layout, which the payload itself does not record, so without it
// nothing is read.
export const parsePayload = (payload, blockVersion) => {
  const headerVersion = typeof blockVersion === "string" && /^\d+$/.test(blockVersion) ? Number(blockVersion) : blockVersion;
  if (!payload || !Number.isInteger(headerVersion)) return ["", ""];

  const buffer = fromHex(payload);
  // blue score (8 bytes) + subsidy (8) [+ entropy (8)]
  const prefix = headerVersion >= COINBASE_ENTROPY_VERSION ? 24 : 16;
  // then the script version (2 bytes, little endian) and the script length
  if (buffer.length < prefix + 3) return ["", ""];
  const scriptVersion = buffer[prefix] | (buffer[prefix + 1] << 8);
  const scriptEnd = prefix + 3 + buffer[prefix + 2];
  if (scriptEnd > buffer.length) return ["", ""];

  const tag = decodeTag(buffer.slice(scriptEnd));
  // HTND gives no address to a script above version 0
  // (constants.MaxScriptPublicKeyVersion).
  if (scriptVersion !== 0) return ["", tag];
  return [payoutAddress(buffer.slice(prefix + 3, scriptEnd)), tag];
};
