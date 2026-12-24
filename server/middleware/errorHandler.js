function errorHandler(error, req, res, next) {
  const errorStatus = error.status || error.statusCode;
  const statusCode =
    Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus <= 599
      ? errorStatus
      : error.name === "ValidationError" || error.name === "CastError"
        ? 400
        : res.statusCode >= 400
          ? res.statusCode
          : 500;

  res.status(statusCode).json({
    status: "error",
    message: error.message || "Internal server error",
  });
}

module.exports = errorHandler;
