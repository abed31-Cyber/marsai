


export default function Register() {
    return (
        <div >
            <h1 class="text-center  caitalize ">Rejoindre mars.A.I</h1>

            <div class="flex  place-content-center">
                < img src="front/image/camp nou.jpeg" class="" alt="image ici" />
                <h1 >Inscrivez-vous pour soumettre vos films</h1>
            </div>

            <div class="">


                <form class="flex flex-col bg- justify-between  place-items-center rounded-2xl border-2 ml-50 mr-50"  >
                    <div class="flex flex-col">
                        <label>Prénom</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" placeholder="Prénom" />
                    </div>
                    <div class="flex flex-col">
                        <label>Nom</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" placeholder="Prénom" />
                    </div>
                    <div class="flex flex-col">
                        <label>Pays</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" placeholder="Prénom" />
                    </div>
                    <div class="flex flex-col">
                        <label>Ecole</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" placeholder="Prénom" />
                    </div>  
                      <div class="flex flex-col">
                        <label>Réseau social</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" placeholder="Prénom" />
                    </div>   
                     <div class="flex flex-col">
                        <label>Date de naissance</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" placeholder="Prénom" />
                    </div>  
                      <div class="flex flex-col">
                        <label>Bio</label>
                        <input type="text" class=" text-4xl  border-2 rounded-2xl p-2 bg-gray-200" placeholder="Prénom" />
                    </div>
                    <button class="bg-blue-600 rounded-2xl w-lg text-8xl">S'inscrire</button>
                </form>
            </div>



        </div>

    )
}