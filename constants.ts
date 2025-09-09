
import { User, Report, Department, Role, ReportCategory, ReportStatus } from './types';

export const MOCK_USERS: User[] = [
    { id: 'user-citizen-1', name: 'Ravi Kumar', phone: '9876543210', role: Role.CITIZEN, district: 'Ranchi', block: 'Kanke', created_at: '2023-10-26T10:00:00Z' },
    { id: 'user-admin-1', name: 'Admin Officer', email: 'admin@jharkhand.gov.in', role: Role.ADMIN, district: 'State', created_at: '2023-01-01T09:00:00Z' },
    { id: 'user-staff-1', name: 'Rajesh Singh', email: 'staff.pwd@ranchi.gov.in', role: Role.STAFF, district: 'Ranchi', block: 'Sadar', created_at: '2023-02-15T11:00:00Z' },
    { id: 'user-staff-2', name: 'Sunita Devi', email: 'staff.sanitation@ranchi.gov.in', role: Role.STAFF, district: 'Ranchi', block: 'Sadar', created_at: '2023-03-10T09:30:00Z' },
    { id: 'user-staff-3', name: 'Amit Patel', email: 'staff.energy@ranchi.gov.in', role: Role.STAFF, district: 'Ranchi', block: 'Kanke', created_at: '2023-04-01T14:00:00Z' }
];

export const MOCK_DEPARTMENTS: Department[] = [
    { id: 'dept-1', name: 'Public Works Department', district: 'Ranchi' },
    { id: 'dept-2', name: 'Urban Development & Housing', district: 'Ranchi' },
    { id: 'dept-3', name: 'Drinking Water & Sanitation', district: 'Ranchi' },
    { id: 'dept-4', name: 'Energy Department', district: 'Ranchi' },
];
