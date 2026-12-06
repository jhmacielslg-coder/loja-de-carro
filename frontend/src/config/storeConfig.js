/**
 * Configuração central da loja.
 * Ao clonar a pasta "LOJA DE CARRO" para um novo cliente, edite apenas este arquivo
 * e os arquivos .env para personalizar marca, cores, contatos, banners e FAQ.
 */
export const storeConfig = {
  brandName: "AUTO VITRINE",
  brandHighlight: "MOTORS",
  tagline: "Seminovos e Repasses Selecionados",
  city: "Sua Cidade - UF",
  whatsappNumber: "5562999999999",
  whatsappDisplay: "(62) 99999-9999",
  instagramUrl: "https://instagram.com",
  telegramUrl: "",
  accentColor: "#e50914",

  categories: [
    { id: "todos", label: "Todos" },
    { id: "carro", label: "Carros" },
    { id: "suv", label: "SUVs" },
    { id: "pickup", label: "Pick-ups" },
    { id: "moto", label: "Motos" },
    { id: "utilitario", label: "Utilitários" },
  ],

  heroSlides: [
    {
      badge: "CONDIÇÕES ESPECIAIS",
      title: "Estoque Selecionado com Procedência e Garantia",
      subtitle:
        "Carros, SUVs, pick-ups e motos revisados, com documentação pronta para transferência imediata.",
      ctaLabel: "Explorar estoque",
      targetCategory: "todos",
      imageWeb: "/banners/banner-01-web.webp",
      imageMobile: "/banners/banner-01-mobile.webp",
      durationMs: 7000,
    },
    {
      badge: "COMPRA 100% ONLINE OU PRESENCIAL",
      title: "Financiamento Facilitado em até 60x",
      subtitle:
        "Simule sua entrada direto na ficha do veículo e fale com um consultor pelo WhatsApp sem burocracia.",
      ctaLabel: "Ver veículos",
      targetCategory: "carro",
      imageWeb: "/banners/banner-02-web.webp",
      imageMobile: "/banners/banner-02-mobile.webp",
      durationMs: 6500,
    },
    {
      badge: "GARANTIA E PROCEDÊNCIA",
      title: "Mais de 150 Itens Revisados antes da entrega!",
      subtitle:
        "Motor, câmbio, freios e suspensão com garantia real de loja.",
      ctaLabel: "Ver SUVs",
      targetCategory: "suv",
      imageWeb: "/banners/banner-03-web.webp",
      imageMobile: "/banners/banner-03-mobile.webp",
      durationMs: 6500,
    },
    {
      badge: "VENHA NOS VISITAR",
      title: "Seu Próximo Carro Está Aqui",
      subtitle:
        "Qualidade, confiança e as melhores oportunidades. Venha nos visitar.",
      ctaLabel: "Explorar estoque",
      targetCategory: "todos",
      imageWeb: "/banners/banner-04-web.webp",
      imageMobile: "/banners/banner-04-mobile.webp",
      durationMs: 6500,
    },
  ],

  benefits: [
    { title: "Garantia de Procedência", subtitle: "Laudo cautelar e histórico verificado" },
    { title: "Financiamento em até 60x", subtitle: "Parceria com os principais bancos" },
    { title: "Sem Débitos", subtitle: "Documentação pronta para transferir" },
    { title: "Atendimento Ágil", subtitle: "Negociação direta com a loja" },
  ],

  consultants: [
    { name: "Atendimento Principal", phone: "(62) 99999-9999", whatsapp: "5562999999999" },
  ],

  assistantFaq: [
    {
      id: "como-comprar",
      label: "Como comprar",
      keywords: ["comprar", "funciona", "adquirir", "negociar"],
      answer:
        "Você pode escolher o veículo aqui na vitrine, adicionar à sua Lista de Interesse ou clicar em 'Enviar no WhatsApp' na ficha do carro para falar direto com a loja e agendar visita ou compra online.",
    },
    {
      id: "pagamento",
      label: "Formas de pagamento",
      keywords: ["pagamento", "pagar", "financiar", "financiamento", "parcela", "entrada", "pix", "cartao", "cartão"],
      answer:
        "Aceitamos pagamento à vista (PIX/TED), financiamento bancário em até 60x (sujeito à aprovação) e analisamos seu veículo usado na troca.",
    },
    {
      id: "entrega",
      label: "Entrega e retirada",
      keywords: ["entrega", "entregam", "guincho", "frete", "retirar", "cidade", "estado"],
      answer:
        "Você pode retirar o veículo presencialmente no pátio da loja ou contratar envio por guincho/cegonha segurada para sua cidade.",
    },
    {
      id: "garantia",
      label: "Garantia e procedência",
      keywords: ["garantia", "procedencia", "procedência", "laudo", "sinistro", "leilao", "leilão", "documento"],
      answer:
        "Os veículos possuem verificação de chassi, placa e documentação. Consulte na ficha de cada oferta ou com o consultor as condições específicas de garantia.",
    },
    {
      id: "visita",
      label: "Agendar visita",
      keywords: ["visita", "agendar", "horario", "horário", "endereco", "endereço", "onde fica"],
      answer:
        "Para agendar sua visita presencial ao pátio e fazer test-drive, clique no botão do WhatsApp abaixo informando o veículo de interesse!",
    },
  ],
};
