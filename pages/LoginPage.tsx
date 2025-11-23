import React from 'react';
import { User, Role } from '../types';
import { ShieldCheck, UserCircle } from 'lucide-react';

interface LoginPageProps {
  users: User[];
  onLogin: (userId: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ users, onLogin }) => {
  const adminUsers = users.filter(u => u.role === Role.ADMIN);
  const employeeUsers = users.filter(u => u.role === Role.EMPLOYEE);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">SyncMOM</h1>
          <p className="text-blue-100">Meeting Minutes & Task Management</p>
        </div>
        
        <div className="p-8">
          <p className="text-center text-slate-500 mb-8 text-sm">Select a role to simulate login for this demo.</p>
          
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3 text-slate-800 font-semibold">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <span>Admin Access</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {adminUsers.map(u => (
                  <button
                    key={u.id}
                    onClick={() => onLogin(u.id)}
                    className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-blue-50 hover:border-blue-200 transition-all group"
                  >
                    <img src={u.avatar} alt="" className="w-8 h-8 rounded-full mr-3 opacity-80 group-hover:opacity-100" />
                    <div className="text-left">
                      <div className="text-sm font-medium text-slate-900 group-hover:text-blue-700">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <div className="flex items-center gap-2 mb-3 text-slate-800 font-semibold">
                <UserCircle className="w-5 h-5 text-green-600" />
                <span>Employee Access</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {employeeUsers.map(u => (
                  <button
                    key={u.id}
                    onClick={() => onLogin(u.id)}
                    className="flex items-center p-3 border border-slate-200 rounded-lg hover:bg-green-50 hover:border-green-200 transition-all group"
                  >
                    <img src={u.avatar} alt="" className="w-8 h-8 rounded-full mr-3 opacity-80 group-hover:opacity-100" />
                    <div className="text-left">
                      <div className="text-sm font-medium text-slate-900 group-hover:text-green-700">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="bg-slate-50 p-4 text-center text-xs text-slate-400">
           Powered by React, Tailwind & Gemini AI
        </div>
      </div>
    </div>
  );
};

export default LoginPage;