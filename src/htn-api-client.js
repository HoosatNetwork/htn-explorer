import { API_URL } from "./apiUrls";
const API_BASE = API_URL + "/";

export async function getBlock(hash) {
  const res = await fetch(`${API_BASE}blocks/${hash}`, {})
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

export async function getInfo() {
  const res = await fetch(`${API_BASE}info/htnd`, {})
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

export async function getTransaction(hash) {
  const res = await fetch(`${API_BASE}transactions/${hash}`, {})
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

export async function getBlockdagInfo() {
  const res = await fetch(`${API_BASE}info/blockdag`, {})
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

export async function getCoinSupply() {
  const res = await fetch(`${API_BASE}info/coinsupply`, {})
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

export async function getAddressBalance(addr) {
  const res = await fetch(`${API_BASE}addresses/${addr}/balance`, {})
    .then((response) => response.json())
    .then((data) => {
      return data.balance;
    });
  return res;
}

export async function getAddressTxCount(addr) {
  const res = await fetch(`${API_BASE}addresses/${addr}/transactions-count`, {})
    .then((response) => response.json())
    .then((data) => {
      return data.total;
    });
  return res;
}

export async function getAddressUtxos(addr) {
  const res = await fetch(`${API_BASE}addresses/${addr}/utxos`, {})
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

export async function getHalving() {
  const res = await fetch(`${API_BASE}info/halving`, {})
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

// The lists below are asked without the signature scripts of the inputs: no list shows
// them, and they are several kilobytes each for ML-DSA inputs. Only the transaction page
// needs them and it uses getTransaction(). A server that does not know the parameter
// ignores it and sends them as before.
// Each input comes with the address and the amount of the output it spends.
export async function getTransactionsFromAddress(addr, limit = 20, offset = 0) {
  const res = await fetch(
    `${API_BASE}addresses/${addr}/full-transactions?limit=${limit}&offset=${offset}&resolve_previous_outpoints=light&signature_scripts=false`,
    {
      headers: {
        "content-type": "application/json",
      },
      method: "GET",
    }
  )
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

export async function getTransactions(tx_list, inputs, outputs) {
  const res = await fetch(`${API_BASE}transactions/search?signature_scripts=false`, {
    headers: {
      "content-type": "application/json",
    },
    method: "POST",
    body: JSON.stringify({ transactionIds: tx_list }),
  })
    .then((response) => response.json())
    .then((data) => {
      return data;
    });
  return res;
}

// Addresses with a balance, and the sompi they hold, per address type
// (schnorr, ecdsa, schnorr_hash, ecdsa_hash, mldsa44, p2sh, multisig, multisig_hash, other).
export async function getAddressTypesSummary() {
  const res = await fetch(`${API_BASE}addresses/types/summary`, {});
  if (!res.ok) throw new Error(`addresses/types/summary: HTTP ${res.status}`);
  return res.json();
}
