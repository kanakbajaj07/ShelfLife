import apiClient from "./apiClient";

export interface TeamMember {
    id: string;
    email: string;
    display_name: string;
    role_name: string;
    is_active: boolean;
    status?: string;
}

export const teamApi = {
    getTeamMembers: async () => {
        const response = await apiClient.get("/team");
        return response.data;
    },

    addTeamMember: async (data: { email: string; role: string }) => {
        const response = await apiClient.post("/team", data);
        return response.data;
    },

    updateTeamMember: async (id: string, data: { role: string }) => {
        const response = await apiClient.put(`/team/${id}`, data);
        return response.data;
    },

    removeTeamMember: async (id: string) => {
        const response = await apiClient.delete(`/team/${id}`);
        return response.data;
    },
};

export default teamApi;
