
import { Routes, Route } from "react-router-dom";

import Sidebar from "./components/SideBar.jsx";
import Header from "./components/Header.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import Categories from "./pages/Categories.jsx";
import Suppliers from "./pages/Suppliers.jsx";
import Sales from "./pages/Sales.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";

import { useProducts } from "./context/productContext.jsx";
import "./App.css";

function App() {
  const { loading, error } = useProducts();

  return (
    <div className="app-container">
      <Sidebar />

      <div className="main-content">
        <Header />

        {error && <p className="notice error">Could not load data: {error}</p>}
        {loading ? (
          <p className="notice">Loading inventory. The server can take a minute to wake up</p>
        ) : (
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
        )}
      </div>
    </div>
  );
}

export default App;
