import { Link } from "react-router-dom";
import {useForm} from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod";
import {  registerUserScema , type RegisterUserFormData}  from "../../Schemas/auth.schema";
import { useState } from "react";
import { registerUser } from "../../api/auth.api";
import  Spinner from "./General/Spinner";
import { toast } from "react-toastify";

function RegisterUserForm() {
  const [server , setServerError ] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState:{errors},
  } = useForm<RegisterUserFormData>({
      resolver:zodResolver(registerUserScema),
    });
  
  const onSubmit = async(data:RegisterUserFormData)=>{
    console.log(data);
    try {
      
      setLoading(true),
      setServerError(null);

      const response = await registerUser(data);
      console.log('Registered: ',response),
      toast.success('Account Created Successfuly')
      reset()
      
    } catch (error:any) {
      setServerError(error.message);
      toast.error(error.message)
    }finally{
      setLoading(false);
    }

  }

  
  return (
    <>
      <form  onSubmit={handleSubmit(onSubmit)} className=" border flex flex-col md:gap-4" >

        <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Username</label>
          <input {...register('username')}  type="text" placeholder="Enter your username" className="text-white md:p-2 border rounded-2xl" />
          {errors.username && (
          <p className="text-red-500 ">{errors.username.message}</p>
        )}

        </div>
        <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Email</label>
          <input {...register('email')} type="email" placeholder="Enter your Email" className="text-white md:p-2 border rounded-2xl" />
            {errors.email && (
          <p className="text-red-500 ">{errors.email.message}</p>
        )}

        </div>

      <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Password</label>
          <input {...register('password')} type="password" placeholder="Enter your password" className="text-white md:p-2 border rounded-2xl" />
          {errors.password && (
          <p className="text-red-500 ">{errors.password.message}</p>
        )}

        </div>
         <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Profile Picture🖼️</label>
          <input  {...register('profilePicture')} accept="image/*" type="file" className="text-white md:p-2 border rounded-xl hover:bg-[#3a393a] cursor-pointer" />
          {errors.profilePicture && (
          <p className="text-red-500 ">{errors.profilePicture.message}</p>
        )}
        </div>
        <Link to="/login" className="text-[#8f0ce7]" >Already have account</Link>
        <button  disabled={loading} type="submit" className="bg-[#8f0ce7] rounded-2xl hover:bg-[#302c33 ] text-white duration-200  cursor-pointer ease-in">
         {loading ? <Spinner /> : "Register"}
        </button>
      </form>
    </>
  );
}

export default RegisterUserForm; 