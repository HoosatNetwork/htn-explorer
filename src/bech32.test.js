import { parsePayload } from "./bech32";

// Hex of a UTF-8 string, for miner tags.
const hexOf = (text) => Buffer.from(text, "utf8").toString("hex");

// A coinbase payload: blue score and subsidy (16 bytes, here zero), from
// block version 8 on 8 bytes of entropy, the script version (2 bytes, little
// endian), the script length, the script, then the miner tag.
const buildPayload = (script, { blockVersion = 11, scriptVersion = "0000", tag = "" } = {}) =>
  "00".repeat(blockVersion >= 8 ? 24 : 16) +
  scriptVersion +
  (script.length / 2).toString(16).padStart(2, "0") +
  script +
  hexOf(tag);

describe("parsePayload", () => {
  // Coinbases of mainnet blocks as the API and the node returned them on
  // 2026-10-26, and the address HTND derives for each miner's script (the
  // verboseData address of a coinbase output paying that script).
  test.each([
    [
      "2aa23d94c69e421f92e6834d9aa5be0899d4c35844641a35174d92ef2997d28a",
      10,
      "5935300d00000000550d794f000000007f28531cda1fe70000002220ed76955054c701d3e96b0743bb4af583ed6b8230ed522c9c74f03cca48a82d50ac" +
        "322e31372e342d3565666138306532642f4d696e6564207669612068746e2d7374726174756d2d6272696467652076657273696f6e2076312e382e30",
      "hoosat:qrkhd92s2nrsr5lfdvr58w627kp766uzxrk4ytyuwncrejjg4qk4q4jfr8qgu",
      "2.17.4-5efa80e2d/Mined via htn-stratum-bridge version v1.8.0",
    ],
    [
      "6b43be767fc2929cb65b378a5f138f7c81937747555d0c1f61507ed7d7babf1e",
      11,
      "fa1ab10d00000000550d794f00000000cdf86175edaad70100002220ed76955054c701d3e96b0743bb4af583ed6b8230ed522c9c74f03cca48a82d50ac" +
        "322e31382e322d3130623439323837612f4d696e6564207669612068746e2d7374726174756d2d6272696467652076657273696f6e2076312e382e31",
      "hoosat:qrkhd92s2nrsr5lfdvr58w627kp766uzxrk4ytyuwncrejjg4qk4q4jfr8qgu",
      "2.18.2-10b49287a/Mined via htn-stratum-bridge version v1.8.1",
    ],
    [
      "a8ba5c7abf518fbc59326ae2be5296815e1380edb5be01831a217b89ae84be8a",
      11,
      "be23b10d00000000550d794f0000000097d436d76756395c00002220dbcd274294b6b53e1e9b143f7ce6ab213e92b150e24cc0d69ce145edea0f0f04" +
        "ac322e31382e322d3130623439323837612f4d696e656420627920686f6f7361743a717264753666367a6a6a6d74323073376e763272376c38783476" +
        "736e61793433327233796573786b6e6e7335746d303270753873677365337464357165207669612068746e2d7374726174756d2d6272696467652076" +
        "657273696f6e2076322e31382e322d466f7a506f6f6c2d31",
      "hoosat:qrdu6f6zjjmt20s7nv2r7l8x4vsnay432r3yesxknns5tm02pu8sgse3td5qe",
      "2.18.2-10b49287a/Mined by hoosat:qrdu6f6zjjmt20s7nv2r7l8x4vsnay432r3yesxknns5tm02pu8sgse3td5qe via htn-stratum-bridge version v2.18.2-FozPool-1",
    ],
    [
      "500f998848efc5cc799ff9798d1c36cb670de01451914dccecbd2523353c2e9b",
      11,
      "ca23b10d00000000550d794f00000000d949f1f5b501217200002220ace11d3849194d49a467505fae1d11142d44441e23929f6a4d8b32243c4ac066" +
        "ac322e31382e332d6335353063326537372d64697274792f4d696e6564207669612068746e2d7374726174756d2d6272696467652076657273696f6e" +
        "2076312e382e32",
      "hoosat:qzkwz8fcfyv56jdyvag9ltsazy2z63zyrc3e98m2fk9nyfpuftqxvu0ftk2p5",
      "2.18.3-c550c2e77-dirty/Mined via htn-stratum-bridge version v1.8.2",
    ],
    [
      "c55c4877d0a9780562364f54fe890634946051afbb2df97be4124f80029f1962",
      11,
      "ee23b10d00000000550d794f000000003e3832a6dc0394f5000022208818fb6f8a07f851712d1f267ccde14398ec984749481c9ced05890a707a32f2" +
        "ac322e31382e322d3130623439323837612f457665726e3030622020782020486f6f73617420207c2020426c6f636b7320666f7267656420696e2046" +
        "696e6c616e64",
      "hoosat:qzyp37m03grls5t3950jvlxdu9pe3mycgay5s8yua5zcjzns0ge0ytyafawdz",
      "2.18.2-10b49287a/Evern00b  x  Hoosat  |  Blocks forged in Finland",
    ],
  ])("reads the miner of mainnet block %s (version %i)", (hash, version, payload, address, tag) => {
    expect(parsePayload(payload, version)).toEqual([address, tag]);
  });

  test("switches to the 24-byte prefix at exactly block version 8", () => {
    // Written out by hand rather than with buildPayload, which shares the
    // version rule under test: blue score, subsidy, entropy (from a real
    // block), script version 0, length 34, a key script, tag "t".
    const script = "20ed76955054c701d3e96b0743bb4af583ed6b8230ed522c9c74f03cca48a82d50ac";
    const payload = [
      "fa1ab10d00000000", // blue score
      "550d794f00000000", // subsidy
      "cdf86175edaad701", // entropy
      "0000", // script version
      "22", // script length
      script,
      "74", // tag
    ].join("");
    const miner = ["hoosat:qrkhd92s2nrsr5lfdvr58w627kp766uzxrk4ytyuwncrejjg4qk4q4jfr8qgu", "t"];
    for (const version of [8, "8", 9, 10]) {
      expect(parsePayload(payload, version)).toEqual(miner);
    }
    // version 7 reads the entropy as the script version and finds nothing
    expect(parsePayload(payload, 7)).toEqual(["", ""]);
  });

  // Scripts and addresses of real mainnet coins, as the node reported them
  // (GetUtxosByAddresses, 2026-10-26): every address type that exists on
  // mainnet besides the Schnorr key above.
  test.each([
    [
      "an ECDSA key (version 1)",
      "21025c3e20b9d2e0addf7a4b4e4e48d6f1d30de5859d5e9249a81ebeff7b8c8b55ddab",
      "hoosat:qyp9c03qh8fwptwl0f95unjg6mcaxr09skw4ayjf4q0talmm3j94thgjmyg6hdk",
    ],
    [
      "a script hash (version 8)",
      "aa20f42a8dbc0c917db229e97ec364eb36793f669b4de394042d5b85c343a634c45387",
      "hoosat:pr6z4rdupjghmv3fa9lvxe8txeun7e5mfh3egppdtwzuxsaxxnz9x820gts7c",
    ],
    [
      "a key hash (version 2)",
      "76aa200ef5f9989d5a599bdbb91b5e81c8785af8522433b21081c3da287170ba6bc1b488ac",
      "hoosat:qg80t7vcn4d9nx7mhyd4aqwg0pd0s53yxweppqwrmg58zu96d0qmgxqqfkeqd",
    ],
  ])("encodes a payout to %s as the node does", (kind, script, address) => {
    expect(parsePayload(buildPayload(script, { tag: "pool" }), 11)).toEqual([address, "pool"]);
  });

  // No mainnet address of these two types exists yet; the expected values come
  // from an independent encoder that reproduces the node's addresses above.
  test.each([
    ["an ECDSA key hash (version 3)", "ab", "hoosat:qv80t7vcn4d9nx7mhyd4aqwg0pd0s53yxweppqwrmg58zu96d0qmgslumnp3y"],
    ["an ML-DSA-44 key hash (version 4)", "a6", "hoosat:qs80t7vcn4d9nx7mhyd4aqwg0pd0s53yxweppqwrmg58zu96d0qmgfs67gmaj"],
  ])("encodes a payout to %s", (kind, checkSigOp, address) => {
    const script = "76aa200ef5f9989d5a599bdbb91b5e81c8785af8522433b21081c3da287170ba6bc1b488" + checkSigOp;
    expect(parsePayload(buildPayload(script), 11)).toEqual([address, ""]);
  });

  test("reads the miner of a block before version 8 (16-byte prefix)", () => {
    const script = "20ed76955054c701d3e96b0743bb4af583ed6b8230ed522c9c74f03cca48a82d50ac";
    const payload = buildPayload(script, { blockVersion: 7, tag: "miner" });
    expect(parsePayload(payload, 7)).toEqual(["hoosat:qrkhd92s2nrsr5lfdvr58w627kp766uzxrk4ytyuwncrejjg4qk4q4jfr8qgu", "miner"]);
    // The same payload read with the version 8+ layout is not mistaken for a miner.
    expect(parsePayload(payload, 11)[0]).toBe("");
  });

  test("accepts the header version as a number or a numeric string", () => {
    const payload = buildPayload("20" + "aa".repeat(32) + "ac");
    expect(parsePayload(payload, "11")).toEqual(parsePayload(payload, 11));
  });

  test("reads nothing without the block's header version", () => {
    const payload = buildPayload("20" + "aa".repeat(32) + "ac", { tag: "miner" });
    expect(parsePayload(payload)).toEqual(["", ""]);
    expect(parsePayload(payload, null)).toEqual(["", ""]);
    expect(parsePayload(payload, "")).toEqual(["", ""]);
    expect(parsePayload(null, 11)).toEqual(["", ""]);
  });

  test("gives no address for a script HTND gives none, but keeps the tag", () => {
    const key = "aa".repeat(32);
    // a script above version 0
    expect(parsePayload(buildPayload("20" + key + "ac", { scriptVersion: "0100", tag: "t" }), 11)).toEqual(["", "t"]);
    // a 1-of-1 multisig: OP_1 <32-byte key> OP_1 OP_CHECKMULTISIG
    expect(parsePayload(buildPayload("5120" + key + "51ae", { tag: "t" }), 11)).toEqual(["", "t"]);
    // a 33-byte key with the Schnorr OP_CHECKSIG, which the old parser
    // turned into a version-0 address no node can decode
    const key33 = key + "aa";
    expect(parsePayload(buildPayload("21" + key33 + "ac", { tag: "t" }), 11)).toEqual(["", "t"]);
    // a pay-to-pubkey script with a trailing OP_1
    expect(parsePayload(buildPayload("20" + key + "ac51", { tag: "t" }), 11)).toEqual(["", "t"]);
  });

  test("gives nothing for a payload too short for its script", () => {
    // The length byte says 35, but only a complete 34-byte key script
    // follows: without the length check it would be read as an address.
    const versionAndLength = "000023";
    expect(parsePayload("00".repeat(24) + versionAndLength + "20" + "aa".repeat(32) + "ac", 11)).toEqual(["", ""]);
    // too short even for the script version and length
    expect(parsePayload("00".repeat(20), 11)).toEqual(["", ""]);
  });

  test("decodes the miner tag as UTF-8", () => {
    const script = "20" + "aa".repeat(32) + "ac";
    expect(parsePayload(buildPayload(script, { tag: "Kaivos ⛏ Päivä" }), 11)[1]).toBe("Kaivos ⛏ Päivä");
    // a byte that is not valid UTF-8 becomes U+FFFD and the rest survives
    const payload = buildPayload(script) + "ff" + hexOf("pool");
    expect(parsePayload(payload, 11)[1]).toBe("�pool");
  });
});
