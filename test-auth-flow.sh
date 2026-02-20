#!/bin/bash

API_URL="http://localhost:8080"

USERNAME="testuser$(date +%s)"
EMAIL="$USERNAME@test.com"
PASSWORD="Password@1"

echo "🔹 Registering user..."
REGISTER_RESPONSE=$(curl -s -X POST $API_URL/auth/register \
-H "Content-Type: application/json" \
-d "{
  \"username\": \"$USERNAME\",
  \"email\": \"$EMAIL\",
  \"password\": \"$PASSWORD\"
}")

echo $REGISTER_RESPONSE | jq

echo "🔹 Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST $API_URL/auth/login \
-H "Content-Type: application/json" \
-d "{
  \"username\": \"$USERNAME\",
  \"password\": \"$PASSWORD\"
}")

echo $LOGIN_RESPONSE | jq

ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.access_token')
REFRESH_TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.refresh_token')

echo "🔹 Accessing protected profile..."
curl -s -X GET $API_URL/api/profile \
-H "Authorization: Bearer $ACCESS_TOKEN" | jq

echo "🔹 Refreshing access token..."
REFRESH_RESPONSE=$(curl -s -X POST $API_URL/auth/refresh \
-H "Content-Type: application/json" \
-d "{
  \"refresh_token\": \"$REFRESH_TOKEN\"
}")

echo $REFRESH_RESPONSE | jq

NEW_ACCESS_TOKEN=$(echo $REFRESH_RESPONSE | jq -r '.access_token')

echo "🔹 Accessing profile with new token..."
curl -s -X GET $API_URL/api/profile \
-H "Authorization: Bearer $NEW_ACCESS_TOKEN" | jq

echo "🔹 Logging out..."
curl -s -o /dev/null -w "%{http_code}\n" -X POST $API_URL/auth/logout \
-H "Content-Type: application/json" \
-d "{
  \"refresh_token\": \"$REFRESH_TOKEN\"
}"

echo "✅ Auth flow test completed!"
