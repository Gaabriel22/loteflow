import {
  premiumContactEmail,
  premiumInterestHref,
} from "@/lib/premium-interest"
import { Button } from "./ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card"

export function PremiumInterest() {
  return (
    <section
      id="interesse-premium"
      aria-labelledby="premium-interest-title"
      className="min-w-0 py-12 sm:py-16"
    >
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>
            <h2
              id="premium-interest-title"
              className="font-inherit text-inherit"
            >
              Tem interesse em uma possível versão premium?
            </h2>
          </CardTitle>
          <CardDescription>
            A ideia está em avaliação. Ainda não há plano pago, preço ou data
            definidos. Os recursos atuais podem ser usados sem cadastro ou
            pagamento.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid min-w-0 gap-3">
          <p className="text-sm leading-6 text-muted-foreground">
            Se essa proposta for útil para seu trabalho, conte quais tarefas
            gostaria de simplificar. Seu interesse ajuda a avaliar os próximos
            passos, sem compromisso de compra.
          </p>
          <p
            id="premium-interest-destination"
            className="text-sm leading-6 text-muted-foreground"
          >
            O botão abre uma mensagem editável no seu aplicativo de e-mail para{" "}
            <span className="wrap-anywhere">{premiumContactEmail}</span>. Você
            decide se quer enviar.
          </p>
          <p
            id="premium-interest-privacy"
            className="text-sm leading-6 text-muted-foreground"
          >
            Nenhum arquivo ou valor da planilha é anexado automaticamente. O
            site não registra seu contato nem confirma o envio.
          </p>
        </CardContent>
        <CardFooter className="flex min-w-0 flex-col items-start gap-3">
          <Button
            className="h-auto min-h-11 max-w-full whitespace-normal"
            nativeButton={false}
            render={
              <a
                href={premiumInterestHref}
                role="link"
                aria-label="Tenho interesse na versão premium por e-mail"
                aria-describedby="premium-interest-destination premium-interest-privacy"
              />
            }
          >
            Tenho interesse
          </Button>
          <p className="text-sm leading-6 text-muted-foreground">
            Se o aplicativo não abrir, copie o endereço acima e escreva
            manualmente.
          </p>
        </CardFooter>
      </Card>
    </section>
  )
}
