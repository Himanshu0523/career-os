
import { useEffect, useState } from "react";
import {
  checkBackendHealth,
  checkDatabaseHealth,
} from "../../services/healthService";

export default function BackendStatus() {
    const [status, setStatus] = useState({
        backend: "checking",
        database: "checking",
    });

    useEffect(() => {
        async function checkServices() {
        try {
            await checkBackendHealth();
            setStatus((previous) => ({
            ...previous,
            backend: "connected",
            }));
        } catch {
            setStatus((previous) => ({
            ...previous,
            backend: "disconnected",
            }));
        }

        try {
            await checkDatabaseHealth();
            setStatus((previous) => ({
            ...previous,
            database: "connected",
            }));
        } catch {
            setStatus((previous) => ({
            ...previous,
            database: "disconnected",
            }));
        }
        }

        checkServices();
    }, []);

    return (
        <section>
        <h2>CareerOS System Status</h2>

        <p>Backend: {status.backend}</p>
        <p>Database: {status.database}</p>
        </section>
    );
}
