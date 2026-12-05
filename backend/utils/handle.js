// An error we expect and want to show to the user (wrong input, not allowed, ...)
class ClientError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

// Wraps an async route: ClientError becomes a clean response, anything else a 500
function handle(fn) {
  return (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch((err) => {
      if (err instanceof ClientError) {
        return res
          .status(err.status)
          .json({ message: err.message, error: err.message, ...err.extra });
      }
      console.error(err);
      res.status(500).json({ message: 'Something went wrong. Please try again.' });
    });
}

module.exports = { handle, ClientError };