import axios from "axios";
const api = axios.create({
    baseURL:import.meta.env.VITE_Backend_URL,
    withCredentials:true,
    headers:{
        "Accept":"application/json",
        
    }
})


api.interceptors.response.use(
    (response)=> response,
    (error)=>{
        const message = error?.response?.data?.message || error?.message || "Something went wrong";

        return Promise.reject({
            status:error?.response?.status,
            message,
            error:error?.response?.data?.errors || [],
        });
    },
);


export default api;