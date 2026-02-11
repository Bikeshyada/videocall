import React from "react";
import { Routes, Route } from "react-router-dom";
import Join from "./pages/join/join";
import Room from "./pages/room/room";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Join />} />
      <Route path="/room" element={<Room />} />
    </Routes>
  );
};

export default App;
