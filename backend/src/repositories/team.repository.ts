import pool from "../config/db";
import { User } from "../models/user.model";

export interface TeamMember extends User {
    role_name: string;
}

export interface TeamInvitation {
    id: string;
    store_id: string;
    email: string;
    role_id: string;
    invited_by: string;
    status: string;
    created_at: Date;
    expires_at: Date;
}

class TeamRepository {
    async findTeamMembers(store_id: string): Promise<TeamMember[]> {
        const query = `
            SELECT 
                u.id, u.firebase_uid, u.email, u.display_name, 
                u.store_id, u.role_id, u.is_active, 
                u.created_at, u.updated_at,
                r.name AS role_name,
                CASE WHEN u.is_active THEN 'ACTIVE' ELSE 'INACTIVE' END as status
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.store_id = $1 
            AND u.is_active = TRUE
            
            UNION ALL
            
            SELECT 
                ti.id, NULL as firebase_uid, ti.email, '-' as display_name, 
                ti.store_id, ti.role_id, FALSE as is_active, 
                ti.created_at, ti.created_at as updated_at,
                r.name AS role_name,
                'PENDING' as status
            FROM team_invitations ti
            JOIN roles r ON ti.role_id = r.id
            WHERE ti.store_id = $1
            AND ti.status = 'PENDING'
            AND ti.expires_at > NOW()
            
            ORDER BY created_at DESC;
        `;
        const result = await pool.query(query, [store_id]);
        return result.rows;
    }

    async findUserById(id: string): Promise<User | null> {
        const query = `SELECT * FROM users WHERE id = $1 AND is_active = TRUE;`;
        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    async findUserByEmail(email: string): Promise<User | null> {
        const query = `SELECT * FROM users WHERE email = $1;`;
        const result = await pool.query(query, [email]);
        return result.rows[0] || null;
    }

    async updateUserRoleAndStore(user_id: string, role_id: string, store_id: string): Promise<void> {
        const query = `
            UPDATE users 
            SET role_id = $1, store_id = $2, is_active = TRUE, updated_at = NOW() 
            WHERE id = $3;
        `;
        await pool.query(query, [role_id, store_id, user_id]);
    }

    async updateUserRole(user_id: string, role_id: string): Promise<void> {
        const query = `
            UPDATE users 
            SET role_id = $1, updated_at = NOW() 
            WHERE id = $2;
        `;
        await pool.query(query, [role_id, user_id]);
    }

    async removeUserFromStore(user_id: string, store_id: string): Promise<void> {
        const query = `
            UPDATE users 
            SET is_active = FALSE, updated_at = NOW() 
            WHERE id = $1 AND store_id = $2;
        `;
        await pool.query(query, [user_id, store_id]);
    }

    async createInvitation(store_id: string, email: string, role_id: string, invited_by: string): Promise<TeamInvitation> {
        const query = `
            INSERT INTO team_invitations (store_id, email, role_id, invited_by, status)
            VALUES ($1, $2, $3, $4, 'PENDING')
            ON CONFLICT (store_id, email) 
            DO UPDATE SET role_id = EXCLUDED.role_id, status = 'PENDING', created_at = NOW(), expires_at = NOW() + INTERVAL '7 days'
            RETURNING *;
        `;
        const result = await pool.query(query, [store_id, email, role_id, invited_by]);
        return result.rows[0];
    }

    async findPendingInvitationByEmail(email: string): Promise<TeamInvitation | null> {
        const query = `
            SELECT * FROM team_invitations 
            WHERE email = $1 
            AND status = 'PENDING' 
            AND expires_at > NOW()
            ORDER BY created_at DESC 
            LIMIT 1;
        `;
        const result = await pool.query(query, [email]);
        return result.rows[0] || null;
    }

    async updateInvitationStatus(id: string, status: string): Promise<void> {
        const query = `
            UPDATE team_invitations 
            SET status = $1 
            WHERE id = $2;
        `;
        await pool.query(query, [status, id]);
    }

    async cancelInvitation(id: string, store_id: string): Promise<boolean> {
        const query = `
            UPDATE team_invitations 
            SET status = 'CANCELLED' 
            WHERE id = $1 AND store_id = $2 AND status = 'PENDING'
            RETURNING id;
        `;
        const result = await pool.query(query, [id, store_id]);
        return (result.rowCount ?? 0) > 0;
    }
}

export default new TeamRepository();
