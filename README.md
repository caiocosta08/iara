Aqui está um **README.md simples e completo**, atendendo exatamente às exigências solicitadas:

---

````markdown
# 🧠 IARA — Inteligência para Análise de Resultados Acadêmicos

IARA é uma plataforma interativa que utiliza Inteligência Artificial para analisar dados educacionais, identificar **escolas modelo de sucesso** e gerar **planos de ação personalizados** para outras escolas com contextos semelhantes.

O sistema combina análise de similaridade com LLMs (Large Language Models) e apresenta os resultados em um **dashboard visual e dinâmico**, permitindo explorar indicadores, diagnósticos e estimativas de impacto social e financeiro.

---

## 👥 Membros da Equipe

| Nome | E-mail |
|------|--------|
| **Caio Costa** | caio.costa@acutistecnologia.com |
| **Cauê Costa** | caue.costa@acutistecnologia.com |
| **Fernando D'Ávila** | fernando.davila@acutistecnologia.com |

---

## ⚙️ Configuração do Projeto

### 1. Pré-requisitos

Certifique-se de ter instalado:
- **Node.js** (v18 ou superior)
- **PostgreSQL** (rodando localmente)
- **npm** ou **yarn**

---

### 2. Clonar o Repositório

```bash
git clone https://github.com/caiocosta08/iara.git
cd iara
````

---

### 3. Instalar Dependências

```bash
npm install
```

---

### 4. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz com o conteúdo:

```bash
DATABASE_URL="postgresql://usuario:senha@localhost:5432/iara_db?schema=public"
OPENAI_API_KEY="sua_chave_openai_aqui"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

---

### 5. Configurar o Banco de Dados

```bash
npx prisma generate
npx prisma db push
```

---

### 6. Adicionar os Dados de Entrada

Coloque os arquivos de dados CSV dentro da pasta `/data`:

```
data/teste.csv
data/escolas_de_sucesso.csv
```

Esses arquivos serão utilizados pelo backend para realizar as análises de similaridade e gerar os planos de ação.

---

### 7. Executar o Projeto

```bash
npm run dev
```

Abra no navegador:
👉 [http://localhost:3000](http://localhost:3000)

---

## 💡 Uso

1. Acesse o **Dashboard** para visualizar estatísticas e indicadores gerais.
2. Clique em **“Criar nova análise”** para buscar uma escola e iniciar o processamento.
3. Acompanhe o status da análise em tempo real — a página atualiza automaticamente.
4. Consulte o **Histórico** para rever relatórios gerados anteriormente.

---

## 🧩 Tecnologias Principais

* **Next.js 14 (App Router)**
* **TypeScript**
* **TailwindCSS + shadcn/ui + Framer Motion**
* **Prisma ORM + PostgreSQL**
* **OpenAI API**
* **Lucide Icons**

---

## 📝 Licença

Este projeto é distribuído sob a licença **MIT**.
Sinta-se à vontade para usar, modificar e distribuir, desde que mantenha os créditos aos autores originais.

```
Copyright (c) 2025
Caio Costa, Cauê Costa, Fernando D'Ávila
```

---

## 🌍 Contato

Para dúvidas ou sugestões, entre em contato com a equipe:

* [caio.costa@acutistecnologia.com](mailto:caio.costa@acutistecnologia.com)
* [caue.costa@acutistecnologia.com](mailto:caue.costa@acutistecnologia.com)
* [fernando.davila@acutistecnologia.com](mailto:fernando.davila@acutistecnologia.com)
