# 🔧 Guia de Configuração do Supabase - Segurança em Rede

## ⚠️ IMPORTANTE: LIMITE DE 50 USUÁRIOS SIMULTÂNEOS

Este aplicativo foi configurado para suportar **até 50 usuários simultâneos** no banco de dados Supabase. Se você tentar conectar mais de 50 pessoas, o sistema exibirá um aviso e bloqueará novas conexões.

---

## 📋 Passo a Passo para Configurar o Supabase

### 1️⃣ Criar uma Conta no Supabase

1. Acesse [https://supabase.com](https://supabase.com)
2. Clique em **"Sign Up"** (Cadastrar)
3. Use seu email ou conta Google para criar uma conta
4. Confirme seu email

### 2️⃣ Criar um Novo Projeto

1. Após fazer login, clique em **"New Project"** (Novo Projeto)
2. Preencha os dados:
   - **Project Name**: `seguranca-em-rede` (ou outro nome de sua escolha)
   - **Database Password**: Crie uma senha forte (salve em um lugar seguro!)
   - **Region**: Escolha a região mais próxima de você (ex: `South America - São Paulo`)
3. Clique em **"Create New Project"**
4. Aguarde a criação (pode levar alguns minutos)

### 3️⃣ Obter as Chaves de Acesso

1. No painel do Supabase, clique em **"Settings"** (Configurações) no menu esquerdo
2. Clique em **"API"**
3. Você verá:
   - **Project URL**: Copie este valor
   - **anon public**: Copie este valor (é a chave pública)

### 4️⃣ Criar as Tabelas do Banco de Dados

1. No painel do Supabase, clique em **"SQL Editor"** no menu esquerdo
2. Clique em **"New Query"** (Nova Query)
3. Cole o seguinte código SQL:

```sql
-- Tabela de Grupos
CREATE TABLE groups (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(10) UNIQUE NOT NULL,
  manager_name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  user_count INT DEFAULT 0
);

-- Tabela de Usuários
CREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  group_code VARCHAR(10) NOT NULL REFERENCES groups(code) ON DELETE CASCADE,
  user_type VARCHAR(20) NOT NULL,
  joined_at TIMESTAMP DEFAULT NOW()
);

-- Tabela de Mensagens
CREATE TABLE messages (
  id BIGSERIAL PRIMARY KEY,
  group_code VARCHAR(10) NOT NULL REFERENCES groups(code) ON DELETE CASCADE,
  sender VARCHAR(100) NOT NULL,
  user_id VARCHAR(50) NOT NULL,
  text TEXT NOT NULL,
  is_emergency BOOLEAN DEFAULT FALSE,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Tabela de Avisos
CREATE TABLE announcements (
  id BIGSERIAL PRIMARY KEY,
  group_code VARCHAR(10) NOT NULL REFERENCES groups(code) ON DELETE CASCADE,
  author VARCHAR(100) NOT NULL,
  text TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Tabela de Emergências
CREATE TABLE emergencies (
  id BIGSERIAL PRIMARY KEY,
  group_code VARCHAR(10) NOT NULL REFERENCES groups(code) ON DELETE CASCADE,
  triggered_by VARCHAR(100) NOT NULL,
  user_id VARCHAR(50) NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Criar índices para melhor performance
CREATE INDEX idx_users_group_code ON users(group_code);
CREATE INDEX idx_messages_group_code ON messages(group_code);
CREATE INDEX idx_announcements_group_code ON announcements(group_code);
CREATE INDEX idx_emergencies_group_code ON emergencies(group_code);
CREATE INDEX idx_emergencies_timestamp ON emergencies(timestamp DESC);

-- Criar função para validar limite de 50 usuários
CREATE OR REPLACE FUNCTION check_user_limit()
RETURNS TRIGGER AS $$
DECLARE
  user_count INT;
BEGIN
  SELECT COUNT(*) INTO user_count FROM users WHERE group_code = NEW.group_code;
  
  IF user_count >= 50 THEN
    RAISE EXCEPTION 'Limite de 50 usuários simultâneos atingido para este grupo!';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para validar limite
CREATE TRIGGER validate_user_limit
BEFORE INSERT ON users
FOR EACH ROW
EXECUTE FUNCTION check_user_limit();
```

4. Clique em **"Run"** (Executar)
5. Se não houver erros, as tabelas foram criadas com sucesso!

### 5️⃣ Configurar Políticas de Segurança (RLS)

1. No menu esquerdo, clique em **"Authentication"**
2. Clique em **"Policies"** (Políticas)
3. Para cada tabela (users, messages, announcements, emergencies), clique em **"New Policy"** e configure:

**Para Leitura (SELECT):**
- Policy name: `Allow read for authenticated users`
- Statement: `(auth.role() = 'authenticated')`

**Para Inserção (INSERT):**
- Policy name: `Allow insert for authenticated users`
- Statement: `(auth.role() = 'authenticated')`

**Para Atualização (UPDATE):**
- Policy name: `Allow update for own records`
- Statement: `(auth.uid()::text = user_id)`

**Para Exclusão (DELETE):**
- Policy name: `Allow delete for own records`
- Statement: `(auth.uid()::text = user_id)`

---

## 🔑 Configurar as Chaves no Aplicativo

### Opção 1: Arquivo .env.local (Recomendado para Desenvolvimento)

1. Abra o arquivo `.env.local` na raiz do projeto
2. Substitua os valores:

```
REACT_APP_SUPABASE_URL=https://seu-projeto.supabase.co
REACT_APP_SUPABASE_ANON_KEY=sua-chave-publica-aqui
```

3. Salve o arquivo
4. Reinicie o servidor (`npm start`)

### Opção 2: Variáveis de Ambiente (Para Produção)

Ao fazer deploy em plataformas como Vercel, configure as variáveis de ambiente no painel da plataforma:

- `REACT_APP_SUPABASE_URL`
- `REACT_APP_SUPABASE_ANON_KEY`

---

## ✅ Testando a Conexão

1. Inicie o aplicativo (`npm start`)
2. Na tela de login, digite seu nome
3. Clique em **"SOU GERENCIADOR"** para criar um novo grupo
4. Se a conexão estiver funcionando, você verá uma mensagem de sucesso
5. Copie o código do grupo e compartilhe com outras pessoas

---

## ⚠️ Limite de 50 Usuários - Como Funciona

### O que acontece quando o limite é atingido:

1. **Verificação Automática**: O banco de dados verifica automaticamente o número de usuários no grupo
2. **Bloqueio de Conexão**: Se houver 50 usuários, novas tentativas de conexão serão rejeitadas
3. **Mensagem de Erro**: O usuário receberá um aviso: `"Limite de 50 usuários simultâneos atingido para este grupo!"`

### Como aumentar o limite (se necessário):

Se você precisar de mais de 50 usuários, você pode:

1. **Upgrade do Supabase**: Migrar para um plano pago do Supabase
2. **Modificar a Função**: Editar a função `check_user_limit()` no SQL Editor e aumentar o número
3. **Usar Múltiplos Grupos**: Criar vários grupos com códigos diferentes

---

## 🚀 Próximos Passos

Após configurar o Supabase:

1. ✅ Teste a conexão com alguns usuários
2. ✅ Teste os botões de emergência
3. ✅ Teste o chat e os avisos
4. ✅ Faça o deploy em uma plataforma gratuita (Vercel, Netlify, etc)

---

## 📞 Suporte

Se tiver dúvidas:

- Documentação do Supabase: [https://supabase.com/docs](https://supabase.com/docs)
- Comunidade Supabase: [https://discord.supabase.com](https://discord.supabase.com)

---

**Pronto! Seu banco de dados está configurado e pronto para usar! 🎉**
