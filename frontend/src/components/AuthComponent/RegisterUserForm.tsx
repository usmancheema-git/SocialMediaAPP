import { Link } from "react-router-dom";

function RegisterUserForm() {
  return (
    <>


      <form className=" border flex flex-col md:gap-4" >
        <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Username</label>
          <input type="text" placeholder="Enter your username" className="text-white md:p-2 border rounded-2xl" />
        </div>

        <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Email</label>
          <input type="email" placeholder="Enter your Email" className="text-white md:p-2 border rounded-2xl" />
        </div>

      <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Password</label>
          <input type="password" placeholder="Enter your password" className="text-white md:p-2 border rounded-2xl" />
        </div>

        <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Profile Picture🖼️</label>
          <input type="file" className="text-white md:p-2 border rounded-xl hover:bg-[#3a393a] cursor-pointer" />
        </div>
        <Link to="/login" className="text-[#8f0ce7]" >Already have account</Link>
        <button className="bg-[#8f0ce7] rounded-2xl hover:bg-[#302c33 ] font-bold duration-200  cursor-pointer ease-in">
        Register
        </button>
        

      </form>

    </>
  );
}

export default RegisterUserForm;