export interface User {

    id: string;

    firebase_uid: string;

    email: string;

    display_name: string;

    phone?: string;

    avatar_url?: string;

    store_id?: string;

    role_id?: string;

    role_name?: string;

    is_active: boolean;

    created_at: string;

    updated_at: string;

}