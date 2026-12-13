
import SearchBar from "./SearchBar";

function Hero({ search, setSearch }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-tag">
          SERVICIOS CERCA TUYO
        </span>

        <h1>
          Encontrá el servicio que necesitás,
          <span> cerca de tu casa.</span>
        </h1>

        <p>
          Conectamos personas con profesionales y trabajadores
          de tu ciudad. Fácil, rápido y cerca.
        </p>

        <SearchBar
          search={search}
          setSearch={setSearch}
        />

        <div className="location-info">
          La Rioja, Argentina
        </div>
      </div>
    </section>
  );
}

export default Hero;
