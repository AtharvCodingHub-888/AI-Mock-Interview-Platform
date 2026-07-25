"use client";
import { db } from '@/utils/db';
import { UserAnswer } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import React, { useEffect, useState, useCallback, useRef, use } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronsUpDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { useRouter } from 'next/navigation';

const Feedback = ({ params }) => {
  const unwrappedParams = params && typeof params.then === 'function' ? use(params) : params;
  const interviewId = unwrappedParams?.interviewId;
  const [feedbackList, setFeedbackList] = useState([]);
  const lastFetchedIdRef = useRef(null);
  const router = useRouter();

  const GetFeedback = useCallback(async () => {
    if (!interviewId || lastFetchedIdRef.current === interviewId) return;
    lastFetchedIdRef.current = interviewId;

    try {
      const result = await db.select()
        .from(UserAnswer)
        .where(eq(UserAnswer.mockIdRef, interviewId))
        .orderBy(UserAnswer.id);
      setFeedbackList(result || []);
    } catch (err) {
      console.error("Error fetching feedback list:", err);
    }
  }, [interviewId]);

  useEffect(() => {
    if (interviewId) {
      GetFeedback();
    }
  }, [interviewId, GetFeedback]);

  const handleGoDashboard = useCallback(() => {
    router.replace('/dashboard');
  }, [router]);

  return (
    <div className='p-10 max-w-5xl mx-auto'>
      <h2 className='text-3xl font-bold text-emerald-600 mb-1'>Congratulations!</h2>
      <h2 className='font-bold text-2xl text-slate-800 mb-4'>Here is your interview feedback</h2>
      
      {feedbackList?.length === 0 ? (
        <div className='p-6 bg-amber-50 border border-amber-200 rounded-xl my-4 text-amber-800'>
          <h2 className='font-semibold text-lg mb-1'>No User Answers Recorded Yet</h2>
          <p className='text-sm text-amber-700'>
            It looks like answers were not saved for this session or you skipped recording. You can start a new mock interview anytime!
          </p>
        </div>
      ) : (
        <>
          <h2 className='text-primary font-semibold text-lg my-2'>
            Your overall interview rating: <strong className="text-emerald-700">{(() => {
              const ratings = feedbackList.map(item => {
                const match = String(item.rating || '').match(/(\d+)/);
                return match ? parseInt(match[1], 10) : 0;
              }).filter(r => r > 0);
              if (ratings.length === 0) return 'N/A';
              const avg = Math.round(ratings.reduce((a, b) => a + b, 0) / ratings.length);
              return `${avg}/10`;
            })()}</strong>
          </h2>
          <p className='text-sm text-slate-500 mb-6'>
            Find below interview questions with correct answers, your recorded answers, and AI feedback for improvements in your next interview.
          </p>
          {feedbackList.map((item, index) => (
            <Collapsible key={item.id || index} className='mt-4'>
              <CollapsibleTrigger className='p-4 flex justify-between items-center bg-white border shadow-sm rounded-xl text-left gap-4 w-full hover:bg-slate-50 transition-colors font-medium text-slate-800'>
                <span>{item.question}</span>
                <ChevronsUpDown className='h-4 w-4 shrink-0 text-slate-400'/>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className='flex flex-col gap-3 p-4 bg-slate-50 border border-t-0 rounded-b-xl text-sm'>
                  <div className='text-amber-700 p-3 border border-amber-200 rounded-lg bg-amber-50 font-semibold'>
                    Rating: {item.rating}
                  </div>
                  <div className='p-3 border rounded-lg bg-red-50/70 border-red-200 text-slate-800'>
                    <strong className="text-red-900 block mb-1">Your Answer:</strong>
                    {item.userAns || "(No answer typed/recorded)"}
                  </div>
                  <div className='p-3 border rounded-lg bg-emerald-50/70 border-emerald-200 text-slate-800'>
                    <strong className="text-emerald-900 block mb-1">Expected Sample Answer:</strong>
                    {item.correctAns}
                  </div>
                  <div className='p-3 border rounded-lg bg-blue-50/70 border-blue-200 text-slate-800'>
                    <strong className="text-blue-900 block mb-1">AI Improvement Feedback:</strong>
                    {item.feedback}
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>      
          ))}
        </>
      )}
      <Button className='mt-8' onClick={handleGoDashboard}>Go Back to Dashboard</Button>
    </div>
  );
};

export default Feedback;
