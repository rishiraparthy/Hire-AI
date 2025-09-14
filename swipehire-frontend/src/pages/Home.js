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

  // 🔹 Dictionary of tech keywords
  const TECH_KEYWORDS = [
    "Python","Java","C++","SQL","NoSQL","R","JavaScript","TypeScript","AWS","GCP","Azure",
    "TensorFlow","PyTorch","Hadoop","Spark","Kafka","Docker","Kubernetes","ETL","Tableau",
    "Power BI","Pandas","NumPy","Scikit-learn","XGBoost","NLP","Machine Learning",
    "Deep Learning","Data Analysis","Statistics","Big Data"
  ];

  // 🔹 Extract skills
  const extractSkills = (text) => {
    let skills = [];

    // 1. Try to capture explicit "Skills" section
    const skillsRegex = /skills[:\-]?\s*([\s\S]*?)(experience|education|projects|$)/i;
    const match = text.match(skillsRegex);

    if (match && match[1]) {
      const section = match[1];
      skills = section
        .split(/[,•\n]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 1 && s.length < 50);
    }

    // 2. Add based on keyword dictionary
    TECH_KEYWORDS.forEach((kw) => {
      if (text.toLowerCase().includes(kw.toLowerCase()) && !skills.includes(kw)) {
        skills.push(kw);
      }
    });

    const clean = [...new Set(skills)].slice(0, 25);
    console.log("🛠 Extracted Skills:", clean);
    return clean;
  };

  // 🔹 Parse resume PDF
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

          console.log("📄 Full Resume Parsed:", textContent.slice(0, 500), "...");

          setParsedResumeText(textContent);
          const skills = extractSkills(textContent);
          setExtractedSkills(skills);
        } catch (err) {
          console.error("❌ PDF parse error:", err);
          setMessage("⚠️ Failed to parse resume text.");
        }
      };
      fileReader.readAsArrayBuffer(file);
    }
  };

  // 🔹 Save profile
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

      console.log("✅ Saved to Firestore:", {
        linkedin,
        linkedinText,
        resumeFile: resumeFile?.name,
        skills: extractedSkills,
      });

      setMessage("✅ Profile updated successfully!");
    } catch (err) {
      console.error("❌ Upload error:", err);
      setMessage("❌ Failed to upload profile. Try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-center">Home</h1>

        {message && (
          <p
            className={`mb-4 text-center text-sm ${
              message.includes("✅") ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}

        {/* Upload Resume */}
        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">Upload Resume (PDF)</label>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="w-full border px-3 py-2 rounded"
          />
        </div>

        {/* LinkedIn Profile */}
        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">LinkedIn Profile URL</label>
          <input
            type="url"
            placeholder="https://linkedin.com/in/username"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          />
        </div>

        {/* LinkedIn Summary */}
        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">LinkedIn Summary</label>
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
