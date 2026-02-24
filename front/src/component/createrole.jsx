import { useNavigate } from "react-router";
import { useState } from "react";
import { KeyRound, Mail } from 'lucide-react';




export default function Createrole() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState("comite")


    const navgate = useNavigate();

    const fettest = async () => {


        try {
            const response = await fetch("http://localhost:3000/users/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: email,
                    password: password,
                    role: role
                })
            });
            if (response.ok) {
                console.log("le compte a bien été crée ")

                navgate("/admin/dashboard")


            } else {
                let error = "Erreur lors de l'inscription";
            }
        } catch {
            let error = "Erreur lors de l'inscription";

            // throw new Error(errorMessage);
        }
    }


    const valid = (event) => {
        event.preventDefault();
        const FormData_obj = new FormData(event.target)
        const mail = FormData_obj.get("mail")
        const pass = FormData_obj.get("pass")
        const role = FormData_obj.get("role")

        setEmail(mail)
        setPassword(pass)
        setRole(role)

        fettest();
    }

    const Admin = () => {
        const ad = "admin"
        setRole(ad)
    }
    const Comite = () => {
        const comit = "comite"
        setRole(comit)
    }



    return (
        <div className="min-h-screen bg-[#050505] text-white relative overflow-hidden">
            {/* Background Gradient Header */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#1C398E] via-[#59168B] to-black" />
            <div className="absolute top-[-96px] left-[-96px] w-[384px] h-[384px] bg-[#2B7FFF]/20 blur-[100px] rounded-full" />
            <div className="absolute top-[32px] right-[-96px] w-[384px] h-[384px] bg-[#AD46FF]/20 blur-[100px] rounded-full" />


            <div className="  relative max-w-[1024px] mx-auto pt-[224px] px-6 pb-24">
                <form
                    className="grid justify-center h-100      max-[475px]:grid  "
                    onSubmit={valid}
                >
                    <div className="flex flex-col ">
                        <label >Email</label>
                        <div className="flex border rounded-2xl h-10 animate-pulse  bg-[#AD46FF]/20">
                            <Mail className="pl-1 h-10"/>
                            <input type="text" className=" rounded-2xl pl-1" name="mail" placeholder="email" />
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <label >Password</label>
                        <div className="flex border rounded-2xl h-10 animate-pulse bg-[#AD46FF]/20">
                            <KeyRound className="pl-1 h-10" />
                            <input type="text" className="rounded-2xl pl-1" name="pass" placeholder="password" />
                        </div>
                    </div>
                    <select className="text-white" name="country">
                        <option onClick={Comite} value="comite">Comite</option>
                        <option onClick={Admin} value="admin">Admin</option>

                    </select>
                    <button>Valider</button>
                </form>

            </div>




        </div>
    )
}