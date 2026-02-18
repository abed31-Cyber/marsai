import { Navigate } from "react-router"
import { useState } from "react"
import { useEffect } from "react"

export default function Explore() {
    const [tableau, setTableau] = useState([])
    const [film, setFilm] = useState([])
    const [nombre, setNombre] = useState("")
    const [chat, setChat] = useState([])
    const [ia, setIa] = useState("")
    const [filtre, setFiltre] = useState("")
    const [fil, setFil] = useState([])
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
        } catch (err) {
            setStatus({
                type: "error",
                message: err.message || "Erreur lors de la récuperation.",
            })
        }
    }
    const fetFiltre = async () => {

        try {
            const response = await fetch("http://localhost:3000/films/filtre/" + filtre, {
                method: "GET",
                headers: { "Content-Type": "application/json" },

            });

            if (!response.ok) {
                throw new Error('Erreur${response.status}')
            }
            const parsed = await response.json();
           setFil(parsed.film)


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
    }
    const cliquage = () => {
        setIa("chatgpt")
    }
    const tool = () => {
        setIa("	ToolName")
    }
      const claude = () => {
        setIa("	claude")
   }
      const mid = () => {
        setIa("	midjourney")
    }
    
    const input = (event) => {
        const form = new FormData();
       form.append("id", event.target.value)
        setFiltre(event.target.value)


    }
    useEffect(() => {
        fetfilm();
    }, [nombre])

    useEffect(() => {
        fetchat();
    }, [ia])

    useEffect(() => {
        fetFiltre();
    }, [filtre])

    useEffect(() => {

        fetfilm();
        // fetPost();
        // fetchat();
        // fetFiltre();

    }, []
    )


    const olala = tableau.map((film) => {
        return (
            <div className="grid-rows-5">
                <h2>{film.title}</h2>
                {/* <h1>{film.synopsis}</h1> */}
                <img src={film.poster_url} alt="" />
            </div>
        )
    })
    const test = chat.map((film) => {
        return (
            <div className="grid-rows-5">
                <div>
                    <h2 className="text-blue-500">{film.title}</h2>
                    {/* <h1 className="text-red-500">{film.synopsis}</h1> */}
                    <img src={film.poster_url} alt="" />
                </div>
            </div >
        )
    })
    const test1 = fil.map((film) => {
        return (
            <div className="grid-rows-5">
                <h2 className="text-amber-300">{film.title}</h2>
                {/* <h1 className="text-emerald-400">{film.synopsis}</h1> */}
                <img src={film.poster_url} alt="" />
            </div>
        )
    })

    return (
        <div >
            <form
                onSubmit={clique}
                onInput={input}
                className="rounded-full  flex justify-center mt-20">

                <input
                    className="rounded-full border  text-amber-50 "
                    // placeholder="Recherche un film, un réalisateur"
                    name="id"
                />


                <button
                    className="text-amber-50">Valider</button>
            </form>
            <div className=" justify-end"> 

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={cliquage}
                >ChatGPT</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >ToolName</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={claude}
                >Claude</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={mid}
                >Midjourney</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >DALL-E-3</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Runway Gen-2</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Pika Labs</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Luma Dream Machine</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Suno AI</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Eleven Labs</button>

                <button
                    className="bg-amber-50 flex justify-center"
                    onClick={tool}
                >Stable Diffusion</button>
            </div>



            {test}
            {test1}




            {/* <img src={fil[0].poster_url} alt="" /> */}
            {/* <img src={film.poster_url} alt="" /> */}

            {/* <p className="text-blue-500">{film.title}</p> */}

        </div>



    )

}
