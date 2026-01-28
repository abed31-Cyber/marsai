import { BrowserRouter, Route, Routes } from "react-router";
import Register from "./Register";
import Test from "./test";
import FilmForm from "./FilmForm";


export default function App() {
  return (

    <BrowserRouter>
      <Routes>
        <Route path="register" element={<Register />} />
        <Route path="test" element={<Test />} />
        <Route path="/FilmForm" element={<FilmForm />} />
      </Routes>
    </BrowserRouter>
  )
}


