import React, { useState, useEffect, useRef } from 'react';
import { Shield, MessageSquare, Phone, AlertTriangle, Users, Bell, Send, Home, LogOut, Copy, Check } from 'lucide-react';

// CONFIGURAÇÃO DO SUPABASE - VOCÊ VAI PREENCHER DEPOIS
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || 'SUA_URL_AQUI';
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY || 'SUA_KEY_AQUI';

const App = () => {
  const [view, setView] = useState('login');
  const [userType, setUserType] = useState(null);
  const [managerCode, setManagerCode] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [userName, setUserName] = useState('');
  const [userId, setUserId] = useState('');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [copied, setCopied] = useState(false);
  const [lastEmergencyCheck, setLastEmergencyCheck] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('Conectando...');
  const emergencyShownRef = useRef(new Set());

  const SINDICO_PHONE = '5551999999999'; // ATUALIZE COM O NÚMERO REAL

  // Solicitar permissões ao carregar
  useEffect(() => {
    // Permissão para notificações
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          console.log('✅ Permissão de notificações concedida');
        }
      });
    }

    // Testar vibração
    if ('vibrate' in navigator) {
      console.log('✅ Vibração disponível');
    }
  }, []);

  // Função para fazer requisições ao Supabase
  const supabaseRequest = async (endpoint, method = 'GET', body = null) => {
    try {
      // ** AVISO: ESTE CÓDIGO NÃO FUNCIONARÁ SEM AS CHAVES DO SUPABASE CORRETAS **
      if (SUPABASE_URL === 'SUA_URL_AQUI' || SUPABASE_ANON_KEY === 'SUA_KEY_AQUI') {
        console.error('❌ ERRO: Chaves do Supabase não configuradas.');
        setConnectionStatus('❌ ERRO: Chaves Supabase');
        return null;
      }

      const options = {
        method,
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      };

      if (body) {
        options.body = JSON.stringify(body);
      }

      const response = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, options);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      setConnectionStatus('✅ Conectado');
      return data;
    } catch (error) {
      console.error('Erro no Supabase:', error);
      setConnectionStatus('❌ Erro de conexão');
      return null;
    }
  };

  // Carregar dados ao iniciar
  useEffect(() => {
    const savedUserId = localStorage.getItem('userId');
    const savedUserType = localStorage.getItem('userType');
    const savedUserName = localStorage.getItem('userName');
    const savedManagerCode = localStorage.getItem('managerCode');

    if (savedUserId && savedUserType && savedUserName && savedManagerCode) {
      setUserId(savedUserId);
      setUserType(savedUserType);
      setUserName(savedUserName);
      setManagerCode(savedManagerCode);
      setView('main');
      loadGroupData(savedManagerCode);
    }
  }, []);

  // Atualizar dados em TEMPO REAL a cada 2 segundos
  useEffect(() => {
    if (view === 'main' && managerCode) {
      loadGroupData(managerCode);
      
      const interval = setInterval(() => {
        loadGroupData(managerCode);
      }, 2000); // Atualiza a cada 2 segundos

      return () => clearInterval(interval);
    }
  }, [view, managerCode]);

  const loadGroupData = async (code) => {
    try {
      // Carregar usuários ONLINE via INTERNET
      const usersData = await supabaseRequest(`users?group_code=eq.${code}&select=*&order=joined_at.desc`);
      if (usersData) {
        setConnectedUsers(usersData);
      }

      // Carregar mensagens via INTERNET
      const messagesData = await supabaseRequest(`messages?group_code=eq.${code}&select=*&order=timestamp.asc&limit=100`);
      if (messagesData) {
        setMessages(messagesData);
      }

      // Carregar avisos via INTERNET
      const announcementsData = await supabaseRequest(`announcements?group_code=eq.${code}&select=*&order=timestamp.desc&limit=50`);
      if (announcementsData) {
        setAnnouncements(announcementsData);
      }

      // VERIFICAR EMERGÊNCIAS ATIVAS - CRÍTICO PARA SINCRONIZAÇÃO
      const fiveSecondsAgo = new Date(Date.now() - 10000).toISOString();
      const emergencies = await supabaseRequest(`emergencies?group_code=eq.${code}&timestamp=gte.${fiveSecondsAgo}&select=*&order=timestamp.desc&limit=1`);
      
      if (emergencies && emergencies.length > 0) {
        const latestEmergency = emergencies[0];
        const emergencyId = latestEmergency.id;
        
        // Verificar se já mostrou este alarme
        if (!emergencyShownRef.current.has(emergencyId)) {
          emergencyShownRef.current.add(emergencyId);
          
          // ATIVAR ALARME COM EFEITO PISCAR
          setIsEmergency(true);
          setLastEmergencyCheck(latestEmergency.timestamp);
          
          // VIBRAR O CELULAR
          if ('vibrate' in navigator) {
            navigator.vibrate([500, 200, 500, 200, 500, 200, 500]);
          }
          
          // NOTIFICAÇÃO PUSH
          if (Notification.permission === 'granted') {
            new Notification('🚨 EMERGÊNCIA NO GRUPO!', {
              body: `Acionada por ${latestEmergency.triggered_by}\n\nVERIFIQUE IMEDIATAMENTE!`,
              icon: '🚨',
              requireInteraction: true,
              tag: `emergency-${emergencyId}`,
              vibrate: [500, 200, 500]
            });
          }
          
          // SOM DE ALERTA
          try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'square';
            gainNode.gain.value = 0.3;
            
            oscillator.start();
            setTimeout(() => oscillator.stop(), 200);
          } catch (error) {
            console.log('Som não disponível');
          }
          
          // Desligar alarme após 10 segundos
          setTimeout(() => {
            setIsEmergency(false);
          }, 10000);
        }
      } else {
        // Limpar histórico antigo de emergências mostradas
        if (emergencyShownRef.current.size > 10) {
          emergencyShownRef.current.clear();
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setConnectionStatus('❌ Sem conexão');
    }
  };

  const handleLogin = async (type) => {
    if (!userName.trim()) {
      alert('❌ Digite seu nome para continuar!');
      return;
    }

    // Validar limite de 50 usuários
    if (connectedUsers.length >= 50 && type === 'user') {
      alert('❌ LIMITE ATINGIDO!\n\nEste grupo já tem 50 membros conectados.\n\nAguarde alguém sair ou crie um novo grupo.');
      return;
    }

    let code = '';
    let newUserId = 'user_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);

    if (type === 'manager') {
      // Código PERMANENTE e único
      code = 'GRP' + Math.random().toString(36).substring(2, 8).toUpperCase();
      
      setConnectionStatus('Criando grupo...');
      
      try {
        const result = await supabaseRequest('groups', 'POST', {
          code: code,
          manager_name: userName,
          created_at: new Date().toISOString()
        });
        
        if (!result) {
          alert('❌ Erro ao criar grupo!\n\nVerifique sua internet (WiFi ou 4G/5G).');
          return;
        }
        
        alert(`✅ GRUPO CRIADO!\n\nCódigo: ${code}\n\nCompartilhe com todos!`);
      } catch (error) {
        console.error('Erro:', error);
        alert('❌ Sem conexão com a internet!\n\nVerifique WiFi ou dados móveis.');
        return;
      }
    } else {
      if (!inputCode.trim()) {
        alert('❌ Digite o código do grupo!');
        return;
      }
      code = inputCode.toUpperCase().trim();

      setConnectionStatus('Verificando código...');

      try {
        const groupData = await supabaseRequest(`groups?code=eq.${code}&select=*`);
        if (!groupData || groupData.length === 0) {
          alert('❌ CÓDIGO INVÁLIDO!\n\nEste grupo não existe.\n\nVerifique e tente novamente.');
          return;
        }
      } catch (error) {
        alert('❌ Erro de conexão!\n\nVerifique sua internet.');
        return;
      }
    }

    // Adicionar usuário ao grupo via INTERNET
    setConnectionStatus('Conectando ao grupo...');
    
    try {
      const userResult = await supabaseRequest('users', 'POST', {
        id: newUserId,
        name: userName,
        group_code: code,
        user_type: type,
        joined_at: new Date().toISOString()
      });

      if (!userResult) {
        alert('❌ Erro ao entrar!\n\nTente novamente.');
        return;
      }

      setUserId(newUserId);
      setManagerCode(code);
      setUserType(type);
      
      localStorage.setItem('userId', newUserId);
      localStorage.setItem('managerCode', code);
      localStorage.setItem('userType', type);
      localStorage.setItem('userName', userName);
      
      setView('main');
      await loadGroupData(code);
      
      alert(`✅ CONECTADO COM SUCESSO!\n\nGrupo: ${code}\n\nVocê está ONLINE e sincronizado!`);
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao conectar!\n\nTente novamente.');
    }
  };

  const triggerEmergency = async () => {
    if (!window.confirm('⚠️ ATENÇÃO!\n\nVocê vai acionar EMERGÊNCIA!\n\nTODOS os membros do grupo serão alertados!\n\nApenas em caso de emergência REAL!\n\nConfirma?')) {
      return;
    }

    setIsEmergency(true);
    setConnectionStatus('Enviando alerta...');
    
    try {
      // Registrar emergência via INTERNET
      const emergencyResult = await supabaseRequest('emergencies', 'POST', {
        group_code: managerCode,
        triggered_by: userName,
        user_id: userId,
        timestamp: new Date().toISOString()
      });

      if (!emergencyResult) {
        throw new Error('Falha ao registrar emergência');
      }

      // Enviar mensagem de emergência para o chat
      await supabaseRequest('messages', 'POST', {
        group_code: managerCode,
        sender: 'SISTEMA',
        user_id: userId,
        text: `🚨🚨🚨 EMERGÊNCIA ACIONADA POR ${userName.toUpperCase()} 🚨🚨🚨`,
        is_emergency: true,
        timestamp: new Date().toISOString()
      });

      // VIBRAR FORTE
      if ('vibrate' in navigator) {
        navigator.vibrate([500, 200, 500, 200, 500, 200, 500]);
      }

      // Notificação
      if (Notification.permission === 'granted') {
        new Notification('✅ EMERGÊNCIA ACIONADA!', {
          body: 'Todos os membros foram alertados!',
          requireInteraction: true
        });
      }

      await loadGroupData(managerCode);
      
      alert('✅ EMERGÊNCIA ACIONADA!\n\nTodos os membros foram alertados via internet!\n\nCelulares vibrando e notificações enviadas!');
      
      setConnectionStatus('✅ Conectado');
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao acionar emergência!\n\nVerifique sua conexão.');
      setIsEmergency(false);
    }
  };

  const callPolice = () => {
    const confirmCall = window.confirm(
      '🚔 LIGAR PARA POLÍCIA (190)?\n\n' +
      '⚠️ USE APENAS EM EMERGÊNCIAS REAIS!\n\n' +
      'Ligação via operadora.'
    );
    
    if (confirmCall) {
      window.location.href = 'tel:190';
    }
  };

  const callSindico = () => {
    const confirmCall = window.confirm(
      '📞 LIGAR PARA O SÍNDICO?\n\n' +
      `Número: ${SINDICO_PHONE}\n\n` +
      'Ligação via operadora.'
    );
    
    if (confirmCall) {
      window.location.href = `tel:${SINDICO_PHONE}`;
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    setConnectionStatus('Enviando...');

    try {
      await supabaseRequest('messages', 'POST', {
        group_code: managerCode,
        sender: userName,
        user_id: userId,
        text: newMessage,
        is_emergency: false,
        timestamp: new Date().toISOString()
      });

      setNewMessage('');
      await loadGroupData(managerCode);
      setConnectionStatus('✅ Enviado');
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao enviar!\n\nVerifique sua internet.');
      setConnectionStatus('❌ Erro');
    }
  };

  const addAnnouncement = async () => {
    if (!newAnnouncement.trim() || userType !== 'manager') return;

    setConnectionStatus('Publicando...');

    try {
      await supabaseRequest('announcements', 'POST', {
        group_code: managerCode,
        author: userName,
        text: newAnnouncement,
        timestamp: new Date().toISOString()
      });

      setNewAnnouncement('');
      await loadGroupData(managerCode);
      alert('✅ Aviso publicado!');
      setConnectionStatus('✅ Conectado');
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao publicar!\n\nVerifique sua internet.');
      setConnectionStatus('❌ Erro');
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(managerCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      alert(`✅ CÓDIGO COPIADO!\n\n${managerCode}\n\nCompartilhe via WhatsApp, SMS, etc!`);
    }).catch(() => {
      alert(`📋 CÓDIGO:\n\n${managerCode}\n\nCopie manualmente!`);
    });
  };

  const logout = async () => {
    if (!window.confirm('Deseja sair do grupo?\n\nVocê pode entrar novamente depois.')) {
      return;
    }

    try {
      await supabaseRequest(`users?id=eq.${userId}`, 'DELETE');
    } catch (error) {
      console.error('Erro ao sair:', error);
    }

    localStorage.clear();
    setView('login');
    setUserType(null);
    setManagerCode('');
    setUserName('');
    setUserId('');
  };

  if (view === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-orange-900 to-black flex items-center justify-center p-4">
        <div className="bg-gradient-to-br from-yellow-400 via-orange-500 to-yellow-400 rounded-3xl shadow-2xl p-1 max-w-md w-full transform hover:scale-105 transition duration-300">
          <div className="bg-black rounded-3xl p-8">
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-br from-orange-500 to-yellow-500 p-5 rounded-full animate-pulse">
                <Shield className="w-20 h-20 text-black" />
              </div>
            </div>
            <h1 className="text-5xl font-black text-center mb-2 bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-400 bg-clip-text text-transparent">
              SEGURANÇA
            </h1>
            <h2 className="text-3xl font-black text-center mb-6 text-white">
              EM REDE
            </h2>
            <p className="text-center text-orange-300 mb-8 font-bold text-lg">
              🔥 Sistema de Alerta Colaborativo 🔥
            </p>

            <input
              type="text"
              placeholder="📝 Digite seu nome"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && document.getElementById('btnManager').focus()}
              className="w-full p-4 mb-6 border-4 border-orange-500 bg-gray-900 text-white rounded-xl focus:border-yellow-400 focus:outline-none text-lg font-bold placeholder-orange-300"
            />

            <div className="space-y-4">
              <button
                id="btnManager"
                onClick={() => handleLogin('manager')}
                className="w-full bg-gradient-to-r from-orange-500 via-yellow-500 to-orange-500 text-black p-6 rounded-xl font-black hover:from-orange-600 hover:via-yellow-600 hover:to-orange-600 transition shadow-2xl transform hover:scale-105 border-4 border-yellow-400 text-xl cursor-pointer active:scale-95"
              >
                👑 SOU GERENCIADOR
                <p className="text-sm mt-1 font-bold">Criar grupo via Internet</p>
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t-4 border-orange-500"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-black text-orange-400 font-black text-lg">OU</span>
                </div>
              </div>

              <input
                type="text"
                placeholder="🔑 CÓDIGO DO GRUPO"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin('user')}
                className="w-full p-4 border-4 border-yellow-500 bg-gray-900 text-white rounded-xl focus:border-orange-400 focus:outline-none text-2xl text-center font-black placeholder-yellow-300"
              />

              <button
                onClick={() => handleLogin('user')}
                className="w-full bg-gradient-to-r from-yellow-500 via-orange-500 to-yellow-500 text-black p-6 rounded-xl font-black hover:from-yellow-600 hover:via-orange-600 hover:to-yellow-600 transition shadow-2xl transform hover:scale-105 border-4 border-orange-400 text-xl cursor-pointer active:scale-95"
              >
                🤝 ENTRAR NO GRUPO
                <p className="text-sm mt-1 font-bold">Conectar via WiFi ou 4G/5G</p>
              </button>
            </div>

            <div className="mt-8 text-center text-sm text-orange-300 font-bold">
              <p>🔒 SINCRONIZAÇÃO EM TEMPO REAL</p>
              <p className="text-xs mt-1">Todos interligados via Internet</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-all duration-300 ${isEmergency ? 'bg-red-700' : 'bg-gray-900'}`}>
      {/* OVERLAY DE EMERGÊNCIA - PISCA APENAS QUANDO ALGUÉM ACIONA */}
      {isEmergency && (
        <div className="fixed inset-0 bg-red-600 animate-pulse z-40 pointer-events-none opacity-60"></div>
      )}
      
      {/* ALERTA DE EMERGÊNCIA GIGANTE - SÓ APARECE NO ALARME */}
      {isEmergency && (
        <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none animate-pulse">
          <div className="bg-gradient-to-r from-red-600 via-yellow-400 to-red-600 text-black p-8 text-center border-b-8 border-black shadow-2xl">
            <p className="text-7xl font-black mb-2 animate-bounce">🚨 EMERGÊNCIA! 🚨</p>
            <p className="text-4xl font-black">ALERTA DO GRUPO ATIVADO!</p>
            <p className="text-2xl font-bold mt-2">⚠️ VERIFIQUE IMEDIATAMENTE! ⚠️</p>
          </div>
        </div>
      )}

      {/* BANNER DO CÓDIGO - SEMPRE VISÍVEL */}
      <div className={`bg-gradient-to-r from-orange-500 via-yellow-400 to-orange-500 p-6 shadow-2xl border-b-8 border-black sticky z-40 ${isEmergency ? 'top-40' : 'top-0'}`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <p className="text-black font-black text-2xl mb-2 animate-pulse">
              📡 CÓDIGO DO GRUPO SINCRONIZADO 📡
            </p>
            <div className="bg-black rounded-2xl p-6 inline-block border-4 border-yellow-400 shadow-2xl">
              <p className="text-yellow-400 font-black text-6xl tracking-widest mb-2">
                {managerCode}
              </p>
              <button
                onClick={copyCode}
                className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black px-8 py-3 rounded-xl font-black transition flex items-center gap-2 mx-auto text-xl border-2 border-yellow-400 cursor-pointer active:scale-95"
              >
                {copied ? <Check className="w-6 h-6" /> : <Copy className="w-6 h-6" />}
                {copied ? 'COPIADO!' : 'COPIAR CÓDIGO'}
              </button>
            </div>
            <p className="text-black font-bold text-lg mt-3">
              📢 TODOS NESTE CÓDIGO ESTÃO INTERLIGADOS!
            </p>
            <p className="text-black font-bold text-sm mt-1">
              {connectionStatus} • {connectedUsers.length}/50 membros online
            </p>
            {connectedUsers.length >= 50 && (
              <p className="text-red-600 font-black text-sm mt-2 animate-pulse">
                ⚠️ LIMITE DE 50 USUÁRIOS ATINGIDO!
              </p>
            )}
            {connectedUsers.length >= 40 && connectedUsers.length < 50 && (
              <p className="text-yellow-600 font-bold text-sm mt-2">
                ⚠️ Apenas {50 - connectedUsers.length} vagas disponíveis
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 via-yellow-600 to-orange-600 text-black p-4 shadow-xl border-b-4 border-yellow-400">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">
              <Shield className="w-7 h-7" />
              SEGURANÇA EM REDE
            </h1>
            <p className="text-sm font-bold flex items-center gap-2">
              {userType === 'manager' ? '👑 GERENCIADOR' : '👤 MEMBRO'} • {userName}
            </p>
          </div>
          <button
            onClick={logout}
            className="bg-black hover:bg-gray-800 text-orange-400 px-4 py-2 rounded-xl text-sm transition flex items-center gap-2 font-bold border-2 border-orange-400 cursor-pointer active:scale-95"
          >
            <LogOut className="w-4 h-4" />
            SAIR
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Botões de Emergência */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 mt-4">
          <button
            onClick={triggerEmergency}
            disabled={isEmergency}
            className={`p-6 rounded-xl font-black text-xl transition shadow-2xl transform hover:scale-105 border-4 cursor-pointer active:scale-95 ${
              isEmergency
                ? 'bg-red-800 text-white border-red-400 animate-blink'
                : 'bg-gradient-to-r from-red-600 to-red-800 text-white border-red-400 hover:from-red-700 hover:to-red-900'
            }`}
          >
            <AlertTriangle className="w-8 h-8 mx-auto mb-2" />
            🚨 ALERTA GERAL
            <p className="text-sm mt-1 font-bold">Notifica todos do grupo</p>
          </button>

          <button
            onClick={callPolice}
            className="p-6 rounded-xl font-black text-xl transition shadow-2xl transform hover:scale-105 border-4 cursor-pointer active:scale-95 bg-gradient-to-r from-blue-600 to-blue-800 text-white border-blue-400 hover:from-blue-700 hover:to-blue-900"
          >
            <Phone className="w-8 h-8 mx-auto mb-2" />
            🚔 LIGAR 190
            <p className="text-sm mt-1 font-bold">Chamada de emergência</p>
          </button>

          <button
            onClick={callSindico}
            className="p-6 rounded-xl font-black text-xl transition shadow-2xl transform hover:scale-105 border-4 cursor-pointer active:scale-95 bg-gradient-to-r from-green-600 to-green-800 text-white border-green-400 hover:from-green-700 hover:to-green-900"
          >
            <Phone className="w-8 h-8 mx-auto mb-2" />
            📞 LIGAR SÍNDICO
            <p className="text-sm mt-1 font-bold">Contato de emergência</p>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Coluna 1: Chat */}
          <div className="lg:col-span-2 bg-gray-800 rounded-xl shadow-2xl p-4 flex flex-col h-[70vh]">
            <h2 className="text-2xl font-black text-yellow-400 mb-4 flex items-center gap-2 border-b-2 border-orange-500 pb-2">
              <MessageSquare className="w-6 h-6" />
              CHAT DO GRUPO
            </h2>
            
            {/* Área de Mensagens */}
            <div className="flex-grow overflow-y-auto space-y-3 p-2 mb-4 bg-gray-900 rounded-lg" id="chat-area">
              {messages.length === 0 ? (
                <p className="text-gray-500 text-center italic pt-4">Nenhuma mensagem ainda. Comece a conversar!</p>
              ) : (
                messages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.user_id === userId ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-xl shadow-md ${
                      msg.is_emergency
                        ? 'bg-red-600 text-white font-black border-2 border-yellow-400 animate-pulse'
                        : msg.user_id === userId
                          ? 'bg-orange-500 text-black'
                          : 'bg-gray-700 text-white'
                    }`}>
                      <p className="text-xs font-bold opacity-80">
                        {msg.user_id === userId ? 'Você' : msg.sender}
                      </p>
                      <p className="text-sm break-words">{msg.text}</p>
                      <p className="text-xs text-right opacity-60 mt-1">
                        {new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input de Mensagem */}
            <div className="flex gap-2">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Digite sua mensagem..."
                className="flex-grow p-3 rounded-xl bg-gray-700 text-white border-2 border-orange-500 focus:border-yellow-400 focus:outline-none message-input"
                rows="1"
              />
              <button
                onClick={sendMessage}
                className="bg-orange-500 hover:bg-orange-600 text-black p-3 rounded-xl font-black transition flex items-center justify-center shadow-lg active:scale-95"
              >
                <Send className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Coluna 2: Avisos e Membros */}
          <div className="lg:col-span-1 space-y-6">
            {/* Avisos */}
            <div className="bg-gray-800 rounded-xl shadow-2xl p-4">
              <h2 className="text-2xl font-black text-yellow-400 mb-4 flex items-center gap-2 border-b-2 border-orange-500 pb-2">
                <Bell className="w-6 h-6" />
                AVISOS IMPORTANTES
              </h2>
              
              {/* Formulário de Novo Aviso (Apenas Gerenciador) */}
              {userType === 'manager' && (
                <div className="mb-4 p-3 bg-gray-700 rounded-lg border border-orange-500">
                  <h3 className="text-lg font-bold text-orange-400 mb-2">Novo Aviso</h3>
                  <textarea
                    value={newAnnouncement}
                    onChange={(e) => setNewAnnouncement(e.target.value)}
                    placeholder="Digite o novo aviso..."
                    className="w-full p-2 rounded-lg bg-gray-800 text-white border border-yellow-400 focus:outline-none mb-2"
                    rows="2"
                  />
                  <button
                    onClick={addAnnouncement}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-black p-2 rounded-lg font-bold transition active:scale-95"
                  >
                    PUBLICAR AVISO
                  </button>
                </div>
              )}

              {/* Lista de Avisos */}
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {announcements.length === 0 ? (
                  <p className="text-gray-500 italic">Nenhum aviso publicado.</p>
                ) : (
                  announcements.map((ann, index) => (
                    <div key={index} className="bg-gray-700 p-3 rounded-lg border-l-4 border-yellow-400 shadow-md">
                      <p className="text-white text-sm break-words">{ann.text}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Por: {ann.author} • {new Date(ann.timestamp).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Membros Online */}
            <div className="bg-gray-800 rounded-xl shadow-2xl p-4">
              <h2 className="text-2xl font-black text-yellow-400 mb-4 flex items-center gap-2 border-b-2 border-orange-500 pb-2">
                <Users className="w-6 h-6" />
                MEMBROS ONLINE ({connectedUsers.length})
              </h2>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {connectedUsers.map((user, index) => (
                  <div key={index} className="flex items-center gap-3 bg-gray-700 p-3 rounded-lg shadow-md">
                    <span className={`text-xl ${user.user_type === 'manager' ? 'text-orange-400' : 'text-yellow-400'}`}>
                      {user.user_type === 'manager' ? '👑' : '👤'}
                    </span>
                    <p className="text-white font-bold flex-grow">{user.name}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(user.joined_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
