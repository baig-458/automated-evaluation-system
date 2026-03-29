import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { Settings } from "lucide-react";

function AdminDashboard() {
  const [pendingEvaluators, setPendingEvaluators] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [allEvaluators, setAllEvaluators] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [teams, setTeams] = useState([]);
  const [activeTab, setActiveTab] = useState("evaluators"); // evaluators | submissions | evaluations | leaderboard | manageEvaluators | manageTeams
  const [evaluationsAdmin, setEvaluationsAdmin] = useState([]);
  const adminId = localStorage.getItem("userId"); // assuming adminId stored here
  const navigate = useNavigate();
  const token = localStorage.getItem("token"); // may be null if not logged in
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  const [settings, setSettings] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [leaderboardPublished, setLeaderboardPublished] = useState(false);
  const [contestSettings, setContestSettings] = useState({});
  
  // Modal states for editing
  const [showEvaluatorModal, setShowEvaluatorModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [editingEvaluator, setEditingEvaluator] = useState(null);
  const [editingMember, setEditingMember] = useState(null);
  const [editingTeam, setEditingTeam] = useState(null);


  useEffect(() => {
    // Load all admin-required data once on mount (or when token changes)
    if (!token) return;

    // Pending evaluators
    fetch("http://localhost:5000/api/admin/evaluators/pending", { headers: authHeader })
      .then((r) => (r.ok ? r.json() : Promise.resolve([])))
      .then((data) => setPendingEvaluators(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error("Pending evaluators fetch error", err);
        setPendingEvaluators([]);
      });

    // Submissions (admin view)
    fetch("http://localhost:5000/api/submissions/admin/submissions", { headers: authHeader })
      .then((r) => (r.ok ? r.json() : Promise.resolve([])))
      .then((data) => {
        // ensure array
        const arr = Array.isArray(data) ? data : data.submissions || [];
        // normalize assignedEvaluators to array of objects with name/email if IDs only
        setSubmissions(
          arr.map((s) => ({
            ...s,
            assignedEvaluators: Array.isArray(s.assignedEvaluators)
              ? s.assignedEvaluators.map((ev) =>
                typeof ev === "string" || typeof ev === "object" && ev._id ? ev : ev
              )
              : [],
          }))
        );
      })
      .catch((err) => {
        console.error("Submissions fetch error", err);
        setSubmissions([]);
      });

    // Approved evaluators list
    fetch("http://localhost:5000/api/admin/evaluators/all", { headers: authHeader })
      .then((r) => (r.ok ? r.json() : Promise.resolve([])))
      .then((data) => setAllEvaluators(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error("All evaluators fetch error", err);
        setAllEvaluators([]);
      });

    // Leaderboard
    fetch("http://localhost:5000/api/evaluations/leaderboard", { headers: authHeader })
      .then((r) => (r.ok ? r.json() : Promise.resolve([])))
      .then((data) => {
        // Backend returns { published, leaderboard } or { published, message }
        if (data.published && Array.isArray(data.leaderboard)) {
          setLeaderboard(data.leaderboard);
        } else {
          setLeaderboard([]);
        }
      })
      .catch((err) => {
        console.error("Leaderboard fetch error", err);
        setLeaderboard([]);
      });

    // Teams (admin)
    fetch("http://localhost:5000/api/teams", { headers: authHeader })
      .then((r) => (r.ok ? r.json() : Promise.resolve([])))
      .then((data) => {
        const arr = Array.isArray(data) ? data : data.teams || [];
        setTeams(arr);
      })
      .catch((err) => {
        console.error("Teams fetch error", err);
        setTeams([]);
      });

    // Admin evaluations (for evaluations tab)
    fetch("http://localhost:5000/api/evaluations/admin/all", { headers: authHeader })
      .then((r) => (r.ok ? r.json() : Promise.resolve([])))
      .then((data) => setEvaluationsAdmin(Array.isArray(data) ? data : []))
      .catch((err) => {
        console.error("Admin evaluations fetch error", err);
        setEvaluationsAdmin([]);
      });
  }, [token]); // re-run if token changes
  useEffect(() => {
  


  const fetchSettings = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/settings");
      const data = await res.json();
      console.log("📦 Contest Settings:", data); // IMPORTANT
      setContestSettings(data);
    } catch (err) {
      console.error("❌ Settings fetch error:", err);
    }
  };

  fetchSettings();
  }, []);

  useEffect(() => {
    fetch("http://localhost:5000/api/settings")
      .then(res => res.json())
      .then(setSettings);
  }, []);

  // Sync settings to form state when loaded
  useEffect(() => {
    if (settings) {
      setStartDate(settings.startDate || "");
      setDeadline(settings.deadline || "");
      setLeaderboardPublished(settings.leaderboardPublished || false);
    }
  }, [settings]);

  // APPROVE evaluator
  const approveEvaluator = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/evaluator/${id}/approve`, {
        method: "PUT",
        headers: { ...authHeader },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Approve failed");
      }
      alert("✅ Evaluator approved!");
      setPendingEvaluators((prev) => prev.filter((ev) => ev._id !== id));
      // refresh lists
      const updated = await fetch("http://localhost:5000/api/admin/evaluators/all", { headers: authHeader }).then((r) =>
        r.ok ? r.json() : []
      );
      setAllEvaluators(Array.isArray(updated) ? updated : []);
    } catch (err) {
      console.error("Approve error", err);
      alert("Failed to approve evaluator");
    }
  };

  // REJECT evaluator
  const rejectEvaluator = async (id) => {
    if (!window.confirm("⚠ Are you sure you want to reject this evaluator?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/admin/evaluator/${id}/reject`, {
        method: "DELETE",
        headers: { ...authHeader },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Reject failed");
      }
      alert("❌ Evaluator rejected");
      setPendingEvaluators((prev) => prev.filter((ev) => ev._id !== id));
    } catch (err) {
      console.error("Reject error", err);
      alert("Failed to reject evaluator");
    }
  };

  // ASSIGN evaluator to a submission
  const assignEvaluator = async (submissionId, evaluatorId) => {
    try {
      const res = await fetch("http://localhost:5000/api/submissions/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader },
        body: JSON.stringify({ submissionId, evaluatorId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Assign failed");
      }
      const data = await res.json();

      // Backend might return the updated submission or just success message.
      // Prefer replacing by returned submission if present.
      if (data && data._id) {
        setSubmissions((prev) => prev.map((s) => (s._id === data._id ? data : s)));
      } else {
        // fallback: refresh submissions
        const fresh = await fetch("http://localhost:5000/api/submissions", { headers: authHeader }).then((r) =>
          r.ok ? r.json() : []
        );
        setSubmissions(Array.isArray(fresh) ? fresh : []);
      }

      alert("✅ Evaluator assigned!");
    } catch (err) {
      console.error("Assign error", err);
      alert("❌ " + (err.message || "Assignment failed"));
    }
  };

  // DELETE submission (and its evaluations)
  const deleteSubmission = async (submissionId) => {
    if (!window.confirm("⚠ Delete this submission and its evaluations?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/submissions/submission/${submissionId}/delete`, {
        method: "DELETE",
        headers: { ...authHeader },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Delete failed");
      }
      alert("🗑 Submission deleted");
      setSubmissions((prev) => prev.filter((s) => s._id !== submissionId));
    } catch (err) {
      console.error("Delete submission error", err);
      alert("Failed to delete submission");
    }
  };

  // EDIT evaluator (with optional password)
  const editEvaluator = async (evaluator) => {
    setEditingEvaluator({
      ...evaluator,
      password: "" // Don't pre-fill password
    });
    setShowEvaluatorModal(true);
  };

  const saveEvaluator = async () => {
    try {
      if (!editingEvaluator) return;
      
      const body = {
        name: editingEvaluator.name,
        email: editingEvaluator.email,
        phone: editingEvaluator.phone,
        address: editingEvaluator.address,
        qualification: editingEvaluator.qualification,
        experience: editingEvaluator.experience
      };
      
      if (editingEvaluator.password && editingEvaluator.password.trim() !== "") {
        body.password = editingEvaluator.password;
      }

      const res = await fetch(`http://localhost:5000/api/admin/evaluators/${editingEvaluator._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeader },
        body: JSON.stringify(body),
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Update failed");
      }
      
      alert("✅ Evaluator updated successfully");
      setShowEvaluatorModal(false);
      setEditingEvaluator(null);
      
      // Refresh list
      const updated = await fetch("http://localhost:5000/api/admin/evaluators/all", { headers: authHeader }).then((r) =>
        r.ok ? r.json() : []
      );
      setAllEvaluators(Array.isArray(updated) ? updated : []);
    } catch (err) {
      console.error("Edit evaluator error", err);
      alert("❌ Failed to update evaluator: " + err.message);
    }
  };

  // DELETE evaluator
  const deleteEvaluator = async (id) => {
    if (!window.confirm("⚠ Are you sure you want to delete this evaluator?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/admin/evaluator/${id}/delete`, {
        method: "DELETE",
        headers: { ...authHeader },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Delete failed");
      }
      alert("🗑 Evaluator deleted");
      setAllEvaluators((prev) => prev.filter((ev) => ev._id !== id));
    } catch (err) {
      console.error("Delete evaluator error", err);
      alert("Failed to delete evaluator");
    }
  };

  // DELETE team
  const deleteTeam = async (teamId) => {
    if (!window.confirm("⚠ Delete team and everything related?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/teams/${teamId}/delete`, {
        method: "DELETE",
        headers: { ...authHeader },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Delete failed");
      }
      alert("🗑 Team deleted");
      setTeams((prev) => prev.filter((t) => t._id !== teamId));
    } catch (err) {
      console.error("Delete team error", err);
      alert("Failed to delete team");
    }
  };

  // Edit member (name/email/password)
  const editMember = async (member) => {
    setEditingMember({
      ...member,
      password: "" // Don't pre-fill password
    });
    setShowMemberModal(true);
  };

  const saveMember = async () => {
    try {
      if (!editingMember) return;
      
      const body = {
        name: editingMember.name,
        email: editingMember.email
      };
      
      if (editingMember.password && editingMember.password.trim() !== "") {
        body.password = editingMember.password;
      }

      const res = await fetch(`http://localhost:5000/api/teams/member/${editingMember._id}/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeader },
        body: JSON.stringify(body),
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Update failed");
      }
      
      alert("✅ Member updated successfully");
      setShowMemberModal(false);
      setEditingMember(null);
      
      // Refresh teams list
      const fresh = await fetch("http://localhost:5000/api/teams", { headers: authHeader }).then((r) =>
        r.ok ? r.json() : []
      );
      setTeams(Array.isArray(fresh) ? fresh : []);
    } catch (err) {
      console.error("Edit member error", err);
      alert("❌ Failed to update member: " + err.message);
    }
  };

  // Delete member
  const deleteMember = async (memberId) => {
    if (!window.confirm("⚠ Delete this member?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/teams/member/${memberId}/delete`, {
        method: "DELETE",
        headers: { ...authHeader },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Delete failed");
      }
      alert("🗑 Member deleted");
      // refresh teams list
      const fresh = await fetch("http://localhost:5000/api/teams", { headers: authHeader }).then((r) =>
        r.ok ? r.json() : []
      );
      setTeams(Array.isArray(fresh) ? fresh : []);
    } catch (err) {
      console.error("Delete member error", err);
      alert("Failed to delete member");
    }
  };

  // Rename team
  const renameTeam = async (team) => {
    setEditingTeam({
      ...team
    });
    setShowTeamModal(true);
  };

  const saveTeamName = async () => {
    try {
      if (!editingTeam || !editingTeam.teamName) return;
      
      const res = await fetch(`http://localhost:5000/api/teams/${editingTeam._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeader },
        body: JSON.stringify({ teamName: editingTeam.teamName }),
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Rename failed");
      }
      
      alert("✅ Team renamed successfully");
      setShowTeamModal(false);
      setEditingTeam(null);
      
      const fresh = await fetch("http://localhost:5000/api/teams", { headers: authHeader }).then((r) =>
        r.ok ? r.json() : []
      );
      setTeams(Array.isArray(fresh) ? fresh : []);
    } catch (err) {
      console.error("Rename team error", err);
      alert("❌ Failed to rename team: " + err.message);
    }
  };

  const [chats, setChats] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);

  const userId = localStorage.getItem("userId");
  const authToken = localStorage.getItem("authToken");

  useEffect(() => {
    if (selectedTeam && authToken) {
      const fetchChats = async () => {
        try {
          const res = await fetch(`http://localhost:5000/api/chat/team/${selectedTeam}`, {
            headers: { Authorization: `Bearer ${token}` },
          })
            .then(res => res.json())
            .then(setChats)
            .catch(err => console.error("❌ Admin Chat Fetch Error", err));

          if (!res.ok) {
            throw new Error("Failed to fetch chats");
          }

          const data = await res.json();
          setChats(data || []);
        } catch (error) {
          console.error("Error fetching chats:", error);
        }
      };

      fetchChats();
    }
  }, [selectedTeam, authToken]);
  // Fetch chats for selected member
  const fetchChats = async (memberId) => {
    if (!selectedTeam || !memberId) return;
    try {
      const res = await fetch(`http://localhost:5000/api/chat/member/${memberId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      setChats(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ Fetch Chats Error", err);
      setChats([]);
    }
  };

  // Send message (Admin → Member)
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedMember) return;

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: newMessage.trim(),
          receiverId: selectedMember, // send to specific member
          senderRole: "admin",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setNewMessage("");
        fetchChats(selectedMember); // reload fresh from DB
      } else {
        alert("❌ " + (data.error || "Failed to send"));
      }
    } catch (err) {
      console.error("Send Message Error", err);
      alert("❌ Failed to send");
    }
  };


  const sendReply = async (teamId) => {
    const message = prompt("Enter your reply:");
    if (!message) return;

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          teamId,
          message,
          senderRole: "admin", // Admin sending the reply
        }),
      });

      if (res.ok) {
        alert("✅ Reply sent!");
        const updated = await fetch("http://localhost:5000/api/chat/admin", {
          headers: { Authorization: `Bearer ${token}` },
        }).then((r) => r.json());
        setChats(updated);
      } else {
        alert("❌ Failed to send reply");
      }
    } catch (err) {
      console.error("Reply error:", err);
    }
  };

  const updateStartDate = async () => {
    await fetch("http://localhost:5000/api/settings/start", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ startDate: settings.startDate }),
    });
    alert("Start date updated");
  };

  const updateDeadline = async () => {
    await fetch("http://localhost:5000/api/settings/deadline", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ deadline: settings.deadline }),
    });
    alert("Deadline updated");
  };

  const updateLeaderboardStatus = async () => {
    await fetch("http://localhost:5000/api/settings/leaderboard", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        leaderboardPublished: settings.leaderboardPublished,
      }),
    });
    alert("Leaderboard status updated");
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/settings");
      const data = await res.json();

      setSettings(data);
      setStartDate(data.startDate ? data.startDate.slice(0, 10) : "");
      setDeadline(data.deadline ? data.deadline.slice(0, 10) : "");
      setLeaderboardPublished(data.leaderboardPublished);
    } catch (err) {
      console.error("Failed to fetch settings", err);
    }
  };




  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // helper: calculate weighted total (same weights as backend)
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
  const scoreTotal = (scores = {}) => {
    let total = 0;
    for (const [k, w] of Object.entries(weights)) {
      total += (Number(scores[k] || 0) / 10) * w;
    }
    return total;
  };


  const adminTabs = [
    { key: "evaluators", label: "👤 Pending Evaluators" },
    { key: "submissions", label: "📂 Submissions" },
    { key: "evaluations", label: "📝 Evaluations" },
    { key: "leaderboard", label: "🏆 Leaderboard" },
    { key: "manageEvaluators", label: "⚙ Manage Evaluators" },
    { key: "manageTeams", label: "👥 Manage Teams" },
    { key: "chat", label: "💬 Chat" },
    { key: "contestSettings", label: "📅 Contest Settings" },
  ];






  return (

    <DashboardLayout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      tabs={adminTabs}
      onLogout={handleLogout}
    >
      {activeTab === "evaluators"}
      {activeTab === "submissions"}
      {activeTab === "evaluations"}
      {activeTab === "leaderboard"}
      {activeTab === "manageEvaluators"}
      {activeTab === "manageTeams"}
      {activeTab === "chat"}
      {activeTab === "contestSettings"}


      <div style={{ padding: "20px" }}>


        {/* ===== Pending Evaluators ===== */}
        {activeTab === "evaluators" && (
          <div className="mt-6">
            {pendingEvaluators.length === 0 ? (
              <p className="text-gray-500 text-center">No pending evaluators</p>
            ) : (
              <div className="space-y-4">
                {pendingEvaluators.map((ev) => (
                  <div
                    key={ev._id}
                    className="bg-white shadow-md rounded-lg p-5 border border-gray-200"
                  >
                    <p className="text-lg font-semibold text-gray-800">
                      {ev.name} <span className="text-sm text-gray-500">({ev.email})</span>
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      📍 {ev.address} | 📞 {ev.phone}
                    </p>
                    <p className="text-sm text-gray-600">
                      🎓 {ev.qualification} | 🧑‍💼 {ev.experience}
                    </p>

                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => approveEvaluator(ev._id)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg shadow hover:bg-green-600 transition"
                      >
                        ✅ Approve
                      </button>
                      <button
                        onClick={() => rejectEvaluator(ev._id)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg shadow hover:bg-red-600 transition"
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== Submissions ===== */}
        {activeTab === "submissions" && (
          <div className="mt-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">📂 Submissions</h3>

            {submissions.length === 0 ? (
              <p className="text-gray-500 text-center">No submissions found</p>
            ) : (
              <div className="space-y-4">
                {submissions.map((s) => (
                  <div
                    key={s._id}
                    className="bg-white shadow-md rounded-lg p-5 border border-gray-200"
                  >
                    <h4 className="text-lg font-semibold text-gray-700">
                      <span className="text-gray-900">Team:</span>{" "}
                      {s.team?.teamName || s.team || "Unknown Team"}{" "}
                      <span className="text-gray-900">— Topic:</span> {s.topic}
                    </h4>

                    <p className="text-sm text-gray-600 mt-2">
                      <b>Description:</b> {s.description}
                    </p>
                    <p className="text-sm text-gray-600">
                      <b>Video Link:</b>{" "}
                      <a
                        href={s.videoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-500 hover:underline"
                      >
                        🎥 View Video
                      </a>
                    </p>
                    <p className="text-sm text-gray-600">
                      <b>Learning Outcomes:</b> {s.learningOutcomes || "—"}
                    </p>

                    <p className="text-sm text-gray-600 mt-2">
                      <b>Assigned Evaluators:</b>{" "}
                      {Array.isArray(s.assignedEvaluators) && s.assignedEvaluators.length > 0
                        ? s.assignedEvaluators
                          .map((ev) =>
                            typeof ev === "string"
                              ? ev
                              : ev?.name || ev?.email || ev?._id
                          )
                          .join(", ")
                        : "None"}
                    </p>

                    <div className="flex items-center gap-3 mt-4">
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          const evaluatorId = e.target.value;
                          if (!evaluatorId) return;
                          assignEvaluator(s._id, evaluatorId);
                          e.target.value = ""; // reset select
                        }}
                        className="border rounded-lg px-3 py-2 text-sm focus:ring focus:ring-blue-300"
                      >
                        <option value="" disabled>
                          ➕ Assign evaluator
                        </option>
                        {allEvaluators.map((ev) => (
                          <option key={ev._id} value={ev._id}>
                            {ev.name} ({ev.email})
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() => deleteSubmission(s._id)}
                        className="px-3 py-2 bg-red-500 text-white rounded-lg shadow hover:bg-red-600 transition text-sm"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== Evaluations (Grouped by Team) ===== */}
        {activeTab === "evaluations" && (
          <div className="mt-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">🧾 Evaluations (Grouped by Team)</h3>

            {evaluationsAdmin.length === 0 ? (
              <p className="text-gray-500 text-center">No evaluations submitted yet.</p>
            ) : (
              (() => {
                // ✅ Group evaluations by team
                const grouped = evaluationsAdmin.reduce((acc, ev) => {
                  const team = ev?.submission?.team;
                  if (!team) return acc;
                  const key = team._id || team.teamName || "unknown";
                  if (!acc[key]) {
                    acc[key] = { teamId: key, teamName: team.teamName || "Unknown Team", evals: [] };
                  }
                  acc[key].evals.push(ev);
                  return acc;
                }, {});

                return Object.values(grouped).map((group) => {
                  const teamAvg =
                    group.evals.reduce((s, ev) => s + scoreTotal(ev.scores || {}), 0) /
                    group.evals.length;

                  return (
                    <div
                      key={group.teamId}
                      className="bg-white shadow-md rounded-lg border border-gray-200 p-5 mb-5"
                    >
                      {/* Team Header */}
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="text-lg font-semibold text-gray-700">
                          👥 {group.teamName}
                        </h4>
                        <div className="text-sm font-bold text-blue-600">
                          Team Average: {teamAvg.toFixed(2)} / 100
                        </div>
                      </div>

                      {/* Evaluations List */}
                      <div className="space-y-4">
                        {group.evals.map((ev) => {
                          const s = ev.scores || {};
                          const total = scoreTotal(s);

                          return (
                            <div
                              key={ev._id}
                              className="border-t border-dashed border-gray-300 pt-3"
                            >
                              {/* Evaluator + Topic */}
                              <p className="text-sm text-gray-700 mb-2">
                                <b>Evaluator:</b> {ev?.evaluator?.name || ev?.evaluator?.email || "Unknown"}{" "}
                                | <b>Topic:</b> {ev?.submission?.topic || "—"}{" "}
                                {ev?.submission?.videoLink && (
                                  <a
                                    href={ev.submission.videoLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-blue-500 hover:underline ml-1"
                                  >
                                    🎥 Video
                                  </a>
                                )}
                              </p>

                              {/* Scores */}
                              <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-gray-600">
                                <li>Relevance: {s.relevance ?? 0}/10</li>
                                <li>Innovation: {s.innovation ?? 0}/10</li>
                                <li>Clarity: {s.clarity ?? 0}/10</li>
                                <li>Depth: {s.depth ?? 0}/10</li>
                                <li>Engagement: {s.engagement ?? 0}/10</li>
                                <li>Technology: {s.technology ?? 0}/10</li>
                                <li>Scalability: {s.scalability ?? 0}/10</li>
                                <li>Ethics: {s.ethics ?? 0}/10</li>
                                <li>Application: {s.application ?? 0}/10</li>
                                <li>Video Quality: {s.video ?? 0}/10</li>
                              </ul>

                              {/* Total + Comments */}
                              <p className="mt-2 text-sm text-gray-700">
                                <b>Total:</b> {total.toFixed(2)} / 100
                              </p>
                              <p className="text-sm text-gray-600">
                                <b>Comments:</b> {ev.comments || "—"}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()
            )}
          </div>
        )}

        {/* ===== Leaderboard ===== */}
        {activeTab === "leaderboard" && (
          <div className="mt-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">🏆 Leaderboard</h3>

            {leaderboard.length === 0 ? (
              <p className="text-gray-500 text-center">No results yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border border-gray-200 rounded-lg shadow-md">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Rank</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Team</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Average Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((team, index) => (
                      <tr
                        key={team.teamId || team.teamName || index}
                        className="border-t hover:bg-gray-50 transition"
                      >
                        <td className="px-4 py-2">{index + 1}</td>
                        <td className="px-4 py-2 font-medium text-gray-800">{team.teamName}</td>
                        <td className="px-4 py-2 text-blue-600 font-semibold">
                          {Number(team.averageScore).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ===== Manage Evaluators ===== */}
        {activeTab === "manageEvaluators" && (
          <div className="mt-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">👨‍🏫 Manage Evaluators</h3>

            {allEvaluators.length === 0 ? (
              <p className="text-gray-500 text-center">No approved evaluators</p>
            ) : (
              <div className="grid gap-4">
                {allEvaluators.map((ev) => (
                  <div
                    key={ev._id}
                    className="border border-gray-200 rounded-lg shadow-sm p-4 hover:shadow-md transition"
                  >
                    <p className="text-lg font-semibold text-gray-800">
                      {ev.name} <span className="text-gray-500 text-sm">({ev.email})</span>
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      📍 {ev.address} | 📞 {ev.phone || "N/A"}
                    </p>
                    <p className="text-sm text-gray-600">
                      🎓 {ev.qualification} | 🧑‍💼 {ev.experience}
                    </p>

                    <div className="flex gap-3 mt-3">
                      <button
                        onClick={() => editEvaluator(ev)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition"
                      >
                        ✏ Edit
                      </button>
                      <button
                        onClick={() => deleteEvaluator(ev._id)}
                        className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== Manage Teams ===== */}
        {activeTab === "manageTeams" && (
          <div className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold text-gray-800">👥 Manage Teams</h3>
              <button
                onClick={async () => {
                  // manual refresh
                  const res = await fetch("http://localhost:5000/api/teams", { headers: authHeader });
                  const data = res.ok ? await res.json() : [];
                  setTeams(Array.isArray(data) ? data : []);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-green-700 transition"
              >
                🔄 Refresh Teams
              </button>
            </div>

            {teams.length === 0 ? (
              <p className="text-gray-500 text-center">No teams found</p>
            ) : (
              <div className="space-y-4">
                {teams.map((team) => (
                  <div
                    key={team._id}
                    className="border border-gray-200 rounded-lg shadow-sm p-4 hover:shadow-md transition"
                  >
                    <h4 className="text-xl font-semibold text-gray-800">👥 {team.teamName}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      ⭐ Leader:{" "}
                      {Array.isArray(team.members) && team.members.find((m) => m.isLeader)
                        ? team.members.find((m) => m.isLeader).name
                        : "No leader assigned"}
                    </p>

                    <div className="flex gap-3 mt-3">
                      <button
                        onClick={() => renameTeam(team)}
                        className="px-3 py-1 bg-blue-500 text-white rounded-md hover:bg-green-600 transition"
                      >
                        ✏ Rename Team
                      </button>
                      <button
                        onClick={() => deleteTeam(team._id)}
                        className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                      >
                        🗑 Delete Team
                      </button>
                    </div>

                    <h5 className="mt-4 text-lg font-semibold text-gray-700">Members:</h5>
                    {Array.isArray(team.members) && team.members.length > 0 ? (
                      <div className="mt-2 space-y-2">
                        {team.members.map((m) => (
                          <div
                            key={m._id}
                            className="border-t border-gray-200 pt-2 flex justify-between items-center"
                          >
                            <p className="text-sm text-gray-700">
                              {m.name} ({m.email}){" "}
                              {m.isLeader && <span className="font-bold text-yellow-600">⭐ Team Leader</span>}
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => editMember(m)}
                                className="px-2 py-1 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition"
                              >
                                ✏ Edit
                              </button>
                              <button
                                onClick={() => deleteMember(m._id)}
                                className="px-2 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition"
                              >
                                🗑 Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 mt-2">No members</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* ===== Chat Tab ===== */}
        {activeTab === "chat" && (
          <div className="mt-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">💬 Team Chats</h3>

            {/* Team + Member Selector */}
            <div className="flex gap-3 mb-4">
              <select
                onChange={(e) => {
                  setSelectedTeam(e.target.value);
                  setSelectedMember(null);
                  setChats([]);
                }}
                value={selectedTeam || ""}
                className="border rounded-md px-3 py-2"
              >
                <option value="">-- Select Team --</option>
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.teamName}
                  </option>
                ))}
              </select>

              {selectedTeam && (
                <select
                  onChange={(e) => {
                    setSelectedMember(e.target.value);
                    setChats([]);
                    fetchChats(e.target.value);
                  }}
                  value={selectedMember || ""}
                  className="border rounded-md px-3 py-2"
                >
                  <option value="">-- Select Member --</option>
                  {teams
                    .find((t) => t._id === selectedTeam)
                    ?.members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} ({m.email})
                      </option>
                    ))}
                </select>
              )}
            </div>

            {/* Chat Window */}
            {selectedMember ? (
              <div className="mt-4">
                <h4 className="text-lg font-semibold text-gray-700 mb-3">
                  Chat with{" "}
                  {
                    teams.find((t) => t._id === selectedTeam)?.members.find(
                      (m) => m._id === selectedMember
                    )?.name
                  }
                </h4>

                <div className="border border-gray-300 rounded-lg p-4 h-80 overflow-y-auto bg-gray-50 mb-3 space-y-3">
                  {Array.isArray(chats) && chats.length > 0 ? (
                    chats.map((c) => {
                      const isAdmin = c.sender?._id === userId;
                      return (
                        <div
                          key={c._id}
                          className={`flex ${isAdmin ? "justify-end" : "justify-start"
                            }`}
                        >
                          <div
                            className={`max-w-xs px-3 py-2 rounded-lg shadow ${isAdmin
                              ? "bg-green-500 text-white rounded-br-none"
                              : "bg-gray-200 text-gray-900 rounded-bl-none"
                              }`}
                          >
                            <p>{c.message}</p>
                            <div className="text-xs mt-1 opacity-80">
                              {c.timestamp
                                ? new Date(c.timestamp).toLocaleString()
                                : ""}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <p className="text-gray-500">No messages yet</p>
                  )}
                </div>

                {/* Message Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your reply..."
                    className="flex-1 border rounded-md px-3 py-2"
                  />
                  <button
                    onClick={sendMessage}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                  >
                    Send
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 mt-4">
                Select a team and member to view and reply to chats
              </p>
            )}

            
          </div>
        )}
        {/* ===== Contest Settings ===== */}
            {activeTab === "contestSettings" && (
              <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-t-lg shadow-lg">
                  <div className="flex items-center gap-3">
                    <Settings className="w-8 h-8" />
                    <div>
                      <h2 className="text-3xl font-bold">Contest Settings</h2>
                      <p className="text-blue-100 text-sm mt-1">Manage your competition timeline and visibility</p>
                    </div>
                  </div>
                </div>

                {!settings ? (
                  <div className="bg-white p-8 rounded-b-lg shadow-lg text-center">
                    <div className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-1/4 mx-auto"></div>
                    </div>
                    <p className="text-gray-500 mt-2">Loading settings...</p>
                  </div>
                ) : (
                  <div className="bg-white p-8 rounded-b-lg shadow-lg">
                    {/* Settings Grid */}
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      {/* Start Date Card */}
                      <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border-2 border-green-200">
                        <label className="flex items-center gap-2 text-lg font-semibold text-green-800 mb-3">
                          <span className="text-2xl">🚀</span>
                          Contest Start Date
                        </label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full border-2 border-green-300 p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
                        />
                        {startDate && (
                          <p className="text-sm text-green-700 mt-2">
                            📅 {new Date(startDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                        )}
                      </div>

                      {/* Deadline Card */}
                      <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg border-2 border-red-200">
                        <label className="flex items-center gap-2 text-lg font-semibold text-red-800 mb-3">
                          <span className="text-2xl">⏰</span>
                          Submission Deadline
                        </label>
                        <input
                          type="date"
                          value={deadline}
                          onChange={(e) => setDeadline(e.target.value)}
                          className="w-full border-2 border-red-300 p-3 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition"
                        />
                        {deadline && (
                          <p className="text-sm text-red-700 mt-2">
                            📅 {new Date(deadline).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Leaderboard Toggle Card */}
                    <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-lg border-2 border-yellow-200 mb-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">🏆</span>
                          <div>
                            <h3 className="text-lg font-semibold text-yellow-900">Leaderboard Visibility</h3>
                            <p className="text-sm text-yellow-700">Control when teams can see rankings</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={leaderboardPublished}
                            onChange={(e) => setLeaderboardPublished(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-14 h-7 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-yellow-600"></div>
                          <span className="ml-3 text-sm font-medium text-gray-900">
                            {leaderboardPublished ? (
                              <span className="text-yellow-700 font-bold">✓ Published</span>
                            ) : (
                              <span className="text-gray-500">Hidden</span>
                            )}
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex items-center justify-between pt-4 border-t-2 border-gray-200">
                      <div className="text-sm text-gray-500">
                        💡 Changes will be applied immediately
                      </div>
                      <button
                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2"
                        onClick={async () => {
                          try {
                            await fetch("http://localhost:5000/api/settings/start", {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                              },
                              body: JSON.stringify({ startDate }),
                            });

                            await fetch("http://localhost:5000/api/settings/deadline", {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                              },
                              body: JSON.stringify({ deadline }),
                            });

                            await fetch("http://localhost:5000/api/settings/leaderboard", {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                              },
                              body: JSON.stringify({ leaderboardPublished }),
                            });

                            alert("✅ Contest settings updated successfully!");
                          } catch (error) {
                            alert("❌ Failed to update settings. Please try again.");
                          }
                        }}
                      >
                        <Settings className="w-5 h-5" />
                        Save Settings
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
      
      {/* ============================================ */}
      {/* MODAL: Edit Evaluator */}
      {/* ============================================ */}
      {showEvaluatorModal && editingEvaluator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-6 rounded-t-lg">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <span>✏️</span> Edit Evaluator
              </h3>
              <p className="text-yellow-100 text-sm mt-1">Update evaluator information</p>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={editingEvaluator.name}
                    onChange={(e) => setEditingEvaluator({...editingEvaluator, name: e.target.value})}
                    className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                    placeholder="Enter name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    value={editingEvaluator.email}
                    onChange={(e) => setEditingEvaluator({...editingEvaluator, email: e.target.value})}
                    className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                    placeholder="Enter email"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editingEvaluator.phone || ""}
                    onChange={(e) => setEditingEvaluator({...editingEvaluator, phone: e.target.value})}
                    className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                    placeholder="Enter phone number"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={editingEvaluator.address || ""}
                    onChange={(e) => setEditingEvaluator({...editingEvaluator, address: e.target.value})}
                    className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                    placeholder="Enter address"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Qualification</label>
                  <input
                    type="text"
                    value={editingEvaluator.qualification || ""}
                    onChange={(e) => setEditingEvaluator({...editingEvaluator, qualification: e.target.value})}
                    className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                    placeholder="Enter qualification"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Experience</label>
                  <input
                    type="text"
                    value={editingEvaluator.experience || ""}
                    onChange={(e) => setEditingEvaluator({...editingEvaluator, experience: e.target.value})}
                    className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                    placeholder="Enter experience"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">New Password (optional)</label>
                <input
                  type="password"
                  value={editingEvaluator.password || ""}
                  onChange={(e) => setEditingEvaluator({...editingEvaluator, password: e.target.value})}
                  className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                  placeholder="Leave blank to keep current password"
                />
                <p className="text-xs text-gray-500 mt-1">💡 Leave empty to keep the current password</p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowEvaluatorModal(false);
                  setEditingEvaluator(null);
                }}
                className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={saveEvaluator}
                className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg transition shadow-lg"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* MODAL: Edit Team Member */}
      {/* ============================================ */}
      {showMemberModal && editingMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-t-lg">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <span>✏️</span> Edit Team Member
              </h3>
              <p className="text-blue-100 text-sm mt-1">Update member information</p>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={editingMember.name}
                  onChange={(e) => setEditingMember({...editingMember, name: e.target.value})}
                  className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="Enter member name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={editingMember.email}
                  onChange={(e) => setEditingMember({...editingMember, email: e.target.value})}
                  className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">New Password (optional)</label>
                <input
                  type="password"
                  value={editingMember.password || ""}
                  onChange={(e) => setEditingMember({...editingMember, password: e.target.value})}
                  className="w-full border-2 border-gray-300 rounded-lg p-2 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  placeholder="Leave blank to keep current password"
                />
                <p className="text-xs text-gray-500 mt-1">💡 Leave empty to keep the current password</p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowMemberModal(false);
                  setEditingMember(null);
                }}
                className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={saveMember}
                className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition shadow-lg"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* MODAL: Rename Team */}
      {/* ============================================ */}
      {showTeamModal && editingTeam && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-t-lg">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <span>✏️</span> Rename Team
              </h3>
              <p className="text-green-100 text-sm mt-1">Update team name</p>
            </div>
            
            {/* Modal Body */}
            <div className="p-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Team Name *</label>
                <input
                  type="text"
                  value={editingTeam.teamName}
                  onChange={(e) => setEditingTeam({...editingTeam, teamName: e.target.value})}
                  className="w-full border-2 border-gray-300 rounded-lg p-3 focus:border-green-500 focus:ring-2 focus:ring-green-200 text-lg"
                  placeholder="Enter new team name"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowTeamModal(false);
                  setEditingTeam(null);
                }}
                className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={saveTeamName}
                className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition shadow-lg"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboard;