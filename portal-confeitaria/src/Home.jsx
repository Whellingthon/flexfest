import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  const [kits, setKits] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalItem, setModalItem] = useState(null);
  
  const [carrinho, setCarrinho] = useState([]);
  const [mostrarCarrinho, setMostrarCarrinho] = useState(false);

  // Calcula o total do carrinho dinamicamente
  const valorTotal = carrinho.reduce((total, item) => total + parseFloat(item.preco), 0);

  const adicionarAoCarrinho = (item) => {
    setCarrinho([...carrinho, item]);
    setModalItem(null); 
    alert(`${item.produto} adicionado ao carrinho!`);
  };

 // Nova função assíncrona para integração com BI e WhatsApp
  const finalizarCompra = async () => {
    if (carrinho.length === 0) return;

    // --- 1. PASSO SILENCIOSO (Backend / BI) ---
    const payload = {
      valor_total: valorTotal,
      itens_comprados: carrinho
    };

    try {
      // Dispara os dados para a sua API PHP
      await fetch('https://flexfest.site.je/api/registrar_pedido.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });
      console.log("Dados do pedido registrados para o BI com sucesso.");
    } catch (error) {
      console.error("Erro na comunicação com o banco de BI:", error);
      // Nota técnica: Mesmo se houver erro no seu servidor, o bloco try/catch 
      // garante que o cliente não seja impedido de finalizar a compra com a Maya.
    }

    // --- 2. PASSO VISÍVEL (Redirecionamento para a Maya) ---
    // Formata os itens e inclui o valor de cada um e o total
    const listaItens = carrinho.map(item => 
      `- ${item.produto} (${item.embalagem}) : R$ ${parseFloat(item.preco).toLocaleString('pt-BR', {minimumFractionDigits: 2})}`
    ).join('%0A');
    
    const totalFormatado = `R$ ${valorTotal.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`;
    
    const mensagem = `Olá Maya! Gostaria de finalizar o seguinte pedido:%0A%0A${listaItens}%0A%0A*Total do Pedido: ${totalFormatado}*`;
    const urlWhatsApp = `https://wa.me/5512997498001?text=${mensagem}`;
    
    // Limpa o carrinho e fecha a gaveta lateral para resetar a interface
    setCarrinho([]);
    setMostrarCarrinho(false);

    // Abre a conversa com a Maya em uma nova aba
    window.open(urlWhatsApp, '_blank');
  };

  useEffect(() => {
    setLoading(true);
    fetch(`https://flexfest.site.je/api/listar_kits.php?categoria=${busca}`)
      .then(res => res.json())
      .then(data => {
        const dadosVindosDoBanco = Array.isArray(data) ? data : [];
        
        // MÁGICA PARA A EXPERIÊNCIA (UX): Injetando fotos e preços aleatórios caso não existam
        const kitsComFakes = dadosVindosDoBanco.map((kit, index) => {
          // Gera um valor aleatório entre 15 e 120
          const precoAleatorio = (Math.random() * (120 - 15) + 15).toFixed(2);
          
          return {
            ...kit,
            preco: kit.preco || precoAleatorio,
            // Gera uma imagem aleatória baseada no ID/Index para não mudar toda hora
            imagem_url: kit.imagem_url || `https://picsum.photos/seed/flexfest${index}/400/300`
          };
        });

        setKits(kitsComFakes);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro na carga:", err);
        setLoading(false);
      });
  }, [busca]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-100">
              <span className="text-white font-black text-xl">F</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Portal <span className="text-blue-600">Flex Fest Pro</span>
            </h1>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-80 group">
              <input 
                type="text" 
                placeholder="Buscar insumos..." 
                className="w-full pl-6 pr-4 py-2 bg-slate-100 border border-transparent rounded-full focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all outline-none text-slate-600 text-sm"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
            <button 
              onClick={() => navigate('/login')}
              className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors hidden md:block"
            >
              Acesso Admin
            </button>
            <div 
              onClick={() => setMostrarCarrinho(true)}
              className="relative p-2 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {carrinho.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                  {carrinho.length}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 lg:p-12">
        <h2 className="text-2xl font-bold mb-8 text-slate-800">Catálogo de Produtos</h2>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-2xl"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {kits.length > 0 ? (
              kits.map((kit, index) => (
                <div 
                  key={index} 
                  onClick={() => setModalItem(kit)}
                  className="group bg-white rounded-2xl border border-slate-200 overflow-hidden cursor-pointer hover:shadow-xl hover:border-blue-300 transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    <img 
                      src={kit.imagem_url} 
                      alt={kit.produto} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                      {kit.produto}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">{kit.embalagem}</p>
                    
                    <div className="mt-auto pt-4 flex items-center justify-between">
                      <span className="text-lg font-extrabold text-slate-900">
                        R$ {parseFloat(kit.preco).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                      </span>
                      <span className="text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-xs font-bold group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        Detalhes
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 text-slate-400">
                Nenhum produto encontrado.
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal de Detalhes */}
      {modalItem && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl transform transition-all animate-in fade-in zoom-in duration-300">
            <div className="relative h-48 -mx-8 -mt-8 mb-6 bg-slate-100 rounded-t-3xl overflow-hidden">
                <img src={modalItem.imagem_url} alt={modalItem.produto} className="w-full h-full object-cover" />
            </div>

            <div className="flex justify-between items-start mb-4">
              <h2 className="text-2xl font-bold text-slate-800">{modalItem.produto}</h2>
              <button onClick={() => setModalItem(null)} className="text-slate-400 hover:text-slate-600 bg-slate-100 p-2 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex justify-between items-center mb-6">
              <p className="text-slate-600 font-medium">{modalItem.embalagem}</p>
              <span className="text-2xl font-black text-blue-600">
                R$ {parseFloat(modalItem.preco).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
              </span>
            </div>
            
            <div className="flex gap-3">
              <button onClick={() => setModalItem(null)} className="flex-1 py-3 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 transition-all">
                Voltar
              </button>
              <button onClick={() => adicionarAoCarrinho(modalItem)} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95">
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gaveta do Carrinho */}
      {mostrarCarrinho && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-end z-50">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
              <h2 className="text-2xl font-bold text-slate-800">Seus Insumos</h2>
              <button onClick={() => setMostrarCarrinho(false)} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto bg-slate-50">
              {carrinho.length === 0 ? (
                <div className="text-center text-slate-400 mt-10">
                  <p>Sua lista de insumos está vazia.</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {carrinho.map((item, idx) => (
                    <li key={idx} className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                      <img src={item.imagem_url} alt={item.produto} className="w-12 h-12 rounded-lg object-cover" />
                      <div className="flex-1">
                        <span className="font-bold text-slate-800 block text-sm">{item.produto}</span>
                        <span className="text-xs text-slate-500">{item.embalagem}</span>
                      </div>
                      <span className="font-bold text-slate-700">
                        R$ {parseFloat(item.preco).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-6 bg-white border-t border-slate-100">
              {/* Exibe o total do carrinho */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-slate-500 font-medium">Total Estimado</span>
                <span className="text-2xl font-black text-slate-900">
                  R$ {valorTotal.toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                </span>
              </div>
              
              <button
                onClick={finalizarCompra}
                disabled={carrinho.length === 0}
                className="w-full py-4 bg-[#25D366] text-white rounded-xl font-bold text-lg hover:bg-[#1ebe57] disabled:bg-slate-300 disabled:cursor-not-allowed transition-all shadow-lg shadow-green-200 flex justify-center items-center gap-3"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.181-2.592-5.771-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.099.824z"/>
                </svg>
                Comprar com a Maya
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;