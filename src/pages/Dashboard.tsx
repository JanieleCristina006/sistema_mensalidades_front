import { Card } from "../components/Card";
import { Grafico } from "../components/Chart";
import { PagamentosRecentes } from "../components/Payment";

export const Dashboard = () => {
  return (
    <div className="grid grid-cols-1 gap-4 p-4 xl:grid-cols-[3fr_2fr] 2xl:gap-6 2xl:p-6">
      
      {/* CONTEÚDO PRINCIPAL */}
      <div className="space-y-4">
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-4">
          <Card
            title="Total de Clientes"
            value="1.200"
            description="+12%"
            tone="primary"
          />

          <Card
            title="Assinaturas Ativas"
            value="860"
            description="Ativas"
            tone="success"
          />

          <Card
            title="Pagamentos Pendentes"
            value="320"
            description="Atenção"
            tone="warning"
          />

          <Card
            title="Receita Mensal"
            value="R$ 8.500"
            description="+8%"
            tone="info"
          />
        </div>

        <Grafico />
      </div>

      {/* LATERAL DIREITA */}
      <div className="h-full">
        <PagamentosRecentes />
      </div>
    </div>
  );
};