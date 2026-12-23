
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from "react";

import {
  getProducts,
  createProduct,
  updateProduct as updateProductAPI,
  deleteProduct as deleteProductAPI
} from "../services/productService";

import {
  getCategories,
  createCategory,
  removeCategory
} from "../services/categoryService";

import {
  getSuppliers,
  createSupplier,
  updateSupplier as updateSupplierAPI,
  deleteSupplier as deleteSupplierAPI
} from "../services/supplierService";

import {
  getSales,
  createSale
} from "../services/saleService";

import { sortBySize } from "../sizes.js";

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  // STATES
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [sales, setSales] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FORMAT PRODUCT
  const formatProduct = (product) => ({
    ...product,
    category: product.category_name || "",
    supplierId: product.supplier_id ?? product.supplierId ?? null,
    // Sizes and total come from product_sizes on the server.
    sizes: sortBySize(
      (product.sizes || []).map((item) => ({
        size: item.size,
        stock: Number(item.stock)
      }))
    ),
    totalStock: Number(product.total_stock ?? product.totalStock ?? 0),
    price: Number(product.price)
  });

  // FORMAT SALE
  const formatSale = (sale) => ({
    ...sale,
    productId: Number(sale.product_id ?? sale.productId),
    productName: sale.product_name ?? sale.productName,
    sku: sale.product_sku ?? sale.sku ?? "",
    size: sale.size ?? null,
    unitPrice: Number(sale.unit_price ?? sale.unitPrice),
    quantity: Number(sale.quantity),
    total: Number(sale.total),
    date: sale.sale_date ?? sale.date
  });

  // GET PRODUCTS
  const fetchProducts = useCallback(async () => {
    try {
      setError("");

      const data = await getProducts();

      setProducts(data.map(formatProduct));
    } catch (err) {
      setError(err.message);
      console.error("Products error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // GET CATEGORIES
  const fetchCategories = useCallback(async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      console.error("Categories error:", err);
    }
  }, []);

  // GET SUPPLIERS
  const fetchSuppliers = useCallback(async () => {
    try {
      const data = await getSuppliers();
      setSuppliers(data);
    } catch (err) {
      console.error("Suppliers error:", err);
    }
  }, []);

  // GET SALES
  const fetchSales = useCallback(async () => {
    try {
      const data = await getSales();
      setSales(data.map(formatSale));
    } catch (err) {
      console.error("Sales error:", err);
    }
  }, []);

  // LOAD ALL DATA
  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchSuppliers();
    fetchSales();
  }, [
    fetchProducts,
    fetchCategories,
    fetchSuppliers,
    fetchSales
  ]);

  // ADD PRODUCT
  const addProduct = async (product) => {
    try {
      const data = await createProduct(product);

      setProducts((prev) => [
        ...prev,
        formatProduct(data)
      ]);

      await fetchCategories();

      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  // UPDATE PRODUCT
  const updateProduct = async (updatedProduct) => {
    try {
      const data = await updateProductAPI(
        updatedProduct.id,
        updatedProduct
      );

      setProducts((prev) =>
        prev.map((product) =>
          product.id === data.id
            ? formatProduct(data)
            : product
        )
      );

      await fetchCategories();

      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  // DELETE PRODUCT
  const deleteProduct = async (id) => {
    const hasSales = sales.some(
      (sale) => sale.productId === Number(id)
    );

    if (hasSales) {
      alert("Cannot delete a product with sales.");
      return false;
    }

    try {
      await deleteProductAPI(id);

      setProducts((prev) =>
        prev.filter((product) => product.id !== id)
      );

      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  // ADD CATEGORY
  const addCategory = async (categoryName) => {
    const name = categoryName.trim();

    if (!name) return false;

    try {
      await createCategory(name);
      await fetchCategories();

      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  // DELETE CATEGORY
  const deleteCategory = async (categoryId) => {
    const category = categories.find(
      (item) => item.id === Number(categoryId)
    );

    if (!category) return false;

    const isUsed = products.some(
      (product) => product.category === category.name
    );

    if (isUsed) return false;

    try {
      await removeCategory(category.id);
      await fetchCategories();

      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  // ADD SUPPLIER
  const addSupplier = async (supplier) => {
    try {
      const data = await createSupplier(supplier);

      setSuppliers((prev) => [
        ...prev,
        data
      ]);

      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  // UPDATE SUPPLIER
  const updateSupplier = async (updatedSupplier) => {
    try {
      const data = await updateSupplierAPI(
        updatedSupplier.id,
        updatedSupplier
      );

      setSuppliers((prev) =>
        prev.map((supplier) =>
          supplier.id === data.id ? data : supplier
        )
      );

      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  // DELETE SUPPLIER
  const deleteSupplier = async (id) => {
    const isUsed = products.some(
      (product) => Number(product.supplierId) === Number(id)
    );

    if (isUsed) {
      alert("Cannot delete a supplier linked to products.");
      return false;
    }

    try {
      await deleteSupplierAPI(id);

      setSuppliers((prev) =>
        prev.filter((supplier) => supplier.id !== Number(id))
      );

      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  // ADD SALE
  const addSale = async ({ productId, size, quantity }) => {
    try {
      const data = await createSale({
        productId: Number(productId),
        size,
        quantity: Number(quantity)
      });

      setSales((prev) => [
        ...data.sales.map(formatSale).reverse(),
        ...prev
      ]);

      // The server returns the updated sizes of the sold products.
      const updates = new Map(data.inventory.map((item) => [item.product_id, item]));
      setProducts((prev) =>
        prev.map((product) => {
          const update = updates.get(product.id);
          return update
            ? formatProduct({ ...product, sizes: update.sizes, total_stock: update.total_stock })
            : product;
        })
      );

      return {
        success: true,
        message: "Sale recorded successfully"
      };
    } catch (err) {
      return {
        success: false,
        message: err.message
      };
    }
  };

  // CONTEXT VALUE
  const value = {
    products,
    categories,
    suppliers,
    sales,
    loading,
    error,

    fetchProducts,
    fetchCategories,
    fetchSuppliers,
    fetchSales,

    addProduct,
    updateProduct,
    deleteProduct,

    addCategory,
    deleteCategory,

    addSupplier,
    updateSupplier,
    deleteSupplier,

    addSale
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

// CUSTOM HOOK
export function useProducts() {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error(
      "useProducts must be used inside ProductProvider"
    );
  }

  return context;
}
