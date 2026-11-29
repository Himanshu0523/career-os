
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";

export default function PublicRoute() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
            <p>Loading CareerOS...</p>
        </main>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}
