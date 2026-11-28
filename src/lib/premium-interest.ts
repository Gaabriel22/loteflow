export const premiumContactEmail = "gabrielvieira2205@gmail.com"

const subject = "Interesse em uma possível versão premium do LoteFlow"
const body = [
  "Olá! Tenho interesse em uma possível versão premium do LoteFlow.",
  "",
  "As tarefas que eu gostaria de simplificar são:",
  "",
].join("\r\n")

export const premiumInterestHref = `mailto:${premiumContactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
