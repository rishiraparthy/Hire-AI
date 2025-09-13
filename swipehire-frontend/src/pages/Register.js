// src/pages/Register.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

function Register() {
  const navigate = useNavigate();
  const [isSignIn, setIsSignIn] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" | "error"
  const [loading, setLoading] = useState(false);

  // ✅ Auto-clear messages after 3 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
        setMessageType("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (isSignIn) {
        // 🔹 Sign In
        await signInWithEmailAndPassword(auth, form.email, form.password);
        navigate("/home");
      } else {
        // 🔹 Register
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          form.email,
          form.password
        );
        const user = userCredential.user;

        // Save profile in Firestore
        await setDoc(doc(db, "users", user.uid), {
          name: form.name,
          email: form.email,
          createdAt: new Date(),
        });

        // ✅ Success message
        setMessage("🎉 Registration successful! Please sign in now.");
        setMessageType("success");
        setForm({ name: "", email: "", password: "" });

        // Switch to Sign In after 2s
        setTimeout(() => {
          setIsSignIn(true);
          setMessage("");
          setMessageType("");
        }, 2000);
      }
    } catch (error) {
      let friendlyError = error.message;
      if (error.code === "auth/email-already-in-use") {
        friendlyError = "This email is already registered. Please sign in.";
      } else if (error.code === "auth/weak-password") {
        friendlyError = "Password should be at least 6 characters.";
      } else if (error.code === "auth/invalid-email") {
        friendlyError = "Please enter a valid email address.";
      }

      setMessage(`⚠️ ${friendlyError}`);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-md rounded p-6 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-center">
          {isSignIn ? "Sign In" : "Register"}
        </h1>

        {/* ✅ User-friendly message */}
        {message && (
          <div
            className={`mb-4 p-3 rounded text-center font-medium ${
              messageType === "success"
                ? "bg-green-100 text-green-700 border border-green-300"
                : "bg-red-100 text-red-700 border border-red-300"
            }`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isSignIn && (
            <div>
              <label className="block mb-1 text-sm font-medium">Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full border px-3 py-2 rounded"
              />
            </div>
          )}

          <div>
            <label className="block mb-1 text-sm font-medium">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2 rounded text-white ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-500 hover:bg-blue-600"
            }`}
          >
            {loading ? "Please wait..." : isSignIn ? "Sign In" : "Register"}
          </button>
        </form>

        <p className="text-sm text-gray-600 mt-4 text-center">
          {isSignIn ? (
            <>
              New here?{" "}
              <span
                onClick={() => {
                  setIsSignIn(false);
                  setMessage("");
                  setMessageType("");
                }}
                className="text-blue-500 cursor-pointer hover:underline"
              >
                Register
              </span>
            </>
          ) : (
            <>
              Already a member?{" "}
              <span
                onClick={() => {
                  setIsSignIn(true);
                  setMessage("");
                  setMessageType("");
                }}
                className="text-blue-500 cursor-pointer hover:underline"
              >
                Sign In
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export default Register;
