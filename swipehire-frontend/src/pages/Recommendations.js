// src/pages/Recommendations.js
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";

function Recommendations() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userContext, setUserContext] = useState(null);

  // 🔹 Fetch user profile from Firestore
  useEffect(() => {
    const fetchUserProfile = async () => {
      const user = auth.currentUser;
      if (!user) return;
      try {
        const docRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          setUserContext(snapshot.data());
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
      }
    };
    fetchUserProfile();
  }, []);

  // 🔹 Fetch Recommendations
  const fetchRecommendations = async () => {
    if (!userContext) return;
    setLoading(true);
    try {
      const contextPayload = {
        location: userContext.location || "Remote - USA",
        salary_range: userContext.salary_range || "100000-150000",
        preferred_remote: userContext.preferred_remote || "remote",
        linkedin: userContext.linkedinText || userContext.linkedin || "",
        skills: userContext.resumeText || userContext.skills || "",
      };

      const res = await fetch(
        "https://app.productgenius.io/hackathon/swipehire_ai/feed/user123",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer f331e7f6-6c09-48a5-8132-8da378733077",
          },
          body: JSON.stringify({
            item_of_interest: "job_1",
            user_context: contextPayload,
          }),
        }
      );

      const data = await res.json();
      setJobs((data.cards || []).slice(0, 20));
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Handle Swipe
  const handleSwipe = async (direction, job) => {
    if (direction === "right") {
      const user = auth.currentUser;
      if (!user) return;
      try {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, { seeList: arrayUnion(job) });
        console.log("✅ Saved:", job.product.title);
      } catch (err) {
        console.error("Error saving job:", err);
      }
    } else {
      console.log("❌ Discarded:", job.product.title);
    }
    setJobs((prev) => prev.filter((j) => j.id !== job.id));
  };

  return (
    <div className="p-6 flex flex-col items-center">
      <h1 className="text-xl font-bold mb-4">Swipe Jobs</h1>

      <button
        onClick={fetchRecommendations}
        disabled={!userContext}
        className="bg-green-500 text-white px-4 py-2 rounded mb-6"
      >
        {loading ? "Fetching..." : "Fetch Jobs"}
      </button>

      {!userContext && (
        <p className="mt-4 text-red-600">
          ⚠️ Please upload resume & LinkedIn profile first.
        </p>
      )}

      <div className="relative w-full max-w-md h-[500px] flex items-center justify-center overflow-hidden">
        {jobs.map((job, index) => (
          <motion.div
            key={job.id || index}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(event, info) => {
              if (info.offset.x > 100) {
                handleSwipe("right", job);
              } else if (info.offset.x < -100) {
                handleSwipe("left", job);
              }
            }}
            initial={{ x: 0, opacity: 1 }}
            animate={{ x: 0, opacity: 1 }}
            className="absolute w-full h-full bg-white shadow-lg rounded-xl p-6 flex flex-col justify-between"
            style={{ zIndex: jobs.length - index }}
          >
            <h2 className="font-semibold text-lg">{job.product.title}</h2>
            <p className="mt-2 text-sm flex-1">{job.product.summary}</p>
            <p className="text-xs text-gray-600 mt-2">
              {(job.product.attributes || [])
                .map((a) => `${a.name}: ${a.value}`)
                .join(", ")}
            </p>
            {job.product.url && (
              <a
                href={job.product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 underline mt-2 text-sm"
              >
                View Job
              </a>
            )}
            <p className="mt-4 text-center text-gray-500">
              👈 Swipe left to discard | Swipe right to save 👉
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default Recommendations;
