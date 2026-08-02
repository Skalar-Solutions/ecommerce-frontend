import { createBrowserRouter } from "react-router-dom";

import Home from "../pages/Home/Home";
import SearchResults from "../pages/SearchResults/SearchResults";
import ProductDetail from "../pages/ProductDetail/ProductDetail";
import Cart from "../pages/Cart/Cart";
import Login from "../pages/Login/Login";
import Checkout from "../pages/Checkout/Checkout";
import OrderConfirmation from "../pages/OrderConfirmation/OrderConfirmation";
import CustomerLayout from "../layouts/CustomerLayout";
import AdminLayout from "../layouts/AdminLayout";
import AdminDashboard from "../pages/Admin/Dashboard/AdminDashboard";
import AdminProducts from "../pages/Admin/Products/AdminProducts";
import AdminProductForm from "../pages/Admin/Products/AdminProductForm";
import AdminOrders from "../pages/Admin/Orders/AdminOrders";
import RequireOwner from "../components/RequireOwner";
import AdminOrderDetail from "../pages/Admin/Orders/AdminOrderDetail";

const router = createBrowserRouter([
  {
    element: <CustomerLayout />,
    children: [
      { path: "/", element: <Home /> },
      { path: "/search", element: <SearchResults /> },
      { path: "/product/:id", element: <ProductDetail /> },
      { path: "/cart", element: <Cart /> },
      { path: "/login", element: <Login /> },
      { path: "/checkout", element: <Checkout /> },
      { path: "/order-confirmation/:order_id", element: <OrderConfirmation /> },
    ],
  },
  {
    path: "/admin",
    element: (
      <RequireOwner>
        <AdminLayout />
      </RequireOwner>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "products", element: <AdminProducts /> },
      { path: "products/new", element: <AdminProductForm /> },
      { path: "products/:id/edit", element: <AdminProductForm /> },
      { path: "orders", element: <AdminOrders /> },
      { path: "orders/:order_id", element: <AdminOrderDetail /> },
    ],
  },
]);

export default router;