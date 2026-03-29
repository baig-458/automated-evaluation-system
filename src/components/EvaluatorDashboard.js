import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

function EvaluatorDashboard() {
  const [submissions, setSubmissions] = useState([]);
  const [formData, setFormData] = useState({});
  const [myEvaluations, setMyEvaluations] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [activeTab, setActiveTab] = useState("assigned"); // assigned | evaluations | leaderboard

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // initial load: assigned submissions + leaderboard
  useEffect(() => {
    fetchAssignedSubmissions();
    fetchLeaderboard();
  }, []);

  // when tab changes, load evaluations only when on the evaluations tab
  useEffect(() => {
    if (activeTab === "evaluations") fetchMyEvaluations();
  }, [activeTab]);


  // fetch my evaluations
  useEffect(() => {
    const fetchMyEvaluations = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/evaluations/my-evaluations", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch my evaluations");
        const data = await res.json();
        setMyEvaluations(data); // ✅ already formatted by backend
      } catch (err) {
        console.error("❌ My Evaluations Fetch Error:", err);
        setMyEvaluations([]);
      }
    };

    if (token) fetchMyEvaluations();
  }, [token]);




  // Criteria labels
  const criteria = {
    relevance: "Relevance to Learning Objectives (5%)",
    innovation: "Innovation & Creativity (15%)",
    clarity: "Clarity and Accessibility (10%)",
    depth: "Depth (5%)",
    engagement: "Interactivity and Engagement (25%)",
    technology: "Use of Technology (5%)",
    scalability: "Scalability and Adaptability (10%)",
    ethics: "Alignment with Ethical Standards (5%)",
    application: "Practical Application (10%)",
    video: "Video Quality (10%)",
  };

  // Fetch assigned submissions
  const fetchAssignedSubmissions = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/evaluations/evaluator/${userId}/assigned`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch Assigned Error", err);
    }
  };

  // Fetch only evaluations for the logged-in evaluator
  const fetchMyEvaluations = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.warn("No token in localStorage");
        setMyEvaluations([]);
        return;
      }

      const res = await fetch("http://localhost:5000/api/evaluations/my-evaluations", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        console.error("Failed to fetch evaluations:", res.status);
        setMyEvaluations([]);
        return;
      }

      const data = await res.json();
      console.log("📥 My Evaluations Response:", data);

      // data could be array of formatted objects (teamName/topic) OR full objects with submission
      setMyEvaluations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching my evaluations:", err);
      setMyEvaluations([]);
    }
  };

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/evaluations/leaderboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      // Backend returns { published, leaderboard } or { published, message }
      if (data.published && Array.isArray(data.leaderboard)) {
        setLeaderboard(data.leaderboard);
      } else {
        setLeaderboard([]);
      }
    } catch (err) {
      console.error("Leaderboard Fetch Error", err);
    }
  };

  // Submit evaluation (Assigned Submissions tab)
  const handleSubmitEvaluation = async (e, submissionId) => {
    e.preventDefault();
    const data = formData[submissionId];
    if (!data) return alert("⚠️ Please fill in the evaluation");
    console.log("Submitting Scores:", {
      ...data,
      video: data.video,
    });

    try {
      const res = await fetch("http://localhost:5000/api/evaluations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          submissionId,
          scores: {
            relevance: Number(data.relevance || 0),
            innovation: Number(data.innovation || 0),
            clarity: Number(data.clarity || 0),
            depth: Number(data.depth || 0),
            engagement: Number(data.engagement || 0),
            technology: Number(data.technology || 0),
            scalability: Number(data.scalability || 0),
            ethics: Number(data.ethics || 0),
            application: Number(data.application || 0),
            video: Number(data.video || 0), // ✅ backend expects "video"
          },
          comments: data.comments || "",
        }),
      });

      if (res.ok) {
        alert("✅ Evaluation submitted!");
        setFormData((prev) => {
          const updated = { ...prev };
          delete updated[submissionId];
          return updated;
        });
        fetchAssignedSubmissions();
        if (activeTab === "evaluations") fetchMyEvaluations();
      } else {
        const err = await res.json();
        alert("❌ Submission failed: " + (err.error || JSON.stringify(err)));
      }
    } catch (err) {
      console.error("Submit Evaluation Error", err);
      alert("❌ Server error while submitting");
    }
  };


  // Edit evaluation — allow editing scores + comments
  const editEvaluation = async (evaluation) => {
    try {
      const newScores = { ...(evaluation.scores || {}) };

      for (const key of Object.keys(criteria)) {
        const current = newScores[key] ?? 0;
        const v = prompt(`Update ${criteria[key]} (0-10):`, String(current));
        if (v === null) return; // cancelled
        const n = Number(v);
        if (Number.isNaN(n)) {
          alert(`${criteria[key]} must be a number`);
          return;
        }
        newScores[key] = Math.min(10, Math.max(0, n));
      }

      const newComments = prompt("Update comments:", evaluation.comments || "");
      if (newComments === null) return;
      console.log("Updated Scores being sent", newScores);

      const res = await fetch(`http://localhost:5000/api/evaluations/${evaluation._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          scores: {
            ...newScores,
            video: newScores.video || 0, // ✅ ensure video always included
          },
          comments: newComments,
        }),
      });

      if (res.ok) {
        alert("✏️ Evaluation updated");
        fetchMyEvaluations();
      } else {
        const err = await res.json();
        alert("❌ Update failed: " + (err.error || JSON.stringify(err)));
      }
    } catch (err) {
      console.error("Edit Evaluation Error", err);
      alert("❌ Update failed");
    }
  };


  // Delete evaluation
  const deleteEvaluation = async (id) => {
    if (!window.confirm("⚠️ Delete this evaluation?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/evaluations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        alert("🗑️ Evaluation deleted");
        fetchMyEvaluations();
      } else {
        const err = await res.json();
        alert("❌ Delete failed: " + (err.error || JSON.stringify(err)));
      }
    } catch (err) {
      console.error("Delete Evaluation Error", err);
      alert("❌ Delete failed");
    }
  };

  // Helper to get teamName/topic for either data shape
  const getTeamName = (ev) => ev.teamName || ev.submission?.team?.teamName || "Unknown Team";
  const getTopic = (ev) => ev.topic || ev.submission?.topic || "Untitled Topic";
  const getScores = (ev) => ev.scores || ev.scores === undefined ? ev.scores || {} : {}; // defensive
  const getTotal = (ev) => {
    if (typeof ev.totalScore === "number") return ev.totalScore;
    const scores = getScores(ev);
    return Object.values(scores || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  };

  const evaluatorTabs = [
    { key: "assigned", label: "📌 Assigned Submissions" },
    { key: "evaluations", label: "📝 My Evaluations" },
    { key: "leaderboard", label: "🏆 Leaderboard" },
  ];






  return (
    <DashboardLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      tabs={evaluatorTabs}
      onLogout={handleLogout}
    >
      {activeTab === "assigned"}
      {activeTab === "evaluations"}
      {activeTab === "leaderboard"}
      <div style={{ padding: "20px" }}>




        {/* Assigned Submissions */}
        {activeTab === "assigned" && (
          <div className="p-4">
            <h3 className="text-xl font-semibold mb-4">📌 Assigned Submissions</h3>

            {submissions.length === 0 ? (
              <p className="text-gray-500 font-medium">No assigned submissions</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {submissions.map((s) => (
                  <div
                    key={s._id}
                    className="bg-white rounded-xl shadow-md border p-4 flex flex-col"
                  >
                    <h4 className="font-bold text-lg mb-2">
                      {s.team?.teamName || "Unknown Team"} — {s.topic}
                    </h4>
                    <p className="text-sm text-gray-600">
                      <b>Description:</b> {s.description}
                    </p>
                    <p className="text-sm text-gray-600">
                      <b>Learning Outcomes:</b> {s.learningOutcomes}
                    </p>
                    <a
                      href={s.videoLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 underline mt-2"
                    >
                      📹 View Video
                    </a>

                    <form
                      onSubmit={(e) => handleSubmitEvaluation(e, s._id)}
                      className="mt-4 space-y-3"
                    >
                      {Object.entries(criteria).map(([field, label]) => (
                        <div key={field} className="flex items-center gap-2">
                          <label className="w-52 text-sm">{label}:</label>
                          <input
                            type="number"
                            min="0"
                            max="10"
                            value={formData[s._id]?.[field] || ""}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                [s._id]: {
                                  ...formData[s._id],
                                  [field]: e.target.value,
                                },
                              })
                            }
                            className="border rounded p-1 w-20"
                          />
                        </div>
                      ))}

                      <textarea
                        placeholder="Comments"
                        value={formData[s._id]?.comments || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [s._id]: { ...formData[s._id], comments: e.target.value },
                          })
                        }
                        className="w-full border rounded p-2 text-sm"
                      />

                      <p className="text-sm font-medium text-gray-700">
                        <b>Total Score:</b>{" "}
                        {Object.values(formData[s._id] || {}).reduce((a, b) => {
                          if (typeof b === "number") return a + b;
                          const n = Number(b);
                          return a + (isNaN(n) ? 0 : n);
                        }, 0)}{" "}
                        / 100
                      </p>

                      <button
                        type="submit"
                        className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                      >
                        ✅ Submit Evaluation
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* My Evaluations */}
        {activeTab === "evaluations" && (
          <div className="p-4">
            <h3 className="text-xl font-semibold mb-4">📋 My Submitted Evaluations</h3>

            {!myEvaluations || myEvaluations.length === 0 ? (
              <p className="text-gray-500">No evaluations submitted yet</p>
            ) : (
              <div className="space-y-4">
                {myEvaluations.map((ev) => {
                  const scores = ev.scores || {};
                  const criteria = {
                    relevance: "Relevance to Learning Objectives (5%)",
                    innovation: "Innovation & Creativity (15%)",
                    clarity: "Clarity and Accessibility (10%)",
                    depth: "Depth (5%)",
                    engagement: "Interactivity and Engagement (25%)",
                    technology: "Use of Technology (5%)",
                    scalability: "Scalability and Adaptability (10%)",
                    ethics: "Alignment with Ethical Standards (5%)",
                    application: "Practical Application (10%)",
                    video: "Video Quality (10%)",
                  };

                  return (
                    <div
                      key={ev._id}
                      className="bg-white border rounded-xl shadow-md p-4"
                    >
                      <h4 className="font-bold text-lg mb-2">
                        📌 {ev.submission?.team?.teamName || "Unknown Team"} —{" "}
                        {ev.submission?.topic || "Untitled"}
                      </h4>

                      <h5 className="font-semibold mb-2">Evaluation Breakdown:</h5>
                      <ul className="list-disc ml-6 text-sm text-gray-700">
                        {Object.entries(criteria).map(([key, label]) => (
                          <li key={key}>
                            {label}: {scores[key] ?? "N/A"} / 10
                          </li>
                        ))}
                      </ul>

                      <p className="mt-2 text-sm">
                        <b>Total Score:</b>{" "}
                        {Object.values(scores).reduce(
                          (a, b) => a + (Number(b) || 0),
                          0
                        )}{" "}
                        / 100
                      </p>

                      <p className="text-sm mt-1">
                        <b>Comments:</b> {ev.comments || "No comments"}
                      </p>

                      <div className="flex gap-3 mt-3">
                        <button
                          onClick={() => editEvaluation(ev)}
                          className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                        >
                          ✏ Edit
                        </button>
                        <button
                          onClick={() => deleteEvaluation(ev._id)}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Leaderboard */}
        {activeTab === "leaderboard" && (
          <div className="p-4">
            <h3 className="text-xl font-semibold mb-4">🏆 Leaderboard</h3>

            {leaderboard.length === 0 ? (
              <p className="text-gray-500">No results yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300 rounded-lg shadow-md">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 border">Rank</th>
                      <th className="px-4 py-2 border">Team</th>
                      <th className="px-4 py-2 border">Average Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((team, index) => (
                      <tr
                        key={team.teamId}
                        className="hover:bg-gray-50 text-center"
                      >
                        <td className="px-4 py-2 border font-bold">
                          {index + 1}
                        </td>
                        <td className="px-4 py-2 border">{team.teamName}</td>
                        <td className="px-4 py-2 border">
                          {team.averageScore.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default EvaluatorDashboard;
