import { Component, type ErrorInfo, type ReactNode } from "react";

export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
    state = { error: null as Error | null };

    static getDerivedStateFromError(error: Error) {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error("Portfolio crashed:", error, info.componentStack);
    }

    render() {
        if (!this.state.error) return this.props.children;
        return (
            <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#05060a", color: "#eef0f5", fontFamily: "system-ui, sans-serif", padding: 24, textAlign: "center" }}>
                <div>
                    <p style={{ fontSize: 20, marginBottom: 12 }}>Something broke while loading the page.</p>
                    <button onClick={() => window.location.reload()} style={{ padding: "10px 20px", borderRadius: 999, border: "1px solid #fff3", background: "transparent", color: "inherit", cursor: "pointer" }}>
                        Reload
                    </button>
                </div>
            </div>
        );
    }
}
