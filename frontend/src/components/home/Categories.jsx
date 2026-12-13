import { useEffect, useState } from "react";
import { getCategories } from "../../services/api";
import CategoryCard from "./CategoryCard";

function Categories({ onSelectCategory }) {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data.categories);
      } catch (error) {
        setError("No se pudieron cargar las categorías.");
      }
    };

    loadCategories();
  }, []);

  return (
    <section id="categorias" className="categories-section">
      <h2>Explorá por categorías</h2>
      <p>Encontrá rápidamente lo que estás buscando.</p>

      {error && <p>{error}</p>}

      <div className="categories-grid">
        {categories.map((category) => (
          <CategoryCard
            key={category.value}
            category={category}
            onSelect={onSelectCategory}
          />
        ))}
      </div>
    </section>
  );
}

export default Categories;