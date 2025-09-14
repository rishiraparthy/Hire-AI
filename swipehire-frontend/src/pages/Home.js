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
  const [extractedSkills, setExtractedSkills] = useState([]);
  const [linkedin, setLinkedin] = useState("");
  const [linkedinText, setLinkedinText] = useState("");
  const [message, setMessage] = useState("");

  const TECH_KEYWORDS = [
    "Python","Java","C++","SQL","NoSQL","R","JavaScript","TypeScript","AWS","GCP","Azure",
    "TensorFlow","PyTorch","Hadoop","Spark","Kafka","Docker","Kubernetes","ETL","Tableau",
    "Power BI","Pandas","NumPy","Scikit-learn","XGBoost","NLP","Machine Learning",
    "Deep Learning","Data Analysis","Statistics","Big Data"
  ];

  const extractSkills = (text) => {
    let skills = [];
    const skillsRegex = /skills[:\-]?\s*([\s\S]*?)(experience|education|projects|$)/i;
    const match = text.match(skillsRegex);
    if (match && match[1]) {
      const section = match[1];
      skills = section
        .split(/[,•\n]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 1 && s.length < 50);
    }
    TECH_KEYWORDS.forEach((kw) => {
      if (text.toLowerCase().includes(kw.toLowerCase()) && !skills.includes(kw)) {
        skills.push(kw);
      }
    });
    return [...new Set(skills)].slice(0, 25);
  };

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
          const skills = extractSkills(textContent);
          setExtractedSkills(skills);
        } catch {
          setMessage("⚠️ Failed to parse resume text.");
        }
      };
      fileReader.readAsArrayBuffer(file);
    }
  };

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
          linkedinText,
          resumeFileName: resumeFile ? resumeFile.name : null,
          resumeText: parsedResumeText,
          skills: extractedSkills,
          updatedAt: new Date(),
        },
        { merge: true }
      );
      setMessage("✅ Profile updated successfully!");
    } catch {
      setMessage("❌ Failed to upload profile. Try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white border border-gray-200 shadow-md rounded-lg p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Profile Setup
        </h1>

        {message && (
          <div
            className={`mb-6 p-3 rounded-md text-sm ${
              message.includes("✅")
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {message}
          </div>
        )}

        {/* Upload Resume */}
        <div className="mb-5">
          <label className="block mb-1 text-sm font-medium text-gray-700">
            Upload Resume (PDF)
          </label>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>

        {/* LinkedIn Profile */}
        <div className="mb-5">
          <label className="block mb-1 text-sm font-medium text-gray-700">
            LinkedIn Profile URL
          </label>
          <input
            type="url"
            placeholder="https://linkedin.com/in/username"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>

        {/* LinkedIn Summary */}
        <div className="mb-6">
          <label className="block mb-1 text-sm font-medium text-gray-700">
            LinkedIn Summary
          </label>
          <textarea
            placeholder="Paste your About/Skills section here"
            value={linkedinText}
            onChange={(e) => setLinkedinText(e.target.value)}
            className="w-full border border-gray-300 px-3 py-2 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm min-h-[100px]"
          />
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full py-2 mb-6 rounded-md font-medium bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 transition-colors"
        >
          Save Profile
        </button>

        {/* Navigation Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate("/recommendations")}
            className="flex-1 py-2 rounded-md font-medium bg-gray-100 text-gray-700 border hover:bg-gray-200 transition-colors"
          >
            Get Recommendations
          </button>
          <button
            onClick={() => navigate("/seelist")}
            className="flex-1 py-2 rounded-md font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
          >
            See My List
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;
