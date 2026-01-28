import { useForm } from "react-hook-form"

export default function FilmForm() {
  const { register, handleSubmit, formState } = useForm()

  const onSubmit = async (data) => {
    const formData = new FormData()

    Object.keys(data).forEach(key => {
      formData.append(key, data[key])
    })

    await fetch("http://localhost:3000/api/films", {
      method: "POST",
      body: formData,
    })
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-4xl mx-auto p-8 bg-white rounded-xl shadow space-y-6">

      <h1 className="text-2xl font-bold">Soumission de film</h1>

      <input {...register("titleFr", { required: true })}
        placeholder="Titre (FR)"
        className="input" />

      <input {...register("titleEn", { required: true })}
        placeholder="Title (EN)"
        className="input" />

      <input type="number"
        {...register("duration", { required: true })}
        placeholder="Durée (minutes)"
        className="input" />

      <textarea {...register("descriptionFr")}
        placeholder="Description FR"
        className="textarea" />

      <textarea {...register("descriptionEn")}
        placeholder="Description EN"
        className="textarea" />

      <input type="file"
        {...register("poster")}
        accept="image/*" />

      <input type="file"
        {...register("subtitles")}
        accept=".srt" />

      <label className="flex gap-2">
        <input type="checkbox"
          {...register("musicRights", { required: true })} />
        Droits musicaux validés
      </label>

      <label className="flex gap-2">
        <input type="checkbox"
          {...register("acceptedTerms", { required: true })} />
        J’accepte le règlement
      </label>

      <button className="bg-black text-white px-6 py-3 rounded-lg">
        Envoyer
      </button>
    </form>
  )
}
