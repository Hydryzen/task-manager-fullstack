import { useState } from 'react';

export default function Calendario({ tareas }) {
  // Estado para saber qué mes estamos viendo (empieza en el mes actual)
  const [fechaBase, setFechaBase] = useState(new Date());

  const año = fechaBase.getFullYear();
  const mes = fechaBase.getMonth();

  // Lógica para cambiar de mes
  const mesAnterior = () => setFechaBase(new Date(año, mes - 1, 1));
  const mesSiguiente = () => setFechaBase(new Date(año, mes + 1, 1));

  // Obtener el nombre del mes
  const nombreMes = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(fechaBase);
  const capitalizar = (str) => str.charAt(0).toUpperCase() + str.slice(1);

  // Calcular los días del mes
  const primerDiaMes = new Date(año, mes, 1).getDay(); // 0 = Domingo, 1 = Lunes...
  // Ajustamos para que la semana empiece en Lunes (0 = Lunes, 6 = Domingo)
  const inicioSemana = primerDiaMes === 0 ? 6 : primerDiaMes - 1; 
  
  const diasEnMes = new Date(año, mes + 1, 0).getDate();

  // Crear el array de días para pintar
  const dias = [];
  for (let i = 0; i < inicioSemana; i++) {
    dias.push(null); // Días vacíos al principio
  }
  for (let i = 1; i <= diasEnMes; i++) {
    dias.push(i);
  }

  // Verificar si una tarea cae en un día específico
  const tareasDelDia = (dia) => {
    if (!dia) return [];
    // Formato YYYY-MM-DD
    const fechaString = `${año}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    
    return tareas.filter(t => {
      if (!t.fecha_limite) return false;
      // Cortamos el string por si viene con hora (T00:00:00.000Z)
      const fechaTarea = t.fecha_limite.split('T')[0];
      return fechaTarea === fechaString;
    });
  };

  return (
    <div className="calendario-container">
      <div className="calendario-header">
        <button onClick={mesAnterior} className="btn-mes">&lt;</button>
        <h2>{capitalizar(nombreMes)}</h2>
        <button onClick={mesSiguiente} className="btn-mes">&gt;</button>
      </div>

      <div className="calendario-dias-semana">
        {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(d => (
          <div key={d} className="dia-nombre">{d}</div>
        ))}
      </div>

      <div className="calendario-grid">
        {dias.map((dia, index) => {
          const tareasHoy = tareasDelDia(dia);
          
          return (
            <div key={index} className={`calendario-celda ${dia ? '' : 'vacia'}`}>
              {dia && <span className="numero-dia">{dia}</span>}
              
              <div className="tareas-en-celda">
                {tareasHoy.map(t => (
                  <div 
                    key={t.id} 
                    className={`calendario-tarea prioridad-${t.prioridad} ${t.estado === 'completado' ? 'completada' : ''}`}
                    title={t.titulo}
                  >
                    {t.titulo}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}