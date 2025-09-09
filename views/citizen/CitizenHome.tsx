import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FilePlusIcon, ListIcon, UsersIcon } from '../../components/icons/LucideIcons';
import { useAuth } from '../../context/AuthContext';

const CitizenHome: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    return (
        <div className="flex flex-col h-full justify-center space-y-4">
            <div className="text-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Welcome, {user?.name}!</h2>
                <p className="text-gray-600">Phone: {user?.phone}</p>
            </div>
            
            <ActionCard
                title="Report New Issue"
                icon={FilePlusIcon}
                onClick={() => navigate('/citizen/report')}
                color="bg-jharkhand-saffron"
            />
            
            <ActionCard
                title="My Reports"
                icon={ListIcon}
                onClick={() => navigate('/citizen/my-reports')}
                color="bg-jharkhand-green"
            />

            <ActionCard
                title="Nearby Issues"
                icon={UsersIcon}
                onClick={() => navigate('/citizen/nearby')}
                color="bg-jharkhand-blue"
            />
        </div>
    );
};

interface ActionCardProps {
    title: string;
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
    onClick: () => void;
    color: string;
}

const ActionCard: React.FC<ActionCardProps> = ({ title, icon: Icon, onClick, color }) => (
    <button
        onClick={onClick}
        className={`${color} text-white font-bold py-6 px-4 rounded-lg shadow-lg flex items-center justify-start text-left text-lg transition-transform transform hover:scale-105`}
    >
        <Icon className="w-10 h-10 mr-4" />
        <span>{title}</span>
    </button>
);


export default CitizenHome;
