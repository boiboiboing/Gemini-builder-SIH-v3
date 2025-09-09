
import React from 'react';
import { useApi } from '../services/api';

const OfflineIndicator: React.FC = () => {
    const { online } = useApi();

    if (online) {
        return (
            <div className="flex items-center space-x-2 text-xs text-green-600">
                <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span>Online</span>
            </div>
        );
    }

    return (
        <div className="flex items-center space-x-2 text-xs text-amber-600">
            <span className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span>Offline - Reports are queued</span>
        </div>
    );
};

export default OfflineIndicator;
