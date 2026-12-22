import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Reports from "./pages/Reports";
import MainLayout from "./layouts/MainLayout";
import Categories from "./pages/Categories";
import Incharges from "./pages/Incharges";
import { LOADING, OFFLINE, SIGNED_OUT, useSession } from "./lib/session";
import { useTheme } from "./lib/useTheme";

function App() {
  const [theme, toggleTheme] = useTheme();
  const { status, email, retry, signIn, signOut } = useSession();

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
        onSignOut={handleSignOut}
      >
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/incharges" element={<Incharges />} />
        </Routes>
      </MainLayout>

      <ToastContainer position="top-right" autoClose={3000} theme={theme} />
    </BrowserRouter>
  );
}

export default App;