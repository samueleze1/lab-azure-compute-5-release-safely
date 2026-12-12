const http = require("http");

http.createServer((req, res) => {
  res.end(
    "Kora Foods menu v2 | slot: " +
    (process.env.SLOT_NAME || "unset") +
    "\n"
  );
}).listen(process.env.PORT || 8080);
