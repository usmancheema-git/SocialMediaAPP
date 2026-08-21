import RegisterUserForm from "../components/AuthComponent/RegisterUserForm";

export const RegisterPage = () => {
  return (

   <div className="bg-[#000000] min-h-screen flex flex-col md:gap-10 items-center overflow-y-auto pb-8" >
     <div className="flex flex-col  items-center md:gap-5 md:pt-12 ">
      <h1 className="md:text-4xl text-[#8f0ce7]  font-bold " >Welcome to socialHub  </h1>
      <p className="text-white md:text-2xl ">A place to flex your inner Thoughts</p>
    </div>
    <div className=" flex flex-col items-center border border-white md:w-1/2 md:p-4 rounded-xl shadow-[#2c2d2e]">
      <h1 className="text-white text-xl md:4"> Create your account </h1>
      <RegisterUserForm/>
    </div>

   </div>

  )
}


export default RegisterPage;