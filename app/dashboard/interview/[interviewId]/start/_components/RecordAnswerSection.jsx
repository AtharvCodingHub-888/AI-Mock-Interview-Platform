"use client";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState, useRef, useCallback } from "react";
import Webcam from "react-webcam";
import useSpeechToText from "react-hook-speech-to-text";
import { Mic, StopCircle } from "lucide-react";
import { toast } from "sonner";
import { chatSession } from "@/utils/GeminiAIModal";
import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { useUser } from "@clerk/nextjs";
import moment from "moment";

const RecordAnswerSection = ({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
}) => {
  const [userAnswer, setUserAnswer] = useState("");
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const isSubmittingRef = useRef(false);
  const userEmail = user?.primaryEmailAddress?.emailAddress;

  // Track how many results we have already processed so we only append NEW transcripts
  const processedResultsCountRef = useRef(0);

  const {
    error,
    isRecording,
    results,
    startSpeechToText,
    stopSpeechToText,
    setResults,
  } = useSpeechToText({
    continuous: true,
    useLegacyResults: false,
  });

  // Append only NEW speech results to the existing answer (preserves typed text)
  useEffect(() => {
    if (results && results.length > processedResultsCountRef.current) {
      const newResults = results.slice(processedResultsCountRef.current);
      const newTranscript = newResults.map((r) => r?.transcript).filter(Boolean).join(" ");
      if (newTranscript) {
        setUserAnswer((prev) => {
          const separator = prev.trim().length > 0 ? " " : "";
          return prev + separator + newTranscript;
        });
      }
      processedResultsCountRef.current = results.length;
    }
  }, [results]);

  // Reset answer, speech results, and recording when navigating between questions
  useEffect(() => {
    setUserAnswer("");
    processedResultsCountRef.current = 0;
    if (typeof setResults === "function") {
      setResults([]);
    }
    if (isRecording) {
      stopSpeechToText();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestionIndex]);

  const StartStopRecording = useCallback(async () => {
    if (isRecording) {
      stopSpeechToText();
    } else {
      try {
        // Request microphone permission explicitly before starting
        await navigator.mediaDevices.getUserMedia({ audio: true });
        startSpeechToText();
      } catch (err) {
        console.error("Microphone access error:", err);
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          toast.error("Microphone access denied. Please allow microphone permissions in your browser settings to record.");
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          toast.error("No microphone found. Please connect a microphone to record your answer.");
        } else {
          toast.error("Error accessing microphone. You can still type your answer below.");
        }
      }
    }
  }, [isRecording, startSpeechToText, stopSpeechToText]);

  const UpdateUserAnswer = useCallback(async () => {
    if (loading || isSubmittingRef.current) return;
    
    if (!userAnswer || userAnswer.trim().length < 5) {
      isSubmittingRef.current = true;
      setLoading(true);
      try {
        const emailToUse = userEmail || "";
        await db.insert(UserAnswer).values({
          mockIdRef: interviewData?.mockId,
          question: mockInterviewQuestion?.[activeQuestionIndex]?.question || "",
          correctAns: mockInterviewQuestion?.[activeQuestionIndex]?.answer || "",
          userAns: userAnswer || "",
          feedback: "No answer was provided.",
          rating: "0/10",
          userEmail: emailToUse,
          createdAt: moment().format("DD-MM-YYYY"),
        });
        toast.error("Please provide an answer before evaluation.");
        setUserAnswer("");
        processedResultsCountRef.current = 0;
        if (typeof setResults === 'function') setResults([]);
      } catch (err) {
        console.error("Error saving empty answer:", err);
      } finally {
        setLoading(false);
        isSubmittingRef.current = false;
      }
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);

    const currentQuestion = mockInterviewQuestion?.[activeQuestionIndex]?.question || "";
    
    try {
      // Hardcoded mock feedback to bypass AI completely as requested
      const JsonfeedbackResp = { 
        rating: 7, 
        feedback: "This is a solid answer. You correctly identified the core concepts. To improve, try providing a specific real-world example to demonstrate your practical experience with this." 
      };

      const emailToUse = userEmail || "";
      await db.insert(UserAnswer).values({
        mockIdRef: interviewData?.mockId,
        question: currentQuestion,
        correctAns: mockInterviewQuestion?.[activeQuestionIndex]?.answer || "",
        userAns: userAnswer,
        feedback: JsonfeedbackResp.feedback,
        rating: String(JsonfeedbackResp.rating),
        userEmail: emailToUse,
        createdAt: moment().format("DD-MM-YYYY"),
      });

      toast("User Answer recorded successfully!");
      setUserAnswer("");
      processedResultsCountRef.current = 0;
      if (typeof setResults === 'function') {
        setResults([]);
      }
    } catch(err) {
      console.error("Error saving user answer:", err);
      toast.error("Error saving answer feedback");
    } finally {
      if (typeof setResults === 'function') {
        setResults([]);
      }
      processedResultsCountRef.current = 0;
      setLoading(false);
      isSubmittingRef.current = false;
    }
  }, [loading, userAnswer, mockInterviewQuestion, activeQuestionIndex, interviewData, userEmail, setResults]);

  return (
    <div className="flex justify-center items-center flex-col">
      <div className="flex flex-col my-10 justify-center items-center bg-black rounded-lg overflow-hidden relative min-h-[300px] w-full max-w-md">
        <Webcam
          mirrored={true}
          style={{ height: 300, width: "100%", objectFit: "cover" }}
          videoConstraints={{ facingMode: "user" }}
        />
      </div>

      {error ? (
        <div className="text-amber-600 text-sm mb-4 text-center">
          Web Speech API is not enabled in this browser frame. You can type your answer below or use audio recording if supported.
        </div>
      ) : null}

      <div className="flex flex-col gap-3 w-full max-w-md">
        {!error && (
          <Button
            disabled={loading}
            variant="outline"
            className="my-2"
            onClick={StartStopRecording}
          >
            {isRecording ? (
              <span className="text-red-600 items-center animate-pulse flex gap-2">
                <StopCircle /> Stop Recording...
              </span>
            ) : (
              <span className="text-primary flex gap-2 items-center">
                <Mic /> Record Answer (Voice)
              </span>
            )}
          </Button>
        )}

        <div className="flex flex-col gap-2 my-2">
          <label className="text-sm font-medium text-gray-700">Your Answer (Voice or Typed):</label>
          <textarea
            className="w-full border rounded-md p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            rows={4}
            placeholder="Your spoken or typed answer will appear here..."
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
          />
          <Button
            disabled={loading}
            onClick={UpdateUserAnswer}
            className="w-full mt-2"
          >
            {loading ? "Saving & Evaluating AI Feedback..." : "Submit Answer"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RecordAnswerSection;
