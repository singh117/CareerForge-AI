import axios from "axios";


const api = axios.create({
    baseURL:import.meta.env.VITE_BACKEND_URL,
    withCredentials:true,
    timeout: 25000,
})

export default api