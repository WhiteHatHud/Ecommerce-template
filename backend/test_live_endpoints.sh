#!/bin/bash

# Backend Endpoint Testing Script
# Tests all endpoints against running server

BASE_URL="http://localhost:8000"
PASSED=0
FAILED=0

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

test_endpoint() {
    local name="$1"
    local method="$2"
    local url="$3"
    local expected_status="$4"
    local headers="$5"
    local data="$6"

    if [ -z "$expected_status" ]; then
        expected_status=200
    fi

    if [ -z "$headers" ]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$url")
    elif [ -z "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" -H "$headers" "$BASE_URL$url")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" -H "$headers" -H "Content-Type: application/json" -d "$data" "$BASE_URL$url")
    fi

    status=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')

    if [ "$status" == "$expected_status" ]; then
        echo -e "${GREEN}✅ PASS${NC}: $name (HTTP $status)"
        ((PASSED++))
    else
        echo -e "${RED}❌ FAIL${NC}: $name - Expected $expected_status, got $status"
        echo "   Response: ${body:0:100}"
        ((FAILED++))
    fi
}

echo "🧪 Testing Backend Endpoints"
echo "============================"
echo ""

# Public Endpoints
echo "📋 Public Endpoints"
test_endpoint "Root endpoint" "GET" "/"
test_endpoint "Health check" "GET" "/health"
test_endpoint "List courses" "GET" "/api/courses"
test_endpoint "Featured courses" "GET" "/api/courses/featured"
test_endpoint "Filter free courses" "GET" "/api/courses?is_free=true"
test_endpoint "Filter paid courses" "GET" "/api/courses?is_free=false"
test_endpoint "Filter online courses" "GET" "/api/courses?type=online"
test_endpoint "Featured flag filter" "GET" "/api/courses?featured_only=true"

# Get a course ID
COURSE_ID=$(curl -s "$BASE_URL/api/courses" | grep -o '"id":"[^"]*' | head -1 | cut -d'"' -f4)

if [ ! -z "$COURSE_ID" ]; then
    test_endpoint "Get course by ID" "GET" "/api/courses/$COURSE_ID"
    test_endpoint "Get course sessions" "GET" "/api/courses/$COURSE_ID/sessions"
else
    echo "⚠️  No courses found, skipping course detail tests"
fi

# Test invalid UUID
test_endpoint "Invalid course ID" "GET" "/api/courses/invalid-uuid" "422"
test_endpoint "Non-existent course" "GET" "/api/courses/00000000-0000-0000-0000-000000000000" "404"

echo ""
echo "📋 Auth Required Endpoints (Should Fail)"
test_endpoint "User profile (no auth)" "GET" "/api/user/me" "403"
test_endpoint "Cart (no auth)" "GET" "/api/cart" "403"
test_endpoint "Add to cart (no auth)" "POST" "/api/cart/items" "403"

echo ""
echo "📋 Admin Endpoints (Should Fail without auth)"
test_endpoint "Admin list courses" "GET" "/api/admin/courses" "403"
test_endpoint "Admin list users" "GET" "/api/admin/users" "403"
test_endpoint "Admin list payments" "GET" "/api/admin/payments" "403"

echo ""
echo "📋 Invalid Token Tests"
test_endpoint "User with invalid token" "GET" "/api/user/me" "401" "Authorization: Bearer invalid_token"
test_endpoint "Cart with invalid token" "GET" "/api/cart" "401" "Authorization: Bearer invalid_token"
test_endpoint "Admin with invalid token" "GET" "/api/admin/courses" "401" "Authorization: Bearer invalid_token"

echo ""
echo "📋 API Documentation"
test_endpoint "OpenAPI schema" "GET" "/openapi.json"
test_endpoint "Swagger UI" "GET" "/docs"

# Summary
echo ""
echo "============================"
echo "📊 Test Summary"
echo "============================"
echo -e "${GREEN}✅ Passed: $PASSED${NC}"
echo -e "${RED}❌ Failed: $FAILED${NC}"
echo "============================"

if [ $FAILED -gt 0 ]; then
    exit 1
else
    exit 0
fi
