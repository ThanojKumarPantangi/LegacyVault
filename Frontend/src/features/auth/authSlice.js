import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../services/apiClient.js";

// Async Thunks
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async ({ name, email, password, role }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/auth/register", {
        name,
        email,
        password,
        role,
      });
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/auth/login", { email, password });
      localStorage.setItem("token", response.data.token);
      if (response.data.refreshToken) {
        localStorage.setItem("refreshToken", response.data.refreshToken);
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const loadCurrentUser = createAsyncThunk(
  "auth/loadCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/auth/me");
      return response.data;
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      return rejectWithValue(error.message);
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      await apiClient.post("/auth/logout", { refreshToken });
    } catch (error) {
      // Proceed with local logout regardless of network error
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
    }
  }
);

export const updateProfileName = createAsyncThunk(
  "auth/updateProfileName",
  async ({ name }, { rejectWithValue }) => {
    try {
      const response = await apiClient.put("/auth/profile", { name });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const changeAccountPassword = createAsyncThunk(
  "auth/changeAccountPassword",
  async ({ currentPassword, newPassword }, { rejectWithValue }) => {
    try {
      const response = await apiClient.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const sendPulseSignal = createAsyncThunk(
  "auth/sendPulseSignal",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.post("/auth/pulse");
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  user: null,
  token: localStorage.getItem("token") || null,
  isAuthenticated: !!localStorage.getItem("token"),
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Load Current User
      .addCase(loadCurrentUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload;
      })
      .addCase(loadCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.error = action.payload;
      })
      // Logout
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.error = null;
      })
      // Update Profile Name
      .addCase(updateProfileName.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload;
        }
      })
      // Send Pulse Signal
      .addCase(sendPulseSignal.fulfilled, (state, action) => {
        if (action.payload?.data) {
          state.user = action.payload.data;
        }
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
