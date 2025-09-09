
import React, { useState, useMemo } from 'react';
import { Report, ReportStatus } from '../../types';
import { useApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import { ThumbsUpIcon } from '../../components/icons/LucideIcons';

const StaffDashboard: React.FC = () => {
    const { user: staffUser } = useAuth();
    const { reports, loading, actions } = useApi();
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);

    const assignedReports = useMemo(() => {
        return reports
            .filter(r => r.assigned_staff_id === staffUser?.id)
            .sort((a, b) => b.vote_count - a.vote_count);
    }, [reports, staffUser]);

    const handleUpdateStatus = async (reportId: string, status: ReportStatus) => {
        if (!staffUser) return;
        await actions.updateReportStatus(reportId, status, staffUser.id);
        setSelectedReport(prev => prev ? {...prev, status} : null);
    };

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">My Assigned Reports</h1>
            <p className="mb-4 text-gray-600">You have {assignedReports.length} reports assigned. Please prioritize by votes.</p>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Votes</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {assignedReports.map(report => (
                            <tr key={report.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{report.id.slice(-6)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-700">{report.vote_count}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.address}</td>
                                <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={report.status} /></td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => setSelectedReport(report)} className="text-jharkhand-green hover:text-green-800">View/Update</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {selectedReport && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b flex justify-between items-center">
                            <h2 className="text-2xl font-bold">Report Details</h2>
                            <div className="flex items-center text-gray-700">
                                <ThumbsUpIcon className="w-6 h-6 mr-2 text-jharkhand-saffron"/>
                                <span className="font-bold text-2xl">{selectedReport.vote_count}</span>
                            </div>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <img src={selectedReport.photo_url} alt="Issue" className="w-full rounded-md mb-4" />
                                <h3 className="font-semibold mb-1">Citizen Details</h3>
                                <p className="text-sm text-gray-600">Name: {selectedReport.citizen?.name}</p>
                                <p className="text-sm text-gray-600">Contact: {selectedReport.citizen?.phone}</p>
                            </div>
                             <div>
                                <h3 className="font-semibold mb-1">Description</h3>
                                <p className="text-gray-700 bg-gray-50 p-2 rounded border mb-4">{selectedReport.description}</p>
                                <h3 className="font-semibold mb-1">Location</h3>
                                <p className="text-sm text-gray-600">Address: {selectedReport.address || 'N/A'}</p>
                            </div>
                        </div>
                        <div className="p-6 bg-gray-50 border-t flex justify-between items-center">
                            <h3 className="font-semibold">Update Status:</h3>
                            <div className="space-x-2">
                                {selectedReport.status === ReportStatus.PENDING && (
                                     <button onClick={() => handleUpdateStatus(selectedReport.id, ReportStatus.IN_PROGRESS)} className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">Start Progress</button>
                                )}
                                {selectedReport.status === ReportStatus.IN_PROGRESS && (
                                     <button onClick={() => handleUpdateStatus(selectedReport.id, ReportStatus.RESOLVED)} className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600">Mark as Resolved</button>
                                )}
                                {selectedReport.status === ReportStatus.RESOLVED && (
                                    <p className="text-green-700 font-semibold">Completed</p>
                                )}
                            </div>
                        </div>
                        <div className="p-6 bg-gray-50 flex justify-end">
                             <button onClick={() => setSelectedReport(null)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StaffDashboard;
