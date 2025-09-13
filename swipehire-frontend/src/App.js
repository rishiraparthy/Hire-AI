// src/App.js
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Recommendations from "./pages/Recommendations";
import SeeList from "./pages/SeeList";
import Register from "./pages/Register";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Register />} />   {/* Default page */}
      <Route path="/home" element={<Home />} />
      <Route path="/recommendations" element={<Recommendations />} />
      <Route path="/see-list" element={<SeeList />} />
    </Routes>
  );
}

export default App;
