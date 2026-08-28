export type ExpiryStatus =
    | "EXPIRED"
    | "EXPIRING_SOON"
    | "FRESH";


export const getDaysRemaining = (
    expiryDate: string
): number => {

    const today = new Date();
    const expiry = new Date(expiryDate);

    // Remove time from both dates
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);

    const difference =
        expiry.getTime() -
        today.getTime();

    return Math.ceil(
        difference /
        (1000 * 60 * 60 * 24)
    );
};


export const getExpiryStatus = (
    expiryDate: string
): ExpiryStatus => {

    const daysRemaining =
        getDaysRemaining(expiryDate);


    // Already expired
    if (daysRemaining < 0) {

        return "EXPIRED";

    }


    // Expiring within 7 days
    if (daysRemaining <= 7) {

        return "EXPIRING_SOON";

    }


    // More than 7 days remaining
    return "FRESH";

};