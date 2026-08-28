export interface Store {
    id: string;

    name: string;

    store_type: string | null;

    address: string | null;

    city: string | null;

    country: string | null;

    timezone: string | null;

    currency: string;

    is_active: boolean;

    created_at: Date;

    updated_at: Date;
}