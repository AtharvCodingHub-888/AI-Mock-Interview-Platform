"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import React, { memo, useCallback } from "react";

const InterviewItemCard = memo(({ interview }) => {
  const router = useRouter();

  const onStart = useCallback(() => {
    if (interview?.mockId) {
      router.push(`/dashboard/interview/${interview.mockId}`);
    }
  }, [router, interview?.mockId]);

  const onFeedbackPress = useCallback(() => {
    if (interview?.mockId) {
      router.push(`/dashboard/interview/${interview.mockId}/feedback`);
    }
  }, [router, interview?.mockId]);

  return (
    <div className="border shadow-sm rounded-sm p-3">
      <h2 className="font-bold text-primary">{interview?.jobPosition}</h2>
      <h2 className="text-sm text-gray-500">{interview?.jobExperience}</h2>
      <h2 className="text-xs text-gray-400">
        Created At: {interview?.createdAt}
      </h2>
      <div className="flex justify-between gap-5 mt-2">
        <Button size="sm" variant="outline" className="w-full" onClick={onFeedbackPress}>
          Feedback
        </Button>
        <Button className="w-full" size="sm" onClick={onStart}>Start</Button>
      </div>
    </div>
  );
});

InterviewItemCard.displayName = "InterviewItemCard";

export default InterviewItemCard;
