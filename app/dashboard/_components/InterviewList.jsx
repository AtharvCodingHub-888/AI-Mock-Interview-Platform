"use client";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { useUser } from "@clerk/nextjs";
import { desc, eq } from "drizzle-orm";
import React, { useEffect, useState, useCallback, useRef } from "react";
import InterviewItemCard from "./InterviewItemCard";
import { LoaderCircle } from "lucide-react";

const InterviewList = () => {
  const { user } = useUser();
  const [interviewList, setInterviewList] = useState([]);
  const [loading, setLoading] = useState(true);
  const userEmail = user?.primaryEmailAddress?.emailAddress;
  
  const isFetchingRef = useRef(false);

  const GetInterviewList = useCallback(async () => {
    if (!userEmail || isFetchingRef.current) return;
    
    isFetchingRef.current = true;
    setLoading(true);

    try {
      const result = await db
        .select()
        .from(MockInterview)
        .where(eq(MockInterview.createdBy, userEmail))
        .orderBy(desc(MockInterview.id));

      const uniqueResults = [];
      const seen = new Set();
      for (const item of (result || [])) {
        if (!seen.has(item.mockId)) {
          seen.add(item.mockId);
          uniqueResults.push(item);
        }
      }

      setInterviewList(uniqueResults);
    } catch (err) {
      console.error("Error fetching interview list:", err);
      setInterviewList([]);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [userEmail]);

  useEffect(() => {
    if (userEmail) {
      GetInterviewList();
    }
  }, [userEmail, GetInterviewList]);

  return (
    <div>
      <h2 className="font-medium text-xl">Previous Mock Interviews</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-3">
        {loading ? (
          <div className="col-span-full flex justify-center py-10">
            <LoaderCircle className="animate-spin h-8 w-8 text-primary" />
          </div>
        ) : interviewList && interviewList.length > 0 ? (
          interviewList.map((interview, index) => (
            <InterviewItemCard interview={interview} key={interview.id || index} />
          ))
        ) : (
          <p className="text-slate-400 text-sm col-span-full">No previous interviews found.</p>
        )}
      </div>
    </div>
  );
};

export default InterviewList;
