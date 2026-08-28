export interface ExpiringProduct {

    product_id: string;

    product_name: string;

    batch_id: string;

    batch_number: string;

    remaining_quantity: number;

    expiry_date: Date;

}