const pool = require('../models/db');

exports.getProfile = async (req, res) => {
  try {
    const username = req.user.sub;

    const result = await pool.query(
      'SELECT id, username, email FROM users WHERE username=$1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "not_found",
        message: "User not found"
      });
    }

    const user = result.rows[0];

    return res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      roles: ["user"]
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error"
    });
  }
};


const jwtUtil = require('../utils/jwt');

exports.verifyToken = (req, res) => {
  try {
    const token = req.query.token;

    if (!token) {
      return res.json({
        valid: false,
        reason: "Token is required"
      });
    }

    const decoded = jwtUtil.verifyAccessToken(token);

    return res.json({
      valid: true,
      claims: {
        iss: decoded.iss,
        sub: decoded.sub,
        exp: decoded.exp,
        roles: decoded.roles
      }
    });

  } catch (err) {
    return res.json({
      valid: false,
      reason: err.message
    });
  }
};

