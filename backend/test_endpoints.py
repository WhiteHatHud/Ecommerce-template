"""
Backend Endpoint Testing Script
Tests all endpoints to verify they work correctly.
"""

import httpx
import asyncio
from app.main import app
from fastapi.testclient import TestClient

# Create test client
client = TestClient(app)

# Test results
results = {
    "passed": [],
    "failed": [],
    "skipped": []
}


def test_endpoint(name, method, url, expected_status=200, headers=None, json_data=None, skip=False):
    """Test a single endpoint."""
    if skip:
        results["skipped"].append(name)
        print(f"⏭️  SKIP: {name}")
        return

    try:
        if method == "GET":
            response = client.get(url, headers=headers or {})
        elif method == "POST":
            response = client.post(url, headers=headers or {}, json=json_data or {})
        elif method == "PATCH":
            response = client.patch(url, headers=headers or {}, json=json_data or {})
        elif method == "DELETE":
            response = client.delete(url, headers=headers or {})
        else:
            raise ValueError(f"Unknown method: {method}")

        if response.status_code == expected_status:
            results["passed"].append(name)
            print(f"✅ PASS: {name} ({response.status_code})")
            return response
        else:
            results["failed"].append(f"{name} - Expected {expected_status}, got {response.status_code}")
            print(f"❌ FAIL: {name} - Expected {expected_status}, got {response.status_code}")
            print(f"   Response: {response.text[:200]}")
            return None

    except Exception as e:
        results["failed"].append(f"{name} - {str(e)}")
        print(f"❌ ERROR: {name} - {str(e)}")
        return None


def print_summary():
    """Print test summary."""
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    print(f"✅ Passed: {len(results['passed'])}")
    print(f"❌ Failed: {len(results['failed'])}")
    print(f"⏭️  Skipped: {len(results['skipped'])}")

    if results['failed']:
        print("\nFailed Tests:")
        for fail in results['failed']:
            print(f"  - {fail}")

    print("="*60)


if __name__ == "__main__":
    print("🧪 Starting Backend Endpoint Tests\n")

    # ===== PUBLIC ENDPOINTS =====
    print("📋 Testing Public Endpoints...")
    test_endpoint("Root endpoint", "GET", "/")
    test_endpoint("Health check", "GET", "/health")
    test_endpoint("List courses", "GET", "/api/courses")
    test_endpoint("List featured courses", "GET", "/api/courses/featured")
    test_endpoint("Filter free courses", "GET", "/api/courses?is_free=true")
    test_endpoint("Filter paid courses", "GET", "/api/courses?is_free=false")
    test_endpoint("Filter by type", "GET", "/api/courses?type=online")
    test_endpoint("Filter by featured", "GET", "/api/courses?featured_only=true")

    # Get a course ID for testing
    courses_response = client.get("/api/courses")
    course_id = None
    if courses_response.status_code == 200 and courses_response.json():
        course_id = courses_response.json()[0]["id"]
        test_endpoint("Get course by ID", "GET", f"/api/courses/{course_id}")
        test_endpoint("Get course sessions", "GET", f"/api/courses/{course_id}/sessions")
    else:
        test_endpoint("Get course by ID", "GET", "/api/courses/00000000-0000-0000-0000-000000000000", expected_status=404)

    # ===== AUTHENTICATED ENDPOINTS (No Token - Should Fail) =====
    print("\n📋 Testing Auth Required (Should Fail without Token)...")
    test_endpoint("Get user profile (no auth)", "GET", "/api/user/me", expected_status=403)
    test_endpoint("Get cart (no auth)", "GET", "/api/cart", expected_status=403)

    # ===== ADMIN ENDPOINTS (No Token - Should Fail) =====
    print("\n📋 Testing Admin Endpoints (Should Fail without Token)...")
    test_endpoint("List all courses - admin (no auth)", "GET", "/api/admin/courses", expected_status=403)
    test_endpoint("List users - admin (no auth)", "GET", "/api/admin/users", expected_status=403)
    test_endpoint("List payments - admin (no auth)", "GET", "/api/admin/payments", expected_status=403)

    # ===== TEST WITH MOCK TOKEN (Will fail JWT verification but check routing) =====
    print("\n📋 Testing Endpoints with Invalid Token (Check Routing)...")
    mock_headers = {"Authorization": "Bearer invalid_token"}

    # These should fail with 401 (Unauthorized) not 404 (Not Found)
    test_endpoint("Get user with invalid token", "GET", "/api/user/me", expected_status=401, headers=mock_headers)
    test_endpoint("Get cart with invalid token", "GET", "/api/cart", expected_status=401, headers=mock_headers)
    test_endpoint("Admin courses with invalid token", "GET", "/api/admin/courses", expected_status=401, headers=mock_headers)

    # ===== VALIDATION TESTS =====
    print("\n📋 Testing Validation...")
    test_endpoint("Invalid course ID format", "GET", "/api/courses/invalid-uuid", expected_status=422)

    # ===== SWAGGER/DOCS =====
    print("\n📋 Testing API Documentation...")
    test_endpoint("OpenAPI schema", "GET", "/openapi.json")
    test_endpoint("Swagger UI", "GET", "/docs", expected_status=200)

    # Print summary
    print_summary()

    # Exit with appropriate code
    if results['failed']:
        exit(1)
    else:
        exit(0)
