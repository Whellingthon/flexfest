import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, LineChart, Line, AreaChart, Area 
} from 'recharts';

const Admin = () => {
  const navigate = useNavigate();
  
  // Estados de Navegação e Dados
  const [activeTab, setActiveTab] = useState('bi'); 
  const [pedidos, setPedidos] = useState([]);
  const [produtos, setProdutos] = useState([]);
  
  // Estados do CRUD
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ id: '', produto: '', embalagem: '', preco: '', imagem_url: '' });

  useEffect(() => {
    // Carrega Catálogo
    fetch('https://flexfest.site.je/api/listar_kits.php')
  .then(res => res.text()) // Primeiro, pegamos como texto puro
  .then(text => {
      console.log("Resposta bruta do servidor:", text); // Veja no console do F12 o que está chegando
      try {
          const data = JSON.parse(text);
          setProdutos(Array.isArray(data) ? data : []);
      } catch (e) {
          console.error("Não é um JSON válido:", text);
      }
  })
  .catch(err => console.error("Erro na requisição:", err));

    // Carrega Dados de BI
    fetch('https://flexfest.site.je/api/dados_bi.php')
      .then(res => res.json())
      .then(data => setPedidos(Array.isArray(data) ? data : []))
      .catch(err => console.error("Erro ao carregar BI:", err));
  }, []);

  // --- LÓGICA DE BUSINESS INTELLIGENCE (BI) ---
  
  const faturamentoTotal = pedidos.reduce((acc, curr) => acc + parseFloat(curr.valor_total || 0), 0);

  const calcularMaisVendidos = () => {
    const contagem = {};
    pedidos.forEach(pedido => {
      if (pedido.itens_comprados) {
        // Se itens_comprados vier como string JSON do PHP, precisamos de parse
        const itens = typeof pedido.itens_comprados === 'string' 
          ? JSON.parse(pedido.itens_comprados) 
          : pedido.itens_comprados;
          
        itens.forEach(item => {
          contagem[item.produto] = (contagem[item.produto] || 0) + 1;
        });
      }
    });
    return Object.keys(contagem)
      .map(key => ({ nome: key, vendas: contagem[key] }))
      .sort((a, b) => b.vendas - a.vendas)
      .slice(0, 5);
  };

  const dadosMaisVendidos = calcularMaisVendidos();

  const dadosEvolucao = pedidos.map((p, index) => ({
    tempo: `Ped #${p.id_pedido || index + 1}`,
    valor: parseFloat(p.valor_total || 0)
  }));

  const preverRuptura = () => {
    return dadosMaisVendidos.map(item => {
      const estoqueSimulado = 50 - item.vendas; 
      const taxaSaida = item.vendas / (pedidos.length || 1);
      let status = { texto: "Estável", cor: "text-green-600 bg-green-100" };

      if (taxaSaida > 0) {
        const prev = Math.floor(estoqueSimulado / taxaSaida);
        if (prev < 5) status = { texto: `Crítico: ${prev} saídas`, cor: "text-red-600 bg-red-100" };
        else if (prev < 15) status = { texto: `Atenção: ${prev} saídas`, cor: "text-yellow-600 bg-yellow-100" };
        else status = { texto: `Seguro: ~${prev} saídas`, cor: "text-green-600 bg-green-100" };
      }
      return { ...item, ...status };
    });
  };

  // --- LÓGICA CRUD ---
const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  
const handleSubmit = async (e) => {
  e.preventDefault();

  // 1. Enviar para o PHP salvar no banco
  try {
    const response = await fetch('https://flexfest.site.je/api/salvar_produto.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
   body: JSON.stringify({
    produto: formData.produto,     // Se 'produto' for o nome, envie assim
    embalagem: formData.embalagem,  // Se 'embalagem' for o nome, envie assim
    preco: formData.preco,
    imagem_url: formData.imagem_url
  })
});
    const result = await response.json();

    if (result.status === 'sucesso') {
      // 2. Só atualiza a tela se o banco confirmou
      if (isEditing) {
        setProdutos(produtos.map(p => (p.id === formData.id ? formData : p)));
      } else {
        setProdutos([...produtos, { ...formData, id: result.novo_id }]);
      }
      alert('Produto salvo no banco!');
    } else {
      alert('Erro ao salvar no banco: ' + result.mensagem);
    }
  } catch (err) {
    console.error("Erro na comunicação:", err);
    alert('Erro de conexão com o servidor.');
  }

  setFormData({ id: '', produto: '', embalagem: '', preco: '', imagem_url: '' });
  setIsEditing(false);
};

  const handleEdit = (p) => { setFormData(p); setIsEditing(true); };
  const handleDelete = (id) => {
    if (window.confirm('Deseja realmente excluir este item?')) {
      setProdutos(produtos.filter(p => p.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col">
      {/* Global Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50 rotate-3">
              <span className="text-white font-black text-xl -rotate-3">A</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              Gestão <span className="text-blue-400">Flex Fest Pro</span>
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex bg-slate-800 p-1 rounded-xl border border-slate-700 shadow-inner">
              <button 
                onClick={() => setActiveTab('bi')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'bi' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                Dashboard BI
              </button>
              <button 
                onClick={() => setActiveTab('crud')}
                className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'crud' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
              >
                Catálogo
              </button>
            </div>
            <button onClick={() => navigate('/')} className="text-xs font-bold text-slate-400 hover:text-red-400 transition-colors uppercase tracking-widest">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 lg:p-12 w-full flex-grow">
        
        {/* VIEW: DASHBOARD BI */}
        {activeTab === 'bi' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 text-slate-100 group-hover:text-blue-100 transition-colors">
                  <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z"/><path d="M12 2.25a.75.75 0 01.75.75v5.25h5.25a.75.75 0 01.75.75v2.5a.75.75 0 01-.75.75h-5.25V15a.75.75 0 01-.75.75h-2.5a.75.75 0 01-.75-.75v-5.25H2.25a.75.75 0 01-.75-.75v-2.5a.75.75 0 01.75-.75h5.25V3a.75.75 0 01.75-.75z"/></svg>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Faturamento Acumulado</p>
                <h3 className="text-3xl font-black text-slate-800">R$ {faturamentoTotal.toLocaleString('pt-BR', {minimumFractionDigits:2})}</h3>
                <div className="mt-4 flex items-center text-green-500 text-xs font-bold">
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
                  Crescimento orgânico
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 text-slate-100 group-hover:text-blue-100 transition-colors">
                  <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z"/><path d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5z"/></svg>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Volume de Pedidos</p>
                <h3 className="text-3xl font-black text-blue-600">{pedidos.length}</h3>
                <p className="text-xs text-slate-500 font-medium mt-4">Total de transações na base</p>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 text-slate-100 group-hover:text-blue-100 transition-colors">
                  <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"/></svg>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Insumo Top Venda</p>
                <h3 className="text-xl font-black text-slate-800 truncate">{dadosMaisVendidos[0]?.nome || 'N/A'}</h3>
                <p className="text-xs text-purple-500 font-bold mt-4">Maior giro de estoque</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 h-[450px] flex flex-col">
                <h3 className="text-lg font-bold text-slate-800 mb-8 flex items-center gap-2">
                  <div className="w-1 h-6 bg-blue-600 rounded-full"></div> Top 5 Insumos (Saídas)
                </h3>
                <div className="flex-grow">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dadosMaisVendidos}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="nome" tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                      <Bar dataKey="vendas" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={50} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 h-[450px] flex flex-col">
                <h3 className="text-lg font-bold text-slate-800 mb-8 flex items-center gap-2">
                  <div className="w-1 h-6 bg-green-500 rounded-full"></div> Evolução Financeira
                </h3>
                <div className="flex-grow">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dadosEvolucao}>
                      <defs>
                        <linearGradient id="colorValor" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="tempo" tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                      <YAxis tick={{fontSize: 11, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                      <Area type="monotone" dataKey="valor" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorValor)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Predictive Table */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Análise Preditiva de Estoque</h3>
                  <p className="text-sm text-slate-500">Cálculo de Burn-Rate baseado em frequência de saída.</p>
                </div>
                <span className="text-[10px] bg-blue-50 text-blue-600 font-black px-2 py-1 rounded uppercase">AI Simulado</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      <th className="pb-4 px-4">Insumo</th>
                      <th className="pb-4 px-4">Volume Vendas</th>
                      <th className="pb-4 px-4">Status de Ruptura</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {dadosMaisVendidos.length > 0 ? (
                      (preverRuptura()).map((item, idx) => (
                        <tr key={idx} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                          <td className="py-4 px-4 font-bold text-slate-700">{item.nome}</td>
                          <td className="py-4 px-4 text-slate-500">{item.vendas} unidades</td>
                          <td className="py-4 px-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${item.statusCor}`}>
                              {item.texto}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan="3" className="py-10 text-center text-slate-400 font-medium">Aguardando dados para processamento...</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW: CATÁLOGO (CRUD) */}
        {activeTab === 'crud' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Form Panel */}
            <div className="lg:col-span-1">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 sticky top-28">
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-3 h-3 rounded-full ${isEditing ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></div>
                  <h2 className="text-lg font-black text-slate-800">
                    {isEditing ? 'Editar Produto' : 'Novo Insumo'}
                  </h2>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Nome do Produto</label>
                    <input 
                      type="text" name="produto" required value={formData.produto} onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                      placeholder="Ex: Gel Builder"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Embalagem</label>
                      <input 
                        type="text" name="embalagem" required value={formData.embalagem} onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                        placeholder="Ex: 15ml"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">Preço</label>
                      <input 
                        type="number" step="0.01" name="preco" value={formData.preco} onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1">URL da Imagem</label>
                    <input 
                      type="text" name="imagem_url" value={formData.imagem_url} onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                      placeholder="https://..."
                    />
                  </div>
                  <div className="pt-6 flex gap-3">
                    {isEditing && (
                      <button type="button" onClick={() => {setFormData({id:'', produto:'', embalagem:'', preco:'', imagem_url:''}); setIsEditing(false);}} 
                        className="flex-1 py-3 bg-slate-100 text-slate-500 font-bold rounded-xl hover:bg-slate-200 transition-all">
                        Cancelar
                      </button>
                    )}
                    <button type="submit" className={`flex-1 py-3 font-bold rounded-xl text-white shadow-lg transition-all active:scale-95 ${isEditing ? 'bg-yellow-500 shadow-yellow-200' : 'bg-blue-600 shadow-blue-200'}`}>
                      {isEditing ? 'Salvar Alterações' : 'Cadastrar Produto'}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Table Panel */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <h2 className="text-lg font-black text-slate-800">Inventário Ativo</h2>
                  <span className="text-xs font-bold text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                    {produtos.length} Itens
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                        <th className="py-4 px-6">Produto</th>
                        <th className="py-4 px-6">Especificação</th>
                        <th className="py-4 px-6">Preço</th>
                        <th className="py-4 px-6 text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {produtos.length > 0 ? (
                        produtos.map((p, idx) => (
                          <tr key={p.id || idx} className="border-b border-slate-50 hover:bg-slate-50 transition-all group">
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                                  {p.imagem_url ? <img src={p.imagem_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">NoImg</div>}
                                </div>
                                <span className="font-bold text-slate-700">{p.produto}</span>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-slate-500">{p.embalagem}</td>
                            <td className="py-4 px-6 font-black text-slate-900">
                               R$ {parseFloat(p.preco || 0).toLocaleString('pt-BR', {minimumFractionDigits: 2})}
                            </td>
                            <td className="py-4 px-6 text-right space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleEdit(p)} className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                              </button>
                              <button onClick={() => handleDelete(p.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan="4" className="py-20 text-center text-slate-400 font-medium">Nenhuma informação disponível.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Admin;