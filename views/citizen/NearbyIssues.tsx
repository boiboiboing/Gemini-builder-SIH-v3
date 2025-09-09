
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../services/api';
import { Report, ReportCategory } from '../../types';
import Spinner from '../../components/Spinner';
import StatusBadge from '../../components/StatusBadge';
import { WrenchIcon, Trash2Icon, LightbulbIcon, DropletsIcon, HelpCircleIcon, ThumbsUpIcon } from '../../components/icons/LucideIcons';

const categoryInfo: Record<ReportCategory, { label: string; icon: React.FC<React.SVGProps<SVGSVGElement>> }> = {
    [ReportCategory.ROAD]: { label: 'Road Condition', icon: WrenchIcon },
    [ReportCategory.GARBAGE]: { label: 'Garbage', icon: Trash2Icon },
    [ReportCategory.STREETLIGHT]: { label: 'Streetlight', icon: LightbulbIcon },
    [ReportCategory.WATER]: { label: 'Water Supply', icon: DropletsIcon },
    [ReportCategory.OTHER]: { label: 'Other', icon: HelpCircleIcon },
};

const ReportCard: React.FC<{ report: Report }> = ({ report }) => {
    const { user } = useAuth();
    const { actions } = useApi();
    const [isVoting, setIsVoting] = useState(false);
    
    const { label, icon: Icon } = categoryInfo[report.category] || categoryInfo.other;
    
    // In a real app, we'd check a `votes` table relation. Here we simulate it.
    // This check should be more robust in production.
    const hasVoted = false; // This would be derived from a user's votes list.

    const handleVote = async () => {
        if (!user || isVoting) return;
        setIsVoting(true);
        try {
            await actions.upvoteReport(report.id, user.id);
        } catch (error) {
            console.error("Failed to vote:", error);
            // Optionally show an error to the user
        } finally {
            setIsVoting(false);
        }
    };
    
    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden mb-4">
            <img src={report.photo_url} alt="Issue" className="w-full h-40 object-cover"/>
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center">
                        <Icon className="w-5 h-5 mr-2 text-gray-500" />
                        <h3 className="text-md font-bold text-gray-800 capitalize">{label}</h3>
                    </div>
                    <StatusBadge status={report.status} />
                </div>
                <p className="text-gray-600 text-sm mb-3">{report.description}</p>
                <div className="flex justify-between items-center border-t pt-3">
                    <div className="flex items-center text-gray-600">
                        <ThumbsUpIcon className="w-5 h-5 mr-2"/>
                        <span className="font-bold text-lg">{report.vote_count}</span>
                    </div>
                    <button 
                        onClick={handleVote} 
                        disabled={isVoting || hasVoted}
                        className="bg-jharkhand-blue text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center text-sm disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        {isVoting ? <Spinner size="sm" /> : 'Upvote'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const NearbyIssues: React.FC = () => {
    const { user } = useAuth();
    const { reports, loading } = useApi();

    // Filter for reports not submitted by the current user and are still pending/in-progress
    const nearbyReports = reports
        .filter(r => r.citizen_id !== user?.id && r.status !== 'resolved')
        .sort((a,b) => b.vote_count - a.vote_count);

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg"/></div>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Nearby Issues</h2>
            <p className="text-sm text-gray-600 mb-4">Upvote issues that affect you to help prioritize them.</p>
            {nearbyReports.length === 0 ? (
                <p className="text-center text-gray-500 mt-8">No active reports from other citizens nearby.</p>
            ) : (
                <div>
                    {nearbyReports.map(report => <ReportCard key={report.id} report={report} />)}
                </div>
            )}
        </div>
    );
};

export default NearbyIssues;
