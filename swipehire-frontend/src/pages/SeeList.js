// src/pages/SeeList.js
import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import jobsData from "./genius_items.json"; // ✅ local dataset

function SeeList() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSeeList = async () => {
      const user = auth.currentUser;
      if (!user) return;

      setLoading(true);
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
      <h1 className="text-xl font-bold mb-4">My SeeList</h1>

      {loading ? (
        <p>Loading your saved jobs...</p>
      ) : savedJobs.length === 0 ? (
        <p className="text-gray-600">You haven’t saved any jobs yet.</p>
      ) : (
        <div className="space-y-4">
          {savedJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white shadow-md rounded-lg p-4 border"
            >
              <h2 className="font-semibold text-lg">{job.title}</h2>
              <p className="mt-1 text-sm">{job.description}</p>
              <p className="text-xs text-gray-600 mt-2">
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
