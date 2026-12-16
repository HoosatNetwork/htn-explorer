import { deriveUrls } from "./apiUrls";

const at = (protocol, hostname) => ({ protocol, hostname });

describe("deriveUrls", () => {
  test("the build's variables win", () => {
    const urls = deriveUrls(
      { REACT_APP_API: "https://api.example.org/", REACT_APP_SOCKET: "wss://socket.example.org" },
      at("https:", "explorer.example.net"),
    );
    expect(urls).toEqual({ api: "https://api.example.org", socket: "wss://socket.example.org" });
  });

  test("without them the explorer uses the api. name of its own host", () => {
    expect(deriveUrls({}, at("https:", "explorer.example.org"))).toEqual({
      api: "https://api.explorer.example.org",
      socket: "https://api.explorer.example.org",
    });
    expect(deriveUrls({}, at("http:", "explorer.lan")).api).toBe("http://api.explorer.lan");
  });

  test("only the variable that is set is taken from the build", () => {
    expect(deriveUrls({ REACT_APP_API: "https://rest.example.org" }, at("https:", "explorer.example.org"))).toEqual({
      api: "https://rest.example.org",
      socket: "https://api.explorer.example.org",
    });
  });

  test("localhost and IP addresses use the servers' default ports", () => {
    expect(deriveUrls({}, at("http:", "localhost"))).toEqual({
      api: "http://localhost:8000",
      socket: "http://localhost:8001",
    });
    expect(deriveUrls({}, at("http:", "192.168.1.20")).api).toBe("http://192.168.1.20:8000");
    expect(deriveUrls({}, at("http:", "[::1]")).socket).toBe("http://[::1]:8001");
  });
});
