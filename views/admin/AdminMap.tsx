import React, { useState, useEffect } from 'react';
import { Report, ReportStatus } from '../../types';
import { useApi } from '../../services/api';
import Spinner from '../../components/Spinner';
import { MapPinIcon } from '../../components/icons/LucideIcons';

const getPinColor = (status: ReportStatus) => {
    switch (status) {
        case ReportStatus.PENDING: return 'text-amber-500';
        case ReportStatus.IN_PROGRESS: return 'text-blue-500';
        case ReportStatus.RESOLVED: return 'text-green-500';
        default: return 'text-gray-500';
    }
};

const MapPin: React.FC<{ report: Report; onClick: () => void }> = ({ report, onClick }) => {
    // Simple pseudo-random positioning within the container for visualization
    const top = `${(report.location_lat - 23.30) * 100 * 5}%`;
    const left = `${(report.location_long - 85.25) * 100 * 5}%`;

    return (
        <div 
            className={`absolute transform -translate-x-1/2 -translate-y-full cursor-pointer hover:scale-125 transition-transform z-20`}
            style={{ top, left }}
            onClick={onClick}
            title={`Votes: ${report.vote_count} | ${report.category}: ${report.description}`}
        >
            <MapPinIcon className={`w-8 h-8 drop-shadow-lg ${getPinColor(report.status)}`} />
        </div>
    );
};


const AdminMap: React.FC = () => {
    const { reports, loading } = useApi();
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg"/></div>;
    }

    return (
        <div className="h-full flex flex-col">
            <h1 className="text-2xl font-bold mb-4">Issue Pin Map (Ranchi Area)</h1>
            <div className="flex-grow bg-white p-4 rounded-lg shadow-md relative overflow-hidden">
                <div className="absolute inset-0 bg-gray-200 z-0">
                    <img src="https://i.imgur.com/8O0zdJv.png" className="w-full h-full object-cover opacity-30" alt="Map background" />
                </div>
                {reports.map(report => (
                    <MapPin key={report.id} report={report} onClick={() => setSelectedReport(report)} />
                ))}

                {selectedReport && (
                    <div className="absolute top-4 right-4 bg-white p-4 rounded-lg shadow-xl w-80 z-30">
                        <button onClick={() => setSelectedReport(null)} className="absolute top-2 right-2 text-gray-500 hover:text-gray-800">&times;</button>
                        <h3 className="font-bold text-lg mb-2 capitalize">{selectedReport.category} (Votes: {selectedReport.vote_count})</h3>
                        <p className="text-sm text-gray-600 mb-2">{selectedReport.description}</p>
                        <p className="text-xs text-gray-500">{selectedReport.address}</p>
                    </div>
                )}
                 <div className="absolute bottom-4 left-4 bg-white p-2 rounded-lg shadow-xl z-30">
                    <h4 className="font-bold text-sm mb-1">Legend</h4>
                    <div className="flex items-center space-x-2"><MapPinIcon className={`w-4 h-4 ${getPinColor(ReportStatus.PENDING)}`}/> <span className="text-xs">Pending</span></div>
                    <div className="flex items-center space-x-2"><MapPinIcon className={`w-4 h-4 ${getPinColor(ReportStatus.IN_PROGRESS)}`}/> <span className="text-xs">In Progress</span></div>
                    <div className="flex items-center space-x-2"><MapPinIcon className={`w-4 h-4 ${getPinColor(ReportStatus.RESOLVED)}`}/> <span className="text-xs">Resolved</span></div>
                </div>
            </div>
        </div>
    );
};

export default AdminMap;
