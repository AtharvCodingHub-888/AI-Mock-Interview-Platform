import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { Sparkles, Mic, BrainCircuit, BarChart3, ArrowRight } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";

export default async function Home() {
  const { userId } = await auth();
  const dashboardHref = userId ? "/dashboard" : "/sign-in";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Navbar */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg text-primary">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <span className="font-bold text-xl tracking-tight">AI Mock Interview</span>
          </div>
          <div className="flex items-center gap-3">
            {userId ? (
              <>
                <Button variant="outline" asChild>
                  <Link href="/dashboard" prefetch={false}>Dashboard</Link>
                </Button>
                <UserButton afterSignOutUrl="/" />
              </>
            ) : (
              <>
                <Button variant="outline" asChild>
                  <Link href="/sign-in">Sign In</Link>
                </Button>
                <Button className="shadow-sm" asChild>
                  <Link href="/sign-in" prefetch={false}>
                    Get Started <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6 max-w-5xl mx-auto text-center flex-1 flex flex-col justify-center items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
          <Sparkles className="h-4 w-4" /> Powered by Gemini AI
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 mb-6 leading-tight">
          Ace Your Next Technical Interview with <span className="text-primary">Real-time AI Feedback</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed">
          Practice role-specific interview questions, record your answers via webcam or speech-to-text, and receive detailed scoring with instant AI suggestions.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button size="lg" className="w-full sm:w-auto px-8 text-base shadow-md" asChild>
            <Link href={dashboardHref} prefetch={false}>
              Start Free Practice Interview
            </Link>
          </Button>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 text-left w-full">
          <div className="bg-white p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-blue-50 p-3 rounded-xl w-fit text-blue-600 mb-4">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Tailored Role Questions</h3>
            <p className="text-slate-600 text-sm">
              Generate custom questions based on your specific job position, tech stack, and experience level.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-purple-50 p-3 rounded-xl w-fit text-purple-600 mb-4">
              <Mic className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Webcam & Voice Input</h3>
            <p className="text-slate-600 text-sm">
              Practice in realistic conditions using speech-to-text recording and optional live webcam display.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-emerald-50 p-3 rounded-xl w-fit text-emerald-600 mb-4">
              <BarChart3 className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Instant AI Feedback</h3>
            <p className="text-slate-600 text-sm">
              Get overall scores, ratings per question, model answers, and constructive feedback for continuous improvement.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-6 text-center text-slate-500 text-sm">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} AI Mock Interview App. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href={dashboardHref} prefetch={false} className="hover:text-primary transition-colors">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}


