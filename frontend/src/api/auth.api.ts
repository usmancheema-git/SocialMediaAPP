import api from "../lib/axios";
import { type RegisterUserFormData}  from "../Schemas/auth.schema";

export const registerUser = async(data:RegisterUserFormData)=>{
    const formData =  new FormData();

    formData.append('username' , data.username)
    formData.append('email' , data.email)
    formData.append('password' , data.password)
    
    if (data.profilePicture && data.profilePicture.length > 0) {
    formData.append('profilePic' , data.profilePicture[0])    
    }

    const response = await api.post('users/auth/register',formData,{
        headers:{
            'Content-Type':"multipart/formdata"
        }
    })

    return response.data;
}