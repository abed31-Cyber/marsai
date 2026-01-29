import { useState } from "react";

export default function DashboardRéalisateur() {
    const [tableau, setTableau] = useState({})

    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    fetch("http://localhost:3000/films/user/1", {
        method: "GET",
        headers: myHeaders,
        credentials: "include",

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
            setTableau(result)
        }).catch(console.log)








    return (
        <div class="min-h-screen bg-white font-jakarta">
            {/* <!-- Navbar --> */}
            <header class="border-b border-slate-300">
                <div class="mx-auto flex h-[100px] max-w-[1280px] items-center justify-center px-4">
                    <div class="flex w-[1160px] items-center justify-between">

                        <h1 class="text-[18px] font-bold uppercase tracking-[0.21em] text-slate-400">
                            espace membre / tableau de bord
                        </h1>

                        <div class="flex items-center gap-7">
                            <div class="text-right">
                                <p class="text-[20px] font-extrabold uppercase">Jean Dupont</p>
                                <p class="text-[12px] font-bold uppercase text-orange-500">
                                    réalisateur
                                </p>
                            </div>
                            <div class="h-10 w-10 rounded-lg bg-slate-200"></div>
                        </div>

                    </div>
                </div>
            </header>


            <main class="flex w-full justify-center bg-[#EFF0F4] px-2 py-[43px]">
                <div class="flex w-[1160px] flex-col gap-10">

                    <div class="flex h-[268px] flex-1 flex-col gap-[51px] rounded-3xl border border-[#D5DAE1] bg-white p-8 shadow-md">

                        <div class="flex items-center justify-between">
                            <div class="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                                {/* <!-- icon --> */}
                            </div>
                            <span class="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                                films
                            </span>
                        </div>

                        <div class="flex flex-col gap-3">
                            <p class="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500">
                                total soumissions
                            </p>
                            <p class="text-[32px] font-extrabold text-[#1E1E1E]">
                                4
                            </p>
                        </div>

                    </div>


                    <div class="flex h-[268px] flex-1 flex-col gap-[51px] rounded-3xl bg-[#246BAD] p-8 text-white shadow-md">
                        <p class="text-xs font-bold uppercase tracking-[0.16em] text-gray-300">
                            nouveau projet
                        </p>

                        <p class="text-[32px] font-extrabold uppercase leading-tight">
                            soumettre<br />un film
                        </p>
                    </div>







                    <section class="rounded-3xl border border-[#D5DAE1] bg-white p-10 shadow-md" />





                <h1></h1>







                </div>
            </main>
        </div>



    )
}