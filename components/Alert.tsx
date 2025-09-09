import React from 'react';
import { XCircleIcon } from './icons/LucideIcons';

const Alert: React.FC<{ message: string; onClose?: () => void }> = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md flex justify-between items-center" role="alert">
      <div className="flex items-center">
        <XCircleIcon className="w-5 h-5 mr-3 flex-shrink-0" />
        <p className="text-sm">{message}</p>
      </div>
      {onClose && (
        <button 
          onClick={onClose} 
          aria-label="Dismiss" 
          className="ml-4 text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-400"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
        </button>
      )}
    </div>
  );
};

export default Alert;
