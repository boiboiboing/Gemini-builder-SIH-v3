
import React, { useState, useEffect, useMemo } from 'react';
import { Report, ReportStatus, Department, User, Role } from '../../types';
import { useApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import { analyzeIssue } from '../../services/geminiService';
import { ThumbsUpIcon } from '../../components/icons/LucideIcons';

interface IssueDetailsModalProps {
    report: Report;
    staff: User[];
    departments: Department[];
    onClose: () => void;
    onAssign: (reportId: string, staffId: string) => void;
}

const IssueDetailsModal: React.FC<IssueDetailsModalProps> = ({ report, staff, departments, onClose, onAssign }) => {
    const { user: adminUser } = useAuth();
    const [assignedStaffId, setAssignedStaffId] = useState(report.assigned_staff_id || '');
    const [aiSuggestions, setAiSuggestions] = useState<{category: string; priority: string; department: string; suggestedStaffId: string | null} | null>(null);
    const [loadingAi, setLoadingAi] = useState(false);

    useEffect(() => {
        const getAISuggestions = async () => {
            setLoadingAi(true);
            const suggestions = await analyzeIssue(report.description, null, departments, staff);
            setAiSuggestions(suggestions);
            // Pre-select suggested staff if not already assigned
            if (!report.assigned_staff_id && suggestions.suggestedStaffId) {
                setAssignedStaffId(suggestions.suggestedStaffId);
            }
            setLoadingAi(false);
        };
        getAISuggestions();
    }, [report.description, report.assigned_staff_id, departments, staff]);

    const handleAssign = () => {
        if (assignedStaffId && adminUser) {
            onAssign(report.id, assignedStaffId);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                <div className="p-6 border-b flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Report Details (ID: {report.id.slice(-6)})</h2>
                     <div className="flex items-center text-gray-700">
                        <ThumbsUpIcon className="w-6 h-6 mr-2 text-jharkhand-saffron"/>
                        <span className="font-bold text-2xl">{report.vote_count}</span>
                    </div>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto">
                    <div>
                        <img src={report.photo_url} alt="Issue" className="w-full rounded-md mb-4" />
                        <h3 className="font-semibold mb-1">Citizen Details</h3>
                        <p className="text-sm text-gray-600">Name: {report.citizen?.name}</p>
                        <p className="text-sm text-gray-600">Contact: {report.citizen?.phone}</p>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-1">Description</h3>
                        <p className="text-gray-700 bg-gray-50 p-2 rounded border mb-4">{report.description}</p>
                        <h3 className="font-semibold mb-1">Location</h3>
                        <p className="text-sm text-gray-600">Address: {report.address || 'N/A'}</p>
                        <div className="mt-4 bg-yellow-50 border border-yellow-200 p-3 rounded-md">
                            <h3 className="font-semibold text-yellow-800">AI Analysis</h3>
                            {loadingAi ? <Spinner size="sm"/> : (
                                aiSuggestions ? <>
                                <p className="text-sm text-gray-700">Category: <strong>{aiSuggestions.category}</strong> | Priority: <strong>{aiSuggestions.priority}</strong></p>
                                <p className="text-sm text-gray-700">Suggested Dept: <strong>{aiSuggestions.department}</strong></p>
                                <p className="text-sm text-gray-700">Suggested Staff: <strong>{staff.find(s => s.id === aiSuggestions.suggestedStaffId)?.name || 'N/A'}</strong></p>
                                </> : <p className="text-sm text-gray-700">Could not get AI suggestions.</p>
                            )}
                        </div>
                    </div>
                </div>
                 <div className="p-6 bg-gray-50 border-t">
                    <h3 className="font-semibold mb-2">Action: Assign to Staff</h3>
                     <select id="department" value={assignedStaffId} onChange={e => setAssignedStaffId(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-jharkhand-green focus:border-jharkhand-green sm:text-sm rounded-md">
                        <option value="">- Select Staff -</option>
                        {staff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
                    </select>
                </div>
                <div className="p-6 bg-gray-50 flex justify-end space-x-4 border-t">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                    <button onClick={handleAssign} disabled={!assignedStaffId} className="px-4 py-2 bg-jharkhand-saffron text-white rounded-md hover:bg-opacity-90 disabled:bg-gray-400">Assign Staff</button>
                </div>
            </div>
        </div>
    );
};

const ReportsTable: React.FC = () => {
    const { reports, loading, actions } = useApi();
    const { user: adminUser } = useAuth();
    const [staff, setStaff] = useState<User[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [filter, setFilter] = useState('');
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);

    useEffect(() => {
        actions.getStaff().then(setStaff);
        actions.getDepartments().then(setDepartments);
    }, [actions]);

    const handleAssignStaff = async (reportId: string, staffId: string) => {
        if (!adminUser) return;
        await actions.assignReportToStaff(reportId, staffId, adminUser.id);
    };
    
    const filteredReports = useMemo(() => {
        return reports.filter(report => 
            report.id.toLowerCase().includes(filter.toLowerCase()) ||
            report.description.toLowerCase().includes(filter.toLowerCase()) ||
            report.status.toLowerCase().includes(filter.toLowerCase()) ||
            report.category.toLowerCase().includes(filter.toLowerCase()) ||
            (report.address && report.address.toLowerCase().includes(filter.toLowerCase()))
        );
    }, [reports, filter]);

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg"/></div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-4">All Reports</h1>
            <input 
                type="text"
                placeholder="Search reports..."
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="w-full md:w-1/3 p-2 border border-gray-300 rounded-md mb-4"
            />
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Votes</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Staff</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredReports.map(report => (
                            <tr key={report.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{report.id.slice(-6)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-700">{report.vote_count}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{report.assigned_staff_name || 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={report.status} /></td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => setSelectedReport(report)} className="text-jharkhand-green hover:text-green-800">View/Assign</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {selectedReport && <IssueDetailsModal report={selectedReport} staff={staff} departments={departments} onClose={() => setSelectedReport(null)} onAssign={handleAssignStaff} />}
        </div>
    );
};

export default ReportsTable;
