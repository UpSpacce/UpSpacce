"use client";
import Link from 'next/link';
import { useSession, signIn, signOut } from "next-auth/react";

export default function Dashboard() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">You must be signed in to view your dashboard.</h1>
        <button
          onClick={() => signIn()}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Welcome, {session.user?.name || session.user?.email}!</h1>
        <div className="mb-4 text-center">
          <p className="text-gray-700">Email: {session.user?.email}</p>
          {session.user?.id && <p className="text-gray-700">User ID: {session.user.id}</p>}
        </div>
        <button
          onClick={() => signOut()}
          className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 mt-4"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}
