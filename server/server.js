// server/server.js
const express = require("express");
const path = require("path");
const cors = require("cors");
const routes = require("./routes");
const db = require("./config/connection");

// load .env (if present)
require("dotenv").config();

const PORT = process.env.PORT || 5000;
const app = express();

// FRONTEND_URL is used for CORS origin (set in .env for dev or in Render for prod)
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

// Enable CORS so frontend (3000) can communicate with backend (5000)
// Allows credentials in case you later use cookies; if you only use JWT in headers, credentials:true is fine but not strictly required.
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

// parse body
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve up static assets if in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/build")));
}

app.use(routes);

db.once("open", () => {
  app.listen(PORT, () => {
    console.log(`API server running on port ${PORT}!`);
    console.log(`Accepting requests from: ${FRONTEND_URL}`);
  });
});
