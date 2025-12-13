import { useState } from 'react';
import { useAuth, SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/clerk-react';
import { userApi, coursesApi } from '@/services/api';

export default function AuthTest() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { isSignedIn, getToken } = useAuth();

  const testAuthEndpoint = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Test authenticated endpoint: POST /api/user/profile
      const response = await userApi.getProfile();
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const testPublicEndpoint = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Test public endpoint: GET /api/courses
      const response = await coursesApi.getAll();
      setResult(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const showToken = async () => {
    if (isSignedIn) {
      const token = await getToken();
      setResult({
        jwt_token: token,
        token_preview: token?.substring(0, 50) + '...',
        token_length: token?.length,
        instructions: 'Copy the full jwt_token value above (not the preview)'
      });
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Authentication Test Page</h1>

      {/* Auth Status */}
      <div className="bg-gray-100 p-6 rounded-lg mb-8">
        <h2 className="text-xl font-semibold mb-4">Auth Status</h2>
        <SignedOut>
          <div className="mb-4">
            <p className="text-red-600 mb-4">❌ Not signed in</p>
            <SignInButton mode="modal">
              <button className="bg-blue-600 text-white px-6 py-2 rounded">
                Sign In
              </button>
            </SignInButton>
          </div>
        </SignedOut>
        <SignedIn>
          <div className="flex items-center gap-4">
            <p className="text-green-600">✅ Signed in</p>
            <UserButton />
          </div>
        </SignedIn>
      </div>

      {/* Test Buttons */}
      <div className="space-y-4 mb-8">
        <h2 className="text-xl font-semibold">Test Endpoints</h2>

        <button
          onClick={testPublicEndpoint}
          disabled={loading}
          className="bg-green-600 text-white px-6 py-2 rounded mr-4 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Test Public Endpoint (GET /api/courses)'}
        </button>

        <button
          onClick={testAuthEndpoint}
          disabled={loading || !isSignedIn}
          className="bg-blue-600 text-white px-6 py-2 rounded mr-4 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Test Auth Endpoint (POST /api/user/profile)'}
        </button>

        <button
          onClick={showToken}
          disabled={!isSignedIn}
          className="bg-purple-600 text-white px-6 py-2 rounded disabled:opacity-50"
        >
          Show JWT Token
        </button>
      </div>

      {/* Results */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className="bg-white border border-gray-300 rounded p-4">
          <h3 className="text-lg font-semibold mb-2">Response:</h3>
          <pre className="bg-gray-100 p-4 rounded overflow-auto max-h-96">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 bg-blue-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Testing Instructions:</h3>
        <ol className="list-decimal list-inside space-y-2">
          <li>Click "Test Public Endpoint" - should work without auth</li>
          <li>Click "Sign In" to authenticate with Clerk</li>
          <li>Click "Show JWT Token" - should show your token</li>
          <li>Click "Test Auth Endpoint" - should return your user profile</li>
        </ol>
      </div>
    </div>
  );
}
