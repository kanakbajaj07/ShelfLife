import { useState, useEffect } from "react";
import type { TeamMember } from "../api/teamApi";
import teamApi from "../api/teamApi";
import { useTranslation } from "react-i18next";

function TeamManagement() {
    const { t } = useTranslation();
    const [team, setTeam] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("Employee");
    const [modalError, setModalError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchTeam();
    }, []);

    const fetchTeam = async () => {
        try {
            setLoading(true);
            const res = await teamApi.getTeamMembers();
            setTeam(res.data);
            setError("");
        } catch (err: any) {
            setError(err?.response?.data?.message || "Failed to load team members");
        } finally {
            setLoading(false);
        }
    };

    const openAddModal = () => {
        setIsEditMode(false);
        setSelectedUserId(null);
        setEmail("");
        setRole("Employee");
        setModalError("");
        setIsModalOpen(true);
    };

    const openEditModal = (member: TeamMember) => {
        setIsEditMode(true);
        setSelectedUserId(member.id);
        setEmail(member.email);
        setRole(member.role_name);
        setModalError("");
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setModalError("");

        try {
            if (isEditMode && selectedUserId) {
                await teamApi.updateTeamMember(selectedUserId, { role });
            } else {
                await teamApi.addTeamMember({ email, role });
            }
            await fetchTeam();
            closeModal();
        } catch (err: any) {
            setModalError(err?.response?.data?.message || "Operation failed");
        } finally {
            setSaving(false);
        }
    };

    const handleRemove = async (id: string, name: string) => {
        if (!window.confirm(`${t("team.confirmRemoveText", "Are you sure you want to remove ")}${name}?`)) return;

        try {
            await teamApi.removeTeamMember(id);
            await fetchTeam();
        } catch (err: any) {
            setError(err?.response?.data?.message || "Failed to remove member");
        }
    };

    if (loading) {
        return <div className="p-6">{t("team.loadingTeam", "Loading team members...")}</div>;
    }

    return (
        <div className="space-y-6 p-6 max-w-6xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-semibold">{t("team.teamManagementTitle", "Team Management")}</h1>
                    <p className="text-gray-500 mt-1">
                        {t("team.teamManagementDesc", "Manage the employees and managers working in your store.")}
                    </p>
                </div>
                <button
                    onClick={openAddModal}
                    className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
                >
                    {t("team.addTeamMemberBtn", "+ Add Team Member")}
                </button>
            </div>

            {error && (
                <div className="bg-red-100 text-red-700 p-3 rounded">
                    {error}
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {t("team.nameLabel", "Name")}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {t("team.emailLabel", "Email")}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {t("team.roleLabel", "Role")}
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {t("team.statusLabel", "Status")}
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {t("team.actionsLabel", "Actions")}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {team.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                                    {t("team.noTeamMembers", "No team members found.")}
                                </td>
                            </tr>
                        ) : (
                            team.map((member) => (
                                <tr key={member.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {member.display_name}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-500">
                                            {member.email}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            member.role_name === 'Owner' ? 'bg-purple-100 text-purple-800' :
                                            member.role_name === 'Manager' ? 'bg-blue-100 text-blue-800' :
                                            'bg-green-100 text-green-800'
                                        }`}>
                                            {member.role_name}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {member.status === 'PENDING' ? (
                                            <span className="text-orange-500 font-medium">{t("team.pendingInvite", "Pending Invite")}</span>
                                        ) : member.is_active ? t("team.active", "Active") : t("team.inactive", "Inactive")}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        {member.role_name !== 'Owner' && (
                                            <>
                                                {member.status !== 'PENDING' && (
                                                    <button
                                                        onClick={() => openEditModal(member)}
                                                        className="text-blue-600 hover:text-blue-900 mr-4"
                                                    >
                                                        {t("team.editBtn", "Edit")}
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleRemove(member.id, member.status === 'PENDING' ? member.email : member.display_name)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    {member.status === 'PENDING' ? t("team.cancelInviteBtn", "Cancel Invite") : t("team.removeBtn", "Remove")}
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg w-full max-w-md p-6">
                        <h2 className="text-xl font-bold mb-4">
                            {isEditMode ? t("team.editTeamMemberModalTitle", "Edit Team Member") : t("team.addTeamMemberModalTitle", "Add Team Member")}
                        </h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">{t("team.emailLabel", "Email")}</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={isEditMode}
                                    className="w-full border rounded px-3 py-2 disabled:bg-gray-100"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">{t("team.roleLabel", "Role")}</label>
                                <select
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    className="w-full border rounded px-3 py-2"
                                    required
                                >
                                    <option value="Manager">Manager</option>
                                    <option value="Employee">Employee</option>
                                </select>
                            </div>

                            {modalError && (
                                <p className="text-red-600 text-sm">{modalError}</p>
                            )}

                            <div className="flex justify-end space-x-3 mt-6">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 border rounded hover:bg-gray-50"
                                >
                                    {t("team.cancelBtn", "Cancel")}
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:opacity-50"
                                >
                                    {saving ? t("team.saving", "Saving...") : (isEditMode ? t("team.updateBtn", "Update") : t("team.addBtn", "Add"))}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default TeamManagement;
