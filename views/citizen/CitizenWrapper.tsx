
import React from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HomeIcon, ListIcon, LogOutIcon, FilePlusIcon, UsersIcon } from '../../components/icons/LucideIcons';
import CitizenHome from './CitizenHome';
import ReportIssue from './ReportIssue';
import MyReports from './MyReports';
import NearbyIssues from './NearbyIssues';
import OfflineIndicator from '../../components/OfflineIndicator';

const CitizenWrapper: React.FC = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/citizen', icon: HomeIcon, label: 'Home' },
        { path: '/citizen/report', icon: FilePlusIcon, label: 'Report' },
        { path: '/citizen/my-reports', icon: ListIcon, label: 'My Reports' },
        { path: '/citizen/nearby', icon: UsersIcon, label: 'Nearby' },
    ];

    return (
        <div className="flex flex-col h-screen max-w-lg mx-auto bg-white shadow-lg">
            <header className="bg-jharkhand-green text-white p-4 flex justify-between items-center">
                <div className="flex items-center">
                     <img src="https://www.jharkhand.gov.in/Site/Images/logo.png" alt="Logo" className="w-8 h-8 mr-2 invert brightness-0"/>
                     <div className="flex flex-col">
                        <h1 className="text-xl font-bold leading-tight">Citizen Portal</h1>
                        <OfflineIndicator />
                     </div>
                </div>
                <button onClick={handleLogout} className="text-white">
                    <LogOutIcon className="w-6 h-6" />
                </button>
            </header>
            <main className="flex-grow overflow-y-auto p-4 bg-jharkhand-neutral">
                <Routes>
                    <Route index element={<CitizenHome />} />
                    <Route path="report" element={<ReportIssue />} />
                    <Route path="my-reports" element={<MyReports />} />
                    <Route path="nearby" element={<NearbyIssues />} />
                </Routes>
            </main>
            <nav className="bg-white border-t border-gray-200 grid grid-cols-4">
                {navItems.map(item => (
                     <button
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        className={`flex flex-col items-center justify-center py-2 ${location.pathname.startsWith(item.path) && item.path !== '/citizen' || location.pathname === '/citizen' && item.path === '/citizen' ? 'text-jharkhand-green' : 'text-gray-500'}`}>
                         <item.icon className="w-6 h-6 mb-1" />
                         <span className="text-xs">{item.label}</span>
                     </button>
                ))}
            </nav>
        </div>
    );
};

export default CitizenWrapper;