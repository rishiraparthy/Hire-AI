// src/pages/Home.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, updateDoc } from "firebase/firestore";

function Home() {
  const navigate = useNavigate();
  const [resumeFile, setResumeFile] = useState(null);
  const [linkedin, setLinkedin] = useState("");
  const [message, setMessage] = useState("");

  // Handle file upload
  const handleFileChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  // Save resume + LinkedIn to Firestore
  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) {
      setMessage("⚠️ Please sign in first.");
      return;
    }

    try {
      const userRef = doc(db, "users", user.uid);

      await updateDoc(userRef, {
        linkedin,
        resumeFileName: resumeFile ? resumeFile.name : null,
        updatedAt: new Date(),
      });

      setMessage("✅ Profile updated successfully!");
    } catch (err) {
      console.error("Upload error:", err);
      setMessage("❌ Failed to upload resume. Try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-md rounded p-6 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-center">Home</h1>

        {message && (
          <p className="mb-4 text-center text-sm text-gray-700">{message}</p>
        )}

        {/* Upload Resume */}
        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">
            Upload Resume (PDF)
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="w-full border px-3 py-2 rounded"
          />
        </div>

        {/* LinkedIn */}
        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">
            LinkedIn Profile
          </label>
          <input
            type="url"
            placeholder="https://linkedin.com/in/username"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          />
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          Save
        </button>

        {/* 🔹 Extra Actions */}
        <div className="flex justify-between mt-6">
          <button
            onClick={() => navigate("/recommendations")}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            Get Recommendations
          </button>

          <button
            onClick={() => navigate("/seelist")}
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
          >
            See List (Top 3)
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;
