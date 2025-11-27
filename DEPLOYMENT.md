# 🚀 Guia de Deployment - Segurança em Rede

Este guia mostra como publicar seu aplicativo em plataformas **100% GRATUITAS** com domínio gratuito.

---

## 📋 Resumo das Opções

| Plataforma | Custo | Domínio | Facilidade | Recomendação |
|-----------|-------|--------|-----------|--------------|
| **Vercel** | Gratuito | Gratuito | ⭐⭐⭐⭐⭐ | ✅ MELHOR |
| **Netlify** | Gratuito | Gratuito | ⭐⭐⭐⭐ | ✅ BOM |
| **GitHub Pages** | Gratuito | Gratuito | ⭐⭐⭐ | ✅ FUNCIONA |
| **Firebase** | Gratuito | Gratuito | ⭐⭐⭐ | ✅ FUNCIONA |

---

## 🥇 OPÇÃO 1: VERCEL (Recomendado - Mais Fácil!)

### Por que escolher Vercel?

- ✅ Deploy em 1 clique
- ✅ Domínio gratuito automático
- ✅ Suporta variáveis de ambiente
- ✅ Integração com GitHub
- ✅ Melhor performance

### Passo a Passo

#### 1️⃣ Preparar o Código

1. Certifique-se de que o código está pronto em `/home/ubuntu/seguranca-em-rede/`
2. O arquivo `build/` já foi criado automaticamente

#### 2️⃣ Criar Conta no Vercel

1. Acesse [vercel.com](https://vercel.com)
2. Clique em **"Sign Up"** (Cadastrar)
3. Escolha uma opção:
   - GitHub (recomendado)
   - Google
   - Email

#### 3️⃣ Fazer Upload do Projeto

**Opção A: Via GitHub (Recomendado)**

1. Crie um repositório no GitHub:
   - Acesse [github.com/new](https://github.com/new)
   - Nome: `seguranca-em-rede`
   - Clique em "Create repository"

2. Faça upload do código:
   ```bash
   cd /home/ubuntu/seguranca-em-rede
   git init
   git add .
   git commit -m "Primeira versão do Segurança em Rede"
   git branch -M main
   git remote add origin https://github.com/seu-usuario/seguranca-em-rede.git
   git push -u origin main
   ```

3. No Vercel, clique em **"New Project"**
4. Selecione seu repositório `seguranca-em-rede`
5. Clique em **"Import"**

**Opção B: Via Upload Direto**

1. No Vercel, clique em **"New Project"**
2. Clique em **"Continue with Git"**
3. Arraste a pasta `build/` para o Vercel

#### 4️⃣ Configurar Variáveis de Ambiente

1. No painel do Vercel, vá em **"Settings"** → **"Environment Variables"**
2. Adicione:
   - **Name**: `REACT_APP_SUPABASE_URL`
   - **Value**: `https://seu-projeto.supabase.co`
3. Clique em **"Add"**
4. Repita para `REACT_APP_SUPABASE_ANON_KEY`

#### 5️⃣ Deploy

1. Clique em **"Deploy"**
2. Aguarde alguns segundos
3. Seu site estará online em: `https://seu-projeto.vercel.app`

---

## 🥈 OPÇÃO 2: NETLIFY

### Passo a Passo

#### 1️⃣ Criar Conta

1. Acesse [netlify.com](https://netlify.com)
2. Clique em **"Sign Up"**
3. Escolha GitHub, Google ou Email

#### 2️⃣ Fazer Upload

**Opção A: Via GitHub**

1. Conecte seu repositório GitHub
2. Clique em **"New site from Git"**
3. Selecione `seguranca-em-rede`
4. Configure:
   - **Build command**: `npm run build`
   - **Publish directory**: `build`

**Opção B: Drag & Drop**

1. Clique em **"Deploys"**
2. Arraste a pasta `build/` para a área de upload
3. Pronto! Seu site está online

#### 3️⃣ Configurar Variáveis

1. Vá em **"Site settings"** → **"Build & deploy"** → **"Environment"**
2. Adicione suas variáveis do Supabase

---

## 🥉 OPÇÃO 3: GITHUB PAGES

### Passo a Passo

#### 1️⃣ Criar Repositório

1. Acesse [github.com/new](https://github.com/new)
2. Nome: `seu-usuario.github.io`
3. Clique em **"Create repository"**

#### 2️⃣ Fazer Upload

```bash
cd /home/ubuntu/seguranca-em-rede/build
git init
git add .
git commit -m "Deploy Segurança em Rede"
git branch -M main
git remote add origin https://github.com/seu-usuario/seu-usuario.github.io.git
git push -u origin main
```

#### 3️⃣ Acessar

Seu site estará em: `https://seu-usuario.github.io`

---

## 🔥 OPÇÃO 4: FIREBASE HOSTING

### Passo a Passo

#### 1️⃣ Instalar Firebase CLI

```bash
npm install -g firebase-tools
```

#### 2️⃣ Fazer Login

```bash
firebase login
```

#### 3️⃣ Inicializar Projeto

```bash
cd /home/ubuntu/seguranca-em-rede
firebase init hosting
```

Respostas:
- **Project**: Crie um novo projeto
- **Public directory**: `build`
- **Single-page app**: `Yes`

#### 4️⃣ Deploy

```bash
firebase deploy
```

Seu site estará em: `https://seu-projeto.firebaseapp.com`

---

## ⚙️ Configuração Pós-Deploy

### 1️⃣ Adicionar Variáveis de Ambiente

Todas as plataformas permitem adicionar variáveis:

```
REACT_APP_SUPABASE_URL = https://seu-projeto.supabase.co
REACT_APP_SUPABASE_ANON_KEY = sua-chave-publica-aqui
```

### 2️⃣ Redeployar Após Mudanças

**Vercel**: Automático quando você faz push no GitHub
**Netlify**: Automático quando você faz push no GitHub
**GitHub Pages**: Automático quando você faz push
**Firebase**: Execute `firebase deploy` novamente

### 3️⃣ Configurar Domínio Personalizado (Opcional)

Todas as plataformas permitem adicionar seu próprio domínio:

1. Compre um domínio em:
   - [Namecheap](https://namecheap.com) (barato)
   - [Google Domains](https://domains.google)
   - [Hostinger](https://hostinger.com)

2. Configure os DNS apontando para a plataforma
3. Adicione o domínio nas configurações da plataforma

---

## 🔐 Segurança - Proteger Chaves

### ⚠️ NUNCA faça isso:

```javascript
// ❌ ERRADO - Chaves expostas no código
const SUPABASE_URL = 'https://seu-projeto.supabase.co';
const SUPABASE_ANON_KEY = 'sua-chave-publica-aqui';
```

### ✅ SEMPRE faça isso:

```javascript
// ✅ CORRETO - Variáveis de ambiente
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;
```

---

## 🧪 Testar Antes de Publicar

```bash
# 1. Build local
npm run build

# 2. Servir localmente
npm install -g serve
serve -s build

# 3. Acessar em http://localhost:3000
# 4. Testar todos os botões
# 5. Verificar console para erros
```

---

## 📊 Comparação de Performance

| Plataforma | Tempo de Build | Tempo de Deploy | Uptime |
|-----------|---|---|---|
| Vercel | ~2 min | Automático | 99.99% |
| Netlify | ~2 min | Automático | 99.99% |
| GitHub Pages | ~1 min | Automático | 99.9% |
| Firebase | ~1 min | Manual | 99.95% |

---

## 🆘 Solução de Problemas

### "Erro 404 - Página não encontrada"

**Solução**: Certifique-se de que:
- O arquivo `build/index.html` existe
- A pasta `build/` foi feita upload corretamente
- Você está acessando a URL correta

### "Variáveis de ambiente não funcionam"

**Solução**:
1. Verifique se as variáveis foram adicionadas corretamente
2. Redeploye o aplicativo
3. Limpe o cache do navegador (Ctrl+Shift+Del)

### "Supabase não conecta"

**Solução**:
1. Verifique se as chaves estão corretas
2. Verifique se o Supabase está online
3. Verifique se as tabelas foram criadas
4. Verifique os logs no console (F12)

### "Botões não funcionam"

**Solução**:
1. Abra o console (F12)
2. Procure por erros vermelhos
3. Verifique a conexão de internet
4. Tente recarregar a página

---

## 📱 Testar em Dispositivos Móveis

Após fazer deploy, teste em um celular:

1. Abra o link do seu site no navegador do celular
2. Teste os botões
3. Teste as notificações
4. Teste a vibração

---

## 🎯 Próximos Passos

1. ✅ Escolha uma plataforma (Vercel recomendado)
2. ✅ Crie uma conta
3. ✅ Faça o deploy
4. ✅ Configure as variáveis de ambiente
5. ✅ Teste em desktop e mobile
6. ✅ Compartilhe o link com seus usuários

---

## 📞 Suporte

- **Vercel**: [vercel.com/docs](https://vercel.com/docs)
- **Netlify**: [docs.netlify.com](https://docs.netlify.com)
- **GitHub Pages**: [pages.github.com](https://pages.github.com)
- **Firebase**: [firebase.google.com/docs](https://firebase.google.com/docs)

---

**Parabéns! Seu aplicativo está pronto para ir ao ar! 🎉**
