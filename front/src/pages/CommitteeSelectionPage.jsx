import { useState } from "react";

const fakeFilms = [
  {
    id: 1,
    title: "SYNTHETICA : L’AUBE",
    director: "Jean Dupont",
    country: "France",
    thumbnail: "https://picsum.photos/600/400?1",
  },
  {
    id: 2,
    title: "NEURAL DAWN",
    director: "Liam Wilson",
    country: "Canada",
    thumbnail: "https://picsum.photos/600/400?2",
  },
];

export default function CommitteeSelectionPage() {
  const [currentFilmIndex, setCurrentFilmIndex] = useState(0);
  const [note, setNote] = useState(0);

  const film = fakeFilms[currentFilmIndex];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Colonne gauche */}
      <aside className="w-1/4 bg-white p-4 overflow-y-auto">
        <h2 className="font-bold mb-4">File de visionnage</h2>

        {fakeFilms.map((f, index) => (
          <div
            key={f.id}
            onClick={() => setCurrentFilmIndex(index)}
            className={`p-3 mb-2 rounded cursor-pointer ${
              index === currentFilmIndex
                ? "bg-blue-600 text-white"
                : "bg-gray-100"
            }`}
          >
            <p className="font-semibold">{f.title}</p>
            <p className="text-sm">
              {f.director} – {f.country}
            </p>
          </div>
        ))}
      </aside>

      {/* Partie centrale */}
      <main className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-4">{film.title}</h1>
        <p className="mb-4">
          {film.director} – {film.country}
        </p>

        <div className="mb-6">
          <img
            src={film.thumbnail}
            alt={film.title}
            className="rounded-lg shadow-md"
          />
        </div>

        <div className="bg-white p-6 rounded shadow">
          <p className="mb-2 font-semibold">Votre évaluation</p>
          <p className="text-2xl mb-4">{note} / 10</p>

          <input
            type="range"
            min="0"
            max="10"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full mb-4"
          />

          <div className="flex gap-4">
            <button className="bg-blue-600 text-white px-4 py-2 rounded">
              Valider ma note
            </button>
            <button
              className="bg-black text-white px-4 py-2 rounded"
              onClick={() =>
                setCurrentFilmIndex(
                  (prev) => (prev + 1) % fakeFilms.length
                )
              }
            >
              Visionner le suivant
            </button>
          </div>

          <div className="flex gap-4 mt-6">
            <button className="bg-green-500 text-white px-4 py-2 rounded">
              Sélectionner
            </button>
            <button className="bg-red-500 text-white px-4 py-2 rounded">
              Refuser
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
