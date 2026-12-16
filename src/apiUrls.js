// Where the explorer finds its REST API and its socket server.
//
// REACT_APP_API and REACT_APP_SOCKET, set at build time, always win. Without them the
// explorer points at its own deployment instead of a fixed public host: served from
// https://explorer.example.org it uses https://api.explorer.example.org for both
// (socket.io under /ws/). On localhost or a bare IP address, where an "api." name
// cannot exist, it uses the servers' default ports 8000 (REST) and 8001 (socket).

const withoutTrailingSlash = (url) => url.replace(/\/+$/, "");

const isLocalHost = (hostname) =>
  hostname === "localhost" ||
  hostname.endsWith(".localhost") ||
  /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) ||
  hostname.includes(":"); // IPv6 literal

export function deriveUrls(env, location) {
  const protocol = location.protocol === "http:" ? "http:" : "https:";
  const hostname = location.hostname || "localhost";
  const local = isLocalHost(hostname);
  const host = hostname.includes(":") ? `[${hostname.replace(/^\[|\]$/g, "")}]` : hostname;

  const defaultApi = local ? `${protocol}//${host}:8000` : `${protocol}//api.${hostname}`;
  const defaultSocket = local ? `${protocol}//${host}:8001` : defaultApi;

  return {
    api: withoutTrailingSlash(env.REACT_APP_API || defaultApi),
    socket: withoutTrailingSlash(env.REACT_APP_SOCKET || defaultSocket),
  };
}

const urls = deriveUrls(
  { REACT_APP_API: process.env.REACT_APP_API, REACT_APP_SOCKET: process.env.REACT_APP_SOCKET },
  typeof window !== "undefined" ? window.location : { protocol: "http:", hostname: "localhost" },
);

export const API_URL = urls.api;
export const SOCKET_URL = urls.socket;
