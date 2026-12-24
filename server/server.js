require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const healthRoutes = require("./routes/healthRoutes");
const errorRoutes = require("./routes/errorRoutes");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const port = process.env.PORT || 8000;

app.use(express.json());
app.use("/api/health", healthRoutes);
app.use("/api/errors", errorRoutes);
app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
}

startServer();
