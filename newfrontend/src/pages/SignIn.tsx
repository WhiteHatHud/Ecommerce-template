import { SignIn as ClerkSignIn } from '@clerk/clerk-react';
import { Layout } from '@/components/layout/Layout';

export default function SignIn() {
  return (
    <Layout>
      <div className="min-h-[80vh] flex items-center justify-center bg-secondary py-12">
        <div className="w-full max-w-md px-4">
          {/* Logo Header */}
          <div className="text-center mb-8">
            <span className="font-arabic text-4xl text-primary font-bold">
              مَعْنَى
            </span>
            <h1 className="font-display text-2xl text-foreground mt-4">
              Welcome Back
            </h1>
            <p className="text-muted-foreground mt-2">
              Sign in to access your courses
            </p>
          </div>

          {/* Clerk Sign In Component */}
          <ClerkSignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            redirectUrl="/"
            appearance={{
              elements: {
                rootBox: "mx-auto",
                card: "shadow-lg",
              }
            }}
          />
        </div>
      </div>
    </Layout>
  );
}
