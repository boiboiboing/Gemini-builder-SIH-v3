import React from 'react';
import { ReportStatus } from '../types';

interface StatusBadgeProps {
  status: ReportStatus;
}

const statusStyles: Record<ReportStatus, { text: string; className: string }> = {
  [ReportStatus.PENDING]: { text: 'Pending', className: 'bg-amber-100 text-amber-800' },
  [ReportStatus.IN_PROGRESS]: { text: 'In Progress', className: 'bg-blue-100 text-blue-800' },
  [ReportStatus.RESOLVED]: { text: 'Resolved', className: 'bg-green-100 text-green-800' },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { text, className } = statusStyles[status] || { text: 'Unknown', className: 'bg-gray-100 text-gray-800' };

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${className}`}>
      {text}
    </span>
  );
};

export default StatusBadge;
