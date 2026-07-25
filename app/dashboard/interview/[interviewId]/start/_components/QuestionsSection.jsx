"use client";
import { Lightbulb, Volume2 } from 'lucide-react';
import React, { memo, useCallback } from 'react';

const QuestionsSection = memo(({ mockInterviewQuestion, activeQuestionIndex }) => {
  const textToSpeech = useCallback((text) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop any ongoing speech before starting new one
      const speech = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(speech);
    } else if (typeof window !== 'undefined') {
      alert("Sorry, your browser does not support text to speech");
    }
  }, []);

  if (!mockInterviewQuestion || !Array.isArray(mockInterviewQuestion)) return null;

  return (
    <div className='p-5 border rounded-lg my-10'>
      <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5'>
        {mockInterviewQuestion.map((question, index) => (
          <h2
            key={index}
            className={`p-2 bg-secondary rounded-full text-xs md:text-sm text-center cursor-pointer ${
              activeQuestionIndex === index ? 'bg-blue-700 text-white' : ''
            }`}
          >
            Question #{index + 1}
          </h2>
        ))}
      </div>
      <h2 className='my-5 text-md md:text-lg font-medium text-slate-800'>
        {mockInterviewQuestion[activeQuestionIndex]?.question}
      </h2>
      <Volume2
        className='cursor-pointer text-slate-600 hover:text-primary transition-colors'
        onClick={() => textToSpeech(mockInterviewQuestion[activeQuestionIndex]?.question)}
      />
      <div className='border rounded-lg p-5 bg-blue-100 mt-20'>
        <h2 className='flex gap-2 items-center text-primary'>
          <Lightbulb />
          <strong>Note:</strong>
        </h2>
        <h2 className='text-sm text-primary my-2'>
          {process.env.NEXT_PUBLIC_QUESTION_NOTE || "Click on Record Answer when you want to answer the question. At the end of interview we will give you feedback along with correct answer for each question and your answer to compare it."}
        </h2>
      </div>
    </div>
  );
});

QuestionsSection.displayName = "QuestionsSection";

export default QuestionsSection;
