import React, { useState, useEffect } from 'react';
import { UserProfile, Screen, Product, Ingredient, Transaction } from './types';
import { StorageService } from './services/storageService';
import { COPY, UI_CONSTANTS } from './constants';
import { Button, Input, Card, Header, Icons } from './components/UI';

// --- HELPER HOOKS ---
const useProfile = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  
  useEffect(() => {
    const p = StorageService.getProfile();
    setProfile(p);
  }, []);

  const save = async (p: UserProfile) => {
    await StorageService.saveProfile(p);
    setProfile(p);
  };

  return { profile, save };
};

// --- SCREENS ---

// 1. ONBOARDING
const OnboardingWizard: React.FC<{ onComplete: () => void; saveProfile: (p: UserProfile) => void }> = ({ onComplete, saveProfile }) => {
  const [step, setStep] = useState(Screen.ONBOARDING_1_SALARY);
  const [data, setData] = useState<Partial<UserProfile>>({
    name: '', fixedCosts: 0, daysPerWeek: 5, hoursPerDay: 8, desiredSalary: 0, workLocation: 'home'
  });

  const handleNext = () => {
    if (step === Screen.ONBOARDING_1_SALARY) setStep(Screen.ONBOARDING_2_CONTEXT);
    else if (step === Screen.ONBOARDING_2_CONTEXT) setStep(Screen.ONBOARDING_3_COSTS);
    else if (step === Screen.ONBOARDING_3_COSTS) setStep(Screen.ONBOARDING_4_ROUTINE);
    else if (step === Screen.ONBOARDING_4_ROUTINE) setStep(Screen.ONBOARDING_5_NAME);
    else if (step === Screen.ONBOARDING_5_NAME) {
       const rate = StorageService.calculateHourlyRate(
         Number(data.fixedCosts), 
         Number(data.desiredSalary), 
         Number(data.daysPerWeek), 
         Number(data.hoursPerDay)
       );
       
       saveProfile({
        ...data as UserProfile,
        hourlyRate: rate,
        onboardingComplete: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      onComplete();
    }
  };

  if (step === Screen.ONBOARDING_1_SALARY) {
    return (
      <div className="min-h-screen flex flex-col p-6">
        <Header showLogo />
        <div className="flex-1 flex flex-col justify-center">
          <h2 className="text-3xl font-bold mb-2">Vamos planejar seu sucesso!</h2>
          <p className="text-gray-700 text-lg mb-8">Pra começar: quanto você quer tirar livre pro seu bolso todo mês?</p>
          <Input 
            label="Meta de Salário Mensal" 
            type="number"
            placeholder="Ex: 3000,00" 
            value={data.desiredSalary || ''}
            onChange={e => setData({...data, desiredSalary: parseFloat(e.target.value)})}
            autoFocus
          />
           <div className="bg-white p-4 rounded-xl mt-2 text-sm text-gray-600 border border-brand-black">
            💰 Esse é o valor que vai sobrar pra você gastar com suas coisas pessoais, fora os custos do trabalho.
          </div>
        </div>
        <Button onClick={handleNext} disabled={!data.desiredSalary}>Próximo</Button>
      </div>
    );
  }

  if (step === Screen.ONBOARDING_2_CONTEXT) {
    return (
      <div className="min-h-screen flex flex-col p-6">
        <Header onBack={() => setStep(Screen.ONBOARDING_1_SALARY)} title="Local de Trabalho" />
        <div className="flex-1 flex flex-col justify-center mt-4">
          <h2 className="text-3xl font-bold mb-8">Onde você costuma trabalhar?</h2>
          <div className="space-y-4">
            <button 
              onClick={() => { setData({...data, workLocation: 'home'}); handleNext(); }}
              className="w-full bg-white border-2 border-black p-6 rounded-xl shadow-hard text-left hover:bg-gray-50 active:scale-95 transition-all"
            >
              <span className="text-2xl block mb-2">🏠</span>
              <span className="font-bold text-xl block">Trabalho em Casa</span>
              <span className="text-sm text-gray-600">Uso minha luz, internet e espaço.</span>
            </button>
            <button 
              onClick={() => { setData({...data, workLocation: 'outside'}); setStep(Screen.ONBOARDING_3_COSTS); }}
              className="w-full bg-white border-2 border-black p-6 rounded-xl shadow-hard text-left hover:bg-gray-50 active:scale-95 transition-all"
            >
              <span className="text-2xl block mb-2">🚀</span>
              <span className="font-bold text-xl block">Trabalho Fora</span>
              <span className="text-sm text-gray-600">Vou até o cliente ou tenho um ponto.</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === Screen.ONBOARDING_3_COSTS) {
    const isHome = data.workLocation === 'home';
    return (
      <div className="min-h-screen flex flex-col p-6">
        <Header onBack={() => setStep(Screen.ONBOARDING_2_CONTEXT)} title="Custos Mensais" />
        <div className="flex-1 mt-4">
          <h2 className="text-3xl font-bold mb-4">
            {isHome ? "Gastos 'Invisíveis'" : "Gastos do Negócio"}
          </h2>
          <p className="text-lg mb-6 text-gray-700">
            {isHome 
              ? "Já que você trabalha em casa, precisamos separar um valor pra Luz e Internet. Quanto você acha que gasta disso pro trabalho?"
              : "Você tem contas fixas todo mês? Tipo aluguel do espaço, transporte mensal ou MEI?"
            }
          </p>
          <Input 
            label="Valor mensal aproximado" 
            type="number" 
            placeholder="R$ 0,00" 
            value={data.fixedCosts || ''}
            onChange={e => setData({...data, fixedCosts: parseFloat(e.target.value)})}
          />
          {isHome && (
            <div className="bg-[#D9F99D] p-4 rounded-xl mt-4 text-sm text-gray-800 border-2 border-black">
              💡 Dica: Muita gente esquece disso e acaba "pagando pra trabalhar". Vamos evitar isso!
            </div>
          )}
        </div>
        <Button onClick={handleNext}>Continuar</Button>
      </div>
    );
  }

  if (step === Screen.ONBOARDING_4_ROUTINE) {
    return (
      <div className="min-h-screen flex flex-col p-6">
        <Header onBack={() => setStep(Screen.ONBOARDING_3_COSTS)} title="Sua Rotina" />
        <div className="flex-1 mt-4">
          <h2 className="text-3xl font-bold mb-6">Pra bater a meta de R$ {data.desiredSalary}, quanto você vai trabalhar?</h2>
          <Input 
            label="Dias por semana" 
            type="number" 
            placeholder="Ex: 5" 
            value={data.daysPerWeek || ''}
            onChange={e => setData({...data, daysPerWeek: parseFloat(e.target.value)})}
          />
          <Input 
            label="Horas por dia" 
            type="number" 
            placeholder="Ex: 8" 
            value={data.hoursPerDay || ''}
            onChange={e => setData({...data, hoursPerDay: parseFloat(e.target.value)})}
          />
        </div>
        <Button onClick={handleNext}>Quase lá!</Button>
      </div>
    );
  }

  if (step === Screen.ONBOARDING_5_NAME) {
    return (
       <div className="min-h-screen flex flex-col p-6">
        <Header onBack={() => setStep(Screen.ONBOARDING_4_ROUTINE)} />
        <div className="flex-1 flex flex-col justify-center">
          <h2 className="text-3xl font-bold mb-8">Pra finalizar, como a gente te chama?</h2>
          <Input 
            label="Seu nome ou Apelido" 
            placeholder="Digite seu nome" 
            value={data.name}
            onChange={e => setData({...data, name: e.target.value})}
            autoFocus
          />
        </div>
        <Button onClick={handleNext} disabled={!data.name}>Calcular minha hora</Button>
      </div>
    );
  }
  return null;
};

// 2. DASHBOARD
const Dashboard: React.FC<{ 
  profile: UserProfile, 
  navigate: (s: Screen) => void, 
  onProductClick: (p: Product) => void 
}> = ({ profile, navigate, onProductClick }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [summary, setSummary] = useState({ totalRevenueMonth: 0 });

  useEffect(() => {
    setProducts(StorageService.getProducts());
    setSummary(StorageService.getSalesSummary());
  }, []);

  const totalMonthlyNeed = profile.fixedCosts + profile.desiredSalary;
  const globalProgress = Math.min((summary.totalRevenueMonth / totalMonthlyNeed) * 100, 100);

  return (
    <div className="min-h-screen flex flex-col p-6 pb-24">
      <Header showLogo />
      
      <div className="bg-[#D9F99D] p-6 rounded-2xl border-2 border-black mb-6 relative overflow-hidden shadow-hard">
         <h2 className="font-semibold mb-1">Meta Mensal: R$ {totalMonthlyNeed}</h2>
         <div className="flex items-end gap-2 mb-2">
           <span className="text-4xl font-black">R$ {summary.totalRevenueMonth.toFixed(2).replace('.', ',')}</span>
           <span className="text-sm mb-2 text-gray-700">realizados</span>
         </div>
         
         <div className="h-4 bg-white/50 rounded-full overflow-hidden border border-black/20">
            <div className="h-full bg-brand-black transition-all duration-500" style={{ width: `${globalProgress}%` }}></div>
         </div>
         
         <p className="text-xs text-gray-600 mt-2">Faltam R$ {Math.max(0, totalMonthlyNeed - summary.totalRevenueMonth).toFixed(2)} para seu salário cheio.</p>
         
         <div className="absolute right-[-20px] top-[20px] opacity-10">
           <Icons.Money />
         </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <button 
          onClick={() => navigate(Screen.CALCULATOR_TYPE_SELECT)}
          className="bg-[#FAFAFA] p-4 rounded-xl border-2 border-black shadow-hard text-left active:scale-95 transition-transform"
        >
          <div className="mb-2"><Icons.Calculator /></div>
          <span className="font-bold text-lg leading-tight block">Novo Item</span>
        </button>

        <button 
          onClick={() => navigate(Screen.PAYWALL)} 
          className="bg-[#FAFAFA] p-4 rounded-xl border-2 border-black shadow-hard text-left active:scale-95 transition-transform"
        >
          <div className="mb-2"><Icons.Chart /></div>
          <span className="font-bold text-lg leading-tight block">Ver Lucro</span>
        </button>
      </div>

      <h3 className="text-2xl font-bold mb-4">Seus Produtos e Serviços</h3>
      <div className="space-y-4">
        {products.length === 0 ? (
           <div className="text-center p-8 bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 text-gray-500">
             Nenhum serviço ou produto cadastrado. <br/> Toque em "Novo Item" acima.
           </div>
        ) : (
          products.map(p => (
            <button 
              key={p.id} 
              onClick={() => onProductClick(p)}
              className="w-full text-left"
            >
              <Card className="flex justify-between items-center bg-[#FAFAFA] active:bg-yellow-100">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase bg-gray-200 px-2 py-0.5 rounded text-gray-600">
                      {p.type === 'product' ? 'Produto' : 'Serviço'}
                    </span>
                  </div>
                  <h4 className="font-bold text-xl">{p.name}</h4>
                  <p className="text-gray-600">Vende por: R$ {p.marketPrice.toFixed(2).replace('.', ',')}</p>
                </div>
                <Icons.ArrowRight />
              </Card>
            </button>
          ))
        )}
      </div>
      
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-black p-4 flex justify-around pb-8 z-10">
        <div className="flex flex-col items-center font-bold text-xs">
          <Icons.Money />
          <span className="mt-1">Dia a dia</span>
        </div>
        <div className="flex flex-col items-center text-gray-400 text-xs" onClick={() => navigate(Screen.CALCULATOR_TYPE_SELECT)}>
          <Icons.Calculator />
          <span className="mt-1">Calcular</span>
        </div>
        <div className="flex flex-col items-center text-gray-400 text-xs">
          <Icons.Chart />
          <span className="mt-1">Relatórios</span>
        </div>
      </div>
    </div>
  );
};

// 3c. SERVICE/PRODUCT DETAILS (Redesigned Flow)
const ServiceDetails: React.FC<{ 
  product: Product, 
  profile: UserProfile,
  onBack: () => void 
}> = ({ product, profile, onBack }) => {
  
  // View State: 'entry' (How many sold?) OR 'dashboard' (Full details)
  const [view, setView] = useState<'entry' | 'dashboard' | 'edit_product'>('entry');
  
  // Data State
  const [currentProduct, setCurrentProduct] = useState<Product>(product);
  const [qty, setQty] = useState(0);
  const [salePrice, setSalePrice] = useState(product.marketPrice.toString());
  
  // Stats State
  const [history, setHistory] = useState<Transaction[]>([]);
  const [monthStats, setMonthStats] = useState({ unitsSold: 0, revenue: 0 });
  const [globalStats, setGlobalStats] = useState({ totalRevenueMonth: 0 });

  // Edit Product Form State
  const [editPrice, setEditPrice] = useState(product.marketPrice.toString());
  const [editCost, setEditCost] = useState(product.materialCostPerUnit.toString());

  useEffect(() => {
    refreshData();
  }, [currentProduct.id]);

  const refreshData = () => {
    const allTrans = StorageService.getTransactions();
    // Filter history for this product
    const productHistory = allTrans
      .filter(t => t.productId === currentProduct.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setHistory(productHistory);

    // Stats
    setMonthStats(StorageService.getProductSalesMonth(currentProduct.id));
    setGlobalStats(StorageService.getSalesSummary());
  };

  const handleSaveSale = async () => {
    if (qty <= 0) return;
    
    const finalPrice = parseFloat(salePrice);
    const total = qty * finalPrice;
    
    const transaction: Transaction = {
      id: Date.now().toString(),
      productId: currentProduct.id,
      productName: currentProduct.name,
      quantity: qty,
      unitPrice: finalPrice,
      unitCost: currentProduct.materialCostPerUnit,
      total: total,
      date: new Date().toISOString()
    };

    await StorageService.saveTransaction(transaction);
    refreshData();
    setView('dashboard'); // Go to dashboard after save
    setQty(0);
  };

  const handleUpdateProduct = async () => {
    const newPrice = parseFloat(editPrice);
    const newCost = parseFloat(editCost);
    const profit = newPrice - newCost - currentProduct.laborCostPerUnit;

    const updated: Product = {
      ...currentProduct,
      marketPrice: newPrice,
      materialCostPerUnit: newCost,
      finalPrice: newPrice,
      profitValue: profit,
      profitMarginPercent: (profit / newPrice) * 100
    };

    await StorageService.saveProduct(updated);
    setCurrentProduct(updated);
    setView('dashboard');
    // Also update current sale price suggestion if in entry mode next time
    setSalePrice(newPrice.toString());
  };

  const handleDeleteTransaction = async (id: string) => {
    if (confirm("Apagar essa venda?")) {
      await StorageService.deleteTransaction(id);
      refreshData();
    }
  };

  // --- DYNAMIC CALCULATIONS ---
  const totalMonthlyNeed = profile.fixedCosts + profile.desiredSalary;
  const globalRemaining = Math.max(0, totalMonthlyNeed - globalStats.totalRevenueMonth);
  
  // Calculate remaining days (Simplistic: assuming 4 weeks * daysPerWeek)
  const daysInMonth = profile.daysPerWeek * 4;
  const today = new Date().getDate();
  const approxDaysLeft = Math.max(1, Math.floor((30 - today) * (profile.daysPerWeek / 7)));
  
  // Dynamic Product Goals
  // Logic: "How many of THIS product do I need to sell to close the ENTIRE gap?"
  const profitPerUnit = currentProduct.profitValue;
  const unitsToCloseGap = profitPerUnit > 0 ? Math.ceil(globalRemaining / profitPerUnit) : 999;
  
  const dailyGoal = Math.ceil(unitsToCloseGap / approxDaysLeft);
  const weeklyGoal = Math.ceil(unitsToCloseGap / (approxDaysLeft / profile.daysPerWeek));

  // --- VIEW 1: SALES ENTRY (The "Before anything else" screen) ---
  if (view === 'entry') {
    return (
      <div className="min-h-screen flex flex-col p-6 bg-brand-yellow">
         <Header onBack={onBack} title={currentProduct.name} />
         <div className="flex-1 flex flex-col justify-center items-center pb-20 animate-fade-in">
            <h2 className="text-3xl font-bold mb-8 text-center">Quantos você vendeu hoje?</h2>
            
            <div className="flex items-center gap-6 mb-8">
              <button 
                onClick={() => setQty(Math.max(0, qty - 1))}
                className="w-16 h-16 rounded-2xl bg-white border-2 border-black flex items-center justify-center text-3xl font-bold shadow-hard active:scale-95 transition-transform"
              >
                -
              </button>
              <div className="text-center w-24">
                <span className="text-6xl font-black">{qty}</span>
              </div>
              <button 
                onClick={() => setQty(qty + 1)}
                className="w-16 h-16 rounded-2xl bg-black text-white border-2 border-black flex items-center justify-center text-3xl font-bold shadow-hard active:scale-95 transition-transform"
              >
                +
              </button>
            </div>

            {qty > 0 && (
               <div className="w-full max-w-xs bg-white p-4 rounded-xl border-2 border-black shadow-hard mb-4">
                 <label className="block text-sm font-bold text-gray-500 mb-1 text-center uppercase">Preço Unitário (R$)</label>
                 <input 
                   type="number"
                   className="w-full text-center text-3xl font-black outline-none bg-transparent border-b-2 border-gray-200 focus:border-black"
                   value={salePrice}
                   onChange={e => setSalePrice(e.target.value)}
                 />
                 <div className="mt-2 text-center text-sm font-bold text-green-700">
                   Total: R$ {(qty * parseFloat(salePrice)).toFixed(2)}
                 </div>
               </div>
            )}
            
            <div className="flex flex-col gap-3 w-full max-w-xs mt-4">
              <Button onClick={handleSaveSale} disabled={qty === 0}>
                Confirmar Venda
              </Button>
              <button 
                onClick={() => setView('dashboard')}
                className="text-gray-700 font-bold underline py-2"
              >
                Pular / Ver Detalhes
              </button>
            </div>
         </div>
      </div>
    );
  }

  // --- VIEW 3: EDIT PRODUCT FORM ---
  if (view === 'edit_product') {
    return (
      <div className="min-h-screen flex flex-col p-6 bg-white">
        <Header onBack={() => setView('dashboard')} title="Editar Produto" />
        <div className="flex-1 mt-4">
          <Input 
            label="Preço de Venda Padrão" 
            type="number" 
            value={editPrice}
            onChange={e => setEditPrice(e.target.value)}
          />
          <Input 
            label="Custo de Material (Unidade)" 
            type="number" 
            value={editCost}
            onChange={e => setEditCost(e.target.value)}
          />
          
          <div className="bg-gray-100 p-4 rounded-xl text-sm space-y-2 mt-4">
             <p className="font-bold">Resultado da Edição:</p>
             <div className="flex justify-between">
               <span>Novo Lucro:</span>
               <span className="font-bold">R$ {(parseFloat(editPrice) - parseFloat(editCost) - currentProduct.laborCostPerUnit).toFixed(2)}</span>
             </div>
             <p className="text-gray-500 text-xs mt-2">Isso recalcula todas as suas metas futuras.</p>
          </div>
        </div>
        <Button onClick={handleUpdateProduct}>Salvar Alterações</Button>
      </div>
    );
  }

  // --- VIEW 2: DASHBOARD (Main View) ---
  return (
    <div className="min-h-screen flex flex-col p-6">
      <div className="flex justify-between items-center mb-4">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100"><Icons.Back /></button>
        <h1 className="font-bold text-xl">{currentProduct.name}</h1>
        <button onClick={() => setView('edit_product')} className="text-sm font-bold border-2 border-black px-3 py-1 rounded-lg hover:bg-gray-100">
          Editar
        </button>
      </div>

      <div className="flex-1 pb-20">
        
        {/* INFO CARDS */}
        <div className="grid grid-cols-2 gap-4 mb-6">
           <div className="bg-white p-3 rounded-xl border-2 border-black">
             <span className="text-xs text-gray-500 uppercase font-bold block">Preço Atual</span>
             <span className="text-2xl font-black">R$ {currentProduct.marketPrice.toFixed(2)}</span>
           </div>
           <div className="bg-white p-3 rounded-xl border-2 border-black">
             <span className="text-xs text-gray-500 uppercase font-bold block">Lucro/Un</span>
             <span className="text-2xl font-black text-green-700">R$ {currentProduct.profitValue.toFixed(2)}</span>
           </div>
        </div>

        {/* DYNAMIC GOALS */}
        <div className="mb-8">
           <h3 className="font-bold text-lg mb-3">Metas Recalculadas</h3>
           <p className="text-sm text-gray-600 mb-4">
             Faltam <b>R$ {globalRemaining.toFixed(2)}</b> para sua meta do mês. Para bater isso só com {currentProduct.name}, você precisa vender:
           </p>

           <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-[#EAFF5E] p-2 rounded-lg border-2 border-black">
                <span className="block text-3xl font-black">{dailyGoal}</span>
                <span className="text-xs font-bold uppercase">Hoje</span>
              </div>
              <div className="bg-gray-100 p-2 rounded-lg border border-gray-300">
                <span className="block text-xl font-black text-gray-600">{weeklyGoal}</span>
                <span className="text-xs text-gray-500 uppercase">Semana</span>
              </div>
              <div className="bg-gray-100 p-2 rounded-lg border border-gray-300">
                <span className="block text-xl font-black text-gray-600">{unitsToCloseGap}</span>
                <span className="text-xs text-gray-500 uppercase">Total</span>
              </div>
           </div>
        </div>

        {/* HISTORY */}
        <div className="border-t-2 border-gray-200 pt-6">
          <div className="flex justify-between items-center mb-4">
             <h3 className="font-bold text-lg">Histórico de Vendas</h3>
             <button onClick={() => setView('entry')} className="text-sm font-bold text-brand-black bg-brand-yellow px-3 py-1 rounded border border-black shadow-sm">
               + Vender
             </button>
          </div>
          
          <div className="space-y-3">
            {history.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Nenhuma venda registrada ainda.</p>
            ) : (
              history.map(t => {
                const profit = t.total - (t.unitCost * t.quantity); // Historical profit
                return (
                  <div key={t.id} className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-bold text-lg">{t.quantity}x</span>
                        <span className="text-gray-600 text-sm">{new Date(t.date).toLocaleDateString()}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Vendido a R$ {t.unitPrice.toFixed(2)} | Lucro: <span className="text-green-600 font-bold">R$ {profit.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block font-bold">R$ {t.total.toFixed(2)}</span>
                      <button onClick={() => handleDeleteTransaction(t.id)} className="text-xs text-red-500 underline mt-1">
                        Apagar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

// 3. CALCULATOR FLOW

// 3a. TYPE SELECTION
const CalculatorTypeSelection: React.FC<{ onSelect: (type: 'product' | 'service') => void, onBack: () => void }> = ({ onSelect, onBack }) => {
  return (
    <div className="min-h-screen flex flex-col p-6">
       <Header onBack={onBack} title="Novo Item" />
       <div className="flex-1 flex flex-col justify-center gap-6">
         <h2 className="text-3xl font-bold mb-4">O que vamos cadastrar?</h2>
         
         <button 
            onClick={() => onSelect('product')}
            className="w-full bg-white border-2 border-black p-6 rounded-xl shadow-hard text-left hover:bg-gray-50 active:scale-95 transition-all"
          >
            <span className="text-4xl block mb-2">📦</span>
            <span className="font-bold text-2xl block">Produto</span>
            <span className="text-gray-600">Coisas que eu faço ou compro para vender (Ex: Brigadeiro, Roupas, Artesanato).</span>
          </button>

          <button 
            onClick={() => onSelect('service')}
            className="w-full bg-white border-2 border-black p-6 rounded-xl shadow-hard text-left hover:bg-gray-50 active:scale-95 transition-all"
          >
            <span className="text-4xl block mb-2">🛠️</span>
            <span className="font-bold text-2xl block">Serviço</span>
            <span className="text-gray-600">Meu tempo e habilidade (Ex: Obra, Limpeza, Aula, Transporte).</span>
          </button>
       </div>
    </div>
  );
}

// 3b. INGREDIENTS LIST
const CalculatorIngredients: React.FC<{ 
  onNext: (name: string, ingredients: Ingredient[]) => void; 
  onBack: () => void;
  type: 'product' | 'service';
}> = ({ onNext, onBack, type }) => {
  const [productName, setProductName] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [tempName, setTempName] = useState('');
  const [tempCost, setTempCost] = useState('');

  const addIngredient = () => {
    if (tempName && tempCost) {
      setIngredients([...ingredients, {
        id: Date.now().toString(),
        name: tempName,
        cost: parseFloat(tempCost)
      }]);
      setTempName('');
      setTempCost('');
    }
  };

  const removeIngredient = (id: string) => {
    setIngredients(ingredients.filter(i => i.id !== id));
  };

  const totalCost = ingredients.reduce((acc, i) => acc + i.cost, 0);

  return (
    <div className="min-h-screen flex flex-col p-6">
       <Header onBack={onBack} title="Materiais" />
       <div className="flex-1 pb-24">
          <div className="mb-6">
            <Input 
              label="Nome do Item" 
              placeholder={type === 'product' ? "Ex: Brigadeiro" : "Ex: Limpeza de Ar"}
              value={productName}
              onChange={e => setProductName(e.target.value)}
            />
          </div>

          <h3 className="font-bold text-lg mb-2">
            {type === 'product' ? "O que você gastou pra fazer uma receita?" : "Custos para realizar o serviço"}
          </h3>
          <p className="text-sm text-gray-500 mb-4">Liste os materiais (ex: Leite Condensado, Embalagem, Passagem).</p>

          <div className="flex gap-2 mb-4">
             <div className="flex-1">
               <input 
                 className={`w-full ${UI_CONSTANTS.TOUCH_TARGET_SIZE} rounded-lg px-4 border-2 border-gray-300 focus:border-black outline-none`}
                 placeholder="Item (ex: Leite Condensado)"
                 value={tempName}
                 onChange={e => setTempName(e.target.value)}
               />
             </div>
             <div className="w-24">
               <input 
                 type="number"
                 className={`w-full ${UI_CONSTANTS.TOUCH_TARGET_SIZE} rounded-lg px-2 border-2 border-gray-300 focus:border-black outline-none`}
                 placeholder="R$ 0,00"
                 value={tempCost}
                 onChange={e => setTempCost(e.target.value)}
               />
             </div>
             <button 
               onClick={addIngredient}
               disabled={!tempName || !tempCost}
               className="bg-black text-white rounded-lg w-14 font-bold text-2xl flex items-center justify-center disabled:opacity-50"
             >
               +
             </button>
          </div>

          <div className="space-y-2 mb-4">
            {ingredients.map(ing => (
              <div key={ing.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                <span>{ing.name}</span>
                <div className="flex items-center gap-3">
                  <span className="font-bold">R$ {ing.cost.toFixed(2)}</span>
                  <button onClick={() => removeIngredient(ing.id)} className="text-red-500 font-bold px-2">x</button>
                </div>
              </div>
            ))}
          </div>
          
          {ingredients.length > 0 && (
             <div className="text-right text-xl font-bold border-t border-black pt-2">
               Total: R$ {totalCost.toFixed(2)}
             </div>
          )}
       </div>
       
       <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t-2 border-black">
          <Button 
            onClick={() => onNext(productName, ingredients)} 
            disabled={!productName || (type === 'product' && ingredients.length === 0)}
          >
            Próximo
          </Button>
       </div>
    </div>
  );
}

// 3c. PRODUCTION DETAILS
const CalculatorProduction: React.FC<{
  onNext: (batchSize: number, timeMinutes: number) => void;
  onBack: () => void;
  type: 'product' | 'service';
}> = ({ onNext, onBack, type }) => {
  const [amount, setAmount] = useState('');
  const [time, setTime] = useState('');
  const [unit, setUnit] = useState<'min' | 'hour'>('min');

  const handleNext = () => {
    const timeVal = parseFloat(time);
    const totalMinutes = unit === 'hour' ? timeVal * 60 : timeVal;
    onNext(parseFloat(amount), totalMinutes);
  };

  return (
    <div className="min-h-screen flex flex-col p-6">
       <Header onBack={onBack} title="Produção" />
       <div className="flex-1 mt-4">
          <h2 className="text-2xl font-bold mb-6">Sobre essa receita/serviço</h2>
          
          <Input 
            label={type === 'product' ? "Rende quantas unidades?" : "Atende quantas pessoas/vezes?"}
            placeholder="Ex: 50 (brigadeiros)"
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />

          <div className="mt-6">
             <label className="block text-brand-black font-semibold mb-2 text-lg">Tempo total gasto</label>
             <div className="flex gap-2">
               <div className="flex-1">
                 <input
                    type="number"
                    className={`w-full ${UI_CONSTANTS.TOUCH_TARGET_SIZE} ${UI_CONSTANTS.BORDER_RADIUS} ${UI_CONSTANTS.INPUT_PADDING} bg-white border-2 border-brand-black text-brand-black text-lg focus:outline-none`}
                    placeholder="0"
                    value={time}
                    onChange={e => setTime(e.target.value)}
                 />
               </div>
               <div className="flex bg-white rounded-xl border-2 border-black overflow-hidden">
                  <button 
                    className={`px-4 font-bold ${unit === 'min' ? 'bg-black text-white' : 'text-gray-500'}`}
                    onClick={() => setUnit('min')}
                  >
                    Min
                  </button>
                  <button 
                    className={`px-4 font-bold ${unit === 'hour' ? 'bg-black text-white' : 'text-gray-500'}`}
                    onClick={() => setUnit('hour')}
                  >
                    Horas
                  </button>
               </div>
             </div>
          </div>
       </div>
       <Button onClick={handleNext} disabled={!amount || !time}>Simular Lucro</Button>
    </div>
  );
};

// 3d. SIMULATOR (THE CORE)
const CalculatorSimulator: React.FC<{
  profile: UserProfile;
  productData: {
    name: string;
    type: 'product' | 'service';
    ingredients: Ingredient[];
    batchSize: number;
    timeToProduceBatchMinutes: number;
  };
  onBack: () => void;
  onSave: (p: Product) => void;
}> = ({ profile, productData, onBack, onSave }) => {
  const [simulatedPrice, setSimulatedPrice] = useState<number>(0);

  // 1. Calculate Costs per UNIT
  const totalMaterialCost = productData.ingredients.reduce((acc, i) => acc + i.cost, 0);
  const materialCostPerUnit = totalMaterialCost / productData.batchSize;
  
  // Initialize simulated price with a 100% markup suggestion or min R$ 1
  useEffect(() => {
     if (simulatedPrice === 0) {
        setSimulatedPrice(Math.ceil(materialCostPerUnit * 3)); // 3x rule of thumb
     }
  }, []);

  const handlePriceChange = (delta: number) => {
    setSimulatedPrice(prev => Math.max(0, prev + delta));
  };

  // 2. Core Calculations
  const profitPerUnit = simulatedPrice - materialCostPerUnit;
  const totalMonthlyNeed = profile.fixedCosts + profile.desiredSalary;
  
  // Avoid division by zero
  const unitsNeeded = profitPerUnit > 0 ? Math.ceil(totalMonthlyNeed / profitPerUnit) : 0;
  
  const daysInMonth = profile.daysPerWeek * 4;
  const dailyGoal = Math.ceil(unitsNeeded / daysInMonth);
  const weeklyGoal = Math.ceil(unitsNeeded / 4);

  // Time Check
  const timePerUnit = productData.timeToProduceBatchMinutes / productData.batchSize;
  const totalHoursNeeded = (unitsNeeded * timePerUnit) / 60;
  const availableHours = daysInMonth * profile.hoursPerDay;
  const isImpossible = totalHoursNeeded > availableHours;
  
  // Financials
  const grossRevenue = unitsNeeded * simulatedPrice;

  const handleSave = () => {
    const laborCostPerUnit = (profile.hourlyRate / 60) * timePerUnit;
    
    const finalProduct: Product = {
      id: Date.now().toString(),
      type: productData.type,
      name: productData.name,
      ingredients: productData.ingredients,
      batchSize: productData.batchSize,
      timeToProduceBatchMinutes: productData.timeToProduceBatchMinutes,
      materialCostPerUnit,
      laborCostPerUnit,
      marketPrice: simulatedPrice,
      profitMarginPercent: (profitPerUnit / simulatedPrice) * 100,
      finalPrice: simulatedPrice,
      profitValue: profitPerUnit,
      createdAt: new Date().toISOString()
    };
    onSave(finalProduct);
  };

  return (
    <div className="min-h-screen flex flex-col p-6">
      <Header onBack={onBack} title="Simulador" />
      <div className="flex-1 overflow-y-auto pb-4">
        
        {/* PRICE CONTROL */}
        <div className="bg-white p-4 rounded-xl border-2 border-black shadow-hard mb-6 sticky top-0 z-10">
           <label className="text-xs font-bold text-gray-500 uppercase block mb-2 text-center">Vendendo a unidade por:</label>
           <div className="flex items-center justify-between gap-4">
              <button onClick={() => handlePriceChange(-0.5)} className="w-12 h-12 rounded-full border-2 border-black flex items-center justify-center font-bold text-2xl active:bg-gray-200">-</button>
              <div className="text-4xl font-black text-brand-black">R$ {simulatedPrice.toFixed(2).replace('.', ',')}</div>
              <button onClick={() => handlePriceChange(0.5)} className="w-12 h-12 rounded-full border-2 border-black bg-brand-black text-white flex items-center justify-center font-bold text-2xl active:bg-gray-800">+</button>
           </div>
           <div className="flex justify-between mt-2 text-xs text-gray-500 px-4">
             <span>Custo Material: R$ {materialCostPerUnit.toFixed(2)}</span>
             <span className={profitPerUnit > 0 ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
               Lucro: R$ {profitPerUnit.toFixed(2)}
             </span>
           </div>
        </div>

        {profitPerUnit <= 0 ? (
          <div className="bg-red-100 p-6 rounded-xl border-2 border-red-500 mb-6 text-center">
             <span className="text-4xl block mb-2">🛑</span>
             <h3 className="font-bold text-xl text-red-900 mb-2">Prejuízo!</h3>
             <p className="text-red-800">Aumente o preço! Você está pagando para trabalhar.</p>
           </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 mb-6">
               <div className="bg-[#EAFF5E] p-4 rounded-xl border-2 border-black text-center flex flex-col justify-center">
                  <span className="text-xs font-bold uppercase">Meta Diária</span>
                  <span className="text-4xl font-black">{dailyGoal}</span>
                  <span className="text-xs">unidades/dia</span>
               </div>
               <div className="bg-white p-4 rounded-xl border-2 border-black text-center flex flex-col justify-center">
                  <span className="text-xs font-bold uppercase text-gray-500">Meta Semanal</span>
                  <span className="text-2xl font-black">{weeklyGoal}</span>
                  <span className="text-xs text-gray-500">unidades/sem</span>
               </div>
            </div>

            <div className="bg-white p-4 rounded-xl border-2 border-black mb-6">
               <h3 className="font-bold text-lg mb-2">Resumo do Mês</h3>
               <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                     <span>Vendas Totais</span>
                     <span className="font-bold">{unitsNeeded} unidades</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                     <span>Faturamento Bruto</span>
                     <span>R$ {grossRevenue.toFixed(2)}</span>
                  </div>
                  <div className="w-full h-px bg-gray-200 my-2"></div>
                  <div className="flex justify-between text-green-700 font-bold text-base">
                     <span>Seu Salário Livre</span>
                     <span>R$ {profile.desiredSalary.toFixed(2)}</span>
                  </div>
               </div>
            </div>

            {/* TIME FEASIBILITY CARD */}
            <div className={`p-4 rounded-xl border-2 border-black ${isImpossible ? 'bg-red-50 border-red-500' : 'bg-green-50 border-green-600'}`}>
               <div className="flex items-center gap-2 mb-2">
                 <span className="text-xl">{isImpossible ? '⚠️' : '✅'}</span>
                 <h3 className="font-bold text-base">
                   {isImpossible ? "Atenção: Falta Tempo!" : "Tempo de Trabalho OK"}
                 </h3>
               </div>
               <p className="text-sm mb-2">
                 Para produzir {unitsNeeded} unidades, você vai gastar <b>{totalHoursNeeded.toFixed(0)}h</b> no mês.
               </p>
               <p className="text-xs text-gray-600">
                 Sua disponibilidade: {availableHours}h mensais.
                 {isImpossible && <b className="block mt-1 text-red-600">Dica: Aumente o preço para precisar produzir menos.</b>}
               </p>
            </div>
          </>
        )}

      </div>
      <Button onClick={handleSave} disabled={profitPerUnit <= 0}>Salvar Estratégia</Button>
    </div>
  );
};

// 4. DAILY CLOSE (Legacy/Aggregate)
const DailyClose: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [earned, setEarned] = useState('');
  const [sentiment, setSentiment] = useState<'good' | 'neutral' | 'bad'>('neutral');
  const [notes, setNotes] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    await StorageService.saveDailyClosing({
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      totalEarned: parseFloat(earned),
      sentiment,
      notes,
      createdAt: new Date().toISOString()
    });
    setSaved(true);
    setTimeout(onBack, 1500);
  };

  if (saved) {
    return (
       <div className="min-h-screen flex flex-col justify-center items-center p-6 text-center">
         <span className="text-6xl mb-4">🎉</span>
         <h2 className="text-3xl font-bold">Fechamento Salvo!</h2>
         <p className="text-gray-600 mt-2">Continue assim.</p>
       </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col p-6">
       <Header onBack={onBack} title="Fechar o Dia" />
       <div className="flex-1 mt-4">
         <h2 className="text-3xl font-bold mb-6">Quanto entrou hoje?</h2>
         <p className="text-sm text-gray-500 mb-4">Se já lançou vendas no produtos, some apenas o extra.</p>
         
         <Input 
            label="Total Vendido (R$)"
            type="number"
            placeholder="0,00"
            value={earned}
            onChange={e => setEarned(e.target.value)}
            autoFocus
         />

         <div className="mb-6">
            <label className="block text-brand-black font-semibold mb-2 text-lg">Como foi o dia?</label>
            <div className="flex gap-2">
              <button 
                onClick={() => setSentiment('bad')}
                className={`flex-1 p-4 rounded-xl border-2 border-black text-2xl ${sentiment === 'bad' ? 'bg-red-200' : 'bg-white'}`}
              >
                😓
              </button>
              <button 
                onClick={() => setSentiment('neutral')}
                className={`flex-1 p-4 rounded-xl border-2 border-black text-2xl ${sentiment === 'neutral' ? 'bg-gray-200' : 'bg-white'}`}
              >
                😐
              </button>
              <button 
                onClick={() => setSentiment('good')}
                className={`flex-1 p-4 rounded-xl border-2 border-black text-2xl ${sentiment === 'good' ? 'bg-green-200' : 'bg-white'}`}
              >
                🤩
              </button>
            </div>
         </div>

         <div className="mb-6">
           <label className="block text-brand-black font-semibold mb-2 text-lg">Alguma observação?</label>
           <textarea 
             className={`w-full ${UI_CONSTANTS.BORDER_RADIUS} ${UI_CONSTANTS.INPUT_PADDING} bg-white border-2 border-brand-black text-brand-black text-lg focus:outline-none h-32 resize-none`}
             placeholder="Ex: Movimento fraco por causa da chuva..."
             value={notes}
             onChange={e => setNotes(e.target.value)}
           />
         </div>
       </div>
       <Button onClick={handleSave} disabled={!earned}>Salvar Dia</Button>
    </div>
  );
};

// --- APP ORCHESTRATOR ---
const App: React.FC = () => {
  const { profile, save } = useProfile();
  const [currentScreen, setCurrentScreen] = useState<Screen | null>(null);
  
  // State for Calculator Flow
  const [calcType, setCalcType] = useState<'product' | 'service'>('product');
  const [tempProductData, setTempProductData] = useState<any>({});
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (profile !== null) {
      if (!profile.onboardingComplete) {
        setCurrentScreen(Screen.ONBOARDING_1_SALARY);
      } else if (!currentScreen) {
        setCurrentScreen(Screen.DASHBOARD);
      }
    } else if (profile === null) {
       setCurrentScreen(Screen.ONBOARDING_1_SALARY);
    }
  }, [profile]);

  if (!currentScreen || (profile === null && currentScreen !== Screen.ONBOARDING_1_SALARY)) {
    return <div className="h-screen w-screen bg-brand-yellow flex items-center justify-center font-bold">Carregando Fichinha...</div>;
  }

  // Router Switch
  switch (true) {
    case currentScreen.startsWith('ONBOARDING'):
      return <OnboardingWizard onComplete={() => setCurrentScreen(Screen.DASHBOARD)} saveProfile={save} />;
    
    case currentScreen === Screen.DASHBOARD:
      return <Dashboard 
        profile={profile!} 
        navigate={setCurrentScreen} 
        onProductClick={(p) => {
          setSelectedProduct(p);
          setCurrentScreen(Screen.SERVICE_DETAILS);
        }}
      />;
    
    // CALCULATOR FLOW
    case currentScreen === Screen.CALCULATOR_TYPE_SELECT:
      return <CalculatorTypeSelection 
        onBack={() => setCurrentScreen(Screen.DASHBOARD)} 
        onSelect={(type) => {
          setCalcType(type);
          setCurrentScreen(Screen.CALCULATOR_INGREDIENTS);
        }}
      />;

    case currentScreen === Screen.CALCULATOR_INGREDIENTS:
      return <CalculatorIngredients 
        type={calcType}
        onBack={() => setCurrentScreen(Screen.CALCULATOR_TYPE_SELECT)}
        onNext={(name, ingredients) => {
          setTempProductData({ ...tempProductData, name, ingredients, type: calcType });
          setCurrentScreen(Screen.CALCULATOR_PRODUCTION);
        }}
      />;

    case currentScreen === Screen.CALCULATOR_PRODUCTION:
      return <CalculatorProduction 
        type={calcType}
        onBack={() => setCurrentScreen(Screen.CALCULATOR_INGREDIENTS)}
        onNext={(batchSize, timeMinutes) => {
          setTempProductData({ ...tempProductData, batchSize, timeToProduceBatchMinutes: timeMinutes });
          setCurrentScreen(Screen.CALCULATOR_SIMULATOR);
        }}
      />;

    case currentScreen === Screen.CALCULATOR_SIMULATOR:
      return <CalculatorSimulator 
        profile={profile!}
        productData={tempProductData}
        onBack={() => setCurrentScreen(Screen.CALCULATOR_PRODUCTION)}
        onSave={(p) => {
          StorageService.saveProduct(p);
          setCurrentScreen(Screen.DASHBOARD);
        }}
      />;
       
    case currentScreen === Screen.SERVICE_DETAILS:
       if (!selectedProduct) return <Dashboard profile={profile!} navigate={setCurrentScreen} onProductClick={() => {}} />;
       return <ServiceDetails product={selectedProduct} profile={profile!} onBack={() => setCurrentScreen(Screen.DASHBOARD)} />;

    case currentScreen === Screen.DAILY_CLOSE:
      return <DailyClose onBack={() => setCurrentScreen(Screen.DASHBOARD)} />;

    case currentScreen === Screen.PAYWALL:
      return (
        <div className="min-h-screen p-6 flex flex-col justify-center bg-white">
          <Header onBack={() => setCurrentScreen(Screen.DASHBOARD)} />
          <h1 className="text-4xl font-black mb-4">{COPY.paywall.title}</h1>
          <p className="text-xl mb-8">{COPY.paywall.subtitle}</p>
          <div className="bg-brand-yellow p-8 rounded-xl border-2 border-black mb-8 shadow-hard text-center">
            <span className="line-through text-gray-500 text-lg">R$ 29,90</span>
            <div className="text-5xl font-black mb-2">R$ 4,90</div>
            <p>por mês</p>
          </div>
          <Button onClick={() => alert("Flow de pagamento aqui")}>{COPY.paywall.cta}</Button>
        </div>
      )

    default:
      return <Dashboard profile={profile!} navigate={setCurrentScreen} onProductClick={() => {}} />;
  }
};

export default App;