import pool from "../config/db";
import {
  Supplier,
  CreateSupplierData,
  UpdateSupplierData,
} from "../models/supplier.model";

class SupplierRepository {

    async create(data: CreateSupplierData): Promise<Supplier> {
    const query = `
        INSERT INTO suppliers
        (
            store_id,
            name,
            contact_name,
            email,
            phone,
            address,
            lead_time_days
        )
        VALUES
        ($1,$2,$3,$4,$5,$6,$7)
        RETURNING *;
    `;

    const values = [
        data.store_id,
        data.name,
        data.contact_name ?? null,
        data.email ?? null,
        data.phone ?? null,
        data.address ?? null,
        data.lead_time_days ?? 0,
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
}

async findAll(store_id: string): Promise<Supplier[]> {
    const query = `
        SELECT *
        FROM suppliers
        WHERE store_id = $1
         AND is_active = true
        ORDER BY name ASC;
    `;

    const result = await pool.query(query, [store_id]);

    return result.rows;
}

async findById(id: string, store_id: string): Promise<Supplier | null> {
    const query = `
        SELECT *
        FROM suppliers
        WHERE id = $1
         AND store_id = $2
         AND is_active = true;
    `;

    const result = await pool.query(query, [id, store_id]);

    return result.rows[0] || null;
}

async update(
    id: string,
    data: UpdateSupplierData,
    store_id: string
): Promise<Supplier | null> {

    const query = `
        UPDATE suppliers
        SET
            name = COALESCE($1, name),
            contact_name = COALESCE($2, contact_name),
            email = COALESCE($3, email),
            phone = COALESCE($4, phone),
            address = COALESCE($5, address),
            lead_time_days = COALESCE($6, lead_time_days),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $7
         AND store_id = $8
         AND is_active = true
        RETURNING *;
    `;

    const values = [
        data.name ?? null,
        data.contact_name ?? null,
        data.email ?? null,
        data.phone ?? null,
        data.address ?? null,
        data.lead_time_days ?? null,
        id,
        store_id,
    ];

    const result = await pool.query(query, values);

    return result.rows[0] || null;
}

async softDelete(id: string, store_id: string): Promise<Supplier | null> {
    const query = `
        UPDATE suppliers
        SET
            is_active = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
          AND store_id = $2
          AND is_active = true
        RETURNING *;
    `;

    const result = await pool.query(query, [id, store_id]);

    return result.rows[0] || null;
}

async existsByName(
    store_id: string,
    name: string
): Promise<boolean> {

    const query = `
        SELECT 1
        FROM suppliers
        WHERE store_id = $1
           AND LOWER(name) = LOWER($2)
           AND is_active = true;
    `;

    const result = await pool.query(query, [store_id, name]);

    return (result.rowCount ?? 0) > 0;
}

}

export default new SupplierRepository();