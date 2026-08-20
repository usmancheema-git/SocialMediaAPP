import LoginPage from "./pages/LoginPage"
import RegisterPage from "./pages/RegisterPage"
import { Route,Routes } from "react-router-dom"


function App() {
 

  return (
    <>

    <Routes>
      <Route path="/register" element={<RegisterPage/>}></Route>
      <Route path="/login" element={<LoginPage/>}></Route>
    </Routes>
      
    </>
  )
}

export default App
