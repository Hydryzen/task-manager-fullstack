import { useState } from 'react';

export default function ListaProyectos({
  proyectos,
  proyectoActivo,
  onSeleccionar,
  onCrear,
  onBorrar
}) {
  const [nombre, setNombre] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    const creado = await onCrear(nombre);
    if (creado) setNombre('');
  };

  return (
    <aside className="sidebar-proyectos">
      <h2>Proyectos</h2>

      <form onSubmit={handleSubmit} className="form-proyecto">
        <input
          type="text"
          placeholder="Nuevo proyecto"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <button type="submit">+</button>
      </form>

      <ul className="lista-proyectos">
        {proyectos.map((p) => (
          <li
            key={p.id}
            className={proyectoActivo?.id === p.id ? 'activo' : ''}
          >
            <button
              className="proyecto-btn"
              onClick={() => onSeleccionar(p)}
            >
              <span className="proyecto-nombre">{p.nombre}</span>
              <span className="proyecto-count">{p.total_tareas}</span>
            </button>
            <button
              className="proyecto-borrar"
              onClick={() => onBorrar(p.id)}
              title="Borrar proyecto"
            >
              ×
            </button>
          </li>
        ))}
        {proyectos.length === 0 && (
          <li className="vacio">Sin proyectos aún</li>
        )}
      </ul>
    </aside>
  );
}