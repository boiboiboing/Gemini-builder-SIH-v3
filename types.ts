export enum Role {
    CITIZEN = 'citizen',
    STAFF = 'staff',
    ADMIN = 'admin',
}

export enum ReportCategory {
    ROAD = 'road',
    GARBAGE = 'garbage',
    STREETLIGHT = 'streetlight',
    WATER = 'water',
    OTHER = 'other',
}

export enum ReportStatus {
    PENDING = 'pending',
    IN_PROGRESS = 'in_progress',
    RESOLVED = 'resolved',
}

export interface User {
    id: string;
    phone?: string;
    email?: string;
    role: Role;
    name: string;
    district?: string;
    block?: string;
    created_at: string;
}

export interface StatusHistoryEntry {
    id: string;
    report_id: string;
    status: ReportStatus;
    updated_by: string; // User ID of staff/admin
    updated_at: string;
    notes?: string;
}

export interface Report {
    id: string;
    citizen_id: string;
    citizen?: User; // Populated for admin/staff view
    description: string;
    category: ReportCategory;
    status: ReportStatus;
    photo_url: string;
    location_lat: number;
    location_long: number;
    address?: string;
    landmark?: string;
    assigned_staff_id?: string | null;
    assigned_staff_name?: string | null;
    department_id?: string;
    department_name?: string;
    created_at: string;
    updated_at: string;
    vote_count: number;
    status_history: StatusHistoryEntry[];
}


export interface Department {
    id: string;
    name: string;
    district: string;
}

export interface Vote {
    id: string;
    report_id: string;
    citizen_id: string;
    created_at: string;
}
