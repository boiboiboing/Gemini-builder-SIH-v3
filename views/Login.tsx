
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import Spinner from '../components/Spinner';

const Login: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'citizen' | 'staff'>('citizen');
    const [identity, setIdentity] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (activeTab === 'citizen') {
                await login(identity, Role.CITIZEN);
                navigate('/citizen');
            } else {
                await login(identity, Role.STAFF); // API would differentiate staff/admin
                navigate('/admin');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
             <div className="text-center mb-8">
                <img src="https://www.jharkhand.gov.in/Site/Images/logo.png" alt="Jharkhand Government Logo" className="w-24 h-24 mx-auto mb-2"/>
                <h1 className="text-2xl font-bold text-jharkhand-green">Civic Issue Resolution System</h1>
                <p className="text-gray-600">Government of Jharkhand</p>
            </div>
            <div className="w-full max-w-md bg-white rounded-lg shadow-md p-6">
                <div className="flex border-b mb-6">
                    <button onClick={() => { setActiveTab('citizen'); setIdentity(''); setError(''); }} className={`flex-1 py-3 text-center font-semibold ${activeTab === 'citizen' ? 'text-jharkhand-green border-b-2 border-jharkhand-green' : 'text-gray-500'}`}>
                        Citizen Login
                    </button>
                    <button onClick={() => { setActiveTab('staff'); setIdentity(''); setError(''); }} className={`flex-1 py-3 text-center font-semibold ${activeTab === 'staff' ? 'text-jharkhand-green border-b-2 border-jharkhand-green' : 'text-gray-500'}`}>
                        Official Login
                    </button>
                </div>
                
                <form onSubmit={handleLogin}>
                    {activeTab === 'citizen' ? (
                        <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Mobile Number</label>
                            <input
                                id="phone"
                                type="tel"
                                value={identity}
                                onChange={(e) => setIdentity(e.target.value)}
                                placeholder="Enter 10-digit mobile number"
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-jharkhand-green focus:border-jharkhand-green"
                                required
                            />
                             <p className="text-xs text-gray-500 mt-1">For demo, use: 9876543210. An OTP would be sent in production.</p>
                             <p className="text-xs text-gray-500 italic mt-2">
                                Note: In production, Aadhaar-based login via DigiLocker will be used for secure citizen verification. For demo purposes, OTP login is enabled here.
                            </p>
                        </div>
                    ) : (
                        <div>
                             <label htmlFor="email" className="block text-sm font-medium text-gray-700">Official Email</label>
                            <input
                                id="email"
                                type="email"
                                value={identity}
                                onChange={(e) => setIdentity(e.target.value)}
                                placeholder="Enter your official email"
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-jharkhand-green focus:border-jharkhand-green"
                                required
                            />
                            <p className="text-xs text-gray-500 mt-1">For demo, use: admin@jharkhand.gov.in or staff.pwd@ranchi.gov.in</p>
                        </div>
                    )}
                    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
                    <button type="submit" disabled={loading} className="w-full mt-6 bg-jharkhand-saffron text-white font-bold py-3 px-4 rounded-md hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-jharkhand-saffron flex items-center justify-center disabled:bg-gray-400">
                        {loading ? <Spinner size="sm" /> : (activeTab === 'citizen' ? 'Get OTP' : 'Login')}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
