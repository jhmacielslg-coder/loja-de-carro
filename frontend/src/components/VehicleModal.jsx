import { Camera, Car, ChevronLeft, ChevronRight, Copy, Edit, Heart, MessageCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { storeConfig } from "../config/storeConfig";
import { formatCurrencyBRL, getVehicleImages, parsePriceNumber } from "../services/api";
import { calculateFinancingEstimate, resolveStoreFinancing } from "../utils/financing";

const MAX_GALLERY_SLOTS = 5;

export default function VehicleModal({
  vehicle,
  isInterested,
  isStore,
  canEdit,
  onToggleInterest,
  onEditVehicle,
  onClose,
}) {
  const images = getVehicleImages(vehicle).slice(0, MAX_GALLERY_SLOTS);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const financingRules = resolveStoreFinancing(vehicle.store);
  const numericPrice = parsePriceNumber(vehicle.price);
  const [downPayment, setDownPayment] = useState(() =>
    Math.round(numericPrice * (financingRules.downPaymentPercent / 100))
  );
  const [months, setMonths] = useState(financingRules.defaultMonths);

  useEffect(() => {
    setPhotoIndex(0);
    const rules = resolveStoreFinancing(vehicle.store);
    const nextPrice = parsePriceNumber(vehicle.price);
    setDownPayment(Math.round(nextPrice * (rules.downPaymentPercent / 100)));
    setMonths(rules.defaultMonths);
  }, [
    vehicle.id,
    vehicle.price,
    vehicle.store?.financingDownPaymentPercent,
    vehicle.store?.financingDefaultMonths,
  ]);

  const { installment: estimatedInstallment } = calculateFinancingEstimate({
    vehiclePrice: numericPrice,
    downPayment,
    months,
    rateMonthly: financingRules.rateMonthly,
    fixedFee: financingRules.fixedFee,
  });

  const storePhone = (vehicle.store?.phone || storeConfig.whatsappNumber).replace(/\D/g, "");
  const whatsappTarget = storePhone.startsWith("55") ? storePhone : `55${storePhone}`;
  const whatsappText = encodeURIComponent(
    `Olá! Tenho interesse no veículo ${vehicle.brand} ${vehicle.name} (${vehicle.year}) anunciado por ${formatCurrencyBRL(
      vehicle.price
    )}.`
  );
  const whatsappHref = `https://wa.me/${whatsappTarget}?text=${whatsappText}`;

  function handleCopyLink() {
    const shareUrl = `${window.location.origin}/#veiculo-${vehicle.id}`;
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Ficha do veículo">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
          <X size={18} />
        </button>

        <div className="vehicle-modal-grid">
          <div>
            <div className="gallery-main">
              {images[photoIndex] ? (
                <img src={images[photoIndex]} alt={`${vehicle.brand} ${vehicle.name} - Foto ${photoIndex + 1}`} />
              ) : (
                <div className="card-media-placeholder">
                  <Car size={44} />
                  <span>Sem imagem cadastrada</span>
                </div>
              )}

              {images.length > 0 && (
                <span className="gallery-counter">
                  {photoIndex + 1} / {images.length} {images.length === 1 ? "foto" : "fotos"}
                </span>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-nav gallery-nav-prev"
                    aria-label="Foto anterior"
                    onClick={() =>
                      setPhotoIndex((prev) => (prev - 1 + images.length) % images.length)
                    }
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="gallery-nav gallery-nav-next"
                    aria-label="Próxima foto"
                    onClick={() => setPhotoIndex((prev) => (prev + 1) % images.length)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            <div className="gallery-thumbs" aria-label="Galeria de até 5 fotos do veículo">
              {Array.from({ length: MAX_GALLERY_SLOTS }, (_, i) => {
                const src = images[i];
                if (src) {
                  return (
                    <button
                      key={`slot-${i}`}
                      type="button"
                      className={`gallery-thumb ${i === photoIndex ? "active" : ""}`}
                      onClick={() => setPhotoIndex(i)}
                      aria-label={`Ver foto ${i + 1}`}
                    >
                      <img src={src} alt={`Foto ${i + 1}`} />
                    </button>
                  );
                }

                return (
                  <div
                    key={`empty-${i}`}
                    className="gallery-thumb gallery-thumb-empty"
                    title={`Espaço reservado para foto ${i + 1} de ${MAX_GALLERY_SLOTS}`}
                  >
                    <Camera size={14} />
                    <span>{i + 1}/5</span>
                  </div>
                );
              })}
            </div>

            {vehicle.description && (
              <div className="simulator-box" style={{ marginTop: 14 }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: 6 }}>
                  Informações do Veículo
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.86rem",
                    lineHeight: 1.5,
                    color: "var(--text)",
                    whiteSpace: "pre-line",
                  }}
                >
                  {vehicle.description}
                </p>
              </div>
            )}
          </div>

          <div>
            <div className="card-meta">
              {vehicle.type?.toUpperCase()} · {vehicle.year} · {vehicle.km} km
            </div>
            <h2 style={{ margin: "6px 0 8px", fontSize: "1.45rem" }}>
              {vehicle.brand} {vehicle.name}
            </h2>
            <div style={{ fontSize: "1.65rem", fontWeight: 900, color: "var(--text-strong)" }}>
              {formatCurrencyBRL(vehicle.price)}
            </div>

            <div className="specs-grid">
              <div className="spec-item">
                <span className="spec-label">Marca</span>
                <strong>{vehicle.brand}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Cor</span>
                <strong>{vehicle.color}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Motor</span>
                <strong>{vehicle.engine || "Não informado"}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Câmbio</span>
                <strong>{vehicle.transmission || "Não informado"}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Ano / Km</span>
                <strong>
                  {vehicle.year} · {vehicle.km} km
                </strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Status</span>
                <strong>
                  {vehicle.status === "reserved"
                    ? "Reservado"
                    : vehicle.status === "sold"
                    ? "Vendido"
                    : "Disponível"}
                </strong>
              </div>
            </div>

            {numericPrice > 0 && (
              <div className="simulator-box">
                <div style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: 8 }}>
                  Simulador Rápido (estimativa)
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Entrada (R$)</label>
                    <input
                      type="number"
                      className="input-control"
                      min={0}
                      max={numericPrice}
                      value={downPayment}
                      onChange={(e) => setDownPayment(Number(e.target.value))}
                    />
                  </div>
                  <div className="form-field">
                    <label>Prazo</label>
                    <select
                      className="input-control"
                      value={months}
                      onChange={(e) => setMonths(Number(e.target.value))}
                    >
                      {financingRules.installmentOptions.map((m) => (
                        <option key={m} value={m}>
                          {m}x
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: 8, fontSize: "0.9rem" }}>
                  Parcela estimada:{" "}
                  <strong>{formatCurrencyBRL(Math.round(estimatedInstallment))}/mês</strong>
                </div>
                <div style={{ marginTop: 4, fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Taxa estimada de {String(financingRules.rateMonthly).replace(".", ",")}% a.m.
                  {financingRules.fixedFee > 0
                    ? ` · Inclui tarifa de ${formatCurrencyBRL(financingRules.fixedFee)}`
                    : ""}
                  {financingRules.note ? ` · ${financingRules.note}` : ""}
                </div>
              </div>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 14 }}>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={16} />
                <span>Enviar no WhatsApp</span>
              </a>

              {isStore ? (
                canEdit ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      onClose();
                      onEditVehicle(vehicle);
                    }}
                  >
                    <Edit size={16} />
                    <span>Editar veículo</span>
                  </button>
                ) : null
              ) : (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onToggleInterest(vehicle)}
                  disabled={vehicle.status === "sold" || vehicle.status === "reserved"}
                >
                  <Heart size={16} color={isInterested ? "var(--accent)" : undefined} />
                  <span>{isInterested ? "Na lista de interesse" : "Salvar interesse"}</span>
                </button>
              )}

              <button type="button" className="btn" onClick={handleCopyLink}>
                <Copy size={16} />
                <span>{copied ? "Link copiado!" : "Copiar link"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
