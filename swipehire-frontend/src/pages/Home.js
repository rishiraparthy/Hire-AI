// src/pages/Home.js
import React from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Welcome to SwipeHire</h1>
      <p className="mt-2 text-gray-700">
        Discover job opportunities tailored for you. Choose how you want to explore.
      </p>

      <div className="mt-4 flex gap-4">
        <button
          onClick={() => navigate("/recommendations")}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Get Recommendations
        </button>

        <button
          onClick={() => navigate("/see-list")}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          See List
        </button>
      </div>
    </div>
  );
}

export default Home;
