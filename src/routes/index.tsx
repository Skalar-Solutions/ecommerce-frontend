import { createBrowserRouter } from "react-router-dom";

import Home from "../pages/Home/Home";
import ProductDetail from "../pages/ProductDetail/ProductDetail";
import Cart from "../pages/Cart/Cart";
import Login from "../pages/Login/Login";
import Checkout from "../pages/Checkout/Checkout";
import OrderConfirmation from "../pages/OrderConfirmation/OrderConfirmation";
import CustomerLayout from "../layouts/CustomerLayout";
import AdminLayout from "../layouts/AdminLayout";
import AdminProducts from "../pages/Admin/Products/AdminProducts";
import AdminOrders from "../pages/Admin/Orders/AdminOrders";
import RequireOwner from "../components/RequireOwner";
import AdminOrderDetail from "../pages/Admin/Orders/AdminOrderDetail";

const router = createBrowserRouter([
  {
    element: <CustomerLayout />,
    children: [
      { path: "/", element: <Home /> },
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
      { path: "products", element: <AdminProducts /> },
      { path: "orders", element: <AdminOrders /> },
      { path: "orders/:order_id", element: <AdminOrderDetail /> },
    ],
  },
]);

export default router;