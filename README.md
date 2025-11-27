# 🔒 Segurança em Rede - Sistema de Alerta Colaborativo

Um aplicativo web moderno e responsivo para comunicação em tempo real e alerta de emergências em grupos (condomínios, prédios, comunidades, etc).

## ✨ Características Principais

- **🚨 Alerta de Emergência**: Notifica todos os membros do grupo instantaneamente
- **💬 Chat em Tempo Real**: Comunicação instantânea entre membros
- **📢 Avisos Importantes**: Gerenciador pode publicar avisos para todos
- **👥 Lista de Membros Online**: Veja quem está conectado agora
- **📱 Responsivo**: Funciona perfeitamente em desktop, tablet e mobile
- **🔐 Sincronização em Tempo Real**: Todos veem as mesmas informações
- **⚠️ Limite de 50 Usuários**: Suporta até 50 pessoas simultâneas por grupo
- **🔔 Notificações Push**: Alertas mesmo com a aba fechada
- **📳 Vibração do Celular**: Vibração em caso de emergência
- **🎵 Som de Alerta**: Alerta sonoro para emergências

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 14+ instalado
- Conta no Supabase (gratuita em [supabase.com](https://supabase.com))
- Editor de código (VS Code recomendado)

### Instalação

1. **Clone ou baixe o projeto**
   ```bash
   cd seguranca-em-rede
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure o Supabase**
   - Siga o guia em `SUPABASE_SETUP.md`
   - Crie um arquivo `.env.local` na raiz do projeto com:
   ```
   REACT_APP_SUPABASE_URL=https://seu-projeto.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=sua-chave-publica-aqui
   ```

4. **Inicie o servidor de desenvolvimento**
   ```bash
   npm start
   ```

5. **Acesse no navegador**
   ```
   http://localhost:3000
   ```

## 📖 Como Usar

### Para Criar um Grupo (Gerenciador)

1. Digite seu nome na tela de login
2. Clique em **"👑 SOU GERENCIADOR"**
3. Você receberá um código único (ex: `GRPABC123`)
4. Compartilhe este código com os membros via WhatsApp, SMS, etc

### Para Entrar em um Grupo (Membro)

1. Digite seu nome na tela de login
2. Digite o código do grupo que recebeu
3. Clique em **"🤝 ENTRAR NO GRUPO"**
4. Pronto! Você está conectado

### Funcionalidades Principais

#### 🚨 Alerta de Emergência
- Clique no botão vermelho **"ALERTA GERAL"**
- Confirme a ação (apenas em emergências reais!)
- Todos os membros receberão notificação instantânea
- O celular vibrará e haverá som de alerta

#### 🚔 Ligar para Polícia (190)
- Clique no botão azul **"LIGAR 190"**
- Será aberta a chamada de emergência
- Funciona em qualquer celular com sinal

#### 📞 Ligar para o Síndico
- Clique no botão verde **"LIGAR SÍNDICO"**
- Configure o número do síndico no código (linha 26)

#### 💬 Enviar Mensagens
- Digite sua mensagem no campo de texto
- Pressione Enter ou clique em enviar
- Todas as mensagens são sincronizadas em tempo real

#### 📢 Publicar Avisos (Apenas Gerenciador)
- Na seção "AVISOS IMPORTANTES"
- Digite o aviso e clique em "PUBLICAR AVISO"
- Todos os membros verão o aviso

#### 👥 Ver Membros Online
- Na seção "MEMBROS ONLINE"
- Veja quem está conectado agora
- Indica o tipo (gerenciador ou membro)

## ⚠️ Limite de 50 Usuários

Este aplicativo foi configurado para suportar **até 50 usuários simultâneos por grupo**.

### Como Funciona

- Quando 50 pessoas estão conectadas, novas tentativas de entrada são bloqueadas
- Um aviso é exibido: **"LIMITE DE 50 USUÁRIOS ATINGIDO!"**
- Quando alguém sair, uma nova pessoa pode entrar

### Se Precisar de Mais Usuários

1. **Upgrade do Supabase**: Migre para um plano pago
2. **Múltiplos Grupos**: Crie vários grupos com códigos diferentes
3. **Modificar Limite**: Edite a função no banco de dados (veja `SUPABASE_SETUP.md`)

## 🔧 Configuração Avançada

### Alterar Número do Síndico

Abra `src/App.js` e procure por:
```javascript
const SINDICO_PHONE = '5551999999999'; // ATUALIZE COM O NÚMERO REAL
```

Substitua pelo número real (com código do país e DDD).

### Personalizar Cores

O aplicativo usa Tailwind CSS. Você pode personalizar as cores editando as classes no `src/App.js`.

### Aumentar Limite de Usuários

1. Abra o SQL Editor no Supabase
2. Procure pela função `check_user_limit()`
3. Altere `IF user_count >= 50` para o número desejado

## 🚀 Deploy (Publicar Online)

### Opção 1: Vercel (Recomendado - Mais Fácil)

1. Acesse [vercel.com](https://vercel.com)
2. Clique em "Sign Up" e crie uma conta
3. Clique em "New Project"
4. Selecione este repositório (ou faça upload dos arquivos)
5. Configure as variáveis de ambiente:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`
6. Clique em "Deploy"
7. Seu site estará online em minutos!

### Opção 2: Netlify

1. Acesse [netlify.com](https://netlify.com)
2. Clique em "Sign Up"
3. Arraste a pasta `build` para o Netlify
4. Configure as variáveis de ambiente
5. Seu site estará online!

### Opção 3: GitHub Pages

1. Crie um repositório no GitHub
2. Faça push do código
3. Vá em Settings > Pages
4. Selecione a branch `main`
5. Seu site estará online em `seu-usuario.github.io`

## 📱 Recursos Técnicos

### Stack Tecnológico

- **Frontend**: React 18 + Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Ícones**: Lucide React
- **Build**: Create React App

### Estrutura de Pastas

```
seguranca-em-rede/
├── src/
│   ├── App.js          # Componente principal
│   ├── index.js        # Entrada da aplicação
│   └── index.css       # Estilos globais
├── public/
│   └── index.html      # HTML principal
├── package.json        # Dependências
├── SUPABASE_SETUP.md   # Guia de configuração
└── README.md           # Este arquivo
```

### Dependências Principais

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "lucide-react": "^0.303.0",
  "tailwindcss": "^3.4.0"
}
```

## 🔐 Segurança

### Boas Práticas Implementadas

- ✅ Validação de entrada do usuário
- ✅ Confirmação para ações críticas (emergência, logout)
- ✅ Sincronização em tempo real
- ✅ Limite de usuários para evitar sobrecarga
- ✅ Armazenamento seguro no Supabase

### Recomendações

- Nunca compartilhe suas chaves do Supabase publicamente
- Use HTTPS em produção
- Mantenha o Supabase atualizado
- Faça backup regular dos dados

## 🐛 Resolução de Problemas

### "Erro de conexão com Supabase"

- Verifique se as chaves estão corretas no `.env.local`
- Certifique-se de que o Supabase está online
- Verifique sua conexão de internet

### "Limite de 50 usuários atingido"

- Aguarde alguém sair do grupo
- Crie um novo grupo com um código diferente
- Considere fazer upgrade do Supabase

### "Notificações não funcionam"

- Permita notificações no navegador
- Verifique se o navegador suporta notificações
- Tente em outro navegador

### "Chat não sincroniza"

- Atualize a página (F5)
- Verifique sua conexão de internet
- Verifique se o Supabase está respondendo

## 📞 Suporte e Contribuições

- Documentação do Supabase: [supabase.com/docs](https://supabase.com/docs)
- Documentação do React: [react.dev](https://react.dev)
- Tailwind CSS: [tailwindcss.com](https://tailwindcss.com)

## 📄 Licença

Este projeto é de código aberto e pode ser usado livremente.

## 🎉 Próximos Passos

1. ✅ Configure o Supabase seguindo `SUPABASE_SETUP.md`
2. ✅ Teste localmente com `npm start`
3. ✅ Faça deploy em Vercel, Netlify ou GitHub Pages
4. ✅ Compartilhe o link com seus usuários
5. ✅ Monitore o número de usuários conectados

---

**Desenvolvido com ❤️ para segurança e comunicação em comunidades.**

**Versão**: 1.0.0  
**Última atualização**: Novembro 2025
