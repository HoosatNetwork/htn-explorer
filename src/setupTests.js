// Loaded by Jest only (react-scripts runs src/setupTests.js before each test
// file); the production build does not include it.

// jsdom, the test environment, has no TextDecoder, which every browser has;
// bech32.js uses it for miner tags. Node's is the same API.
import { TextDecoder } from "util";

if (typeof global.TextDecoder === "undefined") {
  global.TextDecoder = TextDecoder;
}
