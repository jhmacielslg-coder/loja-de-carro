import { Car, Heart, LogOut, Search, Store } from "lucide-react";
import { useRef } from "react";
import { storeConfig } from "../config/storeConfig";
import { useAuth } from "../contexts/AuthContext";

export default function Header({
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
  interestCount,
  onOpenInterest,
  onOpenAuth,
  onOpenDashboard,
}) {
  const { isStore, user, logout } = useAuth();
  const logoTapRef = useRef({ count: 0, timer: null });

  function handleLogoClick() {
    const state = logoTapRef.current;
    state.count += 1;
    clearTimeout(state.timer);

    if (state.count >= 5) {
      state.count = 0;
      if (isStore) {
        onOpenDashboard();
      } else {
        onOpenAuth();
      }
      return;
    }

    state.timer = setTimeout(() => {
      state.count = 0;
    }, 2000);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-top">
          <a
            href="#top"
            className="brand-logo"
            aria-label={storeConfig.brandName}
            onClick={handleLogoClick}
          >
            <span className="brand-mark">
              <Car size={20} />
            </span>
            <span>
              {storeConfig.brandName}{" "}
              <span className="brand-highlight">{storeConfig.brandHighlight}</span>
            </span>
          </a>

          <div className="search-bar">
            <Search size={16} color="var(--text-muted)" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar modelo ou marca (Civic, Hilux...)..."
              aria-label="Buscar veículo"
            />
          </div>

          <div className="header-actions">
            {!isStore && (
              <button type="button" className="btn" onClick={onOpenInterest}>
                <Heart size={16} color="var(--accent)" />
                <span>Interesse ({interestCount})</span>
              </button>
            )}

            {isStore && (
              <>
                <button type="button" className="btn btn-primary" onClick={onOpenDashboard}>
                  <Store size={16} />
                  <span>Painel da Loja ({user?.name?.split(" ")[0]})</span>
                </button>
                <button type="button" className="btn btn-ghost" onClick={logout} title="Sair">
                  <LogOut size={16} />
                </button>
              </>
            )}
          </div>
        </div>

        <nav className="category-nav" aria-label="Categorias de veículos">
          {storeConfig.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill ${activeCategory === cat.id ? "active" : ""}`}
              onClick={() => onCategoryChange(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
