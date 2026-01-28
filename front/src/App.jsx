import { BrowserRouter, Route, Routes } from "react-router";
import Register from "./Register";
import Test from "./test";
export default function App() {
  return (
   
    <BrowserRouter>
     <Routes>
       <Route path="register" element={<Register />} />
       <Route path="test" element={<Test />} />
    </Routes>
    </BrowserRouter>
    )
}


