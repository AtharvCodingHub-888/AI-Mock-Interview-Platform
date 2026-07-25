import React from "react";
import { Header } from "./_components/Header";

function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8">{children}</main>
    </div>
  );
}

export default DashboardLayout;
