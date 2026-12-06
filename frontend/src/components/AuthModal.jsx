import { Store, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";

export default function AuthModal({ onClose }) {
  const { saveSession } = useAuth();
  const [mode, setMode] = useState("login"); // login | register
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    cnpj: "",
    street: "",
    number: "",
    neighborhood: "",
    city: "",
    state: "",
  });

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        await api.registerStore({
          name: form.name,
          email: form.email,
          cnpj: form.cnpj,
          password: form.password,
          phone: form.phone,
          street: form.street,
          number: form.number,
          neighborhood: form.neighborhood,
          city: form.city,
          state: form.state,
        });
      }
      const res = await api.loginStore({
        email: form.email,
        password: form.password,
      });
      saveSession({ token: res.token, role: "store", user: res.user });
      onClose();
    } catch (err) {
      setError(err.message || "Falha na autenticação da loja");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-panel modal-panel-sm"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Acesso do Lojista"
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
          <X size={18} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <span className="brand-mark" style={{ width: 32, height: 32 }}>
            <Store size={17} />
          </span>
          <h2 style={{ margin: 0 }}>
            {mode === "login" ? "Área do Lojista" : "Cadastrar Nova Loja"}
          </h2>
        </div>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 0, marginBottom: 14 }}>
          Acesso exclusivo para donos de loja gerenciarem o estoque e os dados do estabelecimento.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          {mode === "register" && (
            <div className="form-field full">
              <label>Nome da Loja *</label>
              <input
                className="input-control"
                required
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
              />
            </div>
          )}

          <div className="form-field full">
            <label>E-mail da Loja *</label>
            <input
              type="email"
              className="input-control"
              required
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
          </div>

          <div className="form-field full">
            <label>Senha *</label>
            <input
              type="password"
              className="input-control"
              required
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
            />
          </div>

          {mode === "register" && (
            <>
              <div className="form-field">
                <label>WhatsApp / Telefone *</label>
                <input
                  className="input-control"
                  required
                  placeholder="(62) 99999-9999"
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>CNPJ *</label>
                <input
                  className="input-control"
                  required
                  placeholder="00.000.000/0001-00"
                  value={form.cnpj}
                  onChange={(e) => updateField("cnpj", e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Rua *</label>
                <input
                  className="input-control"
                  required
                  value={form.street}
                  onChange={(e) => updateField("street", e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Número *</label>
                <input
                  className="input-control"
                  required
                  value={form.number}
                  onChange={(e) => updateField("number", e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Bairro *</label>
                <input
                  className="input-control"
                  required
                  value={form.neighborhood}
                  onChange={(e) => updateField("neighborhood", e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Cidade *</label>
                <input
                  className="input-control"
                  required
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                />
              </div>

              <div className="form-field full">
                <label>Estado (UF) *</label>
                <input
                  className="input-control"
                  required
                  maxLength={2}
                  placeholder="GO"
                  value={form.state}
                  onChange={(e) => updateField("state", e.target.value.toUpperCase())}
                />
              </div>
            </>
          )}

          <div className="form-field full" style={{ marginTop: 6 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? "Processando..."
                : mode === "login"
                ? "Entrar no Painel"
                : "Cadastrar Loja"}
            </button>
          </div>
        </form>

        <div style={{ marginTop: 14, textAlign: "center", fontSize: "0.88rem", color: "#a1a1aa" }}>
          {mode === "login" ? (
            <>
              Ainda não cadastrou sua loja?{" "}
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
              >
                Cadastrar loja
              </button>
            </>
          ) : (
            <>
              Sua loja já tem conta?{" "}
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                Fazer login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
