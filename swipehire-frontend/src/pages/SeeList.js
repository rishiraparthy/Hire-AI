// src/pages/SeeList.js
import React, { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

function SeeList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSeeList = async () => {
      const user = auth.currentUser;
      if (!user) return;

      setLoading(true);
      try {
        const docRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          setJobs(snapshot.data().seeList || []);
        }
      } catch (err) {
        console.error("Error fetching seeList:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSeeList();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Saved Jobs</h1>

      {loading && <p className="mt-4 text-gray-600">Loading...</p>}

      <div className="mt-6">
        {jobs.length === 0 && !loading && (
          <p className="text-gray-500">No saved jobs yet.</p>
        )}
        {jobs.map((job) => (
          <div
            key={job.id}
            className="p-4 border rounded mb-4 shadow bg-white"
          >
            <h2 className="font-semibold">{job.product.title}</h2>
            <p>{job.product.summary}</p>
            <a
              href={job.product.url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 text-sm underline"
            >
              View More
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SeeList;
