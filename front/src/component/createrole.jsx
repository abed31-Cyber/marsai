import { useNavigate } from "react-router";
import { useState } from "react";




export default function Createrole() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState("")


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
        console.log(comit)
        setRole(comit)
    }
    


    return (
        <div>

            <form
                className="flex  justify-center "
                onSubmit={valid}
            >
                <input type="text" className="text-white" name="mail" placeholder="email" />
                <input type="text" className="text-white" name="pass" placeholder="password" />
                <select className="text-white"  name="country">
             
                    <option onClick={Comite} value="comite">Comite</option>
                    <option onClick={Admin}  value="admin">Admin</option>

                </select>
               <button>Valider</button>
            </form>



        </div>
    )
}