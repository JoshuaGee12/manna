import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Reports from "./pages/Reports";
import MainLayout from "./layouts/MainLayout";
import Categories from "./pages/Categories";
import Incharges from "./pages/Incharges";
import Budgets from "./pages/Budgets";
import Loans from "./pages/Loans";
import Trash from "./pages/Trash";
import Accounts from "./pages/Accounts";
import Activity from "./pages/Activity";
import { LOADING, OFFLINE, SIGNED_OUT, useSession } from "./lib/session";
import { useTheme } from "./lib/useTheme";

function App() {
  const [theme, toggleTheme] = useTheme();
  const { status, email, name, role, retry, signIn, signOut } = useSession();

  // The server checks the role too. This only hides what would be refused.
  const isAdmin = role === "admin";
  const canEdit = isAdmin || role === "editor";

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error(error);
      toast.error("Could not sign out. Please try again.");
    }
  };

  if (status === LOADING) return null;
  if (status === SIGNED_OUT) return <Login onSignIn={signIn} />;
  if (status === OFFLINE) {
    return (
      <main className="min-h-screen grid place-content-center justify-items-center gap-4 px-4 text-center">
        <p>Can&apos;t reach the server. Is the backend running?</p>
        <button type="button" onClick={retry} className="btn btn-primary">
          Try again
        </button>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <MainLayout
        theme={theme}
        onToggleTheme={toggleTheme}
        email={email}
        name={name}
        isAdmin={isAdmin}
        onSignOut={handleSignOut}
      >
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard name={name} canEdit={canEdit} />} />
          <Route path="/transactions" element={<Transactions canEdit={canEdit} isAdmin={isAdmin} />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/categories" element={<Categories canEdit={canEdit} />} />
          <Route path="/incharges" element={<Incharges canEdit={canEdit} />} />
          <Route path="/loans" element={<Loans canEdit={canEdit} isAdmin={isAdmin} />} />
          <Route path="/budgets" element={<Budgets canEdit={canEdit} />} />
          {isAdmin && (
            <>
              <Route path="/accounts" element={<Accounts email={email} />} />
              <Route path="/activity" element={<Activity />} />
              <Route path="/trash" element={<Trash />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </MainLayout>

      <ToastContainer position="top-right" autoClose={3000} theme={theme} />
    </BrowserRouter>
  );
}

export default App;