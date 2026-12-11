import { useState, useEffect } from "react";
import "./App.css";
import Dashboard from "./components/Dashboard";
import FormularioTarea from "./components/FormularioTarea";
import Login from "./components/Login";
import ListaProyectos from "./components/ListaProyectos";
import Calendario from "./components/Calendario";

const API = "http://localhost:3000/api";

function App() {
  const [autenticado, setAutenticado] = useState(false);
  const [proyectos, setProyectos] = useState([]);
  const [proyectoActivo, setProyectoActivo] = useState(null);
  const [tareas, setTareas] = useState([]);
  const [error, setError] = useState(null);
  const [vista, setVista] = useState("tareas"); // "tareas" o "calendario"


  useEffect(() => {
    if (localStorage.getItem("token")) setAutenticado(true);
  }, []);

  useEffect(() => {
    if (autenticado) cargarProyectos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autenticado]);

  useEffect(() => {
    if (proyectoActivo) cargarTareas(proyectoActivo.id);
    else setTareas([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proyectoActivo]);

  const manejarRespuesta = async (response) => {
    if (response.status === 401) {
      cerrarSesion();
      throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
    }
    return response;
  };

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  // --- PROYECTOS ---
  const cargarProyectos = async () => {
    try {
      const res = await fetch(`${API}/proyectos`, { headers: authHeaders() });
      const r = await manejarRespuesta(res);
      if (!r.ok) throw new Error("Error al cargar proyectos");
      const data = await r.json();
      setProyectos(data);
      if (data.length > 0 && !proyectoActivo) {
        setProyectoActivo(data[0]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const crearProyecto = async (nombre) => {
    try {
      const res = await fetch(`${API}/proyectos`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ nombre })
      });
      const r = await manejarRespuesta(res);
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Error al crear proyecto");
      setError(null);
      await cargarProyectos();
      setProyectoActivo(data);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const borrarProyecto = async (id) => {
    if (!confirm("¿Borrar el proyecto y todas sus tareas?")) return;
    try {
      const res = await fetch(`${API}/proyectos/${id}`, {
        method: "DELETE",
        headers: authHeaders()
      });
      const r = await manejarRespuesta(res);
      if (!r.ok) throw new Error("Error al borrar proyecto");
      setError(null);
      if (proyectoActivo?.id === id) setProyectoActivo(null);
      await cargarProyectos();
    } catch (err) {
      setError(err.message);
    }
  };

  // --- TAREAS ---
  const cargarTareas = async (proyectoId) => {
    try {
      const res = await fetch(`${API}/tareas?proyecto_id=${proyectoId}`, {
        headers: authHeaders()
      });
      const r = await manejarRespuesta(res);
      if (!r.ok) throw new Error("Error al cargar tareas");
      setTareas(await r.json());
    } catch (err) {
      setError(err.message);
    }
  };

  const crearTarea = async ({ titulo, descripcion, prioridad, fecha_limite, proyecto_id }) => {
    try {
      const res = await fetch(`${API}/tareas`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ titulo, descripcion, prioridad, fecha_limite, proyecto_id })
      });
      const r = await manejarRespuesta(res);
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Error al crear tarea");
      setError(null);
      await cargarTareas(proyecto_id);
      await cargarProyectos();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const alternarEstado = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === "pendiente" ? "completado" : "pendiente";
    try {
      const res = await fetch(`${API}/tareas/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ estado: nuevoEstado })
      });
      const r = await manejarRespuesta(res);
      if (!r.ok) throw new Error("Error al actualizar tarea");
      setError(null);
      await cargarTareas(proyectoActivo.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const borrarTarea = async (id) => {
    try {
      const res = await fetch(`${API}/tareas/${id}`, {
        method: "DELETE",
        headers: authHeaders()
      });
      const r = await manejarRespuesta(res);
      if (!r.ok) throw new Error("Error al borrar tarea");
      setError(null);
      await cargarTareas(proyectoActivo.id);
      await cargarProyectos();
    } catch (err) {
      setError(err.message);
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    setAutenticado(false);
    setProyectos([]);
    setProyectoActivo(null);
    setTareas([]);
    setError(null);
  };

  // --- Cálculos dashboard ---
  const tareasCompletadas = tareas.filter((t) => t.estado === "completado").length;
  const tareasPendientes = tareas.filter((t) => t.estado === "pendiente").length;
  const dataGrafico = [
    { name: "Completadas", value: tareasCompletadas },
    { name: "Pendientes", value: tareasPendientes }
  ];

  if (!autenticado) {
    return <Login onLoginExitoso={() => setAutenticado(true)} />;
  }

  return (
    <div className="app-layout">
      <ListaProyectos
        proyectos={proyectos}
        proyectoActivo={proyectoActivo}
        onSeleccionar={setProyectoActivo}
        onCrear={crearProyecto}
        onBorrar={borrarProyecto}
      />

      <main className="contenido">
                <div className="header-tareas">
          <div>
            <h1>{proyectoActivo ? proyectoActivo.nombre : "Project Workspace"}</h1>
            <p className="subtitle">
              {proyectoActivo
                ? "Tareas del proyecto"
                : "Crea o selecciona un proyecto"}
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div className="vista-toggles">
              <button 
                className={vista === 'tareas' ? 'activo' : ''} 
                onClick={() => setVista('tareas')}
              >
                Lista
              </button>
              <button 
                className={vista === 'calendario' ? 'activo' : ''} 
                onClick={() => setVista('calendario')}
              >
                Calendario
              </button>
            </div>
            <button onClick={cerrarSesion} className="btn-logout">
              Cerrar Sesión
            </button>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        {vista === 'tareas' && (
          <>
            <Dashboard
              tareasCompletadas={tareasCompletadas}
              tareasPendientes={tareasPendientes}
              dataGrafico={dataGrafico}
            />
            <FormularioTarea
              onCrearTarea={crearTarea}
              proyectoActivo={proyectoActivo}
            />
          </>
        )}

                {vista === 'tareas' ? (
          <ul className="lista-tareas">
            {tareas.map((tarea) => (
              <li key={tarea.id} className={tarea.estado}>
                <div className="tarea-info">
                  <div className="tarea-titulo">
                    <span className={`estado-indicador prioridad-${tarea.prioridad}`}></span>
                    <h3>{tarea.titulo}</h3>
                  </div>
                  {tarea.descripcion && <p>{tarea.descripcion}</p>}
                  <span className="tarea-estado">
                    {tarea.estado === "pendiente" ? "Pendiente" : "Completada"}
                    {/* Aquí está el arreglo de la fecha */}
                    {tarea.fecha_limite && ` · vence ${tarea.fecha_limite.split('T')[0]}`}
                    {` · prioridad ${tarea.prioridad}`}
                  </span>
                </div>
                <div className="acciones">
                  <button
                    className="btn-estado"
                    onClick={() => alternarEstado(tarea.id, tarea.estado)}
                  >
                    {tarea.estado === "pendiente" ? "Completar" : "Reabrir"}
                  </button>
                  <button
                    className="btn-borrar"
                    onClick={() => borrarTarea(tarea.id)}
                  >
                    Borrar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Calendario tareas={tareas} />
        )}
      </main>
    </div>
  );
}

export default App;