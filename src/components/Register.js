import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, X, CheckCircle, XCircle, Users, UserCheck, ArrowRight } from "lucide-react";

function Register() {
  const [role, setRole] = useState("team");
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState([{ name: "", email: "", password: "", isLeader: false, showPassword: false }]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [qualification, setQualification] = useState("");
  const [experience, setExperience] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (role === "team") {
      setName("");
      setEmail("");
      setPassword("");
      setAddress("");
      setPhone("");
      setQualification("");
      setExperience("");
    } else {
      setTeamName("");
      setMembers([{ name: "", email: "", password: "", isLeader: false, showPassword: false }]);
    }
  }, [role]);

  const validatePassword = (pwd) => {
    const requirements = {
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      lowercase: /[a-z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      special: /[@$!%*?&#]/.test(pwd)
    };
    
    const passedCount = Object.values(requirements).filter(Boolean).length;
    let strength = "weak";
    if (passedCount >= 5) strength = "strong";
    else if (passedCount >= 3) strength = "medium";
    
    return { requirements, strength, passedCount };
  };

  const addMember = () => {
    if (members.length < 5) {
      setMembers([...members, { name: "", email: "", password: "", isLeader: false, showPassword: false }]);
    } else {
      alert("⚠ Maximum 5 members allowed!");
    }
  };

  const removeMember = (index) => {
    if (members.length === 1) {
      alert("⚠ Team must have at least 1 member!");
      return;
    }
    
    if (members[index].isLeader) {
      alert("⚠ Cannot remove team leader! Please assign leadership to another member first.");
      return;
    }
    
    if (window.confirm(`Remove ${members[index].name || 'this member'}?`)) {
      const updatedMembers = members.filter((_, i) => i !== index);
      setMembers(updatedMembers);
    }
  };

  const handleMemberChange = (index, field, value) => {
    const updatedMembers = [...members];
    updatedMembers[index][field] = value;
    if (field === "isLeader" && value === true) {
      updatedMembers.forEach((m, i) => {
        if (i !== index) m.isLeader = false;
      });
    }
    setMembers(updatedMembers);
  };

  const toggleMemberPasswordVisibility = (index) => {
    const updatedMembers = [...members];
    updatedMembers[index].showPassword = !updatedMembers[index].showPassword;
    setMembers(updatedMembers);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    let payload = {};
    if (role === "team") {
      if (!members.some((m) => m.isLeader)) {
        alert("⚠ Please select a Team Leader.");
        setIsLoading(false);
        return;
      }
      
      for (let i = 0; i < members.length; i++) {
        const validation = validatePassword(members[i].password);
        if (validation.passedCount < 5) {
          alert(`⚠ Member ${i + 1}'s password does not meet requirements`);
          setIsLoading(false);
          return;
        }
      }
      
      payload = { role, teamName, members };
    } else {
      const validation = validatePassword(password);
      if (validation.passedCount < 5) {
        alert("⚠ Password does not meet requirements");
        setIsLoading(false);
        return;
      }
      
      payload = { role, name, email, password, address, phone, qualification, experience };
    }

    const res = await fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      alert("✅ Registered successfully! You can now login.");
      navigate("/login");
    } else {
      const err = await res.json();
      alert("❌ Registration failed: " + (err.error || "Unknown error"));
    }
    setIsLoading(false);
  };

  const evaluatorPasswordValidation = password ? validatePassword(password) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 px-4 py-12">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl mb-4 shadow-lg">
            {role === "team" ? <Users className="w-8 h-8 text-white" /> : <UserCheck className="w-8 h-8 text-white" />}
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-600 text-lg">Join our evaluation platform today</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
          
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Role Selector */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">I want to register as:</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole("team")}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    role === "team"
                      ? "border-blue-500 bg-blue-50 shadow-lg"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <Users className={`w-8 h-8 mx-auto mb-2 ${role === "team" ? "text-blue-600" : "text-gray-400"}`} />
                  <div className={`font-bold ${role === "team" ? "text-blue-600" : "text-gray-700"}`}>Team</div>
                  <div className="text-xs text-gray-500 mt-1">Submit projects</div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("evaluator")}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    role === "evaluator"
                      ? "border-purple-500 bg-purple-50 shadow-lg"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <UserCheck className={`w-8 h-8 mx-auto mb-2 ${role === "evaluator" ? "text-purple-600" : "text-gray-400"}`} />
                  <div className={`font-bold ${role === "evaluator" ? "text-purple-600" : "text-gray-700"}`}>Evaluator</div>
                  <div className="text-xs text-gray-500 mt-1">Review submissions</div>
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t-2 border-gray-100"></div>

            {/* Team Registration */}
            {role === "team" ? (
              <div className="space-y-6">
                
                {/* Team Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Team Name</label>
                  <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    required
                    placeholder="Enter your team name"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  />
                </div>

                {/* Team Members */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      Team Members ({members.length}/5)
                    </h4>
                  </div>

                  <div className="space-y-4">
                    {members.map((m, index) => {
                      const memberPasswordValidation = m.password ? validatePassword(m.password) : null;
                      
                      return (
                        <div
                          key={index}
                          className="relative bg-gradient-to-br from-gray-50 to-blue-50 border-2 border-gray-200 rounded-xl p-6"
                        >
                          {/* Remove button */}
                          {members.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeMember(index)}
                              className="absolute top-3 right-3 text-red-500 hover:text-white hover:bg-red-500 rounded-lg p-1.5 transition"
                              title="Remove member"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          )}

                          {/* Member Header */}
                          <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold">
                              {index + 1}
                            </div>
                            <span className="font-bold text-gray-800">Member {index + 1}</span>
                            {m.isLeader && (
                              <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full">
                                ⭐ Leader
                              </span>
                            )}
                          </div>

                          {/* Input Fields */}
                          <div className="space-y-3">
                            <input
                              type="text"
                              placeholder="Full Name"
                              value={m.name}
                              onChange={(e) => handleMemberChange(index, "name", e.target.value)}
                              required
                              className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                            />
                            
                            <input
                              type="email"
                              placeholder="Email Address"
                              value={m.email}
                              onChange={(e) => handleMemberChange(index, "email", e.target.value)}
                              required
                              className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                            />
                            
                            {/* Password with validation */}
                            <div className="space-y-2">
                              <div className="relative">
                                <input
                                  type={m.showPassword ? "text" : "password"}
                                  placeholder="Password"
                                  value={m.password}
                                  onChange={(e) => handleMemberChange(index, "password", e.target.value)}
                                  required
                                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 pr-12 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                />
                                <button
                                  type="button"
                                  onClick={() => toggleMemberPasswordVisibility(index)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                >
                                  {m.showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                              </div>

                              {/* Password strength */}
                              {m.password && memberPasswordValidation && (
                                <div className="bg-white rounded-lg p-3 border border-gray-200">
                                  <div className="flex items-center gap-2 mb-2">
                                    <div className="flex-grow bg-gray-200 rounded-full h-1.5">
                                      <div
                                        className={`h-1.5 rounded-full transition-all ${
                                          memberPasswordValidation.strength === "strong"
                                            ? "bg-green-500 w-full"
                                            : memberPasswordValidation.strength === "medium"
                                            ? "bg-yellow-500 w-2/3"
                                            : "bg-red-500 w-1/3"
                                        }`}
                                      />
                                    </div>
                                    <span className={`text-xs font-bold ${
                                      memberPasswordValidation.strength === "strong" ? "text-green-600" :
                                      memberPasswordValidation.strength === "medium" ? "text-yellow-600" : "text-red-600"
                                    }`}>
                                      {memberPasswordValidation.strength.toUpperCase()}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 gap-1 text-xs">
                                    {[
                                      { key: 'length', label: '8+ chars' },
                                      { key: 'uppercase', label: 'A-Z' },
                                      { key: 'lowercase', label: 'a-z' },
                                      { key: 'number', label: '0-9' },
                                    ].map(req => (
                                      <div key={req.key} className={`flex items-center gap-1 ${
                                        memberPasswordValidation.requirements[req.key] ? "text-green-600" : "text-gray-400"
                                      }`}>
                                        {memberPasswordValidation.requirements[req.key] ? 
                                          <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                        <span>{req.label}</span>
                                      </div>
                                    ))}
                                    <div className={`col-span-2 flex items-center gap-1 ${
                                      memberPasswordValidation.requirements.special ? "text-green-600" : "text-gray-400"
                                    }`}>
                                      {memberPasswordValidation.requirements.special ? 
                                        <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                      <span>Special (@$!%*?&#)</span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Team Leader Checkbox */}
                            <label className="flex items-center gap-2 cursor-pointer bg-white rounded-lg px-3 py-2 border border-gray-200">
                              <input
                                type="checkbox"
                                checked={m.isLeader}
                                onChange={(e) => handleMemberChange(index, "isLeader", e.target.checked)}
                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="text-sm font-semibold text-gray-700">Team Leader</span>
                            </label>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Add Member Button */}
                  <button
                    type="button"
                    onClick={addMember}
                    disabled={members.length >= 5}
                    className={`w-full mt-4 font-semibold px-4 py-3 rounded-xl transition-all flex items-center justify-center gap-2 ${
                      members.length >= 5
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg transform hover:-translate-y-0.5"
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <span>{members.length >= 5 ? "Maximum 5 Members" : "Add Team Member"}</span>
                  </button>
                </div>
              </div>
            ) : (
              // Evaluator Registration
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="John Doe"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="john@example.com"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                  <div className="space-y-2">
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Create a strong password"
                        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>

                    {password && evaluatorPasswordValidation && (
                      <div className="bg-gray-50 rounded-xl p-4 border-2 border-gray-200">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="flex-grow bg-gray-200 rounded-full h-2">
                            <div className={`h-2 rounded-full transition-all ${
                              evaluatorPasswordValidation.strength === "strong" ? "bg-green-500 w-full" :
                              evaluatorPasswordValidation.strength === "medium" ? "bg-yellow-500 w-2/3" : "bg-red-500 w-1/3"
                            }`} />
                          </div>
                          <span className={`text-sm font-bold ${
                            evaluatorPasswordValidation.strength === "strong" ? "text-green-600" :
                            evaluatorPasswordValidation.strength === "medium" ? "text-yellow-600" : "text-red-600"
                          }`}>
                            {evaluatorPasswordValidation.strength.toUpperCase()}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {[
                            { key: 'length', label: '8+ characters' },
                            { key: 'uppercase', label: 'Uppercase (A-Z)' },
                            { key: 'lowercase', label: 'Lowercase (a-z)' },
                            { key: 'number', label: 'Number (0-9)' },
                          ].map(req => (
                            <div key={req.key} className={`flex items-center gap-1 ${
                              evaluatorPasswordValidation.requirements[req.key] ? "text-green-600" : "text-gray-500"
                            }`}>
                              {evaluatorPasswordValidation.requirements[req.key] ? 
                                <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              <span>{req.label}</span>
                            </div>
                          ))}
                          <div className={`col-span-2 flex items-center gap-1 ${
                            evaluatorPasswordValidation.requirements.special ? "text-green-600" : "text-gray-500"
                          }`}>
                            {evaluatorPasswordValidation.requirements.special ? 
                              <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            <span>Special character (@$!%*?&#)</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    placeholder="123 Main St, City"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="+92 (333) 123-4567"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Qualification</label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    required
                    placeholder="PhD in Computer Science"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Experience</label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    required
                    placeholder="10 years in education"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white font-bold py-4 rounded-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-blue-600 hover:text-blue-700 font-bold hover:underline"
              >
                Sign in instead
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
