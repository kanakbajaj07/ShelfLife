import AppError from "../utils/AppError";

import userRepository
    from "../repositories/user.repository";

import storeRepository
    from "../repositories/store.repository";

import roleRepository
    from "../repositories/role.repository";

import teamRepository
    from "../repositories/team.repository";

import { User }
    from "../models/user.model";


class UserService {


    // Get current user
    async getUserByFirebaseUid(
        firebase_uid: string
    ): Promise<User> {

        const user =
            await userRepository.findByFirebaseUid(
                firebase_uid
            );

        if (!user) {

            throw new AppError(
                "User not found",
                404
            );

        }

        if (user.role_id) {
            const role = await roleRepository.findById(user.role_id);
            if (role) {
                user.role_name = role.name;
            }
        }

        return user;
    }



    // Create or sync Firebase user
    // Create or sync Firebase user
    async syncUser(
        firebase_uid: string,
        email: string,
        display_name: string,
        store_name: string
    ): Promise<User> {

        if (!firebase_uid) {

            throw new AppError(
                "Firebase UID is required",
                400
            );

        }


        if (!email) {

            throw new AppError(
                "Email is required",
                400
            );

        }


        if (!store_name || store_name.trim() === "") {

            throw new AppError(
                "Store name is required",
                400
            );

        }


        // Check if user already exists
        const existingUser =
            await userRepository.findByFirebaseUid(
                firebase_uid
            );


        if (existingUser) {

            return existingUser;

        }


        // Check for pending invitation
        const invitation = await teamRepository.findPendingInvitationByEmail(email);

        if (invitation) {
            // Create User from invitation
            const user = await userRepository.create(
                firebase_uid,
                email,
                display_name,
                invitation.store_id,
                invitation.role_id
            );

            // Mark invitation as accepted
            await teamRepository.updateInvitationStatus(invitation.id, 'ACCEPTED');

            return user;
        }

        // Find Owner role
        const ownerRole =
            await roleRepository.findByName(
                "Owner"
            );


        if (!ownerRole) {

            throw new AppError(
                "Owner role not found",
                500
            );

        }


        // Create Store
        const store =
            await storeRepository.create(
                store_name
            );


        // Create User
        const user =
            await userRepository.create(

                firebase_uid,

                email,

                display_name,

                store.id,

                ownerRole.id

            );


        return user;

    }

}


export default new UserService();