"use client";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
import React, { useEffect, useState, useCallback, useRef, use } from "react";
import dynamic from "next/dynamic";
import QuestionsSection from "./_components/QuestionsSection";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const RecordAnswerSection = dynamic(
  () => import("./_components/RecordAnswerSection"),
  { ssr: false }
);

const StartInterview = ({ params }) => {
  const unwrappedParams = params && typeof params.then === 'function' ? use(params) : params;
  const interviewId = unwrappedParams?.interviewId;
  const [interViewData, setInterviewData] = useState(null);
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const lastFetchedIdRef = useRef(null);

  const GetInterviewDetails = useCallback(async () => {
    if (!interviewId || lastFetchedIdRef.current === interviewId) return;
    lastFetchedIdRef.current = interviewId;

    try {
      const result = await db
        .select()
        .from(MockInterview)
        .where(eq(MockInterview.mockId, interviewId));

      if (result && result[0] && result[0].jsonMockResp) {
        const jsonMockResp = JSON.parse(result[0].jsonMockResp);
        setMockInterviewQuestion(jsonMockResp);
        setInterviewData(result[0]);
      }
    } catch (e) {
      console.error("Error parsing questions:", e);
    }
  }, [interviewId]);

  useEffect(() => {
    if (interviewId) {
      GetInterviewDetails();
    }
  }, [interviewId, GetInterviewDetails]);

  const handlePrev = useCallback(() => {
    setActiveQuestionIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setActiveQuestionIndex((prev) => prev + 1);
  }, []);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Questions */}
        <QuestionsSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
        />
        {/* video or audio recording */}
        <RecordAnswerSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
          interviewData={interViewData}
        />
      </div>
      <div className="flex justify-end gap-6 my-6">
        {activeQuestionIndex > 0 && (
          <Button onClick={handlePrev}>Previous Question</Button>
        )}
        {mockInterviewQuestion && activeQuestionIndex !== mockInterviewQuestion.length - 1 && (
          <Button onClick={handleNext}>Next Question</Button>
        )}
        {mockInterviewQuestion && activeQuestionIndex === mockInterviewQuestion.length - 1 && (
          <Button asChild>
            <Link href={`/dashboard/interview/${interViewData?.mockId}/feedback`} prefetch={false}>
              End Interview
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
};

export default StartInterview;
