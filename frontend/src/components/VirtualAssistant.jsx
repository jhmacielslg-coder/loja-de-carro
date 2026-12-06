import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { storeConfig } from "../config/storeConfig";
import { formatCurrencyBRL, parsePriceNumber } from "../services/api";

function normalizeText(str) {
  return String(str || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function extractMaxPrice(normalizedText) {
  // Detecta padrões como "ate 80 mil", "até 80k", "ate 65000", "abaixo de 50.000"
  const milMatch = normalizedText.match(/(?:ate|abaixo de|menos de|max|no maximo)?\s*(\d+(?:[.,]\d+)?)\s*(?:mil|k)\b/);
  if (milMatch) {
    return Number(milMatch[1].replace(",", ".")) * 1000;
  }
  const fullMatch = normalizedText.match(/(?:ate|abaixo de|menos de|r\$)\s*(\d{2,3}(?:\.\d{3})+|\d{5,6})\b/);
  if (fullMatch) {
    return Number(fullMatch[1].replace(/\./g, ""));
  }
  return null;
}

const STOP_WORDS = new Set([
  "tem",
  "voce",
  "voces",
  "algum",
  "alguma",
  "carro",
  "carros",
  "veiculo",
  "veiculos",
  "moto",
  "motos",
  "ate",
  "por",
  "com",
  "sem",
  "qual",
  "quais",
  "quero",
  "procurando",
  "procuro",
  "disponivel",
  "disponiveis",
  "preco",
  "valor",
  "mil",
  "reais",
  "abaixo",
  "menos",
  "de",
  "da",
  "do",
  "em",
  "no",
  "na",
  "para",
  "um",
  "uma",
]);

function answerFromCatalogAndFaq(question, vehicles) {
  const norm = normalizeText(question);

  // 1. Verifica FAQ configurada
  for (const faq of storeConfig.assistantFaq) {
    if (faq.keywords.some((kw) => norm.includes(normalizeText(kw)))) {
      return { text: faq.answer, matchedVehicles: [], fallbackQuestion: null };
    }
  }

  // 2. Busca inteligente local no estoque real carregado da API
  const maxPrice = extractMaxPrice(norm);
  const categoryHints = {
    carro: ["carro", "carros", "sedan", "hatch"],
    moto: ["moto", "motos", "cg", "hornet", "fazer", "bros", "pcx", "xre"],
    suv: ["suv", "suvs", "compass", "tiguan", "tracker", "creta", "hrv", "t-cross"],
    pickup: ["pickup", "pick-up", "caminhonete", "hilux", "s10", "ranger", "l200", "saveiro", "toro"],
    utilitario: ["utilitario", "utilitarios", "furgao", "van", "master", "sprinter", "ducato"],
  };

  let inferredCategory = null;
  for (const [cat, words] of Object.entries(categoryHints)) {
    if (words.some((w) => norm.includes(w))) {
      inferredCategory = cat;
      break;
    }
  }

  const tokens = norm
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t) && !/^\d+$/.test(t));

  const available = (vehicles || []).filter((v) => v.status !== "sold");

  const matches = available.filter((v) => {
    const price = parsePriceNumber(v.price);
    if (maxPrice !== null && price > 0 && price > maxPrice) {
      return false;
    }
    if (inferredCategory && normalizeText(v.type) !== inferredCategory && tokens.length === 0) {
      return false;
    }
    if (tokens.length === 0) {
      return maxPrice !== null || inferredCategory !== null;
    }
    const haystack = normalizeText(`${v.brand} ${v.name} ${v.type} ${v.year} ${v.color}`);
    return tokens.some((tok) => haystack.includes(tok));
  });

  if (matches.length > 0) {
    const top = matches.slice(0, 4);
    const intro =
      maxPrice !== null
        ? `Encontrei ${matches.length} opção(ões) no estoque dentro do valor informado:`
        : `Encontrei ${matches.length} opção(ões) no estoque para sua busca:`;
    return { text: intro, matchedVehicles: top, fallbackQuestion: null };
  }

  // 3. Fallback elegante para WhatsApp levando a dúvida
  return {
    text: "Não encontrei um veículo exato com esses critérios no catálogo agora, mas um consultor pode verificar novas entradas para você pelo WhatsApp:",
    matchedVehicles: [],
    fallbackQuestion: question,
  };
}

export default function VirtualAssistant({ vehicles, onSelectVehicle }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      sender: "bot",
      text: `Olá! Sou o atendimento virtual da ${storeConfig.brandName}. Pergunte sobre um modelo/preço (ex.: "Tem Civic até 80 mil?") ou escolha um tópico abaixo.`,
    },
  ]);

  function pushQuestion(text) {
    const clean = text.trim();
    if (!clean) return;

    const userMsg = { id: `u-${Date.now()}`, sender: "user", text: clean };
    const reply = answerFromCatalogAndFaq(clean, vehicles);
    const botMsg = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      text: reply.text,
      vehicles: reply.matchedVehicles,
      fallbackQuestion: reply.fallbackQuestion,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    pushQuestion(input);
  }

  const whatsappBase = storeConfig.whatsappNumber.replace(/\D/g, "");

  if (!open) {
    return (
      <button
        type="button"
        className="assistant-fab"
        onClick={() => setOpen(true)}
        aria-label="Abrir atendimento virtual"
      >
        <Sparkles size={18} />
        <span>Atendimento Virtual</span>
      </button>
    );
  }

  return (
    <section className="assistant-window" aria-label="Assistente virtual">
      <div className="assistant-header">
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
            Atendimento {storeConfig.brandName}
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
            Consulta ao estoque em tempo real · custo zero
          </div>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => setOpen(false)}
          aria-label="Fechar atendimento"
        >
          <X size={16} />
        </button>
      </div>

      <div className="assistant-messages">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`msg-bubble ${msg.sender === "user" ? "msg-user" : "msg-bot"}`}
          >
            <div>{msg.text}</div>

            {msg.vehicles && msg.vehicles.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                {msg.vehicles.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className="btn btn-sm"
                    style={{ justifyContent: "space-between", borderRadius: 10 }}
                    onClick={() => onSelectVehicle(v)}
                  >
                    <span>
                      {v.brand} {v.name} ({v.year})
                    </span>
                    <strong>{formatCurrencyBRL(v.price)}</strong>
                  </button>
                ))}
              </div>
            )}

            {msg.fallbackQuestion && (
              <div style={{ marginTop: 8 }}>
                <a
                  href={`https://wa.me/${whatsappBase}?text=${encodeURIComponent(
                    `Olá! Vim pelo atendimento virtual do site. Minha dúvida: "${msg.fallbackQuestion}"`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-sm btn-primary"
                >
                  <MessageCircle size={14} />
                  <span>Falar no WhatsApp</span>
                </a>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="assistant-chips">
        {storeConfig.assistantFaq.map((faq) => (
          <button
            key={faq.id}
            type="button"
            className="pill"
            style={{ fontSize: "0.76rem", padding: "5px 10px" }}
            onClick={() => pushQuestion(faq.label)}
          >
            {faq.label}
          </button>
        ))}
      </div>

      <form className="assistant-input-row" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ex.: Tem Civic até 80 mil?"
          aria-label="Escreva sua dúvida"
        />
        <button type="submit" className="btn btn-sm btn-primary" aria-label="Enviar">
          <Send size={15} />
        </button>
      </form>
    </section>
  );
}
