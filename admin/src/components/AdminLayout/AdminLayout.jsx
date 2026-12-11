
import React from "react";

import Sidebar from "../Sidebar/Sidebar";
import TopNavbar from "../TopNavbar/TopNavbar";

const AdminLayout = ({ title, children }) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8FAF4]">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Top Navbar */}
        <TopNavbar title={title} />

        {/* Page Content */}
        <main className="flex-1 min-w-0 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
          {children}
        </main>

      </div>
    </div>
  );
};

export default AdminLayout;
