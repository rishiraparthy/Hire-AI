// src/pages/Recommendations.js
import React, { useState } from "react";

function Recommendations() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRecommendations = async () => {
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
              location: "Remote - USA",
              salary_range: "100000-150000",
              preferred_remote: "remote",
            },
          }),
        }
      );

      const data = await res.json();
      setJobs(data.cards || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Job Recommendations</h1>
      <button
        onClick={fetchRecommendations}
        className="bg-green-500 text-white px-4 py-2 rounded mt-4"
      >
        Fetch Jobs
      </button>

      {loading && <p className="mt-4 text-gray-600">Loading...</p>}

      <div className="mt-6">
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

export default Recommendations;
