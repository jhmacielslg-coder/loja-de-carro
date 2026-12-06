import { Calculator, Camera, Edit, Plus, RotateCcw, Store, Trash2, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { storeConfig } from "../config/storeConfig";
import { useAuth } from "../contexts/AuthContext";
import { api, formatCurrencyBRL, getImageUrl, parsePriceNumber } from "../services/api";
import {
  calculateFinancingEstimate,
  DEFAULT_FINANCING,
  parseInstallmentOptions,
  resolveStoreFinancing,
} from "../utils/financing";
import { ACCENT_PRESETS, BACKGROUND_PRESETS, DEFAULT_THEME } from "../utils/theme";

const EMPTY_VEHICLE = {
  name: "",
  type: "carro",
  brand: "",
  year: "",
  color: "",
  km: "",
  price: "",
  engine: "",
  transmission: "Automático",
  status: "available",
  description: "",
};

const STATUS_LABELS = {
  available: "Disponível",
  reserved: "Reservado",
  sold: "Vendido",
};

export default function StoreDashboard({
  initialEditVehicle,
  onClose,
  onInventoryChanged,
  onPreviewTheme,
}) {
  const { user, token, updateUser } = useAuth();
  const [tab, setTab] = useState("vehicles"); // vehicles | profile | financing
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [previewSamplePrice, setPreviewSamplePrice] = useState(43900);

  // Formulário de veículo (galeria de até 5 fotos)
  const [editingId, setEditingId] = useState(null);
  const [vehicleForm, setVehicleForm] = useState(EMPTY_VEHICLE);
  const [photoSlots, setPhotoSlots] = useState([]); // { kind: "existing"|"file", filename?, file?, previewUrl }

  const initialFinancing = resolveStoreFinancing(user);

  // Formulário da loja + paleta de cores + regras de financiamento
  const [storeForm, setStoreForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    street: user?.street || "",
    number: user?.number || "",
    neighborhood: user?.neighborhood || "",
    city: user?.city || "",
    state: user?.state || "",
    accentColor: user?.accentColor || DEFAULT_THEME.accentColor,
    backgroundColor: user?.backgroundColor || DEFAULT_THEME.backgroundColor,
    financingRateMonthly: String(initialFinancing.rateMonthly),
    financingDownPaymentPercent: String(initialFinancing.downPaymentPercent),
    financingDefaultMonths: String(initialFinancing.defaultMonths),
    financingInstallmentOptions: initialFinancing.installmentOptions.join(", "),
    financingFixedFee: String(initialFinancing.fixedFee),
    financingNote: initialFinancing.note,
    password: "",
  });
  const [storeLogoFile, setStoreLogoFile] = useState(null);

  async function loadStoreVehicles() {
    if (!user?.id) return;
    try {
      const res = await api.getStoreVehicles(user.id);
      setVehicles(res.vehicles || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadStoreVehicles();
  }, [user?.id]);

  useEffect(() => {
    if (initialEditVehicle) {
      setTab("vehicles");
      startEditVehicle(initialEditVehicle);
    }
  }, [initialEditVehicle]);

  useEffect(() => {
    onPreviewTheme?.({
      accentColor: storeForm.accentColor,
      backgroundColor: storeForm.backgroundColor,
    });
  }, [storeForm.accentColor, storeForm.backgroundColor, onPreviewTheme]);

  function revokeSlotUrls(slots) {
    slots.forEach((slot) => {
      if (slot.kind === "file" && slot.previewUrl) {
        URL.revokeObjectURL(slot.previewUrl);
      }
    });
  }

  function startEditVehicle(v) {
    revokeSlotUrls(photoSlots);
    const existingSlots = [v.image1, v.image2, v.image3, v.image4, v.image5]
      .filter(Boolean)
      .slice(0, 5)
      .map((filename) => ({
        kind: "existing",
        filename,
        previewUrl: getImageUrl(filename),
      }));

    setEditingId(v.id);
    setVehicleForm({
      name: v.name || "",
      type: v.type || "carro",
      brand: v.brand || "",
      year: v.year || "",
      color: v.color || "",
      km: v.km || "",
      price: v.price || "",
      engine: v.engine || "",
      transmission: v.transmission || "",
      status: v.status || "available",
      description: v.description || "",
    });
    setPhotoSlots(existingSlots);
    setError("");
    setMessage("");
  }

  function resetVehicleForm() {
    revokeSlotUrls(photoSlots);
    setEditingId(null);
    setVehicleForm(EMPTY_VEHICLE);
    setPhotoSlots([]);
  }

  function handleAddPhotos(fileList) {
    const picked = Array.from(fileList || []);
    if (picked.length === 0) return;

    setPhotoSlots((prev) => {
      const remaining = 5 - prev.length;
      if (remaining <= 0) {
        setError("Limite máximo de 5 fotos por veículo atingido.");
        return prev;
      }
      const added = picked.slice(0, remaining).map((file) => ({
        kind: "file",
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      if (picked.length > remaining) {
        setError(`Apenas ${remaining} foto(s) foram adicionadas para respeitar o limite de 5.`);
      } else {
        setError("");
      }
      return [...prev, ...added];
    });
  }

  function handleRemovePhoto(index) {
    setPhotoSlots((prev) => {
      const target = prev[index];
      if (target?.kind === "file" && target.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  }

  async function handleSaveVehicle(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (photoSlots.length < 1 || photoSlots.length > 5) {
      setError("Adicione de 1 a 5 imagens na galeria do veículo.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(vehicleForm).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          fd.append(key, String(val));
        }
      });

      const keptImages = photoSlots
        .filter((slot) => slot.kind === "existing" && slot.filename)
        .map((slot) => slot.filename);
      const newFiles = photoSlots
        .filter((slot) => slot.kind === "file" && slot.file)
        .map((slot) => slot.file);

      if (editingId) {
        fd.append("keptImages", JSON.stringify(keptImages));
      }
      newFiles.forEach((file) => fd.append("images", file));

      if (editingId) {
        await api.updateVehicle(editingId, user.id, fd, token);
        setMessage("Veículo atualizado com sucesso!");
      } else {
        await api.createVehicle(vehicleForm.type, user.id, fd, token);
        setMessage("Veículo cadastrado com sucesso!");
      }

      resetVehicleForm();
      await loadStoreVehicles();
      onInventoryChanged?.();
    } catch (err) {
      setError(err.message || "Erro ao salvar veículo");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteVehicle(vehicleId) {
    if (!window.confirm("Deseja realmente excluir este veículo do estoque?")) return;
    setError("");
    try {
      await api.deleteVehicle(vehicleId, user.id, token);
      setMessage("Veículo excluído.");
      if (editingId === vehicleId) {
        resetVehicleForm();
      }
      await loadStoreVehicles();
      onInventoryChanged?.();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveStore(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const fd = new FormData();
      Object.entries(storeForm).forEach(([key, val]) => {
        if (key === "password") {
          if (val && String(val).trim() !== "") fd.append(key, String(val));
          return;
        }
        if (key === "financingNote") {
          fd.append(key, String(val ?? "").trim());
          return;
        }
        if (val !== undefined && val !== null && String(val).trim() !== "") {
          fd.append(key, String(val));
        }
      });
      if (storeLogoFile) {
        fd.append("images", storeLogoFile);
      }

      const updated = await api.updateStore(user.id, fd, token);
      updateUser(updated);
      setStoreForm((prev) => ({ ...prev, password: "" }));
      setStoreLogoFile(null);
      setMessage(
        tab === "financing"
          ? "Regras de cálculo de financiamento atualizadas!"
          : "Dados e imagem da loja atualizados!"
      );
      onInventoryChanged?.();
    } catch (err) {
      setError(err.message || "Erro ao atualizar loja");
    } finally {
      setLoading(false);
    }
  }

  const storeImageUrl = getImageUrl(user?.image1);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Painel da Loja"
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
          <X size={18} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          {storeImageUrl ? (
            <img
              src={storeImageUrl}
              alt={user?.name}
              style={{ width: 48, height: 48, borderRadius: 12, objectFit: "cover" }}
            />
          ) : (
            <div className="brand-mark">
              <Store size={20} />
            </div>
          )}
          <div>
            <h2 style={{ margin: 0 }}>{user?.name}</h2>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              CNPJ: {user?.cnpj} · {user?.city}/{user?.state}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          <button
            type="button"
            className={`pill ${tab === "vehicles" ? "active" : ""}`}
            onClick={() => {
              setTab("vehicles");
              setMessage("");
              setError("");
            }}
          >
            Catálogo da Loja ({vehicles.length})
          </button>
          <button
            type="button"
            className={`pill ${tab === "profile" ? "active" : ""}`}
            onClick={() => {
              setTab("profile");
              setMessage("");
              setError("");
            }}
          >
            Dados e Logo da Loja
          </button>
          <button
            type="button"
            className={`pill ${tab === "financing" ? "active" : ""}`}
            onClick={() => {
              const firstPrice = parsePriceNumber(vehicles[0]?.price);
              if (firstPrice > 0) setPreviewSamplePrice(firstPrice);
              setTab("financing");
              setMessage("");
              setError("");
            }}
          >
            <Calculator size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Cálculos de Financiamento
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {tab === "vehicles" ? (
          <div>
            <form
              onSubmit={handleSaveVehicle}
              style={{
                background: "var(--bg)",
                border: "1px solid var(--border)",
                borderRadius: 14,
                padding: 16,
                marginBottom: 20,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <h3 style={{ margin: 0 }}>
                  {editingId ? "Editar Veículo" : "Cadastrar Novo Veículo"}
                </h3>
                {editingId && (
                  <button type="button" className="btn btn-sm" onClick={resetVehicleForm}>
                    Cancelar edição
                  </button>
                )}
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label>Modelo / Nome *</label>
                  <input
                    className="input-control"
                    required
                    placeholder="Ex.: Civic Touring 1.5 Turbo"
                    value={vehicleForm.name}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Marca *</label>
                  <input
                    className="input-control"
                    required
                    placeholder="Ex.: Honda"
                    value={vehicleForm.brand}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, brand: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Categoria *</label>
                  <select
                    className="input-control"
                    value={vehicleForm.type}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, type: e.target.value }))}
                  >
                    {storeConfig.categories
                      .filter((c) => c.id !== "todos")
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="form-field">
                  <label>Preço (R$) *</label>
                  <input
                    className="input-control"
                    required
                    placeholder="Ex.: 79900"
                    value={vehicleForm.price}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, price: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Ano *</label>
                  <input
                    className="input-control"
                    required
                    placeholder="Ex.: 2021"
                    value={vehicleForm.year}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, year: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Quilometragem (km) *</label>
                  <input
                    className="input-control"
                    required
                    placeholder="Ex.: 54000"
                    value={vehicleForm.km}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, km: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Cor *</label>
                  <input
                    className="input-control"
                    required
                    placeholder="Prata"
                    value={vehicleForm.color}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, color: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Câmbio</label>
                  <input
                    className="input-control"
                    placeholder="Automático / Manual"
                    value={vehicleForm.transmission}
                    onChange={(e) =>
                      setVehicleForm((p) => ({ ...p, transmission: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label>Motor</label>
                  <input
                    className="input-control"
                    placeholder="2.0 Flex"
                    value={vehicleForm.engine}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, engine: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label>Status</label>
                  <select
                    className="input-control"
                    value={vehicleForm.status}
                    onChange={(e) => setVehicleForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="available">Disponível</option>
                    <option value="reserved">Reservado</option>
                    <option value="sold">Vendido</option>
                  </select>
                </div>

                <div className="form-field full">
                  <label>Informações do Veículo</label>
                  <textarea
                    rows={3}
                    className="input-control"
                    placeholder="Descreva opcionais, revisões, histórico, manual/chave reserva, condições de venda..."
                    value={vehicleForm.description}
                    onChange={(e) =>
                      setVehicleForm((p) => ({ ...p, description: e.target.value }))
                    }
                  />
                </div>

                <div className="form-field full">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <label style={{ margin: 0 }}>
                      Galeria de Fotos ({photoSlots.length}/5 fotos PNG/JPG/WEBP) *
                    </label>
                    {photoSlots.length < 5 && (
                      <label className="btn btn-sm" style={{ cursor: "pointer" }}>
                        <Upload size={14} />
                        <span>Adicionar fotos</span>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.webp"
                          multiple
                          style={{ display: "none" }}
                          onChange={(e) => {
                            handleAddPhotos(e.target.files);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    )}
                  </div>

                  <div className="dashboard-photo-grid">
                    {Array.from({ length: 5 }, (_, idx) => {
                      const slot = photoSlots[idx];
                      if (slot) {
                        return (
                          <div key={`dash-slot-${idx}`} className="dashboard-photo-slot filled">
                            <img src={slot.previewUrl} alt={`Foto ${idx + 1}`} />
                            <span className="dashboard-photo-tag">
                              {idx === 0 ? "Capa" : `${idx + 1}/5`}
                            </span>
                            <button
                              type="button"
                              className="dashboard-photo-remove"
                              onClick={() => handleRemovePhoto(idx)}
                              aria-label={`Remover foto ${idx + 1}`}
                              title="Remover foto"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        );
                      }

                      return (
                        <label
                          key={`dash-empty-${idx}`}
                          className="dashboard-photo-slot empty"
                          title={`Adicionar foto ${idx + 1} de 5`}
                        >
                          <Camera size={18} />
                          <span>Foto {idx + 1}</span>
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp"
                            multiple
                            style={{ display: "none" }}
                            onChange={(e) => {
                              handleAddPhotos(e.target.files);
                              e.target.value = "";
                            }}
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ marginTop: 14 }} disabled={loading}>
                <Plus size={16} />
                <span>{loading ? "Salvando..." : editingId ? "Atualizar Veículo" : "Publicar Veículo"}</span>
              </button>
            </form>

            <h3 style={{ marginBottom: 10 }}>Veículos cadastrados</h3>
            {vehicles.length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>Nenhum veículo cadastrado nesta loja ainda.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {vehicles.map((v) => (
                  <div
                    key={v.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: 12,
                      borderRadius: 12,
                      background: "var(--bg)",
                      border: "1px solid var(--border)",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <strong>
                        {v.brand} {v.name} · {v.year}
                      </strong>
                      <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                        {formatCurrencyBRL(v.price)} · {v.km} km · Status:{" "}
                        {STATUS_LABELS[v.status] || v.status}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => startEditVehicle(v)}
                      >
                        <Edit size={14} />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteVehicle(v.id)}
                      >
                        <Trash2 size={14} />
                        <span>Excluir</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : tab === "profile" ? (
          <form onSubmit={handleSaveStore} className="form-grid">
            <div className="form-field">
              <label>Nome da Loja *</label>
              <input
                className="input-control"
                required
                value={storeForm.name}
                onChange={(e) => setStoreForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>WhatsApp / Telefone *</label>
              <input
                className="input-control"
                required
                value={storeForm.phone}
                onChange={(e) => setStoreForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>Rua *</label>
              <input
                className="input-control"
                required
                value={storeForm.street}
                onChange={(e) => setStoreForm((p) => ({ ...p, street: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>Número *</label>
              <input
                className="input-control"
                required
                value={storeForm.number}
                onChange={(e) => setStoreForm((p) => ({ ...p, number: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>Bairro *</label>
              <input
                className="input-control"
                required
                value={storeForm.neighborhood}
                onChange={(e) => setStoreForm((p) => ({ ...p, neighborhood: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>Cidade *</label>
              <input
                className="input-control"
                required
                value={storeForm.city}
                onChange={(e) => setStoreForm((p) => ({ ...p, city: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>Estado (UF) *</label>
              <input
                className="input-control"
                required
                maxLength={2}
                value={storeForm.state}
                onChange={(e) =>
                  setStoreForm((p) => ({ ...p, state: e.target.value.toUpperCase() }))
                }
              />
            </div>
            <div className="form-field">
              <label>Nova senha (opcional)</label>
              <input
                type="password"
                className="input-control"
                placeholder="Deixe vazio para manter a atual"
                value={storeForm.password}
                onChange={(e) => setStoreForm((p) => ({ ...p, password: e.target.value }))}
              />
            </div>
            <div className="form-field full">
              <label>
                <Upload size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
                Foto / Logo de Perfil da Loja (PNG, JPG, WEBP)
              </label>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={(e) => setStoreLogoFile(e.target.files?.[0] || null)}
              />
            </div>

            <div className="form-field full">
              <div className="color-bar-card">
                <div className="color-bar-header">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>
                      Barra de Cores do Site (combinar com a logo da loja)
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      Escolha a cor dos botões e do fundo. A pré-visualização aplica na hora e fica salva para todos os clientes.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      setStoreForm((p) => ({
                        ...p,
                        accentColor: DEFAULT_THEME.accentColor,
                        backgroundColor: DEFAULT_THEME.backgroundColor,
                      }))
                    }
                  >
                    <RotateCcw size={13} />
                    <span>Restaurar padrão</span>
                  </button>
                </div>

                <div className="color-bar-section">
                  <div className="color-bar-label">
                    <span>Cor dos Botões e Destaques</span>
                    <code>{storeForm.accentColor.toUpperCase()}</code>
                  </div>
                  <div className="color-swatch-row">
                    {ACCENT_PRESETS.map((preset) => (
                      <button
                        key={preset.color}
                        type="button"
                        className={`color-swatch ${
                          storeForm.accentColor.toLowerCase() === preset.color ? "active" : ""
                        }`}
                        style={{ backgroundColor: preset.color }}
                        title={preset.label}
                        aria-label={`Cor dos botões: ${preset.label}`}
                        onClick={() => setStoreForm((p) => ({ ...p, accentColor: preset.color }))}
                      />
                    ))}
                    <label className="color-picker-pill" title="Escolher outra cor de botão">
                      <input
                        type="color"
                        value={storeForm.accentColor}
                        onChange={(e) =>
                          setStoreForm((p) => ({ ...p, accentColor: e.target.value }))
                        }
                      />
                      <span>Personalizar</span>
                    </label>
                  </div>
                </div>

                <div className="color-bar-section">
                  <div className="color-bar-label">
                    <span>Cor de Fundo do Site</span>
                    <code>{storeForm.backgroundColor.toUpperCase()}</code>
                  </div>
                  <div className="color-swatch-row">
                    {BACKGROUND_PRESETS.map((preset) => (
                      <button
                        key={preset.color}
                        type="button"
                        className={`color-swatch ${
                          storeForm.backgroundColor.toLowerCase() === preset.color ? "active" : ""
                        }`}
                        style={{ backgroundColor: preset.color }}
                        title={preset.label}
                        aria-label={`Cor de fundo: ${preset.label}`}
                        onClick={() =>
                          setStoreForm((p) => ({ ...p, backgroundColor: preset.color }))
                        }
                      />
                    ))}
                    <label className="color-picker-pill" title="Escolher outra cor de fundo">
                      <input
                        type="color"
                        value={storeForm.backgroundColor}
                        onChange={(e) =>
                          setStoreForm((p) => ({ ...p, backgroundColor: e.target.value }))
                        }
                      />
                      <span>Personalizar</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-field full">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Salvando..." : "Atualizar Dados da Loja"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveStore} className="form-grid">
            <div className="form-field full">
              <div className="color-bar-card">
                <div className="color-bar-header">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                      Parâmetros do Simulador Rápido (Tabela Price)
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      Defina a taxa de juros mensal, entrada sugerida, prazos e tarifa exibidos nas fichas dos seus veículos.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      setStoreForm((p) => ({
                        ...p,
                        financingRateMonthly: String(DEFAULT_FINANCING.rateMonthly),
                        financingDownPaymentPercent: String(DEFAULT_FINANCING.downPaymentPercent),
                        financingDefaultMonths: String(DEFAULT_FINANCING.defaultMonths),
                        financingInstallmentOptions: DEFAULT_FINANCING.installmentOptions.join(", "),
                        financingFixedFee: String(DEFAULT_FINANCING.fixedFee),
                        financingNote: "",
                      }))
                    }
                  >
                    <RotateCcw size={13} />
                    <span>Restaurar padrão</span>
                  </button>
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label>Entrada inicial sugerida (%)</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="95"
                      className="input-control"
                      value={storeForm.financingDownPaymentPercent}
                      onChange={(e) =>
                        setStoreForm((p) => ({ ...p, financingDownPaymentPercent: e.target.value }))
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label>Taxa de juros mensal (% a.m.)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="20"
                      className="input-control"
                      value={storeForm.financingRateMonthly}
                      onChange={(e) =>
                        setStoreForm((p) => ({ ...p, financingRateMonthly: e.target.value }))
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label>Prazo padrão selecionado</label>
                    <select
                      className="input-control"
                      value={storeForm.financingDefaultMonths}
                      onChange={(e) =>
                        setStoreForm((p) => ({ ...p, financingDefaultMonths: e.target.value }))
                      }
                    >
                      {parseInstallmentOptions(storeForm.financingInstallmentOptions).map((m) => (
                        <option key={m} value={m}>
                          {m}x
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label>Tarifa fixa / TAC (R$, opcional)</label>
                    <input
                      type="number"
                      step="10"
                      min="0"
                      max="50000"
                      className="input-control"
                      value={storeForm.financingFixedFee}
                      onChange={(e) =>
                        setStoreForm((p) => ({ ...p, financingFixedFee: e.target.value }))
                      }
                    />
                  </div>

                  <div className="form-field full">
                    <label>Prazos disponíveis no simulador (meses separados por vírgula)</label>
                    <input
                      type="text"
                      className="input-control"
                      placeholder="Ex.: 12, 24, 36, 48, 60"
                      value={storeForm.financingInstallmentOptions}
                      onChange={(e) => {
                        const nextRaw = e.target.value;
                        const opts = parseInstallmentOptions(nextRaw);
                        setStoreForm((p) => ({
                          ...p,
                          financingInstallmentOptions: nextRaw,
                          financingDefaultMonths: opts.includes(Number(p.financingDefaultMonths))
                            ? p.financingDefaultMonths
                            : String(opts[opts.length - 1]),
                        }));
                      }}
                    />
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                      {[12, 24, 36, 48, 60, 62, 72].map((opt) => {
                        const currentOpts = parseInstallmentOptions(
                          storeForm.financingInstallmentOptions
                        );
                        const active = currentOpts.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            className={`pill ${active ? "active" : ""}`}
                            style={{ fontSize: "0.75rem", padding: "4px 10px" }}
                            onClick={() => {
                              const next = active
                                ? currentOpts.filter((x) => x !== opt)
                                : [...currentOpts, opt];
                              if (next.length === 0) return;
                              const sorted = next.sort((a, b) => a - b);
                              setStoreForm((p) => ({
                                ...p,
                                financingInstallmentOptions: sorted.join(", "),
                                financingDefaultMonths: sorted.includes(
                                  Number(p.financingDefaultMonths)
                                )
                                  ? p.financingDefaultMonths
                                  : String(sorted[sorted.length - 1]),
                              }));
                            }}
                          >
                            {opt}x
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="form-field full">
                    <label>Observação exibida abaixo da parcela (opcional)</label>
                    <input
                      type="text"
                      maxLength={255}
                      className="input-control"
                      placeholder="Ex.: Estimativa sujeita à análise de crédito e IOF."
                      value={storeForm.financingNote}
                      onChange={(e) =>
                        setStoreForm((p) => ({ ...p, financingNote: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            {(() => {
              const rules = resolveStoreFinancing(storeForm);
              const sampleDown = Math.round(previewSamplePrice * (rules.downPaymentPercent / 100));
              const calc = calculateFinancingEstimate({
                vehiclePrice: previewSamplePrice,
                downPayment: sampleDown,
                months: rules.defaultMonths,
                rateMonthly: rules.rateMonthly,
                fixedFee: rules.fixedFee,
              });

              return (
                <div className="form-field full">
                  <div className="simulator-box" style={{ margin: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        flexWrap: "wrap",
                        marginBottom: 8,
                      }}
                    >
                      <strong style={{ fontSize: "0.88rem" }}>Prévia do Cálculo no Site</strong>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem" }}>
                        <span style={{ color: "var(--text-muted)" }}>Testar com valor (R$):</span>
                        <input
                          type="number"
                          className="input-control"
                          style={{ width: 120, padding: "4px 8px" }}
                          value={previewSamplePrice}
                          min={0}
                          onChange={(e) => setPreviewSamplePrice(Number(e.target.value) || 0)}
                        />
                      </div>
                    </div>

                    <div style={{ fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
                      <div>
                        • Entrada sugerida ({rules.downPaymentPercent}%):{" "}
                        <strong style={{ color: "var(--text)" }}>
                          {formatCurrencyBRL(sampleDown)}
                        </strong>{" "}
                        · Financiado:{" "}
                        <strong style={{ color: "var(--text)" }}>
                          {formatCurrencyBRL(calc.financedAmount)}
                        </strong>
                      </div>
                      <div>
                        • Parcela estimada em <strong>{rules.defaultMonths}x</strong> a{" "}
                        <strong>{String(rules.rateMonthly).replace(".", ",")}% a.m.</strong>:{" "}
                        <strong style={{ color: "var(--accent)", fontSize: "0.98rem" }}>
                          {formatCurrencyBRL(Math.round(calc.installment))}/mês
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="form-field full">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Salvando..." : "Salvar Cálculos de Financiamento"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
