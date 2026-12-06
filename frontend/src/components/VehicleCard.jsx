import { Car, Check, Edit, Heart } from "lucide-react";
import { formatCurrencyBRL, getVehicleImages } from "../services/api";

export default function VehicleCard({
  vehicle,
  isInterested,
  isStore,
  canEdit,
  onToggleInterest,
  onEditVehicle,
  onOpenDetails,
}) {
  const images = getVehicleImages(vehicle);
  const cover = images[0];
  const isReserved = vehicle.status === "reserved";
  const isSold = vehicle.status === "sold";
  const unavailable = isReserved || isSold;

  return (
    <article className="vehicle-card">
      <div className="card-media" onClick={() => onOpenDetails(vehicle)}>
        {cover ? (
          <img src={cover} alt={`${vehicle.brand} ${vehicle.name}`} loading="lazy" />
        ) : (
          <div className="card-media-placeholder">
            <Car size={34} />
            <span>Sem foto</span>
          </div>
        )}

        {isReserved && <span className="badge-top-left badge-status-reserved">Reservado</span>}
        {isSold && <span className="badge-top-left badge-status-sold">Vendido</span>}
        {!unavailable && <span className="badge-top-left">{vehicle.type}</span>}
      </div>

      <div className="card-body">
        <h3 className="card-title" onClick={() => onOpenDetails(vehicle)}>
          {vehicle.brand} {vehicle.name} · {vehicle.year}
        </h3>
        <div className="card-meta">
          {vehicle.km} km · {vehicle.color}
          {vehicle.transmission ? ` · ${vehicle.transmission}` : ""}
        </div>
        <div className="card-price">{formatCurrencyBRL(vehicle.price)}</div>
      </div>

      <div className="card-actions" style={isStore && !canEdit ? { gridTemplateColumns: "1fr" } : undefined}>
        <button type="button" className="btn btn-sm" onClick={() => onOpenDetails(vehicle)}>
          Ver ficha
        </button>

        {isStore ? (
          canEdit ? (
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => onEditVehicle(vehicle)}
              title="Editar veículo (preço, status ou informações)"
            >
              <Edit size={14} />
              <span>Editar</span>
            </button>
          ) : null
        ) : (
          <button
            type="button"
            disabled={unavailable}
            className={`btn btn-sm ${isInterested ? "btn-primary" : ""}`}
            onClick={() => onToggleInterest(vehicle)}
            title={isInterested ? "Remover da lista de interesse" : "Adicionar à lista de interesse"}
          >
            {isInterested ? <Check size={15} /> : <Heart size={15} />}
          </button>
        )}
      </div>
    </article>
  );
}
