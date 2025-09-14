import React, { useState, useEffect } from "react";
import TinderCard from "react-tinder-card";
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

      console.log("📤 Sending user_context to API:", contextPayload);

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
      setJobs((data.cards || []).slice(0, 20)); // ✅ limit to 20 jobs
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Handle Swipe
  const handleSwipe = async (direction, job) => {
    if (direction === "left") {
      // Save to SeeList
      const user = auth.currentUser;
      if (!user) return;

      try {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, {
          seeList: arrayUnion(job), // add job object into Firestore array
        });
        console.log("✅ Added to SeeList:", job.product.title);
      } catch (err) {
        console.error("Error saving to SeeList:", err);
      }
    } else if (direction === "right") {
      console.log("❌ Discarded:", job.product.title);
    }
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

      {loading && <p className="mt-4 text-gray-600">Loading...</p>}

      <div className="relative w-full max-w-md h-[500px]">
        {jobs.map((job) => (
          <TinderCard
            key={job.id}
            onSwipe={(dir) => handleSwipe(dir, job)}
            preventSwipe={["up", "down"]}
          >
            <div className="absolute w-full h-full">
              <div className="bg-white shadow-lg rounded-xl p-6 h-full flex flex-col justify-between">
                <h2 className="font-semibold text-lg">{job.product.title}</h2>
                <p className="flex-1 mt-2 text-sm">{job.product.summary}</p>
                <p className="text-xs text-gray-600 mt-2">
                  {job.product.attributes
                    .map((a) => `${a.name}: ${a.value}`)
                    .join(", ")}
                </p>
                <p className="mt-4 text-center text-gray-500">
                  👈 Swipe left to save | Swipe right to discard 👉
                </p>
              </div>
            </div>
          </TinderCard>
        ))}
      </div>
    </div>
  );
}

export default Recommendations;

