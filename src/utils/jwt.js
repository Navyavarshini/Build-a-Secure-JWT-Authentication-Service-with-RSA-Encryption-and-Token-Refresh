const jwt = require('jsonwebtoken');
const fs = require('fs');

const privateKey = fs.readFileSync(process.env.JWT_PRIVATE_KEY_PATH);
const publicKey = fs.readFileSync(process.env.JWT_PUBLIC_KEY_PATH);

exports.generateAccessToken = (user) => {
  const payload = {
    sub: user.username,
    roles: ["user"]
  };

  return jwt.sign(payload, privateKey, {
    algorithm: "RS256",
    expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN,
    issuer: process.env.JWT_ISSUER
  });
};

exports.verifyAccessToken = (token) => {
  return jwt.verify(token, publicKey, {
    algorithms: ["RS256"],
    issuer: process.env.JWT_ISSUER
  });
};
