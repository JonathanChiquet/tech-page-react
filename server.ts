const server = Bun.serve({
  hostname: "0.0.0.0",
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    let path = url.pathname;

    // Serve static files from dist/
    if (path === "/") {
      path = "/index.html";
    }

    const file = Bun.file(`./dist${path}`);

    if (await file.exists()) {
      return new Response(file);
    }

    // SPA fallback: serve index.html for client-side routes
    return new Response(Bun.file("./dist/index.html"));
  },
});

const localIP = Object.values(require("os").networkInterfaces())
  .flat()
  .find((i: any) => i?.family === "IPv4" && !i?.internal)?.address;

console.log(`Server running at:`);
console.log(`  Local:   http://localhost:${server.port}`);
console.log(`  Network: http://${localIP}:${server.port}`);
