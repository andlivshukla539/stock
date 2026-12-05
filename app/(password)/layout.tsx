import AuthShell from "@/components/AuthShell";

/**
 * Password recovery stays reachable while signed in: someone who follows a
 * reset link in the same browser usually still has a session, and the old
 * redirect sent them to the dashboard instead of the form.
 */
const Layout = ({ children }: { children: React.ReactNode }) => <AuthShell>{children}</AuthShell>;

export default Layout;
