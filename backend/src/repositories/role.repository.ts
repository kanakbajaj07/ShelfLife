import pool from "../config/db";

class RoleRepository {

    async findById(id: string) {

        const query = `
            SELECT *
            FROM roles
            WHERE id = $1;
        `;

        const result = await pool.query(query, [id]);

        return result.rows[0] || null;
    }

    async findByName(
        name: string
    ) {

        const query = `
            SELECT *
            FROM roles
            WHERE LOWER(name) = LOWER($1);
        `;

        const result = await pool.query(
            query,
            [name]
        );

        return result.rows[0] || null;
    }

}

export default new RoleRepository();