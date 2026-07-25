"use client";
import { Button } from "@/components/ui/button";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { Lightbulb, WebcamIcon } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState, useCallback, useRef, use } from "react";
import dynamic from "next/dynamic";

const Webcam = dynamic(() => import("react-webcam"), { ssr: false });

function Interview({ params }) {
  const unwrappedParams = params && typeof params.then === 'function' ? use(params) : params;
  const interviewId = unwrappedParams?.interviewId;
  const [interviewData, setInterviewData] = useState(null);
  const [webCamEnabled, setWebCamEnabled] = useState(true);
  const lastFetchedIdRef = useRef(null);

  const GetInterviewDetails = useCallback(async () => {
    if (!interviewId || lastFetchedIdRef.current === interviewId) return;
    lastFetchedIdRef.current = interviewId;

    try {
      const result = await db
        .select()
        .from(MockInterview)
        .where(eq(MockInterview.mockId, interviewId));

      if (result && result.length > 0) {
        setInterviewData(result[0]);
      }
    } catch (err) {
      console.error("Error fetching interview details:", err);
    }
  }, [interviewId]);

  useEffect(() => {
    if (interviewId) {
      GetInterviewDetails();
    }
  }, [interviewId, GetInterviewDetails]);

  return (
    <div className="my-10">
      <h2 className="font-bold text-2xl">Lets get started</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="flex flex-col my-5 gap-5">
          <div className="flex flex-col p-5 rounded-lg border gap-5">
            <h2 className="text-lg">
              <strong>Job Role/Job Position: </strong>
              {interviewData?.jobPosition || "Loading..."}
            </h2>
            <h2 className="text-lg">
              <strong>Job Description/tech Stack: </strong>
              {interviewData?.jobDesc || "Loading..."}
            </h2>
            <h2 className="text-lg">
              <strong>Years of Experience: </strong>
              {interviewData?.jobExperience || "Loading..."}
            </h2>
          </div>
          <div className="p-5 border rounded-lg border-yellow-300 bg-yellow-100">
            <h2 className="flex gap-2 items-center text-yellow-500">
              <Lightbulb />
              <span>Information</span>
            </h2>
            <h2 className="mt-3 text-yellow-500">
              {process.env.NEXT_PUBLIC_INFORMATION || "Enable Video WebCam and Microphone to Start the Mock Interview. It Has 5 Questions which you can answer and at the end you will get feedback based on your answer. NOTE: We never record your video; WebCam access can be disabled at any time."}
            </h2>
          </div>
        </div>
        <div>
          {webCamEnabled ? (
            <Webcam
              onUserMedia={() => setWebCamEnabled(true)}
              onUserMediaError={() => setWebCamEnabled(false)}
              mirrored={true}
              style={{ height: 300, width: "100%", borderRadius: "0.5rem" }}
              videoConstraints={{ facingMode: "user" }}
            />
          ) : (
            <>
              <WebcamIcon className="h-72 my-7 border rounded-lg w-full p-20 bg-secondary" />
              <Button
                className="w-full"
                variant="ghost"
                onClick={() => setWebCamEnabled(true)}
              >
                Enable Web Cam and Microphone
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="flex justify-end items-end">
        {interviewData ? (
          <Button asChild>
            <Link href={`/dashboard/interview/${interviewId}/start`} prefetch={false}>
              Start Interview
            </Link>
          </Button>
        ) : (
          <Button disabled>Start Interview</Button>
        )}
      </div>
    </div>
  );
}

export default Interview;
