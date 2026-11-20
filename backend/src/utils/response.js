// ==========================================
// STANDARD API RESPONSE HELPERS
// ==========================================

function success(res, statusCode, message, data, pagination) {
  const body = {
    success: true,
    message,
    data: data === undefined ? null : data,
  };

  if (pagination) {
    body.pagination = pagination;
  }

  return res.status(statusCode).json(body);
}

function error(res, statusCode, message, err) {
  return res.status(statusCode).json({
    success: false,
    message: message || "Something went wrong",
    error: err || null,
  });
}

module.exports = { success, error };
