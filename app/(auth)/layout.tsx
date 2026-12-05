import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { getCurrentUser } from "@/lib/server/session";

/** Sign-in / sign-up: bounce already-signed-in visitors to the dashboard. */
const Layout = async ({ children }: { children: React.ReactNode }) => {
    const user = await getCurrentUser();

    if (user) redirect('/');

    return <AuthShell>{children}</AuthShell>;
};

export default Layout;
