import { useState } from "react"


export default function Register() {
    const [Nom, setNom] = useState("")

    function start() {
        event.preventDefault();

        const form = new FormData(event.target)
        const nom = form.get("Nom")
        setNom(nom)

        const prénom = form.get("prénom")
        setNom()

        const pays = form.get("pays")
        setNom(nom)

        const école = form.get("école")
        setNom(nom)

        const réseau = form.get("réseau")
        setNom(nom)

        const Date = form.get("date")
        setNom(nom)

        const bio = form.get("bio")
        setNom(nom)
        
        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");
        fetch("http://localhost:4000/directors", {
            method: "POST",
            headers: myHeaders,
            credentials: "include",
            body: JSON.stringify({
                "first_name": "michael",
                "last_name": "jackson",
                "country": "Etat-unis",
                "school": "MJ school",
                "social_links": "http//test.com",
                "birth_date": "1997,3,3",
                "bio": "star"

            }),
        })
            .then((response) => {
                if (response.ok == false) {
                    throw response.status;
                } else {
                    response.json()
                }
            })
            .then((result) => {

                console.log(result)



            }).catch(console.log)











    }



    return (
        <div >
            <h1 class="text-center   ">Rejoindre mars.A.I</h1>

            <div class="flex  place-content-center">
                <img src="test.png" alt="aaa" />

                <p class="">Inscrivez-vous pour soumettre vos films</p>
            </div>

            <div class="">


                <form onSubmit={start} class="flex flex-col bg- justify-between  place-items-center rounded-2xl border-2 ml-50 mr-50"  >
                    <div class="flex ">
                        <div class="flex flex-col">
                            <label>Nom</label>
                            <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" name="Nom" placeholder="Nom" />
                        </div>
                        <div class="flex flex-col">
                            <label>Prénom</label>
                            <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" name="prénom" placeholder="Prénom" />
                        </div>
                    </div>
                    <div class="flex flex-col">
                        <label>Pays</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" name="pays" placeholder="France" />
                    </div>
                    <div class="flex flex-col">
                        <label>Ecole</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" name="école" placeholder="La plateforme" />
                    </div>
                    <div class="flex flex-col">
                        <label>Réseau social</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" name="réseau" placeholder="http//x.com" />
                    </div>
                    <div class="flex flex-col">
                        <label>Date de naissance</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" name="date" placeholder="1997/03/03" />
                    </div>
                    <div class="flex flex-col">
                        <label>Bio</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" name="bio" />
                    </div>
                    <button class="bg-blue-600 rounded-2xl w-lg text-5xl">S'inscrire</button>
                </form>
            </div>



        </div>

    )
}