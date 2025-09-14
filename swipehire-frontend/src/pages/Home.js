// src/pages/Home.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import * as pdfjsLib from "pdfjs-dist";
import "pdfjs-dist/build/pdf.worker.entry";

function Home() {
  const navigate = useNavigate();
  const [resumeFile, setResumeFile] = useState(null);
  const [parsedResumeText, setParsedResumeText] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [linkedinText, setLinkedinText] = useState("");
  const [message, setMessage] = useState("");

  // Handle file upload + parse resume
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    setResumeFile(file);

    if (file) {
      const fileReader = new FileReader();
      fileReader.onload = async function () {
        try {
          const typedArray = new Uint8Array(this.result);
          const pdf = await pdfjsLib.getDocument(typedArray).promise;
          let textContent = "";

          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const text = await page.getTextContent();
            text.items.forEach((item) => (textContent += item.str + " "));
          }

          setParsedResumeText(textContent);
        } catch (err) {
          console.error("PDF parse error:", err);
          setMessage("⚠️ Failed to parse resume text.");
        }
      };
      fileReader.readAsArrayBuffer(file);
    }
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

      await setDoc(
        userRef,
        {
          linkedin,
          linkedinText: linkedinText || "",
          resumeFileName: resumeFile ? resumeFile.name : null,
          resumeText: parsedResumeText || "",
          updatedAt: new Date(),
        },
        { merge: true }
      );

      setMessage("✅ Profile updated successfully!");
    } catch (err) {
      console.error("Upload error:", err);
      setMessage("❌ Failed to upload profile. Try again.");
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

        {/* LinkedIn Profile URL */}
        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">
            LinkedIn Profile URL
          </label>
          <input
            type="url"
            placeholder="https://linkedin.com/in/username"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          />
        </div>

        {/* LinkedIn Summary (optional) */}
        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">
            LinkedIn Summary (optional)
          </label>
          <textarea
            placeholder="Paste your About/Skills section here"
            value={linkedinText}
            onChange={(e) => setLinkedinText(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          />
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          Save
        </button>

        {/* Extra Actions */}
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
