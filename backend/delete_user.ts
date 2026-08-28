import { getAuth } from "firebase-admin/auth";
import app from "./src/config/firebase";
import pool from "./src/database/connection";

async function deleteAllRahul() {
    try {
        const auth = getAuth(app);
        let pageToken;
        
        // Find all Firebase users
        const emailsToDelete: string[] = [];
        do {
            const result = await auth.listUsers(1000, pageToken);
            result.users.forEach(user => {
                if (user.email && user.email.toLowerCase().includes('rahul')) {
                    emailsToDelete.push(user.email);
                }
            });
            pageToken = result.pageToken;
        } while (pageToken);

        console.log(`Found ${emailsToDelete.length} Firebase users to delete:`, emailsToDelete);

        for (const email of emailsToDelete) {
            try {
                const user = await auth.getUserByEmail(email);
                await auth.deleteUser(user.uid);
                console.log(`Deleted Firebase user: ${email}`);
            } catch (e: any) {
                console.log(`Failed to delete Firebase user ${email}: ${e.message}`);
            }
        }

        // Delete from Postgres
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            
            const res1 = await client.query('DELETE FROM team_invitations WHERE email ILIKE $1 RETURNING email', ['%rahul%']);
            console.log(`Deleted team invitations for: ${res1.rows.map(r => r.email).join(', ')}`);

            const res2 = await client.query('DELETE FROM users WHERE email ILIKE $1 RETURNING email', ['%rahul%']);
            console.log(`Deleted Postgres users for: ${res2.rows.map(r => r.email).join(', ')}`);
            
            await client.query('COMMIT');
        } catch (e) {
            await client.query('ROLLBACK');
            throw e;
        } finally {
            client.release();
        }

    } catch (error) {
        console.error(`Error in deleteAllRahul:`, error);
    } finally {
        process.exit(0);
    }
}

deleteAllRahul();
