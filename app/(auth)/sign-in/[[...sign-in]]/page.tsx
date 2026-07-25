"use client";

import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { BrainCircuit, ExternalLink } from "lucide-react";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="mb-6 flex flex-col items-center text-center">
        <Link href="/" className="flex items-center gap-2 mb-2">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <BrainCircuit className="h-6 w-6" />
          </div>
          <span className="font-bold text-xl text-slate-900">AI Mock Interview</span>
        </Link>
        <p className="text-slate-600 text-sm">
          Sign in to your account to start practicing mock interviews
        </p>
        <a
          href="/sign-in"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
        >
          Open Sign In in new window <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <SignIn
        path="/sign-in"
        routing="path"
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/dashboard"
      />
    </div>
  );
}

