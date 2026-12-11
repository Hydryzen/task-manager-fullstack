import { useState } from 'react';

export default function FormularioTarea({ onCrearTarea, proyectoActivo }) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState('media');
  const [fecha, setFecha] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titulo.trim() || !proyectoActivo) return;

    const creada = await onCrearTarea({
      titulo,
      descripcion,
      prioridad,
      fecha_limite: fecha || null,
      proyecto_id: proyectoActivo.id
    });

    if (creada) {
      setTitulo('');
      setDescripcion('');
      setPrioridad('media');
      setFecha('');
    }
  };

  if (!proyectoActivo) {
    return (
      <div className="aviso">
        Selecciona o crea un proyecto para añadir tareas.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="formulario">
      <input
        type="text"
        placeholder="Título de la tarea"
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Descripción (opcional)"
        value={descripcion}
        onChange={(e) => setDescripcion(e.target.value)}
      />
      <select
        value={prioridad}
        onChange={(e) => setPrioridad(e.target.value)}
      >
        <option value="baja">Baja</option>
        <option value="media">Media</option>
        <option value="alta">Alta</option>
      </select>
      <input
        type="date"
        value={fecha}
        onChange={(e) => setFecha(e.target.value)}
      />
      <button type="submit">Añadir Tarea</button>
    </form>
  );
}