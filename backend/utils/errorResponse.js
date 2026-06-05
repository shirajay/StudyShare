// ErrorResponse utility class - creates standardized error objects
// This helps us handle errors consistently across the application

class ErrorResponse extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = ErrorResponse;