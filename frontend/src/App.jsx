import { useEffect, useState } from 'react';

export default function App() {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);

  // Função para buscar os dados da API em Go
  const fetchStatus = async () => {
    try {
      const response = await fetch('/status');
      if (!response.ok) throw new Error('Erro ao buscar dados do servidor');
      const data = await response.json();
      
      // Ordena pelo ID para os cards não ficarem mudando de ordem na tela
      const sortedData = data.sort((a, b) => a.id - b.id);
      setMachines(sortedData);
    } catch (error) {
      console.error("Erro na requisição:", error);
    } finally {
      setLoading(false);
    }
  };

  // Polling: roda ao carregar o app e repete a cada 5 segundos
  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 3600000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#123456] text-white p-8">
      <header className="max-w-5xl mx-auto mb-8 flex justify-between items-center border-b border-white/10 pb-4">
        
        {/* Bolinha do cabeçalho ligeiramente maior (h-3 w-3) */}
        <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full text-xs">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          Atualizando a cada 1 hora
        </div>
      </header>

      <main className="max-w-5xl mx-auto">
        {loading && machines.length === 0 ? (
          <div className="text-center py-12 text-gray-400">Carregando máquinas...</div>
        ) : machines.length === 0 ? (
          <div className="text-center py-12 bg-white/5 rounded-xl border border-white/10">
            <p className="text-gray-400">Nenhum heartbeat recebido pelo servidor ainda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {machines.map((machine) => (
              <div 
                key={machine.id} 
                className="bg-white/10 backdrop-blur-md p-5 rounded-xl border border-white/10 flex items-center justify-between shadow-lg hover:border-white/20 transition-all"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Dispositivo</span>
                  <h3 className="text-lg font-bold text-white">Máquina #{machine.id}</h3>
                </div>
                
                {/* Bolinha Indicadora de Status Maior e Pulsante */}
                <div className="flex items-center justify-center p-2">
                  <span className="relative flex h-5 w-5">
                    <span 
                      className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        machine.active ? 'bg-emerald-400' : 'bg-rose-400'
                      }`}
                    ></span>
                    <span 
                      className={`relative inline-flex rounded-full h-5 w-5 shadow-md border border-white/10 ${
                        machine.active ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    ></span>
                  </span>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}