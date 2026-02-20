#!/bin/bash

set -e

echo "Creating keys directory..."
mkdir -p keys

echo "Generating RSA private key..."
openssl genrsa -out keys/private.pem 2048

echo "Extracting public key..."
openssl rsa -in keys/private.pem -pubout -out keys/public.pem

echo "Keys generated successfully!"
