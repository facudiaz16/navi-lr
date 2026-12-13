
import {
  Wrench,
  Zap,
  Sprout,
  Sparkles,
  Hammer,
  Settings,
  BookOpen,
  Grid,
} from "lucide-react";

const icons = {
  wrench: Wrench,
  zap: Zap,
  sprout: Sprout,
  sparkles: Sparkles,
  hammer: Hammer,
  settings: Settings,
  "book-open": BookOpen,
  grid: Grid,
};

function CategoryCard({ category, onSelect }) {
  const Icon = icons[category.icon] || Grid;

  return (
    <button
      type="button"
      className="category-card"
      onClick={() => onSelect(category.value)}
    >
      <span className="category-icon">
        <Icon size={25} strokeWidth={1.8} />
      </span>

      <span className="category-label">
        {category.label}
      </span>
    </button>
  );
}

export default CategoryCard;
