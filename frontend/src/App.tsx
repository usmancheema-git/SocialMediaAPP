import { ToastContainer } from "react-toastify"
import LoginPage from "./pages/LoginPage"
import RegisterPage from "./pages/RegisterPage"
import { Route, Routes } from "react-router-dom"
import HomePage from "./pages/HomePage"


function App() {


  return (
    <>
      <div>

        <Routes>
          <Route path="/" element={<HomePage />}></Route>
          <Route path="/register" element={<RegisterPage />}></Route>
          <Route path="/login" element={<LoginPage />}></Route>
        </Routes>
        <ToastContainer/>
      </div>

    </>
  )
}

export default App
