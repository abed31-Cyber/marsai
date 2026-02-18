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


    return (
        <div>
            <h1 className="text-red-50 ">Salut mec</h1>
            <form
                className="flex flex-col "
                onSubmit={valid}>
                <input type="text" className="text-white" name="mail" placeholder="email" />
                <input type="text" className="text-white" name="pass" placeholder="password" />
                <input type="text" className="text-white" name="role" placeholder="role" />

                <button>Valider</button>
            </form>
        </div>
    )
}