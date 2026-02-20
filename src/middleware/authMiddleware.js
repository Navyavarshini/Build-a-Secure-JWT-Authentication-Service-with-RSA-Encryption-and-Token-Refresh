const jwtUtil = require('../utils/jwt');

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
      return res.status(401).json({
        error: "unauthorized",
        message: "No token provided"
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        error: "unauthorized",
        message: "Invalid token format"
      });
    }

    const decoded = jwtUtil.verifyAccessToken(token);

    req.user = decoded;

    next();

  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: "token_expired",
        message: "Access token has expired."
      });
    }

    return res.status(401).json({
      error: "invalid_token",
      message: "Invalid token"
    });
  }
};
