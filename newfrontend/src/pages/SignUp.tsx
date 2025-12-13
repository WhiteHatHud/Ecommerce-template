import { SignUp as ClerkSignUp } from '@clerk/clerk-react';
import { Layout } from '@/components/layout/Layout';

export default function SignUp() {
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
              Create an Account
            </h1>
            <p className="text-muted-foreground mt-2">
              Join our community of learners
            </p>
          </div>

          {/* Clerk Sign Up Component */}
          <ClerkSignUp
            routing="path"
            path="/sign-up"
            signInUrl="/sign-in"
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
