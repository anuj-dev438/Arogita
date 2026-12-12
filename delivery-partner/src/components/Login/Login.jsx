import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../../services/api";

const Login = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("rider@aarogitamilk.com");
  const [password, setPassword] = useState("Rider@123456");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authAPI.login({ identifier, password });
      navigate("/");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfbf4] flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-sm"
      >
        <h1 className="!text-3xl font-bold !text-[#1e2532]">Partner Login</h1>
        {error && (
          <p className="text-xs text-red-700 bg-red-50 p-3 rounded-lg">{error}</p>
        )}
        <div>
          <label className="block text-xs font-semibold mb-1 text-left">Email or Phone</label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1 text-left">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#1b462d] text-white py-3 rounded-xl text-sm font-bold cursor-pointer disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
    </div>
  );
};

export default Login;