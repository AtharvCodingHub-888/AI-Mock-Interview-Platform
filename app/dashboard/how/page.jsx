import React from "react";
import { HelpCircle, Brain, Mic, Award, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function HowItWorksPage() {
  const steps = [
    {
      step: "01",
      title: "Set Your Interview Context",
      description: "Enter your target job position, tech stack/job description, and years of experience to tailor questions.",
      icon: Brain,
    },
    {
      step: "02",
      title: "Answer Questions via Voice or Text",
      description: "Read AI-generated questions step-by-step. Use speech-to-text recording or type your answers directly.",
      icon: Mic,
    },
    {
      step: "03",
      title: "Receive Instant AI Feedback & Ratings",
      description: "Gemini AI analyzes your answers, compares them against model answers, and provides a score with improvement suggestions.",
      icon: Award,
    },
  ];

  return (
    <div className="p-10 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <HelpCircle className="h-8 w-8 text-primary" />
        <h1 className="text-3xl font-bold">How It Works</h1>
      </div>
      <p className="text-slate-500 mb-10">
        Master technical interview preparation in 3 simple steps with Gemini AI.
      </p>

      <div className="space-y-8 mb-12">
        {steps.map((s, idx) => {
          const Icon = s.icon;
          return (
            <div key={idx} className="flex gap-6 p-6 bg-white border rounded-2xl shadow-sm items-start">
              <div className="bg-primary/10 text-primary font-bold text-lg p-3 rounded-xl flex items-center justify-center shrink-0">
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold text-primary tracking-widest uppercase">Step {s.step}</span>
                <h3 className="text-xl font-bold text-slate-800 mt-1 mb-2">{s.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{s.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900 text-white p-8 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h3 className="text-xl font-bold mb-1">Ready to test your skills?</h3>
          <p className="text-slate-300 text-sm">Create your first mock interview in seconds.</p>
        </div>
        <Button className="bg-white text-slate-900 hover:bg-slate-100 font-semibold shadow" asChild>
          <Link href="/dashboard" prefetch={false}>
            Start Practice <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
