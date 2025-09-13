// src/pages/SeeList.js
import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

function SeeList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userContext, setUserContext] = useState(null);

  // 🔹 Fetch user profile first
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

  // 🔹 Fetch Top 3 Jobs
  useEffect(() => {
    const fetchTop3Jobs = async () => {
      if (!userContext) return;
      setLoading(true);
      try {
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
              user_context: {
                location: userContext.location || "Remote - USA",
                salary_range: userContext.salary_range || "100000-150000",
                preferred_remote: userContext.preferred_remote || "remote",
                linkedin: userContext.linkedin || "",
                skills: userContext.skills || "",
              },
            }),
          }
        );

        const data = await res.json();
        setJobs((data.cards || []).slice(0, 3)); // ✅ only 3 jobs
      } catch (err) {
        console.error("Error fetching jobs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTop3Jobs();
  }, [userContext]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Top 3 Recommendations</h1>

      {!userContext && (
        <p className="mt-4 text-red-600">
          ⚠️ Please upload resume & LinkedIn profile first.
        </p>
      )}

      {loading && <p className="mt-4 text-gray-600">Loading...</p>}

      <div className="mt-6">
        {jobs.length === 0 && !loading && userContext && (
          <p className="text-gray-500">No jobs found.</p>
        )}
        {jobs.map((job) => (
          <div
            key={job.id}
            className="p-4 border rounded mb-4 shadow bg-white"
          >
            <h2 className="font-semibold">{job.product.title}</h2>
            <p>{job.product.summary}</p>
            <p className="text-sm text-gray-600">
              {job.product.attributes
                .map((a) => `${a.name}: ${a.value}`)
                .join(", ")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SeeList;
