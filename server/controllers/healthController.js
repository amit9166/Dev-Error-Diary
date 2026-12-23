const mongoose = require("mongoose");

function getHealth(req, res) {
  const databaseConnected = mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    status: databaseConnected ? "ok" : "unavailable",
    api: "ok",
    database: databaseConnected ? "connected" : "disconnected",
  });
}

module.exports = { getHealth };
