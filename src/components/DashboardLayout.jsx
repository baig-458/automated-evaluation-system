import React from "react";
import { LogOut } from "lucide-react";

export default function DashboardLayout({
  children,
  activeTab,
  setActiveTab,
  tabs,
  onLogout,
  userRole = "User"
}) {
  return (
    <div className="flex flex-col h-screen bg-gray-50">
      
      {/* ========================================= */}
      {/* MODERN HEADER */}
      {/* ========================================= */}
      <header className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white px-6 py-4 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Content Evaluation System
            </h1>
            <p className="text-blue-100 text-sm mt-0.5">
              {userRole} Dashboard
            </p>
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-5 py-2.5 rounded-xl font-semibold transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          )}
        </div>
      </header>

      {/* ========================================= */}
      {/* BODY */}
      {/* ========================================= */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* ========================================= */}
        {/* MODERN SIDEBAR */}
        {/* ========================================= */}
        <aside className="w-72 bg-white border-r border-gray-200 shadow-sm overflow-y-auto">
          <div className="p-4 space-y-2">
            {tabs.map((tab) => {
              // Extract emoji if present
              const labelParts = tab.label.split(' ');
              const emoji = labelParts[0];
              const isEmoji = /\p{Emoji}/u.test(emoji);
              const labelText = isEmoji ? labelParts.slice(1).join(' ') : tab.label;
              
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`group w-full text-left px-4 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center gap-3 ${
                    activeTab === tab.key
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-[1.02]"
                      : "hover:bg-gray-100 text-gray-700 hover:shadow-md"
                  }`}
                >
                  {isEmoji && (
                    <span className={`text-xl ${activeTab === tab.key ? '' : 'group-hover:scale-110 transition-transform'}`}>
                      {emoji}
                    </span>
                  )}
                  <span className="flex-1">{labelText}</span>
                  {activeTab === tab.key && (
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* ========================================= */}
        {/* MAIN CONTENT */}
        {/* ========================================= */}
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 to-blue-50/30">
          <div className="p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
