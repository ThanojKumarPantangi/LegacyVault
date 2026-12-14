import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import apiClient from "../../services/apiClient.js";

// Async Thunks
export const fetchAdminStats = createAsyncThunk(
  "admin/fetchAdminStats",
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/admin/dashboard");
      return response.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchUsers = createAsyncThunk(
  "admin/fetchUsers",
  async ({ page = 1, limit = 15, search = "" } = {}, { rejectWithValue }) => {
    try {
      const params = { page, limit };
      if (search) params.search = search;
      const response = await apiClient.get("/admin/users", { params });
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchAccessRequests = createAsyncThunk(
  "admin/fetchAccessRequests",
  async ({ page = 1, limit = 15 } = {}, { rejectWithValue }) => {
    try {
      const response = await apiClient.get("/admin/access-requests", {
        params: { page, limit },
      });
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const resendAdminReleaseLink = createAsyncThunk(
  "admin/resendAdminReleaseLink",
  async (requestId, { rejectWithValue }) => {
    try {
      const response = await apiClient.post(`/admin/access-requests/${requestId}/resend`);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchAuditLogs = createAsyncThunk(
  "admin/fetchAuditLogs",
  async ({ page = 1, limit = 20, action = "", role = "" } = {}, { rejectWithValue }) => {
    try {
      const params = { page, limit };
      if (action && action !== "ALL") params.action = action;
      if (role && role !== "ALL") params.role = role;
      const response = await apiClient.get("/admin/audit-logs", { params });
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const simulateInactivity = createAsyncThunk(
  "admin/simulateInactivity",
  async (
    { simulationStage, email, inactivityDays },
    { rejectWithValue }
  ) => {
    try {
      const response = await apiClient.post(
        "/admin/simulate-inactivity",
        {
          simulationStage,
          email,
          inactivityDays,
        }
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to simulate workflow."
      );
    }
  }
);

const initialState = {
  stats: null,
  users: [],
  usersPagination: null,
  requests: [],
  requestsPagination: null,
  auditLogs: [],
  auditLogsPagination: null,
  loading: false,
  error: null,
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Stats
      .addCase(fetchAdminStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchAdminStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Users
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload?.data || [];
        state.usersPagination = action.payload?.pagination || null;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Access Requests
      .addCase(fetchAccessRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccessRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = action.payload?.data || [];
        state.requestsPagination = action.payload?.pagination || null;
      })
      .addCase(fetchAccessRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Audit Logs
      .addCase(fetchAuditLogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuditLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.auditLogs = action.payload?.data || [];
        state.auditLogsPagination = action.payload?.pagination || null;
      })
      .addCase(fetchAuditLogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Simulate Inactivity
      .addCase(simulateInactivity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(simulateInactivity.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(simulateInactivity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default adminSlice.reducer;
