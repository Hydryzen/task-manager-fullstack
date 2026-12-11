const pool = require('../config/db');

// GET /api/proyectos  -> lista los proyectos del usuario autenticado
exports.obtenerProyectos = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT p.*,
                    (SELECT COUNT(*) FROM tareas t WHERE t.proyecto_id = p.id) AS total_tareas
             FROM proyectos p
             WHERE p.usuario_id = $1
             ORDER BY p.creado_en DESC`,
            [req.usuario.id]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener proyectos:', error.message);
        res.status(500).json({ error: 'Error al obtener los proyectos' });
    }
};

// POST /api/proyectos  -> crea un proyecto
exports.crearProyecto = async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;

        if (typeof nombre !== 'string' || !nombre.trim()) {
            return res.status(400).json({ error: 'El nombre es obligatorio' });
        }
        if (nombre.trim().length > 120) {
            return res.status(400).json({ error: 'El nombre no puede superar los 120 caracteres' });
        }
        if (descripcion !== undefined && descripcion !== null && typeof descripcion !== 'string') {
            return res.status(400).json({ error: 'La descripción debe ser texto' });
        }

        const result = await pool.query(
            `INSERT INTO proyectos (usuario_id, nombre, descripcion)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [req.usuario.id, nombre.trim(), descripcion?.trim() || null]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Error al crear proyecto:', error.message);
        res.status(500).json({ error: 'Error al crear el proyecto' });
    }
};

// PUT /api/proyectos/:id  -> actualiza nombre/descripcion
exports.actualizarProyecto = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nombre, descripcion } = req.body;

        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ error: 'ID de proyecto inválido' });
        }
        if (typeof nombre !== 'string' || !nombre.trim()) {
            return res.status(400).json({ error: 'El nombre es obligatorio' });
        }
        if (nombre.trim().length > 120) {
            return res.status(400).json({ error: 'El nombre no puede superar los 120 caracteres' });
        }
        if (descripcion !== undefined && descripcion !== null && typeof descripcion !== 'string') {
            return res.status(400).json({ error: 'La descripción debe ser texto' });
        }

        const result = await pool.query(
            `UPDATE proyectos
             SET nombre = $1,
                 descripcion = $2,
                 actualizado_en = NOW()
             WHERE id = $3 AND usuario_id = $4
             RETURNING *`,
            [nombre.trim(), descripcion?.trim() || null, id, req.usuario.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Proyecto no encontrado' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar proyecto:', error.message);
        res.status(500).json({ error: 'Error al actualizar el proyecto' });
    }
};

// DELETE /api/proyectos/:id  -> borra el proyecto (y sus tareas en cascada)
exports.borrarProyecto = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
            return res.status(400).json({ error: 'ID de proyecto inválido' });
        }

        const result = await pool.query(
            'DELETE FROM proyectos WHERE id = $1 AND usuario_id = $2 RETURNING *',
            [id, req.usuario.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Proyecto no encontrado' });
        }

        res.json({ mensaje: 'Proyecto eliminado correctamente' });
    } catch (error) {
        console.error('Error al borrar proyecto:', error.message);
        res.status(500).json({ error: 'Error al borrar el proyecto' });
    }
};