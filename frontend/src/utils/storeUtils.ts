export const isStoreComplete = (store: any): boolean => {
    if (!store) return false;
    
    return Boolean(
        store.name &&
        store.store_type &&
        store.address &&
        store.city &&
        store.country &&
        store.timezone &&
        store.currency
    );
};
