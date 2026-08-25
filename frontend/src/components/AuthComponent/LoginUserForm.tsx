import { Link } from "react-router-dom"
import {useForm} from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod";
import {  logiUserScema , type LoginUserFormData}  from "../../Schemas/auth.schema";
import { useState } from "react";
import { toast } from "react-toastify";
import { loginUser } from "../../api/auth.api";
import Spinner from "./General/Spinner";


function LoginUserForm() {

  const [serverError , SetServerError] = useState<string|null>(null);
  const [loading , Setloading] = useState<boolean>(false);


  const {
    register,
    handleSubmit,
    reset 
    ,formState:{errors}} = useForm<LoginUserFormData>({
    resolver:zodResolver(logiUserScema),
  });


  const onSubmit = async (data:LoginUserFormData)=>{
    console.log(data);

    try {
      SetServerError(null)
      Setloading(true);

      const response =  await loginUser(data);
      toast.success(response.message);
      reset();
    } catch (error:any) {
      SetServerError(error.message);
      toast.error(error.message);
    }finally{
      Setloading(false);
    }


    
  }

  
  return (
    <form onSubmit={handleSubmit(onSubmit)}
    className=" border flex flex-col md:gap-4" >
        
      {/* email input  */}
        <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Username  or Email</label>
          <input {...register('identifier')} 
          type="text" 
          placeholder="Enter username your Email" 
          className="text-white md:p-2 border rounded-2xl" 
          />
        {errors.identifier && (
          <p className="text-red-500 ">{errors.identifier.message}</p>
        )}

        </div>
        {/* password input  */}
      <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Password</label>
          <input 
          {...register('password')}
          type="password" 
          placeholder="Enter your password" 
          className="text-white md:p-2 border rounded-2xl" 
          />
          {errors.password && (
          <p className="text-red-500 ">{errors.password.message}</p>
        )}
        </div>



        <Link to="/register" className="text-[#8f0ce7]" >Don't have account</Link>
        <button type="submit" disabled={loading} className="bg-[#8f0ce7] rounded-2xl hover:bg-[#302c33 ] font-bold duration-200  cursor-pointer ease-in"
        >
          {loading ? <Spinner/> : 'Login'}
        </button>
      </form>
  )
}

export default LoginUserForm;