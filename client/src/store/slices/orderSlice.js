import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";

export const fetchMyOrders = createAsyncThunk("order/fetchMyOrders", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/order/orders/me");
    return response.data.orders;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch orders");
  }
});

export const placeNewOrder = createAsyncThunk("order/placeNewOrder", async (orderData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/order/new", orderData);
    toast.success("Order placed successfully!");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to place order");
    return rejectWithValue(error.response?.data?.message || "Failed to place order");
  }
});

const orderSlice = createSlice({
  name: "order",
  initialState: {
    myOrders: [],
    fetchingOrders: false,
    placingOrder: false,
    finalPrice: null,
    orderStep: 1,
    paymentIntent: "",
  },
  reducers: {
    setOrderStep: (state, action) => {
      state.orderStep = action.payload;
    },
    setPaymentIntent: (state, action) => {
      state.paymentIntent = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchMyOrders
      .addCase(fetchMyOrders.pending, (state) => { state.fetchingOrders = true; })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.fetchingOrders = false;
        state.myOrders = action.payload || [];
      })
      .addCase(fetchMyOrders.rejected, (state) => { state.fetchingOrders = false; })
      // placeNewOrder
      .addCase(placeNewOrder.pending, (state) => { state.placingOrder = true; })
      .addCase(placeNewOrder.fulfilled, (state) => {
        state.placingOrder = false;
        state.orderStep = 1;
      })
      .addCase(placeNewOrder.rejected, (state) => { state.placingOrder = false; });
  },
});

export default orderSlice.reducer;
export const { setOrderStep, setPaymentIntent } = orderSlice.actions;
