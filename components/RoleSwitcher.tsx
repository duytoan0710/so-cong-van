import React from 'react';
import { UserRole } from '../types';

interface RoleSwitcherProps {
  currentRole: UserRole;
  setRole: (role: UserRole) => void;
}

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ currentRole, setRole }) => {
  return (
    <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-full border border-slate-200">
      <span className="text-xs font-semibold text-slate-500 px-2 hidden sm:inline-block">Vai trò:</span>
      {Object.values(UserRole).map((role) => (
        <button
          key={role}
          onClick={() => setRole(role)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all ${
            currentRole === role
              ? 'bg-white text-indigo-600 shadow'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {role}
        </button>
      ))}
    </div>
  );
};
