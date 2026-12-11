const pool = require('../config/db');

const ESTADOS_VALIDOS = ['pendiente', 'completado'];
const PRIORIDADES_VALIDAS = ['baja', 'media', 'alta'];
const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Helper: valida un id numérico
const idValido = (id) => Number.isInteger(id) && id > 0 && id <= 2147483647;

// Helper: valida fecha en formato YYYY-MM-DD (o null)
const fechaValida = (fecha) => {
    if (fecha === undefined || fecha === null || fecha === '') return true;
    if (typeof fecha !== 'string' || !FECHA_REGEX.test(fecha)) return false;
    const d = new Date(fecha + 'T00:00:00Z');
    return !isNaN(d.getTime());
};

// GET /api/tareas  -> acepta ?proyecto_id=&estado=&prioridad=
exports.obtenerTareas = async (req, res) => {
    try {
        const { proyecto_id, estado, prioridad } = req.query;

        const condiciones = ['t.usuario_id = $1'];
        const valores = [req.usuario.id];

        if (proyecto_id !== undefined) {
            const pid = Number(proyecto_id);
            if (!idValido(pid)) {
                return res.status(400).json({ error: 'proyecto_id inválido' });
            }
            valores.push(pid);
            condiciones.push(`t.proyecto_id = $${valores.length}`);
        }

        if (estado !== undefined) {
            if (!ESTADOS_VALIDOS.includes(estado)) {
                return res.status(400).json({ error: 'estado inválido' });
            }
            valores.push(estado);
            condiciones.push(`t.estado = $${valores.length}`);
        }

        if (prioridad !== undefined) {
            if (!PRIORIDADES_VALIDAS.includes(prioridad)) {
                return res.status(400).json({ error: 'prioridad inválida' });
            }
            valores.push(prioridad);
            condiciones.push(`t.prioridad = $${valores.length}`);
        }

        const result = await pool.query(
            `SELECT t.*
             FROM tareas t
             WHERE ${condiciones.join(' AND ')}
             ORDER BY t.id DESC`,
            valores
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener las tareas:', error.message);
        res.status(500).json({ error: 'Error al obtener las tareas' });
    }
};

// POST /api/tareas
exports.crearTarea = async (req, res) => {
    try {
        const { titulo, descripcion, proyecto_id, prioridad, fecha_limite } = req.body;

        if (typeof titulo !== 'string' || !titulo.trim()) {
            return res.status(400).json({ error: 'El título es obligatorio' });
        }
        if (titulo.trim().length > 255) {
            return res.status(400).json({ error: 'El título no puede superar los 255 caracteres' });
        }
        if (descripcion !== undefined && descripcion !== null && typeof descripcion !== 'string') {
            return res.status(400).json({ error: 'La descripción debe ser texto' });
        }

        // proyecto_id obligatorio y debe pertenecer al usuario
        const pid = Number(proyecto_id);
        if (!idValido(pid)) {
            return res.status(400).json({ error: 'proyecto_id es obligatorio y debe ser válido' });
        }
        const proyectoExiste = await pool.query(
            'SELECT 1 FROM proyectos WHERE id = $1 AND usuario_id = $2',
            [pid, req.usuario.id]
        );
        if (proyectoExiste.rows.length === 0) {
            return res.status(404).json({ error: 'Proyecto no encontrado' });
        }

        // prioridad opcional, default 'media'
        const prio = prioridad === undefined ? 'media' : prioridad;
        if (!PRIORIDADES_VALIDAS.includes(prio)) {
            return res.status(400).json({ error: 'Prioridad inválida' });
        }

        // fecha_limite opcional (null o 'YYYY-MM-DD')
        if (!fechaValida(fecha_limite)) {
            return res.status(400).json({ error: 'fecha_limite debe ser YYYY-MM-DD' });
        }

        const result = await pool.query(
            `INSERT INTO tareas (usuario_id, proyecto_id, titulo, descripcion, prioridad, fecha_limite)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                req.usuario.id,
                pid,
                titulo.trim(),
                descripcion?.trim() || null,
                prio,
                fecha_limite || null
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error al crear la tarea:', error.message);
        res.status(500).json({ error: 'Error al crear la tarea' });
    }
};

// PUT /api/tareas/:id  -> actualiza estado (y opcionalmente prioridad/fecha)
exports.actualizarTarea = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { estado, prioridad, fecha_limite } = req.body;

        if (!idValido(id)) {
            return res.status(400).json({ error: 'ID de tarea inválido' });
        }

        const campos = [];
        const valores = [];

        if (estado !== undefined) {
            if (!ESTADOS_VALIDOS.includes(estado)) {
                return res.status(400).json({ error: 'Estado inválido' });
            }
            valores.push(estado);
            campos.push(`estado = $${valores.length}`);
        }

        if (prioridad !== undefined) {
            if (!PRIORIDADES_VALIDAS.includes(prioridad)) {
                return res.status(400).json({ error: 'Prioridad inválida' });
            }
            valores.push(prioridad);
            campos.push(`prioridad = $${valores.length}`);
        }

        if (fecha_limite !== undefined) {
            if (!fechaValida(fecha_limite)) {
                return res.status(400).json({ error: 'fecha_limite debe ser YYYY-MM-DD' });
            }
            valores.push(fecha_limite || null);
            campos.push(`fecha_limite = $${valores.length}`);
        }

        if (campos.length === 0) {
            return res.status(400).json({ error: 'No hay campos para actualizar' });
        }

        campos.push('actualizado_en = NOW()');
        valores.push(id, req.usuario.id);

        const result = await pool.query(
            `UPDATE tareas
             SET ${campos.join(', ')}
             WHERE id = $${valores.length - 1} AND usuario_id = $${valores.length}
             RETURNING *`,
            valores
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar la tarea:', error.message);
        res.status(500).json({ error: 'Error al actualizar la tarea' });
    }
};

// DELETE /api/tareas/:id
exports.borrarTarea = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!idValido(id)) {
            return res.status(400).json({ error: 'ID de tarea inválido' });
        }

        const result = await pool.query(
            'DELETE FROM tareas WHERE id = $1 AND usuario_id = $2 RETURNING *',
            [id, req.usuario.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        res.json({ mensaje: 'Tarea eliminada correctamente' });
    } catch (error) {
        console.error('Error al borrar la tarea:', error.message);
        res.status(500).json({ error: 'Error al borrar la tarea' });
    }
};