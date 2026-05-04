import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";

export const fetchAllProducts = createAsyncThunk("product/fetchAll", async (queryString = "", { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/product${queryString}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch products");
  }
});

export const fetchSingleProduct = createAsyncThunk("product/fetchSingle", async (productId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/product/singleProduct/${productId}`);
    return response.data.product;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Failed to fetch product details");
  }
});

export const fetchAIFilteredProducts = createAsyncThunk("product/aiSearch", async (prompt, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/product/ai-search", { userPrompt: prompt });
    return response.data.products;
  } catch (error) {
    toast.error(error.response?.data?.message || "AI Search failed");
    return rejectWithValue(error.response?.data?.message || "AI Search failed");
  }
});

export const postProductReview = createAsyncThunk("product/postReview", async ({ productId, reviewData }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/product/post-new/review/${productId}`, reviewData);
    toast.success("Review posted successfully!");
    return response.data;
  } catch (error) {
    toast.error(error.response?.data?.message || "Failed to post review");
    return rejectWithValue(error.response?.data?.message || "Failed to post review");
  }
});

const productSlice = createSlice({
  name: "product",
  initialState: {
    loading: false,
    products: [],
    productDetails: {},
    totalProducts: 0,
    topRatedProducts: [],
    newProducts: [],
    aiSearching: false,
    isReviewDeleting: false,
    isPostingReview: false,
    productReviews: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetchAllProducts
      .addCase(fetchAllProducts.pending, (state) => { state.loading = true; })
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products || [];
        state.totalProducts = action.payload.totalProducts || 0;
        // Optionally map topRated and new products if backend returns them
        if (action.payload.topRatedProducts) state.topRatedProducts = action.payload.topRatedProducts;
        if (action.payload.newProducts) state.newProducts = action.payload.newProducts;
      })
      .addCase(fetchAllProducts.rejected, (state) => { state.loading = false; })
      // fetchSingleProduct
      .addCase(fetchSingleProduct.pending, (state) => { state.loading = true; })
      .addCase(fetchSingleProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.productDetails = action.payload;
        state.productReviews = action.payload.reviews || [];
      })
      .addCase(fetchSingleProduct.rejected, (state) => { state.loading = false; })
      // fetchAIFilteredProducts
      .addCase(fetchAIFilteredProducts.pending, (state) => { state.aiSearching = true; })
      .addCase(fetchAIFilteredProducts.fulfilled, (state, action) => {
        state.aiSearching = false;
        state.products = action.payload;
      })
      .addCase(fetchAIFilteredProducts.rejected, (state) => { state.aiSearching = false; })
      // postProductReview
      .addCase(postProductReview.pending, (state) => { state.isPostingReview = true; })
      .addCase(postProductReview.fulfilled, (state, action) => {
        state.isPostingReview = false;
        // The backend might return updated product or reviews array
        if (action.payload.reviews) state.productReviews = action.payload.reviews;
      })
      .addCase(postProductReview.rejected, (state) => { state.isPostingReview = false; });
  },
});

export default productSlice.reducer;
