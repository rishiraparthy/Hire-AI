// src/pages/SeeList.js
import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import jobsData from "./genius_items.json"; // local dataset

function SeeList() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSeeList = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(userRef);

        if (snapshot.exists()) {
          const userData = snapshot.data();
          const seeListIds = userData.seeList || [];

          // ✅ Only jobs that were right-swiped
          const filteredJobs = jobsData.filter((job) =>
            seeListIds.includes(job.id)
          );

          setSavedJobs(filteredJobs);
        }
      } catch (err) {
        console.error("❌ Error fetching SeeList:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSeeList();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My SeeList</h1>

      {loading ? (
        <p className="text-gray-600">Loading your saved jobs...</p>
      ) : savedJobs.length === 0 ? (
        <p className="text-gray-600">You haven’t saved any jobs yet.</p>
      ) : (
        <div className="space-y-4">
          {savedJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <h2 className="font-semibold text-lg text-gray-900">{job.title}</h2>
              <p className="mt-1 text-sm text-gray-700">{job.description}</p>
              <p className="text-xs text-gray-500 mt-2">
                {(job.metadata || [])
                  .map((a) => `${a.name}: ${a.value}`)
                  .join(", ")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SeeList;
