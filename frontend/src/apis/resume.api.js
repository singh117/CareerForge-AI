import api from "../utils/axios"



export const getResume = async () => {
    try {
        const response = await api.get("/api/resume/get-resume")
        
        return response.data
    } catch (error) {
     
        return null
    }
    
}

export const analyzeJobMatch = async ({ jobDescription, resumeData }) => {
    const response = await api.post("/api/resume/job-match", {
        jobDescription,
        resumeData,
    });
    return response.data;
};