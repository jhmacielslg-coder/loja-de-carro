import { Car, MessageCircle, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AuthModal from "./components/AuthModal";
import Header from "./components/Header";
import HeroCarousel from "./components/HeroCarousel";
import InterestDrawer from "./components/InterestDrawer";
import StoreDashboard from "./components/StoreDashboard";
import VehicleCard from "./components/VehicleCard";
import VehicleModal from "./components/VehicleModal";
import VirtualAssistant from "./components/VirtualAssistant";
import { storeConfig } from "./config/storeConfig";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { api, parsePriceNumber } from "./services/api";
import { applyStoreTheme, DEFAULT_THEME } from "./utils/theme";

const PAGE_SIZE = 12;

function StorefrontApp() {
  const { isStore, user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // Filtros
  const [activeCategory, setActiveCategory] = useState("todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [maxPriceFilter, setMaxPriceFilter] = useState("");
  const [minYearFilter, setMinYearFilter] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Modais e Lista de Interesse
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [interestList, setInterestList] = useState(() => {
    try {
      const saved = localStorage.getItem("loja_carro_interest");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showInterest, setShowInterest] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [publicStoreTheme, setPublicStoreTheme] = useState(DEFAULT_THEME);
  const [previewTheme, setPreviewTheme] = useState(null);

  async function fetchVehicles() {
    setLoading(true);
    setApiError("");
    try {
      const [vehiclesRes, storesRes] = await Promise.all([
        api.getVehicles(),
        api.getStores().catch(() => []),
      ]);
      const loadedVehicles = vehiclesRes.vehicles || [];
      setVehicles(loadedVehicles);

      const primaryStore =
        loadedVehicles.find((v) => v.store)?.store ||
        (Array.isArray(storesRes) ? storesRes[0] : null);
      if (primaryStore) {
        setPublicStoreTheme({
          accentColor: primaryStore.accentColor || DEFAULT_THEME.accentColor,
          backgroundColor: primaryStore.backgroundColor || DEFAULT_THEME.backgroundColor,
        });
      }
    } catch (err) {
      setApiError(err.message || "Não foi possível conectar ao servidor da loja.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const fullBrand = [storeConfig.brandName, storeConfig.brandHighlight].filter(Boolean).join(" ");
    document.title = storeConfig.tagline ? `${fullBrand} — ${storeConfig.tagline}` : fullBrand;
    fetchVehicles();
  }, []);

  useEffect(() => {
    function openStoreAccessFromTrigger() {
      if (isStore) {
        setShowDashboard(true);
      } else {
        setShowAuth(true);
      }
    }

    function checkUrlForStoreAccess() {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (hash === "#lojista" || params.get("lojista") === "1") {
        openStoreAccessFromTrigger();
      }
    }

    function handleKeyDown(e) {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        openStoreAccessFromTrigger();
      }
    }

    checkUrlForStoreAccess();
    window.addEventListener("hashchange", checkUrlForStoreAccess);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("hashchange", checkUrlForStoreAccess);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isStore]);

  useEffect(() => {
    const activeTheme = previewTheme
      ? previewTheme
      : isStore && user
      ? {
          accentColor: user.accentColor || publicStoreTheme.accentColor,
          backgroundColor: user.backgroundColor || publicStoreTheme.backgroundColor,
        }
      : publicStoreTheme;
    applyStoreTheme(activeTheme);
  }, [previewTheme, isStore, user, publicStoreTheme]);

  useEffect(() => {
    localStorage.setItem("loja_carro_interest", JSON.stringify(interestList));
  }, [interestList]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, searchQuery, maxPriceFilter, minYearFilter, sortBy]);

  const filteredVehicles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const maxPrice = maxPriceFilter ? Number(maxPriceFilter) : null;
    const minYear = minYearFilter ? Number(minYearFilter) : null;

    const list = vehicles.filter((v) => {
      if (
        activeCategory !== "todos" &&
        String(v.type || "").toLowerCase() !== activeCategory.toLowerCase()
      ) {
        return false;
      }

      if (query) {
        const text = `${v.brand} ${v.name} ${v.year} ${v.color}`.toLowerCase();
        if (!text.includes(query)) return false;
      }

      if (maxPrice !== null && !Number.isNaN(maxPrice)) {
        const price = parsePriceNumber(v.price);
        if (price > maxPrice) return false;
      }

      if (minYear !== null && !Number.isNaN(minYear)) {
        const yearNum = parseInt(v.year, 10);
        if (!Number.isNaN(yearNum) && yearNum < minYear) return false;
      }

      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => parsePriceNumber(a.price) - parsePriceNumber(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => parsePriceNumber(b.price) - parsePriceNumber(a.price));
    }
    return list;
  }, [vehicles, activeCategory, searchQuery, maxPriceFilter, minYearFilter, sortBy]);

  const visibleVehicles = filteredVehicles.slice(0, visibleCount);
  const hasMore = visibleCount < filteredVehicles.length;

  function toggleInterest(vehicle) {
    setInterestList((prev) => {
      const exists = prev.some((item) => item.id === vehicle.id);
      if (exists) return prev.filter((item) => item.id !== vehicle.id);
      return [...prev, vehicle];
    });
  }

  return (
    <div id="top">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        interestCount={interestList.length}
        onOpenInterest={() => setShowInterest(true)}
        onOpenAuth={() => setShowAuth(true)}
        onOpenDashboard={() => {
          setEditingVehicle(null);
          setShowDashboard(true);
        }}
      />

      <main className="container">
        <HeroCarousel onSelectCategory={setActiveCategory} />

        <section className="filters-bar" aria-label="Filtros avançados">
          <div className="filters-group">
            <select
              className="input-control"
              value={maxPriceFilter}
              onChange={(e) => setMaxPriceFilter(e.target.value)}
              aria-label="Filtrar por preço máximo"
            >
              <option value="">Qualquer preço</option>
              <option value="40000">Até R$ 40.000</option>
              <option value="60000">Até R$ 60.000</option>
              <option value="80000">Até R$ 80.000</option>
              <option value="120000">Até R$ 120.000</option>
              <option value="200000">Até R$ 200.000</option>
            </select>

            <select
              className="input-control"
              value={minYearFilter}
              onChange={(e) => setMinYearFilter(e.target.value)}
              aria-label="Filtrar por ano mínimo"
            >
              <option value="">Qualquer ano</option>
              <option value="2015">2015 ou mais novo</option>
              <option value="2018">2018 ou mais novo</option>
              <option value="2020">2020 ou mais novo</option>
              <option value="2022">2022 ou mais novo</option>
            </select>

            <select
              className="input-control"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Ordenar estoque"
            >
              <option value="recent">Mais recentes</option>
              <option value="price-asc">Menor preço</option>
              <option value="price-desc">Maior preço</option>
            </select>
          </div>

          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            {filteredVehicles.length} veículo(s) encontrado(s)
          </div>
        </section>

        <div className="section-header">
          <h2 className="section-title">
            {storeConfig.categories.find((c) => c.id === activeCategory)?.label || "Estoque"}
          </h2>
          <button type="button" className="btn btn-sm" onClick={fetchVehicles}>
            <RefreshCw size={14} />
            <span>Atualizar</span>
          </button>
        </div>

        {apiError && (
          <div className="alert alert-error">
            <strong>API offline ou sem conexão com o banco:</strong> {apiError}. Verifique se o
            backend está rodando na porta 5000 com o PostgreSQL (Supabase) configurado no{" "}
            <code>backend/.env</code>.
          </div>
        )}

        {loading ? (
          <p style={{ color: "var(--text-muted)", padding: "30px 0" }}>Carregando veículos do estoque...</p>
        ) : visibleVehicles.length === 0 ? (
          <div
            style={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              borderRadius: 16,
              padding: 32,
              textAlign: "center",
            }}
          >
            <Car size={40} color="var(--text-muted)" />
            <h3 style={{ marginBottom: 6 }}>Nenhum veículo exibido no momento</h3>
            <p style={{ color: "var(--text-muted)", maxWidth: 520, margin: "0 auto 16px" }}>
              Ajuste os filtros ou clique em Atualizar para conferir novas ofertas no estoque.
            </p>
            {isStore && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowDashboard(true)}
              >
                Abrir Painel da Loja
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="vehicles-grid">
              {visibleVehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  isInterested={interestList.some((item) => item.id === vehicle.id)}
                  isStore={isStore}
                  canEdit={isStore && vehicle.storeId === user?.id}
                  onToggleInterest={toggleInterest}
                  onEditVehicle={(v) => {
                    setEditingVehicle(v);
                    setShowDashboard(true);
                  }}
                  onOpenDetails={setSelectedVehicle}
                />
              ))}
            </div>

            {hasMore && (
              <div style={{ textAlign: "center", marginTop: 24 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                >
                  Carregar mais veículos ({filteredVehicles.length - visibleCount} restantes)
                </button>
              </div>
            )}
          </>
        )}

        <section className="benefits-grid" aria-label="Diferenciais">
          {storeConfig.benefits.map((b) => (
            <div key={b.title} className="benefit-card">
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{b.title}</div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{b.subtitle}</div>
            </div>
          ))}
        </section>
      </main>

      <footer className="site-footer">
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            padding: 0,
          }}
        >
          <div>
            <strong>
              {storeConfig.brandName} {storeConfig.brandHighlight}
            </strong>{" "}
            · {storeConfig.city} · © {new Date().getFullYear()}
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {storeConfig.consultants.map((c) => (
              <a
                key={c.name}
                href={`https://wa.me/${c.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm"
              >
                <MessageCircle size={14} />
                <span>
                  {c.name}: {c.phone}
                </span>
              </a>
            ))}
          </div>
        </div>
      </footer>

      {selectedVehicle && (
        <VehicleModal
          vehicle={selectedVehicle}
          isInterested={interestList.some((item) => item.id === selectedVehicle.id)}
          isStore={isStore}
          canEdit={isStore && selectedVehicle.storeId === user?.id}
          onToggleInterest={toggleInterest}
          onEditVehicle={(v) => {
            setEditingVehicle(v);
            setShowDashboard(true);
          }}
          onClose={() => setSelectedVehicle(null)}
        />
      )}

      {showInterest && (
        <InterestDrawer
          items={interestList}
          onRemove={(id) => setInterestList((prev) => prev.filter((item) => item.id !== id))}
          onClear={() => setInterestList([])}
          onClose={() => setShowInterest(false)}
        />
      )}

      {showAuth && (
        <AuthModal
          onClose={() => {
            setShowAuth(false);
            if (window.location.hash.toLowerCase() === "#lojista") {
              window.history.replaceState(null, "", window.location.pathname + window.location.search);
            }
          }}
        />
      )}

      {showDashboard && (
        <StoreDashboard
          initialEditVehicle={editingVehicle}
          onPreviewTheme={setPreviewTheme}
          onClose={() => {
            setShowDashboard(false);
            setEditingVehicle(null);
            setPreviewTheme(null);
          }}
          onInventoryChanged={fetchVehicles}
        />
      )}

      <VirtualAssistant vehicles={vehicles} onSelectVehicle={setSelectedVehicle} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StorefrontApp />
    </AuthProvider>
  );
}
