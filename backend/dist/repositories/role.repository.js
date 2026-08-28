"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class RoleRepository {
    async findById(id) {
        const query = `
            SELECT *
            FROM roles
            WHERE id = $1;
        `;
        const result = await db_1.default.query(query, [id]);
        return result.rows[0] || null;
    }
    async findByName(name) {
        const query = `
            SELECT *
            FROM roles
            WHERE LOWER(name) = LOWER($1);
        `;
        const result = await db_1.default.query(query, [name]);
        return result.rows[0] || null;
    }
}
exports.default = new RoleRepository();
