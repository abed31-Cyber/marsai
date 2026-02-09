import { useState } from 'react';
import "./newsletter.css";

// fonction for 
export default function NewslettersLayout() 
{
   const [email, setEmail] = useState("");
   const [message, setMessage] = useState("");

   const handleSubmit = async () => {
     console.log(email)
     if (!email.trim()) {
       setMessage("Insert email");
       return;
      }
      
      try {
        const res = await fetch("http://localhost:5173/newsletters", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify([email]),
       });

       const data = await res.json;

       if (res.ok) {
         setMessage("Resgistered");
         setEmail("");
       } else {
         setMessage(data.error || "Error LOL");
       }

     } catch (error) {
       setMessage("shit doesn't work")
     }
   }
  return (
    <div>
      <h4 className="font-bold mb-6 text-sm uppercase tracking-wider">Restez informé</h4>

      <div className="flex flex-col gap-3">
        <input
          type="email"
          onInput={(event)=>setEmail(event.target.value)}
          placeholder="Votre email"
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-orange-500 text-sm text-white"
        />
        <button className="w-full py-3 bg-orange-500 text-white font-bold rounded-lg hover:bg-orange-600 transition-colors text-sm" onClick={handleSubmit}>
          S'inscrire
        </button>
      </div>
    </div>
  );
}