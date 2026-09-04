import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface DashboardHeaderProps {
    userName: string;
}

function DashboardHeader({
    userName
}: DashboardHeaderProps) {
    const { t } = useTranslation();


    return (
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold">
                    {t("dashboard.title")}
                </h1>
                <p className="text-gray-500 mt-1">
                    {t("dashboard.welcomeBack")}, {userName}
                </p>
            </div>
            
            <Link 
                to="/forecast" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors"
            >
                {t("dashboard.generateForecast")}
            </Link>
        </div>
    );
}

export default DashboardHeader;
