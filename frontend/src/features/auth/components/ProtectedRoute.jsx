
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/useAuth";

export default function ProtectedRoute() {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
            <p>Loading your CareerOS account...</p>
        </main>
        );
    }

    if (!isAuthenticated) {
        return (
        <Navigate
            to="/login"
            replace
            state={{ from: location }}
        />
        );
    }

    return <Outlet />;
}
