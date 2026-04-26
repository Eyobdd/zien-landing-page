export default function OnboardingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div style={{
            minHeight: "100dvh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "var(--color-bg)",
            overflowY: "auto",
            WebkitOverflowScrolling: "touch",
        }}>
            <div style={{
                width: "100%",
                maxWidth: "480px",
                padding: "0 24px",
                minHeight: "100dvh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
            }}>
                {children}
            </div>
        </div>
    );
}
