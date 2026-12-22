# Deploy — GitHub Pages

Site de produção (project Pages):

**https://matheuspereira64.github.io/Wedding---M-B/**

O Vite gera o build em **`docs/`** com `base: '/Wedding---M-B/'`.

## 1. Ativar GitHub Pages (obrigatório)

> **Causa do 404 `main.tsx`:** se **Source** estiver em “Deploy from a branch” com pasta **`/` (raiz)**, o Pages publica o `index.html` de desenvolvimento (`<script src="/src/main.tsx">`). O browser pede `https://matheuspereira64.github.io/src/main.tsx` → **404**. O workflow Actions até gera o build certo, mas a fonte ativa continua sendo a raiz.

### Opção A — recomendada: GitHub Actions

1. Abra [Settings → Pages](https://github.com/MatheusPereira64/Wedding---M-B/settings/pages)
2. Em **Build and deployment → Source**, escolha **GitHub Actions** (não “Deploy from a branch”)
3. Em **Actions → Deploy GitHub Pages**, rode **Run workflow** (ou faça um push na `main`)

### Opção B — pasta `docs/` na branch

1. Em **Settings → Pages → Source**, escolha **Deploy from a branch**
2. Branch: `main` · Folder: **`/docs`** (não `/`)
3. Salve. Em 1–2 minutos o site deve carregar o JS/CSS gerados pelo Vite.

O workflow faz `vite build` → pasta `docs/` e, na opção A, publica só esse artefacto.

## 2. Secrets do EmailJS (obrigatório para RSVP)

O site em Pages é **estático** (sem Express). O RSVP envia e-mail via EmailJS.

Em **Settings → Secrets and variables → Actions**, crie:

| Secret | Origem |
|--------|--------|
| `VITE_EMAILJS_SERVICE_ID` | EmailJS → Email Services |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS → Email Templates |
| `VITE_EMAILJS_PUBLIC_KEY` | EmailJS → Account → Public Key |

O workflow injeta essas variáveis no `npm run build`.

Sem elas, o formulário RSVP em produção mostra erro de configuração.

## 3. Template EmailJS

- **To:** `matheuspereira6464@gmail.com`
- Inclua `{{attendance}}` ou `{{attendance_decision}}` para a decisão (Sim/Não) ficar clara
- Campos enviados: `guest_name`, `guest_email`, `guest_phone`, `attending`, `attendance`, `attendance_decision`, `notes`, `reply_to`, `to_email`

Veja `.env.example` para o texto sugerido do template.

## 4. Desenvolvimento local

```bash
cp .env.example .env   # preencha EmailJS se quiser testar o e-mail
npm install
npm run dev            # Vite + Express (RSVP via API se EmailJS não estiver no .env)
npm run build          # gera docs/ (preview: npm run preview → /Wedding---M-B/)
```

Com `VITE_EMAILJS_*` no `.env`, o RSVP usa EmailJS mesmo em `npm run dev`.
Sem elas, em desenvolvimento o formulário continua a usar `POST /api/rsvp` (Express).

## 5. Lista de presentes

A planilha continua sendo a base dos dados. O site lê e grava nela por um Apps Script publicado na conta Google dos noivos.

### Publicar o script

1. Na planilha, adicione uma coluna chamada **Imagem** à direita de "Observação" e cole nela o endereço da foto de cada item. Também valem as fórmulas `=IMAGE("...")` e, na coluna de link, `=HYPERLINK("...";"Ver presente")`. Item sem foto mostra as iniciais do casal.
2. Abra **Extensões → Apps Script**, apague o conteúdo do editor, cole o de [`apps-script/Code.gs`](apps-script/Code.gs) e salve.
3. Clique em **Implantar → Nova implantação**. Na engrenagem, escolha **App da Web**.
4. Em **Executar como**, escolha **Eu**. Em **Quem pode acessar**, escolha **Qualquer pessoa**.
5. Clique em **Implantar** e autorize. O Google pode mostrar um aviso de app não verificado, porque o script é seu: use **Avançado → Acessar**.
6. Copie o endereço que termina em `/exec` e abra em uma aba. Deve aparecer um texto começando com `{"ok":true,"gifts":[`.
7. Coloque o endereço em `gifts.apiUrl`, em `src/weddingData.ts`, e publique o site.

Se alterar o script depois, use **Implantar → Gerenciar implantações → editar → Nova versão**. Assim o endereço continua o mesmo.

### Endereço de entrega

O endereço aparece só para quem reservou um item comprado em loja. Ele **não fica no código**, que é público, e sim no projeto do Apps Script: em **Configurações do projeto → Propriedades do script**, crie a propriedade `ENDERECO_ENTREGA` com o endereço completo em uma linha. Para trocar, basta editar o valor. Sem a propriedade, o site não mostra o bloco.

### Convites impressos

O QR Code dos convites abre a planilha, e a aba "Escolher presente" leva o convidado ao site. Para esse caminho continuar funcionando:

1. **Mantenha a planilha aberta como "Leitor"** para quem tem o link.
2. **Não apague a pasta do Drive nem tire a planilha dela**, porque há convites com o QR da pasta.
3. **Deixe só a aba "Escolher presente" visível.** Para editar a lista, abra "Lista de Presentes" em **Exibir → Páginas ocultas** e oculte de novo ao terminar.

Abas ocultas não são uma proteção completa: alguém com conhecimento técnico ainda pode ler a coluna "Reservado por".

### Gerenciar a lista

Tudo é feito na planilha, na aba "Lista de Presentes":

- **Liberar uma reserva:** mude o Status para `Disponível` e apague "Reservado por".
- **Adicionar um item:** preencha uma nova linha, com um número novo em "Nº". Sem "Link de compra", o item é oferecido por PIX.
- **Não renomeie** a aba nem os títulos das colunas, porque o script os procura pelo nome.
