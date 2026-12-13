
import { useState } from "react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Hero from "../components/home/Hero";
import Categories from "../components/home/Categories";
import ServicesList from "../components/home/ServicesList";
import useDebounce from "../hooks/useDebounce";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { user } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [maxDistance, setMaxDistance] = useState(10000);
  const [nearbyOnly, setNearbyOnly] = useState(true);

  const debouncedSearch = useDebounce(search, 400);

  const clientLocation =
    user?.role === "client" ? user?.location : null;

  const coordinates = clientLocation?.coordinates;

  const longitude = coordinates?.[0];
  const latitude = coordinates?.[1];
  const [sortBy, setSortBy] = useState("distance");
  const handleClearFilters = () => {
  setSelectedCategory("");
  setSearch("");
  setMaxDistance(10000);
  setNearbyOnly(!!user?.location?.coordinates);
  setSortBy(user?.location?.coordinates ? "distance" : "recent");
  setOnlyWithReviews(false);
};

  return (
    <>
      <Navbar />

      <main>
        <Hero
          search={search}
          setSearch={setSearch}
        />

        <Categories
          onSelectCategory={setSelectedCategory}
        />

        {selectedCategory && (
          <button
            className="clear-filter"
            onClick={() => setSelectedCategory("")}
          >
            Ver todas las categorías
          </button>
        )}

        <ServicesList
          category={selectedCategory}
          search={debouncedSearch}
          longitude={longitude}
          latitude={latitude}
          maxDistance={maxDistance}
          setMaxDistance={setMaxDistance}
          nearbyOnly={nearbyOnly}
          setNearbyOnly={setNearbyOnly}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onClearFilters={handleClearFilters}
        />
      </main>

      <Footer />
    </>
  );
}

export default Home;
