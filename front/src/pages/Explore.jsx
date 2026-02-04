import { Navigate } from "react-router"
import { useState } from "react"

export default function Explore() {
    const [tableau,setTableau]= useState([])

    const clique = () => {
        event.preventDefault(),
            console.log("rhahim")
    }

    const fetPost = async() =>{

        try {
            const response = await fetch("/api/films", {
                method: "GET",
            headers: { "Content-Type": "application/json" },

        });

        if (!response.ok) {
            throw new Error('Erreur${response.status}')
        }
        const parsed =  response.json();
        console.log(parsed)
        setTableau(parsed)
        
    }catch(err){
        setStatus({
            type: "error",
            message: err.message || "Erreur lors de la récuperation.",
        })
    }
}
fetPost();



    return (
        <div className="flex justify-center">

            <form
                onSubmit={clique}
                className="rounded-full">

                <input
                    className="rounded-full border"
                    placeholder="Recherche un film, un réalisateur"
                />


                <button>Valider</button>
            </form>

            {/* <h1>{tableau}</h1> */}
        </div>
        

    
    )

}