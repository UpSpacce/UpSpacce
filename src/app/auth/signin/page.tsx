"use client";
import { getProviders, signIn } from "next-auth/react";
import { useEffect, useState } from "react";

export default function SignIn() {
  const [providers, setProviders] = useState<any>({});

  useEffect(() => {
    getProviders().then(setProviders);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Sign In</h1>
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); signIn("credentials"); }}>
          <input name="email" type="email" placeholder="Email" className="w-full px-4 py-2 border rounded" required />
          <input name="password" type="password" placeholder="Password" className="w-full px-4 py-2 border rounded" required />
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700">Sign In</button>
        </form>
        <div className="mt-6">
          <p className="text-center text-gray-500 mb-2">Or sign in with</p>
          <div className="flex flex-col gap-2">
            {Object.values(providers).map((provider: any) =>
              provider.id !== "credentials" ? (
                <button
                  key={provider.name}
                  onClick={() => signIn(provider.id)}
                  className="w-full bg-gray-100 py-2 rounded hover:bg-gray-200"
                >
                  Sign in with {provider.name}
                </button>
              ) : null
            )}
          </div>
        </div>
        <div className="mt-4 text-center">
          <a href="/auth/signup" className="text-blue-600 hover:underline">Don't have an account? Sign up</a>
        </div>
      </div>
    </div>
  );
}
