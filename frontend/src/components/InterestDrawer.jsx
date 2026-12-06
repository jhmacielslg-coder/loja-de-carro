import { MessageCircle, Trash2, X } from "lucide-react";
import { storeConfig } from "../config/storeConfig";
import { formatCurrencyBRL } from "../services/api";

export default function InterestDrawer({ items, onRemove, onClear, onClose }) {
  const phone = storeConfig.whatsappNumber.replace(/\D/g, "");
  const listSummary = items
    .map(
      (v, idx) =>
        `${idx + 1}. ${v.brand} ${v.name} (${v.year}) - ${formatCurrencyBRL(v.price)}`
    )
    .join("\n");

  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
    `Olá! Tenho interesse nos seguintes veículos:\n${listSummary}`
  )}`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel modal-panel-sm"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Lista de interesse"
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
          <X size={18} />
        </button>

        <h2 style={{ marginTop: 0 }}>Lista de Interesse ({items.length})</h2>

        {items.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>
            Você ainda não adicionou nenhum veículo. Clique no coração nos cards para comparar e
            enviar sua seleção para a loja.
          </p>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: 12,
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--bg)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {item.brand} {item.name} · {item.year}
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                      {formatCurrencyBRL(item.price)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => onRemove(item.id)}
                    aria-label="Remover veículo"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                <MessageCircle size={16} />
                <span>Enviar seleção no WhatsApp</span>
              </a>
              <button type="button" className="btn" onClick={onClear}>
                Limpar lista
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
