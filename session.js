(() => {
    "use strict";

    const SESSION_KEY = "safesession";
    const SESSION_DURATION = 15 * 60 * 1000;
    let expiryTimer = null;

    function readSession() {
        try {
            const raw = sessionStorage.getItem(SESSION_KEY);
            if (!raw) return null;

            const session = JSON.parse(raw);

            if (!session || typeof session.id !== "string" ||
                typeof session.user !== "string" ||
                typeof session.expiresAt !== "number") {
                endSession();
                return null;
            }

            if (Date.now() >= session.expiresAt) {
                endSession();
                return null;
            }

            return session;
        } catch {
            endSession();
            return null;
        }
    }

    function createSession(user) {
        endSession();

        const session = {
            id: (window.crypto && crypto.randomUUID)
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            user: String(user),
            createdAt: Date.now(),
            expiresAt: Date.now() + SESSION_DURATION
        };

        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        sessionStorage.setItem("user", session.user);

        scheduleExpiry(session.expiresAt);
        return session;
    }

    function endSession() {
        if (expiryTimer) {
            clearTimeout(expiryTimer);
            expiryTimer = null;
        }

        sessionStorage.removeItem(SESSION_KEY);
        sessionStorage.removeItem("user");
    }

    function scheduleExpiry(expiresAt) {
        if (expiryTimer) clearTimeout(expiryTimer);

        expiryTimer = setTimeout(() => {
            const current = readSession();

            if (!current || Date.now() >= expiresAt) {
                endSession();
                window.location.replace("login.html?expired=1");
            }
        }, Math.max(0, expiresAt - Date.now()));
    }

    function getValidSession() {
        const session = readSession();

        if (session) {
            scheduleExpiry(session.expiresAt);
        }

        return session;
    }

    function requireSession() {
        const session = getValidSession();

        if (!session) {
            window.location.replace("login.html");
            return null;
        }

        return session;
    }

    function logout() {
        endSession();
        window.location.replace("login.html?logout=1");
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    window.SafeSession = {
        createSession,
        getValidSession,
        requireSession,
        logout,
        endSession,
        escapeHTML,
        duration: SESSION_DURATION
    };
})();