import {createAsyncThunk, createSlice} from '@reduxjs/toolkit'
import { message } from 'antd'
import axios from 'axios'

const userRoleMap = {
    "01": "ssadmin",
    "11": "admin",
    "12": "InventoryManager",
    "13": "QualityManager",
    "14": "ItemAdmin",
    "15": "VendorAdmin",
    "99": "SuperAdmin"
}

const initialState = {
    userCd: null,
    userRole: null, 
    token: null,
    organizationDetails: null,
    locationDetails: null,
    userDetails: null
}
const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        userLogout(state, action){
            state.userCd =  null
            state.userRole = null 
            state.token =  null
            state.organizationDetails =  null
            state.locationDetails =  null
            state.userDetails =  null
        },
    },
    extraReducers: (builder) => {
        builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        const { userRole, userCd, token, organizationDetails, locationDetails, userDetails } = action?.payload;
        state.userRole = userRole
        state.userCd = userCd
        state.token = token
        state.organizationDetails = organizationDetails
        state.locationDetails = locationDetails
        state.userDetails = userDetails

      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        // state.error = action.error.message;
      });
    }
})

export const login = createAsyncThunk(
    'auth/login',
    async (formData, {rejectWithValue}) => {
        try {
            const url = "/login/authenticate";
            const {data} = await axios.post(url, formData);

            const responseData = data?.responseData;
            const userDetails = responseData?.userDetails;
            const userCd = userDetails?.userCd;
            const userType = userDetails?.userType;
            const token = responseData?.token;
            const userRole = userRoleMap[userType];

            if (
                typeof token !== "string" ||
                !token.trim() ||
                !userCd ||
                !userRole ||
                !userDetails ||
                !responseData?.organizationDetails
            ) {
                message.error("Invalid credentials. Please try again.");
                return rejectWithValue("");
            }

            return {
                userCd,
                userRole,
                token,
                organizationDetails: responseData.organizationDetails,
                locationDetails: responseData.locationDetails,
                userDetails
            };
        } catch(error) {
            message.error("Invalid credentials. Please try again.");
            return rejectWithValue("");
        }
    }
)
export const { userLogout } = authSlice.actions;
export default authSlice.reducer;
