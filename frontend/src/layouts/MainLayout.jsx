import { Link } from "react-router-dom";

function MainLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <div className="w-64 bg-blue-900 text-white p-6">
        <h1 className="text-3xl font-bold mb-10">Manna</h1>

        <ul className="space-y-4">
          <li>
            <Link to="/dashboard" className="hover:text-blue-200">
              Dashboard
            </Link>
          </li>

          <li>
            <Link to="/transactions" className="hover:text-blue-200">
              Transactions
            </Link>
          </li>

          <li className="text-blue-300">
            <Link to="/reports" className="hover:text-blue-200">
              Reports
            </Link>
          </li>
          <li className="text-blue-300">
            <Link to="/categories" className="hover:text-blue-200">
              Categories
            </Link>
          </li>
          <li className="text-blue-300">
            <Link to="/users" className="hover:text-blue-200">
              Users
            </Link>
          </li>
          <li>
            <Link to="/incharges" className="hover:text-blue-200">
              Incharges
            </Link>
          </li>
        </ul>
      </div>

      <div className="flex-1 p-6">{children}</div>
    </div>
  );
}

export default MainLayout;
