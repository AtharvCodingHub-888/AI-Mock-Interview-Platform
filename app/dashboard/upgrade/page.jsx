import React from "react";
import { Check, Zap, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UpgradePage() {
  const plans = [
    {
      name: "Starter",
      price: "Free",
      description: "Essential AI mock interview features for job seekers.",
      features: [
        "Unlimited mock interviews",
        "AI generated technical questions",
        "Speech-to-text voice answers",
        "Question-by-question ratings",
        "Local session storage history",
      ],
      current: true,
    },
    {
      name: "Pro Developer",
      price: "$19/mo",
      description: "Advanced analytics, live coding challenges, and priority AI processing.",
      features: [
        "Everything in Starter",
        "Custom role & resume parsing",
        "Comprehensive transcript analysis",
        "System architecture diagram reviews",
        "Export interview reports to PDF",
        "Cloud database synchronization",
      ],
      popular: true,
    },
  ];

  return (
    <div className="p-10 max-w-5xl mx-auto text-center">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-sm font-medium mb-4">
        <Crown className="h-4 w-4" /> AI Mock Interview Plans
      </div>
      <h1 className="text-3xl font-bold mb-3">Upgrade Your Interview Preparation</h1>
      <p className="text-slate-500 mb-10 max-w-xl mx-auto">
        Get deeper insights, customized feedback reports, and unlimited practice interviews.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto text-left">
        {plans.map((plan, idx) => (
          <div
            key={idx}
            className={`p-8 rounded-2xl border bg-white flex flex-col justify-between relative ${
              plan.popular ? "border-primary shadow-lg ring-2 ring-primary/20" : "shadow-sm"
            }`}
          >
            {plan.popular && (
              <span className="absolute -top-3 right-6 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">
                Most Popular
              </span>
            )}
            <div>
              <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
              <p className="text-slate-500 text-xs mb-4">{plan.description}</p>
              <div className="text-3xl font-extrabold mb-6">{plan.price}</div>

              <ul className="space-y-3 mb-8 text-sm">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-slate-700">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              variant={plan.popular ? "default" : "outline"}
              className="w-full"
            >
              {plan.current ? "Current Plan Active" : "Upgrade to Pro"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
