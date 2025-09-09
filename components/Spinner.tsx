
import React from 'react';

const Spinner: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
    const sizeClasses = {
        sm: 'w-6 h-6',
        md: 'w-8 h-8',
        lg: 'w-12 h-12',
    }[size];

    return (
        <div className={`${sizeClasses} border-4 border-jharkhand-amber border-t-transparent border-solid rounded-full animate-spin`}></div>
    );
};

export default Spinner;
