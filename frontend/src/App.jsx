import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Reports from "./pages/Reports";
import MainLayout from "./layouts/MainLayout";
import Categories from "./pages/Categories";
import Incharges from "./pages/Incharges";
import { useTheme } from "./lib/useTheme";

function App() {
  const [theme, toggleTheme] = useTheme();

  return (
    <BrowserRouter>
      <MainLayout theme={theme} onToggleTheme={toggleTheme}>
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