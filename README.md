# Matheus & Brena

Convite digital do casamento de **Matheus e Brena**, em **26 de março de 2027**, na **Maison Myrla Eventos**, em Manaus.

O convidado descobre quando e onde é a festa, confirma presença e escolhe um presente, sem instalar nada e sem criar conta.

**[Abrir o site](https://matheuspereira64.github.io/Wedding---M-B/)**

[![Página inicial do site, com os nomes do casal, a data e o botão de confirmar presença](.github/images/inicio.jpg)](https://matheuspereira64.github.io/Wedding---M-B/)

## Índice

- [O que o site tem](#o-que-o-site-tem)
- [Como a lista de presentes funciona](#como-a-lista-de-presentes-funciona)
- [Como rodar no computador](#como-rodar-no-computador)
- [Como mudar o conteúdo](#como-mudar-o-conteúdo)
- [Como publicar](#como-publicar)
- [Confirmação de presença](#confirmação-de-presença)
- [Área dos noivos](#área-dos-noivos)
- [Estrutura do projeto](#estrutura-do-projeto)
- [O que ainda falta](#o-que-ainda-falta)

## O que o site tem

| Seção | O que o convidado encontra |
|-------|----------------------------|
| **Início** e contagem | Nomes, data, local e quanto falta para o dia |
| **Local** | Endereço, mapa, rota no Google Maps e "Salvar na agenda" |
| **Programação** e traje | Horários da noite, dicas de roupa e as paletas de madrinhas e padrinhos |
| **Confirmar presença** | Formulário curto, com prazo até 11 de março de 2027 |
| **Presentes** | Vitrine com fotos, filtros e reserva |
| **Dúvidas** | Respostas curtas, com atalho para a seção que tem os detalhes |
| **Nossa história**, os noivos e galeria | Linha do tempo, retratos e fotos |

### No computador

| Local | Traje |
|-------|-------|
| ![Seção Local, com endereço, botão do Google Maps e mapa](.github/images/local.jpg) | ![Seção Traje, com as paletas de cores de madrinhas e padrinhos](.github/images/traje.jpg) |

| Presentes | Confirmar presença |
|-----------|--------------------|
| ![Vitrine de presentes, com filtros por categoria e fotos dos produtos](.github/images/presentes.jpg) | ![Formulário de confirmação de presença, com o prazo em destaque](.github/images/confirmar.jpg) |

### No celular

A maioria dos convidados abre pelo celular, então o site é pensado primeiro para ele.

| Início | Presentes | Reserva | Dúvidas |
|--------|-----------|---------|---------|
| ![Página inicial no celular](.github/images/celular-inicio.jpg) | ![Lista de presentes no celular](.github/images/celular-presentes.jpg) | ![Painel para reservar um presente no celular](.github/images/celular-reserva.jpg) | ![Dúvidas frequentes no celular](.github/images/celular-duvidas.jpg) |

## Como a lista de presentes funciona

A lista fica em uma planilha do Google, que os noivos editam normalmente. Um script do Google (Apps Script) liga a planilha ao site:

```mermaid
flowchart LR
  QR[QR Code do convite] --> Aba[Aba de entrada da planilha]
  Aba --> Site[Vitrine no site]
  Site -->|reserva, compra ou desiste| Script[Apps Script]
  Script -->|status e nome| Planilha[(Planilha dos noivos)]
  Planilha -->|itens, preços e status| Script
  Script --> Site
```

1. O convidado escolhe um item, informa o nome e reserva.
2. A planilha recebe o status **Reservado** e o nome da pessoa.
3. O site mostra o endereço de entrega e o link da loja. Itens sem link são oferecidos por PIX.
4. Depois de comprar, ele toca em **Já comprei**, e o status muda para **Comprado**.

**Cuidados que o script toma**

- Duas pessoas não conseguem reservar o mesmo item: cada gravação trava a planilha por um instante.
- Só quem fez a reserva pode confirmar ou desistir, no mesmo aparelho e navegador.
- Os nomes dos convidados não são enviados ao site.
- O endereço de entrega não está neste repositório, que é público. Ele fica nas propriedades do script e só é enviado a quem tem uma reserva.

> [!IMPORTANT]
> O site rodando no computador usa a **planilha de verdade**. Se reservar algo para testar, use **Desistir da reserva** em seguida.

O dia a dia da lista e a publicação do script estão no [DEPLOY.md](DEPLOY.md#5-lista-de-presentes).

## Como rodar no computador

Precisa do [Node.js](https://nodejs.org) 20.19 ou superior.

```bash
npm install
npm run dev
```

O site abre em http://localhost:5173. O comando também sobe uma API local em http://localhost:8787, usada só para testar a confirmação de presença sem enviar e-mail.

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Site e API local |
| `npm run dev:web` | Só o site |
| `npm run dev:api` | Só a API local |
| `npm run build` | Confere os tipos e gera a versão de produção em `docs/` |
| `npm run preview` | Abre a versão de produção gerada |

As variáveis de ambiente são opcionais. Para usá-las, copie o [`.env.example`](.env.example) para `.env`:

| Variável | Para que serve |
|----------|----------------|
| `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` | Enviar a confirmação de presença por e-mail |
| `VITE_GIFTS_API_URL` | Usar outro endereço para a lista de presentes durante os testes |

## Como mudar o conteúdo

| Para mudar | Onde |
|------------|------|
| Textos, data, local, programação, traje, dúvidas, prazo, história e galeria | [`src/weddingData.ts`](src/weddingData.ts) |
| Itens, preços, links, fotos e status dos presentes | Planilha do Google, sem publicar o site de novo |
| Endereço de entrega | Propriedades do script ([como fazer](DEPLOY.md#endereço-de-entrega)) |
| Cores, letras e espaçamentos | [`src/styles/tokens.css`](src/styles/tokens.css) |

Se mudar a data ou o local, atualize também [`public/casamento.ics`](public/casamento.ics), o arquivo do "Salvar na agenda".

As regras visuais do projeto estão no [DESIGN.md](DESIGN.md).

| Cor | Código | Uso |
|-----|--------|-----|
| Burgundy | `#7A1F32` | Botões e destaques |
| Ouro | `#C4A574` | Filetes e ornamentos |
| Marfim | `#F7F4EC` | Fundo |
| Vinho-escuro | `#2C181C` | Texto |

Títulos em Playfair Display e textos em DM Sans.

## Como publicar

O trabalho acontece na branch `development`. Tudo o que entra na `main` é publicado sozinho no GitHub Pages, em cerca de um minuto, pelo workflow [`deploy-pages.yml`](.github/workflows/deploy-pages.yml). Mudanças só em arquivos `.md` não disparam a publicação.

Em **Settings → Pages**, a origem precisa ser **GitHub Actions**. A pasta `docs/` deste repositório é uma cópia antiga e não é publicada.

A configuração completa, com e-mail e lista de presentes, está no [DEPLOY.md](DEPLOY.md).

## Confirmação de presença

O formulário pede nome, telefone e se a pessoa vai. E-mail e observações são opcionais. O convite é pessoal, por isso não há campo de acompanhantes.

| Onde | Para onde vai a resposta |
|------|--------------------------|
| Site publicado | E-mail dos noivos, pelo [EmailJS](https://www.emailjs.com) |
| Computador, com EmailJS no `.env` | O mesmo e-mail |
| Computador, sem EmailJS | `server/data/rsvps.json`, pela API local |

<details>
<summary>Rotas da API local</summary>

| Método | Rota | Função |
|--------|------|--------|
| GET | `/api/health` | Confere se a API está no ar |
| POST | `/api/rsvp` | Grava uma confirmação |
| GET | `/api/gifts` | Devolve o endereço da planilha de presentes |

</details>

## Área dos noivos

Página separada em `admin.html`, com acesso pelo rodapé do site. Mostra quem respondeu, quem vai e quem falta, com busca, filtros, lembrete por WhatsApp e exportação em CSV.

> [!WARNING]
> Hoje é **só uma demonstração**: os dados são fictícios, ficam no navegador e não se misturam com as confirmações reais. Login: `noivos@demo.local` / `convite2027`.

O plano é ligar a AWS (Cognito, DynamoDB e Amplify). As telas leem tudo pelas interfaces `AuthService` e `InviteRepository`, em [`src/admin/data.ts`](src/admin/data.ts), então basta criar adaptadores novos e trocá-los nesse arquivo.

## Estrutura do projeto

```
src/
  weddingData.ts      conteúdo do casamento
  components/
    layout/           menu e rodapé
    sections/         cada seção da página
    ui/               botão, dúvidas, fotos ampliadas, QR Code
  api/                confirmação de presença e presentes
  admin/              área dos noivos (demonstração)
  hooks/              contagem, menu ativo e links diretos
  styles/             cores e estilos globais
apps-script/Code.gs   script que liga a planilha ao site
public/               arquivos servidos como estão (agenda, ícone)
server/               API local, só para desenvolvimento
.github/workflows/    publicação automática
```

**Tecnologias:** React 19, TypeScript e Vite no site; Google Apps Script e Planilhas na lista de presentes; EmailJS nas confirmações; Express na API local.

## O que ainda falta

- [ ] Trocar as fotos de banco de imagens pelas fotos do casal
- [ ] Adicionar um WhatsApp para dúvidas
- [ ] Completar as fotos de 15 presentes
- [ ] Ligar a área dos noivos a dados reais
