
import { PieChart, Pie, Tooltip, ResponsiveContainer, Sector } from 'recharts';

export default function Dashboard({
  tareasCompletadas,
  tareasPendientes,
  dataGrafico
}) {
  const total = tareasCompletadas + tareasPendientes;

  const renderSector = (props) => {
    const color = props.index === 0 ? '#35b887' : '#8b7cf6';
    return <Sector {...props} fill={color} />;
  };

  return (
    <div className="dashboard-panel">
      <h2>Resumen de tareas</h2>

      <div className="dashboard-content">
        <div className="grafico-container">
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={dataGrafico}
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={65}
                paddingAngle={4}
                dataKey="value"
                shape={renderSector}
                stroke="none"
              />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="grafico-centro">
            <strong>{total}</strong>
            <span>Total</span>
          </div>
        </div>

        <div className="estadisticas">
          <div className="estadistica">
            <span className="indicador completadas"></span>
            <div>
              <strong>{tareasCompletadas}</strong>
              <span>Completadas</span>
            </div>
          </div>

          <div className="estadistica">
            <span className="indicador pendientes"></span>
            <div>
              <strong>{tareasPendientes}</strong>
              <span>Pendientes</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
