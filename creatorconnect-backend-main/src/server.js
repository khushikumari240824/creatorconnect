import "dotenv/config.js";
import dotenv from "dotenv";
dotenv.config();

import http from "http";

import { Server as IOServer } from "socket.io";
import app from "./app.js";
import connectDB from "./config/db.js";
import registerSocketHandlers from "./sockets/socket.js";


const PORT = process.env.PORT || 3000;

connectDB();


const server = http.createServer(app);
// setup socket.io
const io = new IOServer(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  },
});

registerSocketHandlers(io);

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} already in use, please free it or choose another.`);
    process.exit(1);
  }

  throw err;
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
