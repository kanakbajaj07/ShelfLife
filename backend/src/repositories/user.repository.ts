import pool from "../config/db";
import { User } from "../models/user.model";

class UserRepository {

    // Find active user using Firebase UID
    async findByFirebaseUid(
        firebase_uid: string
    ): Promise<User | null> {

        const query = `
            SELECT *
            FROM users
            WHERE firebase_uid = $1
            AND is_active = TRUE;
        `;

        const result = await pool.query(query, [
            firebase_uid
        ]);

        return result.rows[0] || null;
    }


    // Find active user using email
    async findByEmail(
        email: string
    ): Promise<User | null> {

        const query = `
            SELECT *
            FROM users
            WHERE email = $1
            AND is_active = TRUE;
        `;

        const result = await pool.query(query, [
            email
        ]);

        return result.rows[0] || null;
    }


    // Create a new user in PostgreSQL
    async create(
        firebase_uid: string,
        email: string,
        display_name: string,
        store_id: string,
        role_id: string
    ): Promise<User> {

        const query = `
            INSERT INTO users (
                firebase_uid,
                email,
                display_name,
                store_id,
                role_id,
                is_active
            )
            VALUES (
                $1,
                $2,
                $3,
                $4,
                $5,
                TRUE
            )
            RETURNING *;
        `;

        const result = await pool.query(
            query,
            [
                firebase_uid,
                email,
                display_name,
                store_id,
                role_id
            ]
        );

        return result.rows[0];
    }


    // Update Firebase UID of an existing user
    async updateFirebaseUid(
        id: string,
        firebase_uid: string
    ): Promise<void> {

        const query = `
            UPDATE users
            SET
                firebase_uid = $1,
                updated_at = NOW()
            WHERE id = $2;
        `;

        await pool.query(query, [
            firebase_uid,
            id
        ]);
    }

    // Update phone number
    async updatePhone(
        id: string,
        phone: string
    ): Promise<User> {
        const query = `
            UPDATE users
            SET
                phone = $1,
                updated_at = NOW()
            WHERE id = $2
            RETURNING *;
        `;
        const result = await pool.query(query, [phone, id]);
        return result.rows[0];
    }

    // Find Owner by store_id
    async findOwnersByStoreId(store_id: string): Promise<User[]> {
        const query = `
            SELECT u.*
            FROM users u
            JOIN roles r ON u.role_id = r.id
            WHERE u.store_id = $1
            AND r.name = 'Owner'
            AND u.is_active = TRUE;
        `;
        const result = await pool.query(query, [store_id]);
        return result.rows;
    }

}

export default new UserRepository();