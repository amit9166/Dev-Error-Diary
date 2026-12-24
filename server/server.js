require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");
const port = process.env.PORT || 8000;

async function startServer() {
  try {
    await connectDB();
    app.listen(port, "127.0.0.1", () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
}

startServer();
