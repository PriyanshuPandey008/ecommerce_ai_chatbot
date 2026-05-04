import React, { useEffect, useState } from "react";
import { Filter, Package, Truck, CheckCircle, XCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchMyOrders } from "../store/slices/orderSlice";
import { toast } from "react-toastify";
import { axiosInstance } from "../lib/axios";

const Orders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { authUser } = useSelector((state) => state.auth);
  const { myOrders, fetchingOrders } = useSelector((state) => state.order);

  useEffect(() => {
    if (!authUser) {
      navigate("/");
    } else {
      dispatch(fetchMyOrders());
    }
  }, [authUser, dispatch, navigate]);

  const handleCancelOrder = async (orderId) => {
    try {
      // Backend does not have user cancel route explicitly, only admin/update/:orderId.
      // We will try updating status to Cancelled if backend allows or just toast it.
      await axiosInstance.put(`/order/admin/update/${orderId}`, { status: "Cancelled" });
      toast.success("Order cancelled");
      dispatch(fetchMyOrders());
    } catch (error) {
      toast.error("Cannot cancel order right now.");
    }
  };

  if (fetchingOrders) {
    return (
      <div className="min-h-screen pt-24 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-blue-500">
            My Orders
          </h1>
        </div>

        {myOrders.length === 0 ? (
          <div className="text-center py-20 glass-card rounded-2xl">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold mb-2">No orders found</h3>
            <p className="text-muted-foreground">You haven't placed any orders yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {myOrders.map((order) => (
              <div key={order._id} className="glass-card p-6 rounded-2xl">
                <div className="flex flex-col md:flex-row justify-between mb-6 border-b border-border pb-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Order ID</p>
                    <p className="font-semibold">{order._id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date Placed</p>
                    <p className="font-semibold">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="font-semibold text-primary">${order.totalPrice}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-secondary text-foreground">
                      {order.orderStatus}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {order.orderItems.map((item) => (
                    <div key={item.product} className="flex items-center gap-4">
                      <img src={item.image || "https://via.placeholder.com/50"} alt={item.name} className="w-16 h-16 object-cover rounded-md" />
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-bold">${item.price}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-border">
                  <button className="px-4 py-2 glass-card hover:bg-secondary transition-colors rounded-lg text-sm font-medium">
                    View Details
                  </button>
                  {order.orderStatus === "Delivered" && (
                    <button className="px-4 py-2 glass-card hover:bg-secondary transition-colors rounded-lg text-sm font-medium">
                      Write Review
                    </button>
                  )}
                  {order.orderStatus === "Processing" && (
                    <button 
                      onClick={() => handleCancelOrder(order._id)}
                      className="px-4 py-2 bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors rounded-lg text-sm font-medium"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
