
import React from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import StaffDashboard from './StaffDashboard';
import { ListIcon, LogOutIcon } from '../../components/icons/LucideIcons';

const StaffWrapper: React.FC = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinkClasses = "flex items-center px-4 py-2 text-gray-100 hover:bg-green-700 rounded-md";
    const activeNavLinkClasses = "bg-green-700";

    return (
        <div className="flex h-screen bg-gray-100">
            <aside className="w-64 bg-jharkhand-green text-white flex flex-col">
                <div className="p-4 border-b border-green-700">
                    <h1 className="text-xl font-bold">Staff Portal</h1>
                    <p className="text-sm text-gray-300">{user?.name}</p>
                    <p className="text-xs text-gray-400">{user?.email}</p>
                </div>
                <nav className="flex-grow p-4 space-y-2">
                    <NavLink to="/staff" end className={({isActive}) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                       <ListIcon className="w-5 h-5 mr-3"/> Assigned Reports
                    </NavLink>
                </nav>
                <div className="p-4 border-t border-green-700">
                     <button onClick={handleLogout} className="w-full flex items-center px-4 py-2 text-gray-100 hover:bg-green-700 rounded-md">
                        <LogOutIcon className="w-5 h-5 mr-3"/> Logout
                    </button>
                </div>
            </aside>

            <main className="flex-1 p-6 overflow-y-auto">
                 <Routes>
                    <Route index element={<StaffDashboard />} />
                </Routes>
            </main>
        </div>
    );
};

export default StaffWrapper;
