import AppError from "../utils/AppError";
import teamRepository, { TeamMember } from "../repositories/team.repository";
import roleRepository from "../repositories/role.repository";

class TeamService {
    async getTeamMembers(store_id: string): Promise<TeamMember[]> {
        return await teamRepository.findTeamMembers(store_id);
    }

    async addTeamMember(
        email: string,
        role_name: string,
        store_id: string,
        current_user_id: string
    ): Promise<any> {
        if (!email || !role_name) {
            throw new AppError("Email and role are required", 400);
        }

        const normalizedRoleName = role_name.charAt(0).toUpperCase() + role_name.slice(1).toLowerCase();

        if (normalizedRoleName === "Owner") {
            throw new AppError("Cannot add another Owner through team management", 400);
        }

        if (normalizedRoleName !== "Manager" && normalizedRoleName !== "Employee") {
            throw new AppError("Role must be Manager or Employee", 400);
        }

        const role = await roleRepository.findByName(normalizedRoleName);
        if (!role) {
            throw new AppError("Invalid role", 400);
        }

        const existingUser = await teamRepository.findUserByEmail(email);

        if (existingUser) {
            // User exists in PostgreSQL
            if (existingUser.store_id && existingUser.store_id !== store_id) {
                throw new AppError("User already belongs to another store.", 403);
            }

            // Update user to belong to this store
            await teamRepository.updateUserRoleAndStore(existingUser.id, role.id, store_id);
            return {
                message: "Team member added successfully (User updated).",
                type: "USER_UPDATED"
            };
        } else {
            // User does not exist, create an invitation
            const invitation = await teamRepository.createInvitation(store_id, email, role.id, current_user_id);
            return {
                message: "Invitation created successfully.",
                type: "INVITATION_CREATED",
                invitation
            };
        }
    }

    async updateTeamMember(
        user_id: string,
        role_name: string,
        store_id: string
    ): Promise<any> {
        const targetUser = await teamRepository.findUserById(user_id);

        if (!targetUser) {
            throw new AppError("Team member not found.", 404);
        }

        if (targetUser.store_id !== store_id) {
            throw new AppError("Cannot modify another store's user.", 403);
        }

        const targetRole = await roleRepository.findById(targetUser.role_id as string);
        if (targetRole?.name?.toUpperCase() === "OWNER") {
            throw new AppError("Cannot modify the role of an Owner.", 403);
        }

        const normalizedRoleName = role_name.charAt(0).toUpperCase() + role_name.slice(1).toLowerCase();
        if (normalizedRoleName === "Owner") {
            throw new AppError("Cannot change role to Owner.", 400);
        }

        const newRole = await roleRepository.findByName(normalizedRoleName);
        if (!newRole) {
            throw new AppError("Invalid role", 400);
        }

        await teamRepository.updateUserRole(user_id, newRole.id);
        
        return { message: "Team member updated successfully." };
    }

    async removeTeamMember(user_id: string, store_id: string, current_user_id: string): Promise<any> {
        if (user_id === current_user_id) {
            throw new AppError("Cannot remove yourself.", 400);
        }

        const targetUser = await teamRepository.findUserById(user_id);

        if (!targetUser) {
            // Check if it's a pending invitation and cancel it
            const removed = await teamRepository.cancelInvitation(user_id, store_id);
            if (removed) {
                return { message: "Invitation cancelled successfully." };
            }
            throw new AppError("Team member or invitation not found.", 404);
        }

        if (targetUser.store_id !== store_id) {
            throw new AppError("Cannot modify another store's user.", 403);
        }

        const targetRole = await roleRepository.findById(targetUser.role_id as string);
        if (targetRole?.name?.toUpperCase() === "OWNER") {
            throw new AppError("Cannot remove an Owner.", 403);
        }

        await teamRepository.removeUserFromStore(user_id, store_id);

        return { message: "Team member removed successfully." };
    }
}

export default new TeamService();
