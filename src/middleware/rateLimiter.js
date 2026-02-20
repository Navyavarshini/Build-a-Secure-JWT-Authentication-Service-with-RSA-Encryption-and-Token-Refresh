const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  message: {
    error: "too_many_requests",
    message: "Too many login attempts. Please try again later."
  },
  standardHeaders: true, // adds X-RateLimit-* headers
  legacyHeaders: false,
  skipSuccessfulRequests: true // only count failed attempts
});

module.exports = loginLimiter;
