
import React from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import ReportsTable from './ReportsTable';
import AdminMap from './AdminMap';
import AdminHeatmap from './AdminHeatmap';
import { LayoutDashboardIcon, ListIcon, MapIcon, LogOutIcon } from '../../components/icons/LucideIcons';


const AdminWrapper: React.FC = () => {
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
                    <h1 className="text-xl font-bold">Admin Dashboard</h1>
                    <p className="text-sm text-gray-300">{user?.email}</p>
                </div>
                <nav className="flex-grow p-4 space-y-2">
                    <NavLink to="/admin" end className={({isActive}) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                       <LayoutDashboardIcon className="w-5 h-5 mr-3"/> Dashboard
                    </NavLink>
                    <NavLink to="/admin/reports" className={({isActive}) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                        <ListIcon className="w-5 h-5 mr-3"/> All Reports
                    </NavLink>
                     <NavLink to="/admin/map" className={({isActive}) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                       <MapIcon className="w-5 h-5 mr-3"/> Pin Map
                    </NavLink>
                    <NavLink to="/admin/heatmap" className={({isActive}) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                       <MapIcon className="w-5 h-5 mr-3"/> Issue Heatmap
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
                    <Route index element={<AdminDashboard />} />
                    <Route path="reports" element={<ReportsTable />} />
                    <Route path="map" element={<AdminMap />} />
                    <Route path="heatmap" element={<AdminHeatmap />} />
                </Routes>
            </main>
        </div>
    );
};

export default AdminWrapper;
