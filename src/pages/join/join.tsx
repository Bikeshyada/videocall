import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Join: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [roll, setRoll] = useState("");
  const [roomId, setRoomId] = useState("room1");

  const handleJoin = () => {
    if (!email || !roll) {
      alert("Enter details");
      return;
    }

    navigate("/room", {
      state: { email, roll, roomId },
    });
  };

 return (
  <div className="flex items-center justify-center min-h-screen bg-gray-100">
    <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
      <h2 className="text-2xl font-semibold mb-6 text-center">Join Call</h2>

      <input
        className="w-full mb-4 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        className="w-full mb-4 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Roll"
        value={roll}
        onChange={(e) => setRoll(e.target.value)}
      />

      <input
        className="w-full mb-6 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="Room ID"
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
      />

      <button
        className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition duration-200"
        onClick={handleJoin}
      >
        Join
      </button>
    </div>
  </div>
);

};

export default Join;
