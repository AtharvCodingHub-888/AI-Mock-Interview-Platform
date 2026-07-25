"use client";
import React, { useState, useRef, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { chatSession } from "@/utils/GeminiAIModal";
import { LoaderCircle } from "lucide-react";
import { MockInterview } from "@/utils/schema";
import { v4 as uuidv4 } from 'uuid';
import { db } from "@/utils/db";
import { useUser } from "@clerk/nextjs";
import moment from "moment";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [loading, setLoading] = useState(false);
  const isSubmittingRef = useRef(false);

  const { user } = useUser();
  const router = useRouter();

  const onSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (loading || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setLoading(true);

    try {
      // Hardcoded mock response to bypass AI as requested
      const mockResponse = [
        {
          "question": "Can you explain the difference between let, const, and var in JavaScript?",
          "answer": "let and const are block-scoped variables introduced in ES6, whereas var is function-scoped. Variables declared with let can be reassigned, while those declared with const cannot be reassigned after their initial value is set. var variables can be hoisted to the top of their scope, which can lead to unexpected behavior."
        },
        {
          "question": "What is the Virtual DOM in React and how does it work?",
          "answer": "The Virtual DOM is a lightweight in-memory representation of the actual DOM. When the state of a React component changes, React updates the Virtual DOM first, compares it with the previous Virtual DOM (a process called diffing), and then applies only the necessary changes to the real DOM. This optimizes performance by minimizing direct DOM manipulation."
        },
        {
          "question": "How do you manage state in a Next.js application?",
          "answer": "State in a Next.js application can be managed using built-in React hooks like useState and useReducer for local component state. For global state, Context API is often used. For more complex applications, state management libraries like Redux, Zustand, or Jotai can be integrated. Data fetching states are often managed by libraries like SWR or React Query."
        },
        {
          "question": "Explain the concept of server-side rendering (SSR) and its benefits.",
          "answer": "Server-side rendering (SSR) is the process of rendering web pages on the server before sending them to the client's browser. Benefits include improved Search Engine Optimization (SEO) because crawlers can easily read the fully rendered HTML, and faster initial page load times, leading to better perceived performance for the user."
        },
        {
          "question": "What are React Hooks and why were they introduced?",
          "answer": "React Hooks are functions that let you 'hook into' React state and lifecycle features from functional components. They were introduced in React 16.8 to allow developers to use state and other React features without writing a class component, leading to cleaner, more concise, and easily reusable code."
        }
      ];

      const jsonString = JSON.stringify(mockResponse);
      const createdByEmail = user?.primaryEmailAddress?.emailAddress || "";
      const newMockId = uuidv4();

      const res = await db.insert(MockInterview)
        .values({
          mockId: newMockId,
          jsonMockResp: jsonString,
          jobPosition: jobPosition,
          jobDesc: jobDescription,
          jobExperience: jobExperience,
          createdBy: createdByEmail,
          createdAt: moment().format('DD-MM-YYYY'),
        }).returning({ mockId: MockInterview.mockId });
      
      const targetId = res[0]?.mockId || newMockId;
      setOpenDialog(false);
      router.push(`/dashboard/interview/${targetId}`);
    } catch (error) {
      console.error("Error saving hardcoded interview questions:", error);
      toast.error("Failed to generate interview questions. Please try again.");
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
    }
  }, [jobPosition, jobDescription, jobExperience, loading, user, router]);

  return (
    <div>
      <div
        className="p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all"
        onClick={() => setOpenDialog(true)}
      >
        <h1 className="font-bold text-lg text-center">+ Add New</h1>
      </div>
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-bold text-2xl">
              Tell us more about your job Interviewing
            </DialogTitle>
            <DialogDescription>
              Add details about your job position/role, job description, and years of experience
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onSubmit}>
            <div>
              <div className="mt-7 my-3">
                <label className="text-sm font-medium">Job Role/Job Position</label>
                <Input
                  placeholder="Ex. Full Stack Developer"
                  required
                  value={jobPosition}
                  onChange={(e) => setJobPosition(e.target.value)}
                />
              </div>
              <div className="my-3">
                <label className="text-sm font-medium">Job Description/Tech Stack (In short)</label>
                <Textarea
                  placeholder="Ex. React, Angular, NodeJs, MySql etc"
                  required
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>
              <div className="my-3">
                <label className="text-sm font-medium">Years of Experience</label>
                <Input
                  placeholder="Ex. 5"
                  type="number"
                  min="1"
                  max="70"
                  required
                  value={jobExperience}
                  onChange={(e) => setJobExperience(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-5 justify-end mt-5">
              <Button type="button" variant="ghost" onClick={() => setOpenDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <LoaderCircle className="animate-spin h-4 w-4" /> Generating from AI...
                  </span>
                ) : (
                  'Start Interview'
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AddNewInterview;
