const pool = require('../models/db');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

// password validation function
function isValidPassword(password) {
  const regex = /^(?=.*[0-9])(?=.*[!@#$%^&*])/;
  return password.length >= 8 && regex.test(password);
}

exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // validation
    if (!username || !email || !password) {
      return res.status(400).json({
        error: "invalid_input",
        message: "Username, email, and password are required"
      });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({
        error: "weak_password",
        message: "Password must be at least 8 characters with one number and one special character"
      });
    }

    // check existing user
    const existing = await pool.query(
      'SELECT * FROM users WHERE username=$1 OR email=$2',
      [username, email]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({
        error: "conflict",
        message: "Username or email already exists"
      });
    }

    // hash password
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    // insert user
    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1,$2,$3) RETURNING id, username',
      [username, email, password_hash]
    );

    return res.status(201).json({
      id: result.rows[0].id,
      username: result.rows[0].username,
      message: "User registered successfully"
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
const { v4: uuidv4 } = require('uuid');

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const result = await pool.query(
      'SELECT * FROM users WHERE username=$1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "unauthorized",
        message: "Invalid username or password"
      });
    }

    const user = result.rows[0];

    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid) {
      return res.status(401).json({
        error: "unauthorized",
        message: "Invalid username or password"
      });
    }

    // generate access token
    const accessToken = jwtUtil.generateAccessToken(user);

    // generate refresh token
    const refreshToken = uuidv4();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + parseInt(process.env.REFRESH_TOKEN_EXPIRES_DAYS));

    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1,$2,$3)',
      [user.id, refreshToken, expiresAt]
    );

    return res.json({
      token_type: "Bearer",
      access_token: accessToken,
      expires_in: parseInt(process.env.ACCESS_TOKEN_EXPIRES_IN),
      refresh_token: refreshToken
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error"
    });
  }
};


exports.refresh = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(401).json({
        error: "unauthorized",
        message: "Refresh token is required"
      });
    }

    const result = await pool.query(
      'SELECT * FROM refresh_tokens WHERE token=$1',
      [refresh_token]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        error: "unauthorized",
        message: "Invalid refresh token"
      });
    }

    const tokenData = result.rows[0];

    // check expiry
    if (new Date(tokenData.expires_at) < new Date()) {
      return res.status(401).json({
        error: "unauthorized",
        message: "Refresh token expired"
      });
    }

    // get user
    const userResult = await pool.query(
      'SELECT * FROM users WHERE id=$1',
      [tokenData.user_id]
    );

    const user = userResult.rows[0];

    const accessToken = require('../utils/jwt').generateAccessToken(user);

    return res.json({
      token_type: "Bearer",
      access_token: accessToken,
      expires_in: 900
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error"
    });
  }
};

exports.logout = async (req, res) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({
        error: "invalid_input",
        message: "Refresh token is required"
      });
    }

    await pool.query(
      'DELETE FROM refresh_tokens WHERE token=$1',
      [refresh_token]
    );

    return res.status(204).send();

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: "server_error",
      message: "Internal server error"
    });
  }
};


