// src/pages/Recommendations.js
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
// import your jobs dataset
import jobsData from "./genius_items.json";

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

  // helper: find closest job ID by skills
  const findClosestJobId = (skills = []) => {
    if (!jobsData || jobsData.length === 0) return "job_1"; // fallback

    let bestJob = jobsData[0];
    let bestScore = -1;

    jobsData.forEach((job) => {
      const jobSkills =
        job.metadata.find((m) => m.name === "skills")?.value || "";
      let score = 0;

      skills.forEach((s) => {
        if (jobSkills.toLowerCase().includes(s.toLowerCase())) {
          score++;
        }
      });

      if (score > bestScore) {
        bestScore = score;
        bestJob = job;
      }
    });

    console.log("🎯 Best matching job ID:", bestJob.id, "with score:", bestScore);
    return bestJob.id;
  };

  // Fetch recommendations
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

      const contextPayload = {
        uid: user.uid,
        resume_summary: (freshContext.resumeText || "").slice(0, 800),
        skills: freshContext.skills || [],
        linkedin: freshContext.linkedinText || freshContext.linkedin || "",
        location: freshContext.location || "Remote - USA",
        salary_range: freshContext.salary_range || "100000-150000",
      };

      // pick best job ID dynamically
      const bestJobId = findClosestJobId(freshContext.skills || []);

      console.log("📤 Sending user_context to API:", contextPayload);

      const res = await fetch(
        `https://app.productgenius.io/hackathon/swipehire_ai/feed/${user.uid}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer f331e7f6-6c09-48a5-8132-8da378733077",
          },
          body: JSON.stringify({
            item_of_interest: bestJobId, // ✅ real job ID
            user_context: contextPayload,
          }),
        }
      );

      const data = await res.json();
      console.log("📥 Feed response:", data);

      setJobs((data.cards || []).slice(0, 20));
    } catch (err) {
      console.error("❌ Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  // Swipe
  const handleSwipe = async (direction, job) => {
    if (direction === "right") {
      const user = auth.currentUser;
      if (!user) return;
      try {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, { seeList: arrayUnion(job) });
        console.log("✅ Saved job:", job.product?.title);
      } catch (err) {
        console.error("❌ Error saving job:", err);
      }
    } else {
      console.log("❌ Discarded job:", job.product?.title);
    }
    setJobs((prev) => prev.filter((j) => j.id !== job.id));
  };

  return (
    <div className="p-6 flex flex-col items-center">
      <h1 className="text-xl font-bold mb-4">Swipe Jobs</h1>

      <button
        onClick={fetchRecommendations}
        disabled={!auth.currentUser}
        className="bg-green-500 text-white px-4 py-2 rounded mb-6"
      >
        {loading ? "Fetching..." : "Fetch Jobs"}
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
            <h2 className="font-semibold text-lg">{job.product?.title}</h2>
            <p className="mt-2 text-sm">{job.product?.summary}</p>
            <p className="text-xs text-gray-600 mt-2">
              {(job.product?.attributes || [])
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
          score += 2; // weight skills higher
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

    // sort high → low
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

      // rank jobs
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
    if (direction === "right") {
      const user = auth.currentUser;
      if (!user) return;
      try {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, { seeList: arrayUnion(job) });
        console.log("✅ Saved job:", job.title);
      } catch (err) {
        console.error("❌ Error saving job:", err);
      }
    } else {
      console.log("❌ Discarded job:", job.title);
    }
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
