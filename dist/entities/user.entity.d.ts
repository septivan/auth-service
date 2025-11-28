export type UserRole = 'EMPLOYEE' | 'ADMIN';
export declare class User {
    id: string;
    employee_id: string | null;
    email: string;
    password_hash: string | null;
    role: UserRole;
    active: boolean;
    created_at: Date;
    updated_at: Date;
}
