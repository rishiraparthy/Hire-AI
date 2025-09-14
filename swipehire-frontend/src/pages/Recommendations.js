// src/pages/Recommendations.js
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import jobsData from "./genius_items.json"; // ✅ local dataset

function Recommendations() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userContext, setUserContext] = useState(null);

  // Load profile
  useEffect(() => {
    const fetchUserProfile = async () => {
      const user = auth.currentUser;
      if (!user) return;
      try {
        const docRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          console.log("📂 Loaded Firestore user profile:", snapshot.data());
          setUserContext(snapshot.data());
        }
      } catch (err) {
        console.error("❌ Error fetching user profile:", err);
      }
    };
    fetchUserProfile();
  }, []);

  // Rank jobs locally
  const rankJobs = (skills = [], resumeText = "") => {
    if (!jobsData || jobsData.length === 0) return [];

    const ranked = jobsData.map((job) => {
      const jobSkills =
        job.metadata.find((m) => m.name === "skills")?.value || "";
      let score = 0;

      // score by skills overlap
      skills.forEach((s) => {
        if (jobSkills.toLowerCase().includes(s.toLowerCase())) {
          score += 2;
        }
      });

      // score by resume keywords
      resumeText.split(/\s+/).forEach((word) => {
        if (jobSkills.toLowerCase().includes(word.toLowerCase())) {
          score += 1;
        }
      });

      return { ...job, score };
    });

    return ranked.sort((a, b) => b.score - a.score);
  };

  // Fetch recommendations locally
  const fetchRecommendations = async () => {
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    try {
      const docRef = doc(db, "users", user.uid);
      const snapshot = await getDoc(docRef);
      if (!snapshot.exists()) {
        console.warn("⚠️ No user profile found in Firestore");
        return;
      }
      const freshContext = snapshot.data();

      console.log("📄 Using context for local ranking:", freshContext);

      const rankedJobs = rankJobs(
        freshContext.skills || [],
        freshContext.resumeText || ""
      );

      console.log("🏆 Top ranked jobs:", rankedJobs.slice(0, 10));
      setJobs(rankedJobs.slice(0, 20)); // show top 20
    } catch (err) {
      console.error("❌ Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  // Swipe
  const handleSwipe = async (direction, job) => {
    const user = auth.currentUser;
    if (!user) return;

    if (direction === "right") {
      try {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, { seeList: arrayUnion(job.id) }); // ✅ save only job ID
        console.log("✅ Saved job ID:", job.id);
      } catch (err) {
        console.error("❌ Error saving job:", err);
      }
    } else {
      console.log("❌ Discarded job:", job.title);
    }

    // remove swiped job
    setJobs((prev) => prev.filter((j) => j.id !== job.id));
  };

  return (
    <div className="p-6 flex flex-col items-center">
      <h1 className="text-xl font-bold mb-4">Swipe Jobs (Local Ranking)</h1>

      <button
        onClick={fetchRecommendations}
        disabled={!auth.currentUser}
        className="bg-green-500 text-white px-4 py-2 rounded mb-6"
      >
        {loading ? "Ranking..." : "Get Local Recommendations"}
      </button>

      <div className="relative w-full max-w-md h-[500px] flex items-center justify-center overflow-hidden">
        {jobs.map((job, index) => (
          <motion.div
            key={job.id || index}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(e, info) =>
              info.offset.x > 100
                ? handleSwipe("right", job)
                : info.offset.x < -100 && handleSwipe("left", job)
            }
            className="absolute w-full h-full bg-white shadow-lg rounded-xl p-6"
            style={{ zIndex: jobs.length - index }}
          >
            <h2 className="font-semibold text-lg">{job.title}</h2>
            <p className="mt-2 text-sm">{job.description}</p>
            <p className="text-xs text-gray-600 mt-2">
              {(job.metadata || [])
                .map((a) => `${a.name}: ${a.value}`)
                .join(", ")}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default Recommendations;
