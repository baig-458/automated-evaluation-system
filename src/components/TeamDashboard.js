import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";



function TeamDashboard() {
  const [activeTab, setActiveTab] = useState("submissions");
  const [submissions, setSubmissions] = useState([]);
  const [feedback, setFeedback] = useState({ submissions: [], evaluations: [] });
  const [chat, setChat] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const token = localStorage.getItem("token");
  const teamId = localStorage.getItem("teamId");
  const userId = localStorage.getItem("userId");
  const [settings, setSettings] = useState(null);
  const navigate = useNavigate();

  // ===== LOGOUT =====
  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // ===== FETCH SUBMISSIONS =====
  useEffect(() => {
    if (!teamId) return;
    fetch(`http://localhost:5000/api/submissions/team/${teamId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setSubmissions)
      .catch((err) => console.error("❌ Submissions Fetch Error:", err));
  }, [teamId, token]);

  // ===== FETCH FEEDBACK =====
  useEffect(() => {
    if (!teamId) return;
    fetch(`http://localhost:5000/api/evaluations/feedback/${teamId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setFeedback)
      .catch((err) => console.error("❌ Feedback Fetch Error:", err));
  }, [teamId, token]);

  // ===== FETCH LEADERBOARD =====
  useEffect(() => {
    fetch("http://localhost:5000/api/evaluations/leaderboard")
      .then((res) => res.json())
      .then((data) => {
        // Backend returns { published, leaderboard } or { published, message }
        if (data.published && Array.isArray(data.leaderboard)) {
          setLeaderboard(data.leaderboard);
        } else {
          setLeaderboard([]);
        }
      })
      .catch((err) => console.error("❌ Leaderboard Fetch Error:", err));
  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/settings")
      .then(res => res.json())
      .then(data => setSettings(data));
  }, []);


  // ...

  const fetchChat = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:5000/api/chat/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch chat");
      const data = await res.json();
      setChat(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ Chat Fetch Error:", err);
      setChat([]);
    }
  }, [token]); // depends only on token

  useEffect(() => {
    if (token) fetchChat();
  }, [token, fetchChat]);

  // ===== FETCH FEEDBACK =====
  useEffect(() => {
    if (!teamId) return;
    fetch(`http://localhost:5000/api/evaluations/feedback/${teamId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("📊 Feedback API response:", data);  // 👈 log response
        setFeedback(data);
      })
      .catch((err) => console.error("❌ Feedback Fetch Error:", err));
  }, [teamId, token]);


  // ===== HANDLE SUBMISSION =====
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const newSubmission = {
      teamId,
      topic: form.get("topic"),
      description: form.get("description"),
      videoLink: form.get("videoLink"),
      learningOutcomes: form.get("learningOutcomes"),
    };

    const res = await fetch("http://localhost:5000/api/submissions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newSubmission),
    });

    const data = await res.json();
    if (res.ok) {
      alert("✅ Submission added!");
      setSubmissions([...submissions, data.submission]);
      e.target.reset(); // clear form
    } else {
      alert("❌ " + (data.error || "Failed to submit"));
    }
  };

  // ===== HANDLE CHAT =====
  const handleChatSend = async () => {
    if (!chatInput.trim()) return;

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: chatInput.trim() }),
      });

      const data = await res.json();
      if (res.ok) {
        // Clear the input field
        setChatInput("");

        // Append the new message with sender information (sender = logged-in user)
        const newMessage = {
          ...data.chat, // chat object from the response
          sender: { _id: userId, name: "You" }, // Add sender details manually
        };

        // Append new message to chat state
        setChat((prev) => [...prev, newMessage]);
      } else {
        alert(data.error || "Failed to send message");
      }
    } catch (err) {
      console.error("❌ Chat Send Error:", err);
      alert("Failed to send");
    }
  };
  const teamTabs = [
    { key: "submissions", label: "📂 Submissions" },
    { key: "addSubmission", label: "➕ Add Submission" },
    { key: "feedback", label: "📝 Feedback" },
    { key: "leaderboard", label: "🏆 Leaderboard" },
    { key: "chat", label: "💬 Chat" },
  ];




  return (
    <DashboardLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      tabs={teamTabs}
      onLogout={handleLogout}
    >
      {activeTab === "submissions"}
      {activeTab === "addSubmission"}
      {activeTab === "feedback"}
      {activeTab === "leaderboard"}
      {activeTab === "chat"}
      <div style={{ padding: "20px" }}>




        {/* ===== SUBMISSIONS TAB ===== */}
        {activeTab === "submissions" && (
          <div>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">📂 Your Submissions</h2>

            {submissions.length === 0 ? (
              <p className="text-gray-500 italic">No submissions yet.</p>
            ) : (
              <div className="space-y-4">
                {submissions.map((s) => (
                  <div
                    key={s._id}
                    className="border border-gray-300 rounded-xl shadow-sm p-4 bg-white hover:shadow-md transition"
                  >
                    <h4 className="text-lg font-semibold text-indigo-600">
                      {s.topic}
                    </h4>
                    <p className="text-gray-700 mt-1">
                      <b>Description:</b> {s.description}
                    </p>
                    <p className="text-gray-700 mt-1">
                      <b>Learning Outcomes:</b> {s.learningOutcomes}
                    </p>
                    <p className="mt-2">
                      <b>Video:</b>{" "}
                      <a
                        href={s.videoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-500 hover:underline"
                      >
                        🎥 Watch Video
                      </a>
                    </p>

                    {s.assignedEvaluators?.length > 0 && (
                      <div className="mt-3">
                        <b>Assigned Evaluators:</b>
                        <ul className="list-disc list-inside text-gray-700 mt-1">
                          {s.assignedEvaluators.map((ev) => (
                            <li key={ev._id}>
                              {ev.name}{" "}
                              <span className="text-sm text-gray-500">
                                ({ev.phone || "N/A"})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== ADD SUBMISSION TAB ===== */}
        {activeTab === "addSubmission" && (
          <div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">➕ Add Submission</h3>

            {settings && (
              <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded
                flex flex-col gap-2
                sm:flex-row sm:gap-6 sm:items-center">

                <div>
                  <b>Contest Start Date:</b>{" "}
                  {settings.startDate
                    ? new Date(settings.startDate).toLocaleDateString()
                    : "Not set"}
                </div>

                <div>
                  <b>Submission Deadline:</b>{" "}
                  {settings.deadline
                    ? new Date(settings.deadline).toLocaleDateString()
                    : "Not set"}
                </div>

              </div>

            )}

            <form
              onSubmit={handleSubmit}
              className="space-y-4 max-w-lg bg-white p-6 rounded-xl shadow-md"
            >
              <input
                type="text"
                name="topic"
                placeholder="Topic"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <textarea
                name="description"
                placeholder="Description"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows="3"
              />

              <input
                type="url"
                name="videoLink"
                placeholder="Video Link"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <input
                type="text"
                name="learningOutcomes"
                placeholder="Learning Outcomes"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition"
              >
                Submit 🚀
              </button>
            </form>
          </div>
        )}

        {/* ===== FEEDBACK TAB ===== */}
        {activeTab === "feedback" && (
          <div>
            <h3 className="text-2xl font-bold mb-4 text-gray-800">📊 Feedback</h3>

            {(!feedback.evaluations || feedback.evaluations.length === 0) ? (
              <p className="text-gray-500">No feedback available yet.</p>
            ) : (
              feedback.submissions.map((submission) => {
                const relatedEvals = feedback.evaluations.filter(
                  (ev) =>
                    ev.submission?._id?.toString() === submission._id.toString() ||
                    ev.submission?.toString() === submission._id.toString()
                );

                return (
                  <div
                    key={submission._id}
                    className="border-2 border-gray-300 rounded-xl p-5 mb-6 shadow-sm bg-white"
                  >
                    <h4 className="text-xl font-semibold text-indigo-700 mb-3">
                      📌 Topic: {submission.topic}
                    </h4>

                    {relatedEvals.length === 0 ? (
                      <p className="text-gray-500">
                        No evaluations yet for this submission.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {relatedEvals.map((ev) => {
                          const scores = ev.scores || {};

                          const labels = {
                            relevance: "Relevance to Learning Outcomes",
                            innovation: "Innovation & Creativity",
                            clarity: "Clarity & Accessibility",
                            depth: "Depth of Content",
                            engagement: "Engagement",
                            technology: "Use of Technology",
                            scalability: "Scalability",
                            ethics: "Ethical Considerations",
                            application: "Practical Application",
                            video: "Video Quality",
                          };

                          const weights = {
                            relevance: 5,
                            innovation: 15,
                            clarity: 10,
                            depth: 5,
                            engagement: 25,
                            technology: 5,
                            scalability: 10,
                            ethics: 5,
                            application: 10,
                            video: 10,
                          };

                          let total = 0;
                          for (let [key, weight] of Object.entries(weights)) {
                            total += ((scores[key] || 0) / 10) * weight;
                          }

                          return (
                            <div
                              key={ev._id}
                              className="border rounded-lg p-4 shadow bg-gray-50"
                            >
                              <h5 className="text-lg font-medium text-gray-800 mb-2">
                                👤 Evaluator: {ev.evaluator?.name || "Unknown"}
                              </h5>

                              <ul className="space-y-1 text-sm text-gray-700">
                                {Object.entries(labels).map(([key, label]) => (
                                  <li key={key}>
                                    {label}:{" "}
                                    <span className="font-semibold">
                                      {scores[key] || 0}/10
                                    </span>
                                  </li>
                                ))}
                              </ul>

                              <p className="mt-2 text-gray-800 font-medium">
                                🎯 Total: {total.toFixed(2)} / 100
                              </p>
                              <p className="mt-1 text-gray-600 italic">
                                💬 {ev.comments || "No comments"}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}




        {/* ===== LEADERBOARD TAB ===== */}
        {activeTab === "leaderboard" && (
          <div>
            <h3 className="text-2xl font-bold mb-4 text-yellow-600">🏆 Leaderboard</h3>

            {(Array.isArray(leaderboard) && leaderboard.length > 0) ? (
              <div className="overflow-x-auto rounded-lg shadow">
                <table className="min-w-full border-collapse bg-white">
                  <thead className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
                    <tr>
                      <th className="px-4 py-2 text-left">Rank</th>
                      <th className="px-4 py-2 text-left">Team</th>
                      <th className="px-4 py-2 text-left">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((team, idx) => (
                      <tr
                        key={team.teamId || idx}
                        className={`border-b hover:bg-yellow-50 ${idx === 0 ? "font-bold bg-yellow-100" : ""
                          }`}
                      >
                        <td className="px-4 py-2">{idx + 1}</td>
                        <td className="px-4 py-2">{team.teamName}</td>
                        <td className="px-4 py-2">{team.averageScore.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500">No leaderboard data yet.</p>
            )}
          </div>
        )}

        {/* ===== CHAT TAB ===== */}
        {activeTab === "chat" && (
          <div>
            <h3 className="text-2xl font-bold text-blue-600 mb-4">💬 Chat with Admin</h3>

            <div className="flex justify-between items-center mb-2">
              <button
                onClick={fetchChat}
                className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm"
              >
                🔄 Refresh
              </button>
            </div>

            {/* Chat window */}
            <div className="max-h-64 overflow-y-auto border rounded-lg p-3 bg-gray-50 shadow-sm">
              {chat.length === 0 ? (
                <p className="text-gray-500">No messages yet.</p>
              ) : (
                chat.map((c) => (
                  <div
                    key={c._id}
                    className={`mb-3 p-2 rounded-lg max-w-xs ${c.sender?._id === userId
                      ? "ml-auto bg-blue-500 text-white"
                      : "mr-auto bg-gray-200 text-gray-800"
                      }`}
                  >
                    <p className="text-sm">{c.message}</p>
                    <div className="text-xs text-right opacity-75">
                      {c.timestamp ? new Date(c.timestamp).toLocaleString() : ""}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input box */}
            <div className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                onClick={handleChatSend}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg"
              >
                Send
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default TeamDashboard;
