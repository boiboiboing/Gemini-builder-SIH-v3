import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../services/api';
import { Report, ReportCategory, ReportStatus, StatusHistoryEntry } from '../../types';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import { WrenchIcon, Trash2Icon, LightbulbIcon, DropletsIcon, HelpCircleIcon, CheckCircleIcon } from '../../components/icons/LucideIcons';


const categoryInfo: Record<ReportCategory, { label: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }> = {
    [ReportCategory.ROAD]: { label: 'Road Condition', icon: WrenchIcon },
    [ReportCategory.GARBAGE]: { label: 'Garbage', icon: Trash2Icon },
    [ReportCategory.STREETLIGHT]: { label: 'Streetlight', icon: LightbulbIcon },
    [ReportCategory.WATER]: { label: 'Water Supply', icon: DropletsIcon },
    [ReportCategory.OTHER]: { label: 'Other', icon: HelpCircleIcon },
};

const TimelineItem: React.FC<{ item: StatusHistoryEntry, isLast: boolean }> = ({ item, isLast }) => {
    const statusText: Record<ReportStatus, string> = {
        [ReportStatus.PENDING]: 'Submitted',
        [ReportStatus.IN_PROGRESS]: 'Acknowledged & In Progress',
        [ReportStatus.RESOLVED]: 'Resolved'
    };
    
    return (
        <div className="relative pl-8">
            {!isLast && <div className="absolute left-3 top-5 h-full w-0.5 bg-gray-200"></div>}
            <div className="absolute left-0 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-jharkhand-green">
                <CheckCircleIcon className="h-4 w-4 text-white" />
            </div>
            <p className="font-semibold text-gray-700">{statusText[item.status]}</p>
            <p className="text-xs text-gray-500">{new Date(item.updated_at).toLocaleString()}</p>
        </div>
    );
};

const ReportCard: React.FC<{ report: Report }> = ({ report }) => {
    const { label, icon: Icon } = categoryInfo[report.category] || categoryInfo.other;
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden mb-4">
            <img src={report.photo_url} alt="Issue" className="w-full h-48 object-cover"/>
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center">
                        <Icon className="w-6 h-6 mr-2 text-gray-500" />
                        <h3 className="text-lg font-bold text-gray-800 capitalize">{label}</h3>
                    </div>
                    <StatusBadge status={report.status} />
                </div>
                <p className="text-gray-600 mb-4">{report.description}</p>
                <div className="text-xs text-gray-500 mb-4">
                    {report.address && <p>Location: {report.address}</p>}
                    {report.landmark && <p>Landmark: {report.landmark}</p>}
                </div>
                {report.status_history && report.status_history.length > 0 && (
                     <div className="border-t pt-4">
                        <h4 className="text-sm font-semibold text-gray-800 mb-3">Report History</h4>
                        <div className="space-y-4">
                            {report.status_history
                                .sort((a,b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
                                .map((item, index) => (
                                    <TimelineItem key={item.id} item={item} isLast={index === report.status_history!.length - 1} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};


const MyReports: React.FC = () => {
    const { user } = useAuth();
    const { reports, loading } = useApi();
    
    const userReports = reports.filter(r => r.citizen_id === user?.id);

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg"/></div>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">My Submitted Reports</h2>
            {userReports.length === 0 ? (
                <p className="text-center text-gray-500 mt-8">You have not submitted any reports yet.</p>
            ) : (
                <div>
                    {userReports.map(report => <ReportCard key={report.id} report={report} />)}
                </div>
            )}
        </div>
    );
};

export default MyReports;
