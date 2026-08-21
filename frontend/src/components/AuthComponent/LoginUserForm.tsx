import { Link } from "react-router-dom"
import {useForm} from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod";
import {  logiUserScema , type LoginUserFormData}  from "../../Schemas/auth.schema";


function LoginUserForm() {

  const {register, handleSubmit , formState:{errors}} = useForm<LoginUserFormData>({
    resolver:zodResolver(logiUserScema),
  });


  const onSubmit = (data:LoginUserFormData)=>{
    console.log(data);
    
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
        <button type="submit" className="bg-[#8f0ce7] rounded-2xl hover:bg-[#302c33 ] font-bold duration-200  cursor-pointer ease-in"
        >Login
        </button>
      </form>
  )
}

export default LoginUserForm;