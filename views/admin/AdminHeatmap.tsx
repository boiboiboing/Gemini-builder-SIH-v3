
import React from 'react';
import { useApi } from '../../services/api';
import Spinner from '../../components/Spinner';

// Simple grid-based clustering for heatmap simulation
const clusterReports = (reports: any[], gridSize = 0.02) => {
    const clusters: any = {};
    reports.forEach(report => {
        const key = `${Math.floor(report.location_lat / gridSize)}-${Math.floor(report.location_long / gridSize)}`;
        if (!clusters[key]) {
            clusters[key] = {
                lat: report.location_lat,
                lng: report.location_long,
                count: 0,
                totalVotes: 0,
            };
        }
        clusters[key].count += 1;
        clusters[key].totalVotes += report.vote_count;
    });
    return Object.values(clusters);
};

const HeatmapPoint: React.FC<{ cluster: any }> = ({ cluster }) => {
    const top = `${(cluster.lat - 23.30) * 100 * 5}%`;
    const left = `${(cluster.lng - 85.25) * 100 * 5}%`;

    // Intensity based on a combination of report count and votes
    const intensity = Math.min(1, (cluster.count + cluster.totalVotes / 2) / 10);
    const size = 50 + intensity * 150;
    
    const color = `rgba(255, 140, 0, ${intensity * 0.7})`; // Saffron/Amber color

    return (
        <div
            className="absolute rounded-full transform -translate-x-1/2 -translate-y-1/2"
            style={{
                top,
                left,
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: color,
                boxShadow: `0 0 ${size/2}px ${size/4}px ${color}`,
                zIndex: 10,
            }}
            title={`Reports: ${cluster.count}, Total Votes: ${cluster.totalVotes}`}
        />
    );
};

const AdminHeatmap: React.FC = () => {
    const { reports, loading } = useApi();

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
    }
    
    const reportClusters = clusterReports(reports);

    return (
        <div className="h-full flex flex-col">
            <h1 className="text-2xl font-bold mb-4">Issue Heatmap (Ranchi Area)</h1>
            <p className="text-sm text-gray-600 mb-4">Heat intensity is based on the number of reports and their total votes in an area.</p>
            <div className="flex-grow bg-white p-4 rounded-lg shadow-md relative overflow-hidden">
                <div className="absolute inset-0 bg-gray-200 z-0">
                    <img src="https://i.imgur.com/8O0zdJv.png" className="w-full h-full object-cover opacity-20" alt="Map background" />
                </div>
                 {reportClusters.map((cluster, index) => (
                    <HeatmapPoint key={index} cluster={cluster} />
                ))}
            </div>
        </div>
    );
};

export default AdminHeatmap;
