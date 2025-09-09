
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Report, ReportStatus, ReportCategory, User, Department, Vote, StatusHistoryEntry, Role } from '../types';
import { MOCK_USERS, MOCK_DEPARTMENTS } from '../constants';
import { supabase } from './supabaseClient'; // Using the mock client

// --- In-memory database simulation ---
let db = {
    reports: [
        {
            id: 'report-1', citizen_id: 'user-citizen-1', description: 'Large pothole on the main road near the market, causing traffic issues.', category: ReportCategory.ROAD, status: ReportStatus.PENDING, photo_url: 'https://picsum.photos/seed/pothole/400/300', location_lat: 23.37, location_long: 85.32, created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), address: 'Main Road, Kanke, Ranchi', status_history: [{ id: 'sh-1', report_id: 'report-1', status: ReportStatus.PENDING, updated_by: 'user-citizen-1', updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }]
        },
        {
            id: 'report-2', citizen_id: 'user-citizen-1', description: 'Garbage has not been collected for over a week.', category: ReportCategory.GARBAGE, status: ReportStatus.IN_PROGRESS, photo_url: 'https://picsum.photos/seed/garbage/400/300', location_lat: 23.375, location_long: 85.322, assigned_staff_id: 'user-staff-2', department_id: 'dept-2', created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), address: 'Near City Market, Ranchi', status_history: [{ id: 'sh-2a', report_id: 'report-2', status: ReportStatus.PENDING, updated_by: 'user-citizen-1', updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() }, { id: 'sh-2b', report_id: 'report-2', status: ReportStatus.IN_PROGRESS, updated_by: 'user-staff-2', updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() }]
        },
        {
            id: 'report-3', citizen_id: 'user-citizen-1', description: 'Streetlight is broken.', category: ReportCategory.STREETLIGHT, status: ReportStatus.RESOLVED, photo_url: 'https://picsum.photos/seed/streetlight/400/300', location_lat: 23.36, location_long: 85.33, assigned_staff_id: 'user-staff-3', department_id: 'dept-4', created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), updated_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), address: 'Harmu Housing Colony, Ranchi', status_history: [{ id: 'sh-3a', report_id: 'report-3', status: ReportStatus.PENDING, updated_by: 'user-citizen-1', updated_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() }, { id: 'sh-3b', report_id: 'report-3', status: ReportStatus.IN_PROGRESS, updated_by: 'user-staff-3', updated_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() }, { id: 'sh-3c', report_id: 'report-3', status: ReportStatus.RESOLVED, updated_by: 'user-staff-3', updated_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() }]
        },
    ] as Omit<Report, 'vote_count'>[],
    votes: [
        { id: 'vote-1', report_id: 'report-1', citizen_id: 'user-citizen-1', created_at: new Date().toISOString() }
    ] as Vote[],
    users: [...MOCK_USERS],
    departments: [...MOCK_DEPARTMENTS],
};

// --- Real-time subscription simulation using EventEmitter pattern ---
type EventCallback = (payload: any) => void;
const eventEmitter = {
    events: {} as Record<string, EventCallback[]>,
    subscribe(event: string, callback: EventCallback) {
        if (!this.events[event]) this.events[event] = [];
        this.events[event].push(callback);
        return () => {
            this.events[event] = this.events[event].filter(cb => cb !== callback);
        };
    },
    publish(event: string, payload: any) {
        if (this.events[event]) {
            this.events[event].forEach(callback => callback(payload));
        }
    }
};

const networkStatus = {
    isOnline: true,
    listeners: [] as ((isOnline: boolean) => void)[],
    subscribe(callback: (isOnline: boolean) => void) {
        this.listeners.push(callback);
        callback(this.isOnline);
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    },
    toggle() { // For simulation purposes
        this.isOnline = !this.isOnline;
        this.listeners.forEach(cb => cb(this.isOnline));
    }
};
window.addEventListener('online', () => { networkStatus.isOnline = true; networkStatus.listeners.forEach(cb => cb(true)); });
window.addEventListener('offline', () => { networkStatus.isOnline = false; networkStatus.listeners.forEach(cb => cb(false)); });


// --- API Functions ---
const populateReport = (report: Omit<Report, 'vote_count'>): Report => {
    const citizen = db.users.find(u => u.id === report.citizen_id);
    const department = db.departments.find(d => d.id === report.department_id);
    const staff = db.users.find(u => u.id === report.assigned_staff_id);
    const vote_count = db.votes.filter(v => v.report_id === report.id).length;
    return { ...report, citizen, department_name: department?.name, assigned_staff_name: staff?.name, vote_count };
};

const findUser = (identity: string, role: Role.CITIZEN | Role.STAFF | Role.ADMIN) => {
    if (role === Role.CITIZEN) {
        return db.users.find(u => u.phone === identity && u.role === role);
    }
    return db.users.find(u => u.email === identity && (u.role === Role.ADMIN || u.role === Role.STAFF));
};

const getReports = async (): Promise<Report[]> => {
    await new Promise(res => setTimeout(res, 300));
    return db.reports.map(populateReport).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
};

// FIX: Corrected the type of reportData to exclude photo_url, as it's generated within this function.
const submitReport = async (reportData: Omit<Report, 'id' | 'created_at' | 'updated_at' | 'status' | 'vote_count' | 'status_history' | 'photo_url'> & { photoFile: File }, currentUser: User): Promise<Report> => {
    const processSubmission = async () => {
        console.log('Processing submission...');
        const { photoFile, ...data } = reportData;
        const filePath = `${currentUser.id}/${Date.now()}_${photoFile.name}`;
        
        // 1. Upload image to "storage"
        const { data: uploadData, error } = await supabase.storage.from('report-photos').upload(filePath, photoFile);
        if(error) throw new Error("Image upload failed");

        const photo_url = uploadData!.publicUrl;
        
        // 2. Insert into "database"
        const newReport: Omit<Report, 'vote_count'> = {
            ...data,
            id: `report-${Date.now()}`,
            citizen_id: currentUser.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            status: ReportStatus.PENDING,
            photo_url,
            status_history: [{ id: `sh-${Date.now()}`, report_id: `report-${Date.now()}`, status: ReportStatus.PENDING, updated_by: currentUser.id, updated_at: new Date().toISOString(), notes: "Issue reported by citizen." }],
        };
        db.reports = [newReport, ...db.reports];
        const populated = populateReport(newReport);
        eventEmitter.publish('reports_update', populated);
        return populated;
    };

    if (!networkStatus.isOnline) {
        console.log('App is offline. Queuing report.');
        const queuedReports = JSON.parse(localStorage.getItem('queuedReports') || '[]');
        const reader = new FileReader();
        return new Promise((resolve, reject) => {
            reader.onloadend = () => {
                const base64Photo = reader.result as string;
                queuedReports.push({ ...reportData, photoFile: undefined, photoBase64: base64Photo });
                localStorage.setItem('queuedReports', JSON.stringify(queuedReports));
                // Resolve with a temporary local object
                resolve({
                    ...reportData,
                    id: `local-${Date.now()}`,
                    citizen_id: currentUser.id,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                    status: ReportStatus.PENDING,
                    photo_url: base64Photo,
                    vote_count: 0,
                    status_history: [],
                });
            };
            reader.onerror = reject;
            reader.readAsDataURL(reportData.photoFile);
        });
    } else {
        return processSubmission();
    }
};

const processQueuedReports = async (currentUser: User) => {
    const queuedReports = JSON.parse(localStorage.getItem('queuedReports') || '[]');
    if (queuedReports.length === 0) return;

    console.log(`Processing ${queuedReports.length} queued reports...`);
    for (const queued of queuedReports) {
        const { photoBase64, ...data } = queued;
        const blob = await (await fetch(photoBase64)).blob();
        const photoFile = new File([blob], "queued_image.png", { type: blob.type });
        await submitReport({ ...data, photoFile }, currentUser);
    }
    localStorage.removeItem('queuedReports');
    console.log('Queue processed.');
};

const updateReportStatus = async (reportId: string, status: ReportStatus, staffId: string): Promise<Report> => {
    let updatedReport: Report | undefined;
    db.reports = db.reports.map(r => {
        if (r.id === reportId) {
            const newHistoryEntry: StatusHistoryEntry = { id: `sh-${Date.now()}`, report_id: reportId, status, updated_by: staffId, updated_at: new Date().toISOString() };
            const updated = { ...r, status, updated_at: new Date().toISOString(), status_history: [...r.status_history, newHistoryEntry] };
            updatedReport = populateReport(updated);
            return updated;
        }
        return r;
    });
    if (!updatedReport) throw new Error("Report not found");
    eventEmitter.publish('reports_update', updatedReport);
    eventEmitter.publish('notification', { type: 'status_update', report: updatedReport });
    return updatedReport;
};

const assignReportToStaff = async (reportId: string, staffId: string, adminId: string): Promise<Report> => {
     let updatedReport: Report | undefined;
     db.reports = db.reports.map(r => {
        if (r.id === reportId) {
            const department_id = MOCK_DEPARTMENTS.find(d => MOCK_USERS.find(u => u.id === staffId)?.email?.includes(d.name.split(' ')[0].toLowerCase()))?.id;
            const updated = { ...r, assigned_staff_id: staffId, department_id, updated_at: new Date().toISOString() };
            updatedReport = populateReport(updated);
            return updated;
        }
        return r;
    });
    if (!updatedReport) throw new Error("Report not found");
    eventEmitter.publish('reports_update', updatedReport);
    return updatedReport;
}

const upvoteReport = async (reportId: string, citizenId: string): Promise<Report> => {
    const existingVote = db.votes.find(v => v.report_id === reportId && v.citizen_id === citizenId);
    if (existingVote) throw new Error("Already voted");

    db.votes.push({ id: `vote-${Date.now()}`, report_id: reportId, citizen_id: citizenId, created_at: new Date().toISOString() });
    const report = db.reports.find(r => r.id === reportId);
    if (!report) throw new Error("Report not found");

    const updatedReport = populateReport(report);
    eventEmitter.publish('reports_update', updatedReport);
    return updatedReport;
};

const getDepartments = async (): Promise<Department[]> => MOCK_DEPARTMENTS;
const getStaff = async (): Promise<User[]> => db.users.filter(u => u.role === Role.STAFF);


// --- React Context for API ---
interface ApiContextType {
    reports: Report[];
    loading: boolean;
    online: boolean;
    actions: {
        // FIX: Corrected the type of reportData to exclude photo_url, aligning with the function implementation.
        submitReport: (reportData: Omit<Report, 'id' | 'created_at' | 'updated_at' | 'status' | 'vote_count' | 'status_history' | 'photo_url'> & { photoFile: File }, currentUser: User) => Promise<Report>;
        updateReportStatus: (reportId: string, status: ReportStatus, staffId: string) => Promise<Report>;
        assignReportToStaff: (reportId: string, staffId: string, adminId: string) => Promise<Report>;
        upvoteReport: (reportId: string, citizenId: string) => Promise<Report>;
        getDepartments: () => Promise<Department[]>;
        getStaff: () => Promise<User[]>;
        findUser: (identity: string, role: Role) => User | undefined;
        processQueuedReports: (currentUser: User) => Promise<void>;
    };
    subscribeToReportUpdates: (callback: EventCallback) => () => void;
    subscribeToNotifications: (callback: EventCallback) => () => void;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export const ApiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [online, setOnline] = useState(networkStatus.isOnline);
    
    useEffect(() => {
        getReports().then(data => {
            setReports(data);
            setLoading(false);
        });

        const unsubscribe = eventEmitter.subscribe('reports_update', (updatedReport: Report) => {
            setReports(prevReports => {
                const index = prevReports.findIndex(r => r.id === updatedReport.id);
                if (index > -1) {
                    const newReports = [...prevReports];
                    newReports[index] = updatedReport;
                    return newReports;
                }
                return [updatedReport, ...prevReports];
            });
        });

        const unsubscribeOnlineStatus = networkStatus.subscribe(setOnline);

        return () => {
            unsubscribe();
            unsubscribeOnlineStatus();
        }
    }, []);
    
    const actions = {
        submitReport,
        updateReportStatus,
        assignReportToStaff,
        upvoteReport,
        getDepartments,
        getStaff,
        findUser,
        processQueuedReports,
    };
    
    const subscribeToReportUpdates = useCallback((callback: EventCallback) => {
        return eventEmitter.subscribe('reports_update', callback);
    }, []);
    
    const subscribeToNotifications = useCallback((callback: EventCallback) => {
        return eventEmitter.subscribe('notification', callback);
    }, []);

    // FIX: Replaced JSX with React.createElement to avoid parsing issues in a .ts file.
    return React.createElement(ApiContext.Provider, {
        value: { reports, loading, online, actions, subscribeToReportUpdates, subscribeToNotifications }
    }, children);
};

export const useApi = (): ApiContextType => {
    const context = useContext(ApiContext);
    if (!context) throw new Error('useApi must be used within an ApiProvider');
    return context;
};
