import { Navigate } from "react-router"
import { useState } from "react"
import { useEffect } from "react"

export default function Explore() {
    const [tableau, setTableau] = useState([])
    const [film, setFilm] = useState([])
    const [nombre, setNombre] = useState("")
    const [chat, setChat] = useState([])
    const [ia, setIa] = useState("")
    const [, setStatus] = useState({ type: "", message: "" })

    const fetfilm = async () => {

        try {
            const response = await fetch("/api/films/" + nombre, {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            });

            if (!response.ok) {
                throw new Error('Erreur${response.status}')
            }
            const test = await response.json();
            setFilm(test[0])
            console.log(test)

        } catch (err) {
            setStatus({
                type: "error",
                message: err.message || "Erreur lors de la récuperation.",
            })
        }
    }
    const fetPost = async () => {

        try {
            const response = await fetch("/api/films", {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            });

            if (!response.ok) {
                throw new Error('Erreur${response.status}')
            }
            const parsed = await response.json();
            // console.log(parsed)
            setTableau(parsed)

        } catch (err) {
            setStatus({
                type: "error",
                message: err.message || "Erreur lors de la récuperation.",
            })
        }
    }
    const fetchat = async () => {

        try {
            const response = await fetch("/api/films/film/" + ia, {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            });

            if (!response.ok) {
                throw new Error('Erreur${response.status}')
            }
            const test = await response.json();
            setChat(test)
            console.log(test)

        } catch (err) {
            setStatus({
                type: "error",
                message: err.message || "Erreur lors de la récuperation.",
            })
        }
    }

    const clique = (event) => {
        event.preventDefault();

        const form = new FormData(event.target);
        const id = form.get("id");
        setNombre(id);
        console.log(id)
    }
    const cliquage = () => {
        setIa("chatgpt")
        console.log("rhahim")
    }
    useEffect(() => {
        fetfilm();
    }, [nombre])
    useEffect(() => {
        fetchat();
    }, [ia])

    useEffect(() => {

        fetfilm();
        fetPost();
        fetchat();

    }, []
    )


    const olala = tableau.map((film) => {
        return (
            <div className="grid-rows-5">
                <h2>{film.title}</h2>
                <h1>{film.synopsis}</h1>
                <img src={film.poster_url} alt="" />
            </div>
        )
    })
    const test = chat.map((film) => {
        return (
            <div className="grid-rows-5">
                <div>
                    <h2 className="text-blue-500">{film.title}</h2>
                    <h1 className="text-red-500">{film.synopsis}</h1>
                    <img src={film.poster_url} alt="" />
                </div>
            </div>
        )
    })

    return (
        <div >
            <form
                onSubmit={clique}
                className="rounded-full  flex justify-center mt-20 ">

                <input
                    className="rounded-full border"
                    // placeholder="Recherche un film, un réalisateur"
                    name="id"
                />


                <button
                    className="text-amber-50">Valider</button>
            </form>

            <button
                className="bg-amber-50 flex justify-center"
                onClick={cliquage}
            >ChatGPT</button>

            {/* {olala} */}
            {test}


            <h2 className="text-red-600">ferfgetrsgtredghserhssssssssstyrrrrrrrrrrrrrrrrrr</h2>
            <p className="text-blue-500">{film.title}</p>
            <img src={film.poster_url} alt="" />

        </div>



    )

}
