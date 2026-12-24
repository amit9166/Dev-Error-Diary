const express = require("express");
const healthRoutes = require("./routes/healthRoutes");
const errorRoutes = require("./routes/errorRoutes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());
app.use("/api/health", healthRoutes);
app.use("/api/errors", errorRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
