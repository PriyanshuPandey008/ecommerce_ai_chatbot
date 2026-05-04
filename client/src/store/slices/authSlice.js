import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";

export const checkAuth = createAsyncThunk("auth/checkAuth", async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get("/auth/getuser");
    return response.data.user;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || "Not authenticated");
  }
});

export const login = createAsyncThunk("auth/login", async (userData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/auth/login", userData);
    toast.success("Logged in successfully!");
    return response.data.user;
  } catch (error) {
    toast.error(error.response?.data?.message || "Login failed");
    return rejectWithValue(error.response?.data?.message || "Login failed");
  }
});

export const register = createAsyncThunk("auth/register", async (userData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post("/auth/register", userData);
    toast.success("Registration successful!");
    return response.data.user;
  } catch (error) {
    toast.error(error.response?.data?.message || "Registration failed");
    return rejectWithValue(error.response?.data?.message || "Registration failed");
  }
});

export const logout = createAsyncThunk("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await axiosInstance.get("/auth/logout");
    toast.success("Logged out successfully");
    return null;
  } catch (error) {
    toast.error("Logout failed");
    return rejectWithValue(error.response?.data?.message || "Logout failed");
  }
});

export const updateProfile = createAsyncThunk("auth/updateProfile", async (userData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put("/auth/profile/update", userData);
    toast.success("Profile updated!");
    return response.data.user;
  } catch (error) {
    toast.error(error.response?.data?.message || "Profile update failed");
    return rejectWithValue(error.response?.data?.message || "Profile update failed");
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    authUser: null,
    isSigningUp: false,
    isLoggingIn: false,
    isUpdatingProfile: false,
    isUpdatingPassword: false,
    isRequestingForToken: false,
    isCheckingAuth: true,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // checkAuth
      .addCase(checkAuth.pending, (state) => { state.isCheckingAuth = true; })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.authUser = action.payload;
        state.isCheckingAuth = false;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.authUser = null;
        state.isCheckingAuth = false;
      })
      // login
      .addCase(login.pending, (state) => { state.isLoggingIn = true; })
      .addCase(login.fulfilled, (state, action) => {
        state.authUser = action.payload;
        state.isLoggingIn = false;
      })
      .addCase(login.rejected, (state) => { state.isLoggingIn = false; })
      // register
      .addCase(register.pending, (state) => { state.isSigningUp = true; })
      .addCase(register.fulfilled, (state, action) => {
        state.authUser = action.payload;
        state.isSigningUp = false;
      })
      .addCase(register.rejected, (state) => { state.isSigningUp = false; })
      // logout
      .addCase(logout.fulfilled, (state) => { state.authUser = null; })
      // updateProfile
      .addCase(updateProfile.pending, (state) => { state.isUpdatingProfile = true; })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.authUser = action.payload;
        state.isUpdatingProfile = false;
      })
      .addCase(updateProfile.rejected, (state) => { state.isUpdatingProfile = false; });
  },
});

export default authSlice.reducer;
