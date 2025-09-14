// src/pages/Recommendations.js
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import jobsData from "./genius_items.json"; // ✅ local dataset
import { Link } from "react-router-dom";
// import { FontAwesomeIcon } from "@fontawesome/react-fontawesome";
// import { fas } from "@fortawesome/free-solid-svg-icons";

function Recommendations() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Format relative time (minutes/hours/days ago)
  const formatRelativeTime = (iso) => {
    if (!iso) return "";
    const now = new Date();
    const posted = new Date(iso);
    const diffMs = now - posted;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr ago`;
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };

  // Rank jobs locally (role + skills)
  const rankJobs = (skills = [], roles = []) => {
    if (!jobsData || jobsData.length === 0) return [];

    const rolesLower = roles.map((r) => r.toLowerCase());

    const ranked = jobsData.map((job) => {
      const jobSkills =
        job.metadata.find((m) => m.name === "skills")?.value || "";
      const jobTitle = job.title?.toLowerCase() || "";

      let score = 0;

      // Role match
      rolesLower.forEach((role) => {
        if (jobTitle.includes(role)) score += 10;
      });

      // Keyword match
      const roleKeywords = [
        "engineer",
        "developer",
        "scientist",
        "analyst",
        "manager",
      ];
      roleKeywords.forEach((keyword) => {
        if (
          jobTitle.includes(keyword) &&
          rolesLower.some((r) => r.includes(keyword))
        ) {
          score += 5;
        }
      });

      // Skills match
      skills.forEach((s) => {
        if (jobSkills.toLowerCase().includes(s.toLowerCase())) {
          score += 2;
        }
      });

      return { ...job, score };
    });

    return ranked.sort((a, b) => b.score - a.score);
  };

  // Fetch recommendations automatically on load
  useEffect(() => {
    const fetchRecommendations = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const docRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(docRef);
        if (!snapshot.exists()) return;

        const freshContext = snapshot.data();
        console.log("📄 Using context for local ranking:", freshContext);

        const rankedJobs = rankJobs(
          freshContext.skills || [],
          freshContext.roles || []
        );

        setJobs(rankedJobs.slice(0, 20));
      } catch (err) {
        console.error("❌ Error fetching jobs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  // Handle swipe
  const handleSwipe = async (direction, job) => {
    const user = auth.currentUser;
    if (!user) return;

    if (direction === "right") {
      try {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, { seeList: arrayUnion(job.id) }); // ✅ save only job.id
        console.log("✅ Saved job ID:", job.id);
      } catch (err) {
        console.error("❌ Error saving job:", err);
      }
    } else {
      console.log("❌ Discarded job:", job.title);
    }

    setJobs((prev) => prev.filter((j) => j.id !== job.id));
  };

  // Helper: style chips consistently
  const getChipStyle = (name) => {
    switch (name) {
      case "company":
        return "bg-blue-100 text-blue-700 border border-blue-200";
      case "location":
        return "bg-green-100 text-green-700 border border-green-200";
      case "salary_usd":
        return "bg-pink-100 text-pink-700 border border-pink-200";
      case "remote":
        return "bg-purple-100 text-purple-700 border border-purple-200";
      case "seniority":
        return "bg-gray-200 text-gray-700 border border-gray-300";
      case "posted_at_iso":
        return "bg-orange-100 text-orange-700 border border-orange-200";
      case "skills":
        return "bg-yellow-100 text-yellow-700 border border-yellow-200";
      default:
        return "bg-gray-100 text-gray-600 border border-gray-200";
    }
  };

  return (
    <div className="p-6 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        Recommended Jobs
      </h1>

      {loading ? (
        <p className="text-gray-600">Loading recommendations...</p>
      ) : jobs.length === 0 ? (
        <p className="text-gray-600">
          No jobs found. Try updating your profile.
        </p>
      ) : (
        <div className="relative w-full max-w-md h-[520px] flex items-center justify-center overflow-hidden">
          {jobs.map((job, index) => {
            const company =
              job.metadata.find((m) => m.name === "company")?.value || "";
            const skills =
              job.metadata.find((m) => m.name === "skills")?.value?.split(",") ||
              [];
            const postedAt = job.metadata.find(
              (m) => m.name === "posted_at_iso"
            )?.value;

            return (
              <motion.div
                key={job.id || index}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(e, info) =>
                  info.offset.x > 100
                    ? handleSwipe("right", job)
                    : info.offset.x < -100 && handleSwipe("left", job)
                }
                className="absolute w-full h-full bg-white border border-gray-200 shadow-md rounded-lg p-6"
                style={{ zIndex: jobs.length - index }}
              >
                {/* Title + Company with Logo */}
                <div className="flex items-center gap-3 mb-2">
                  {job.image_url ? (
                    <img
                      src={job.image_url}
                      alt={company || "Company logo"}
                      className="w-10 h-10 rounded-md object-contain"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-10 h-10 flex items-center justify-center rounded-md bg-gray-200">
                      {/* <
                      
                        // icon={fas.building}
                        className="text-gray-600 text-lg"
                      /> */}
                    </div>
                  )}
                  <div>
                    <h2 className="font-semibold text-lg text-gray-800">
                      {job.title}
                    </h2>
                    {company && (
                      <p className="text-sm text-gray-500">{company}</p>
                    )}
                  </div>
                </div>

                <p className="mt-2 text-sm text-gray-700">{job.description}</p>

                {/* Metadata chiclets */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {(job.metadata || []).map((meta, i) =>
                    meta.name === "skills" ? null : (
                      <span
                        key={i}
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getChipStyle(
                          meta.name
                        )}`}
                      >
                        {meta.name === "posted_at_iso"
                          ? `posted: ${formatRelativeTime(meta.value)}`
                          : `${meta.name}: ${meta.value}`}
                      </span>
                    )
                  )}
                </div>

                {/* Skills chiclets */}
                {skills.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-500 font-medium mb-1">
                      Skills:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill, i) => (
                        <span
                          key={i}
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getChipStyle(
                            "skills"
                          )}`}
                        >
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Swipe Action Buttons */}
                <div className="absolute bottom-4 left-0 right-0 flex justify-between px-10">
                  <div className="flex flex-col items-center">
                    <button
                      onClick={() => handleSwipe("left", job)}
                      className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center shadow hover:bg-red-200 transition"
                    >
                      <span className="text-red-500 text-3xl">👈</span>
                    </button>
                    <span className="text-red-500 text-sm mt-1 font-medium">
                      Swipe Left
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <button
                      onClick={() => handleSwipe("right", job)}
                      className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center shadow hover:bg-green-200 transition"
                    >
                      <span className="text-green-500 text-3xl">👉</span>
                    </button>
                    <span className="text-green-500 text-sm mt-1 font-medium">
                      Swipe Right
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ✅ Professional SeeList button */}
      <Link
        to="/seelist"
        className="mt-6 px-6 py-2 rounded-md font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
      >
        Go to My SeeList
      </Link>
    </div>
  );
}

export default Recommendations;
