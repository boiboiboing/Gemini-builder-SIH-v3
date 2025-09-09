import React from 'react';
import { Report, ReportStatus, ReportCategory } from '../../types';
import { useApi } from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Spinner from '../../components/Spinner';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8442d8'];

const AdminDashboard: React.FC = () => {
    const { reports, loading } = useApi();

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg"/></div>;
    }

    const statusCounts = reports.reduce((acc, report) => {
        acc[report.status] = (acc[report.status] || 0) + 1;
        return acc;
    }, {} as Record<ReportStatus, number>);

    const categoryCounts = reports.reduce((acc, report) => {
        acc[report.category] = (acc[report.category] || 0) + 1;
        return acc;
    }, {} as Record<ReportCategory, number>);

    const categoryData = Object.entries(categoryCounts).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }));

    const mostVotedReports = [...reports]
        .sort((a,b) => b.vote_count - a.vote_count)
        .slice(0, 5)
        .map(r => ({ name: `#${r.id.slice(-4)} (${r.category})`, votes: r.vote_count }));

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Dashboard Overview</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-600">Total Reports</h3>
                    <p className="text-4xl font-bold text-jharkhand-green">{reports.length}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-600">Pending</h3>
                    <p className="text-4xl font-bold text-jharkhand-saffron">{statusCounts.pending || 0}</p>
                </div>
                 <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-gray-600">Resolved</h3>
                    <p className="text-4xl font-bold text-green-500">{statusCounts.resolved || 0}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Reports by Category</h2>
                    <ResponsiveContainer width="100%" height={300}>
                       <PieChart>
                            <Pie data={categoryData} cx="50%" cy="50%" labelLine={false} outerRadius={100} fill="#8884d8" dataKey="value" nameKey="name" label={(entry) => `${entry.name} (${entry.value})`}>
                                {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                 <div className="bg-white p-6 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">Top 5 Most Voted Issues</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={mostVotedReports} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" allowDecimals={false} />
                            <YAxis type="category" dataKey="name" />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="votes" fill="#006400" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
