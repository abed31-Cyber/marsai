export default function JuryScreeningPage(){


    return <>
            {/* --- Bloc fiche film / note --- */}
        <section className="rating-card" aria-label="Évaluation du film">
          <h2 className="rating-title">SYNTHETICA : L’AUBE</h2>

          <div className="rating-meta">
            <span className="rating-country" title="Pays">
              🌐 JEAN DUPONT – FRANCE
            </span>

            <div className="rating-score">
              <span className="rating-score-number">0</span>
              <span className="rating-score-max">/10</span>
            </div>
          </div>

          <div className="rating-labels">
            <div className="rating-small-title">VOTRE ÉVALUATION</div>
            <div className="rating-criteria">Qualité globale</div>
          </div>

          <div className="rating-slider">
            <input
              className="rating-range"
              type="range"
              min="0"
              max="10"
              step="1"
              defaultValue="0"
              aria-label="Note de 0 à 10"
            />
            <div className="rating-scale">
              {Array.from({ length: 11 }, (_, i) => (
                <span key={i}>{i}</span>
              ))}
            </div>
          </div>

          <div className="rating-actions">
            <button className="btn btn-primary" type="button">
              VALIDER<br />MA<br />NOTE
            </button>

            <button className="btn btn-dark" type="button">
              VISIONNER<br />LE<br />SUIVANT
            </button>
          </div>
        </section>

    </>
}