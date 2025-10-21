"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function ProductError({ error }: { error: Error }) {
  console.log('ERROR');

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center">
      <AlertTriangle
        className="w-12 h-12 text-red-500 mb-4"
        aria-hidden="true"
      />
      <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
      <p className="text-gray-600 mb-6 max-w-md">
        {error.message ||
          "We couldn't load the product information you requested."}
      </p>
      <div className="flex flex-wrap gap-4 justify-center">
        <Link
          href="/"
          className="px-4 py-2 bg-gray-100 text-gray-800 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
        >
          Return to dashboard
        </Link>
      </div>
    </div>
  );
}
