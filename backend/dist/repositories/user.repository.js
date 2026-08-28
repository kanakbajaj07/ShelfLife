"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class UserRepository {
    // Find active user using Firebase UID
    async findByFirebaseUid(firebase_uid) {
        const query = `
            SELECT *
            FROM users
            WHERE firebase_uid = $1
            AND is_active = TRUE;
        `;
        const result = await db_1.default.query(query, [
            firebase_uid
        ]);
        return result.rows[0] || null;
    }
    // Find active user using email
    async findByEmail(email) {
        const query = `
            SELECT *
            FROM users
            WHERE email = $1
            AND is_active = TRUE;
        `;
        const result = await db_1.default.query(query, [
            email
        ]);
        return result.rows[0] || null;
    }
    // Create a new user in PostgreSQL
    async create(firebase_uid, email, display_name, store_id, role_id) {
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
        const result = await db_1.default.query(query, [
            firebase_uid,
            email,
            display_name,
            store_id,
            role_id
        ]);
        return result.rows[0];
    }
    // Update Firebase UID of an existing user
    async updateFirebaseUid(id, firebase_uid) {
        const query = `
            UPDATE users
            SET
                firebase_uid = $1,
                updated_at = NOW()
            WHERE id = $2;
        `;
        await db_1.default.query(query, [
            firebase_uid,
            id
        ]);
    }
}
exports.default = new UserRepository();
