import { Link } from "react-router-dom"

function LoginUserForm() {
  return (
    <form className=" border flex flex-col md:gap-4" >
        

        <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Email</label>
          <input type="email" placeholder="Enter your Email" className="text-white md:p-2 border rounded-2xl" />
        </div>

      <div className="flex flex-col md:gap-2">
          <label className="text-[#8f0ce7]" >Password</label>
          <input type="password" placeholder="Enter your password" className="text-white md:p-2 border rounded-2xl" />
        </div>
        <Link to="/register" className="text-[#8f0ce7]" >Don't have account</Link>
        <button className="bg-[#8f0ce7] rounded-2xl hover:bg-[#302c33 ] font-bold duration-200  cursor-pointer ease-in"
        >Login
        </button>
      </form>
  )
}

export default LoginUserForm