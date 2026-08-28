import pool from "../config/db";
import { Store } from "../models/store.model";

class StoreRepository {

    async create(
        name: string
    ) {

        const query = `
            INSERT INTO stores (
                name
            )
            VALUES ($1)
            RETURNING *;
        `;

        const result = await pool.query(
            query,
            [name]
        );

        return result.rows[0];
    }

async findAll(): Promise<Store[]> {

    const query = `
        SELECT *
        FROM stores
        WHERE is_active = TRUE
        ORDER BY created_at DESC;
    `;

    const result = await pool.query(query);

    return result.rows;
}

async findById(
    id: string
): Promise<Store | null> {

    const query = `
        SELECT *
        FROM stores
        WHERE id = $1
        AND is_active = TRUE;
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0] || null;
}

async update(
    id: string,
    store: Omit<
        Store,
        "id" | "is_active" | "created_at" | "updated_at"
    >
): Promise<Store | null> {

    const query = `
        UPDATE stores
        SET
            name = $1,
            store_type = $2,
            address = $3,
            city = $4,
            country = $5,
            timezone = $6,
            currency = $7,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $8
        AND is_active = TRUE
        RETURNING *;
    `;

    const values = [
        store.name,
        store.store_type,
        store.address,
        store.city,
        store.country,
        store.timezone,
        store.currency,
        id
    ];

    const result = await pool.query(query, values);

    return result.rows[0] || null;
}

async delete(
    id: string
): Promise<Store | null> {

    const query = `
        UPDATE stores
        SET
            is_active = FALSE,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        AND is_active = TRUE
        RETURNING *;
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0] || null;
}

}

export default new StoreRepository();