function errorHandler(error, req, res, next) {
  const statusCode = res.statusCode >= 400 ? res.statusCode : 500;

  res.status(statusCode).json({
    status: "error",
    message: error.message || "Internal server error",
  });
}

module.exports = errorHandler;
