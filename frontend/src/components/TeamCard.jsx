import React from 'react';
import { useNavigate } from 'react-router-dom';

const TeamCard = ({ team }) => {
  const navigate = useNavigate();
  const handleOpen = () => {
    navigate(`/teams/${team._id}`);
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-4 hover:shadow-xl transition-shadow">
      <h2 className="text-xl font-semibold text-indigo-600">{team.name}</h2>
      {team.description && <p className="text-gray-600 mt-2">{team.description}</p>}
      {team.memberCount !== undefined && (
        <p className="text-sm text-gray-500 mt-2">Members: {team.memberCount}</p>
      )}
      {team.createdAt && (
        <p className="text-xs text-gray-400 mt-1">Created: {new Date(team.createdAt).toLocaleDateString()}</p>
      )}
      <button
        onClick={handleOpen}
        className="mt-4 w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
      >
        Open Team
      </button>
    </div>
  );
};

export default TeamCard;
