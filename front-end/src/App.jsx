import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { ProductProvider } from "./context/productContext.jsx";
import { useAuth } from "./context/authContext.jsx";

import Sidebar from "./components/SideBar.jsx";
import Header from "./components/Header.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import Categories from "./pages/Categories.jsx";
import Suppliers from "./pages/Suppliers.jsx";
import Sales from "./pages/Sales.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import { useProducts } from "./context/productContext.jsx";
import "./App.css";

function InventoryShell() {
  const { loading, error } = useProducts();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Header user={user} onSignOut={handleSignOut} />
        {error && <p className="notice error">Could not load data: {error}</p>}
        {loading ? (
          <p className="notice">Loading inventory, the server can take a minute to wake up</p>
        ) : (
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </div>
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="auth-loading">Loading Stocky...</div>;

  if (!user) {
    return <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>;
  }

  return <ProductProvider><InventoryShell /></ProductProvider>;
}

export default App;
