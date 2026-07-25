import React from "react";
import AddNewInterview from "./_components/AddNewInterview";
import InterviewList from "./_components/InterviewList";

const Dashboard = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold text-3xl text-slate-800 tracking-tight">Dashboard</h1>
        <p className="text-slate-500 mt-1">Create and start your AI-powered mockup interview session</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <AddNewInterview/>
      </div>
      {/* Previous interviews */}
      <div className="pt-4">
        <InterviewList/>
      </div>
    </div>
  );
};

export default Dashboard;
