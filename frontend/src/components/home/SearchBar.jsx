
import { Search } from "lucide-react";

function SearchBar({ search, setSearch }) {
  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <form className="search-box" onSubmit={handleSubmit}>
      <Search size={22} />

      <input
        type="text"
        placeholder="¿Qué servicio estás buscando?"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button type="submit">
        Buscar
      </button>
    </form>
  );
}

export default SearchBar;
