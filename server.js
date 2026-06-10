const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Crear aplicación Express para manejar peticiones HTTP
const app = express();
// Permitir recibir JSON en el cuerpo de las solicitudes
app.use(express.json());
// Servir archivos estáticos desde la carpeta raíz del proyecto
app.use(express.static(__dirname)); 

// Configuración de CORS: permite que los archivos HTML locales se conecten al servidor
app.use(cors({
    origin: function(origin, callback) {
        // Permite peticiones sin origin (archivos locales) y cualquier origen
        callback(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type']
}));

// Dirección de conexión hacia tu Base de Datos en MongoDB Atlas
// Usamos el formato estándar mongodb:// para evitar problemas DNS con SRV.
const MONGO_URI = "mongodb://sofimtz0207_db_user:sofi0207@ac-kibfs37-shard-00-00.nlpcvbz.mongodb.net:27017,ac-kibfs37-shard-00-01.nlpcvbz.mongodb.net:27017,ac-kibfs37-shard-00-02.nlpcvbz.mongodb.net:27017/Consultorio_Aurencia?ssl=true&replicaSet=atlas-12swr7-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0";

mongoose.connect(MONGO_URI)
  .then(() => console.log("¡Conectado exitosamente a MongoDB!"))
  .catch(err => {
    console.error("Error al conectar a MongoDB:", err);
    console.error("Si esto falla, revisa tu cadena de conexión MongoDB Atlas y usa la cadena sin +srv.");
  });

// =========================================================================
// 1. MÓDULO DE PACIENTES 
// =========================================================================
// Definición del esquema y rutas REST para el recurso Pacientes

const PacienteSchema = new mongoose.Schema({
  Nombre: String,
  CURP: String,
  FN: String,
  Genero: String,
  Tel: Number,          
  Correo: String,
  Direccion: String,
  Tipo_de_sangre: String,
  Alergias: String,
  Edad: Number         
});

// Modelo de Mongoose para almacenar pacientes en la colección "pacientes"
const Paciente = mongoose.model('Paciente', PacienteSchema);

// Rutas de Pacientes
app.post('/api/pacientes', async (req, res) => {
  // Crear un nuevo paciente usando los datos enviados desde el frontend
  try {
    const nuevoPaciente = new Paciente(req.body);
    await nuevoPaciente.save();
    res.json({ mensaje: "Paciente guardado en MongoDB correctamente" });
  } catch (error) {
    res.status(500).json({ error: "No se pudo registrar en la base de datos" });
  }
});

app.get('/api/pacientes', async (req, res) => {
  // Obtener lista de pacientes. Si se provee Nombre, filtra por coincidencia parcial.
  try {
    const { Nombre } = req.query;
    let query = {};
    if (Nombre) {
      query.Nombre = { $regex: Nombre, $options: 'i' };
    }
    const listaPacientes = await Paciente.find(query);
    res.json(listaPacientes);
  } catch (error) {
    res.status(500).json({ error: "Error al buscar los pacientes" });
  }
});

app.get('/api/pacientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const paciente = await Paciente.findById(id);
    if (!paciente) return res.status(404).json({ error: "Paciente no encontrado" });
    res.json(paciente);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener paciente" });
  }
});

app.delete('/api/pacientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Paciente.findByIdAndDelete(id);
    res.json({ mensaje: "Paciente eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar" });
  }
});

app.put('/api/pacientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Paciente.findByIdAndUpdate(id, req.body, { new: true });
    res.json({ mensaje: "Paciente actualizado correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al actualizar" });
  }
});


// =========================================================================
// 2. MÓDULO DE EMPLEADOS 
// =========================================================================
// Definición del esquema y rutas REST para el recurso Empleados
const EmpleadoSchema = new mongoose.Schema({
  Nombre: String,
  Especialidad: String,
  Cedula_P: String,
  RFC: String,
  Tel: String,
  CURP: String,
  Direccion: String,
  Puesto: String,
  Turno: String
});

const Empleado = mongoose.model('Empleado', EmpleadoSchema);

// Rutas de Empleados
// POST crea un nuevo empleado
app.post('/api/empleados', async (req, res) => {
  try {
    const nuevoEmpleado = new Empleado(req.body);
    await nuevoEmpleado.save();
    res.json({ mensaje: "Empleado guardado en MongoDB correctamente" });
  } catch (error) {
    res.status(500).json({ error: "No se pudo registrar en la base de datos" });
  }
});

app.get('/api/empleados', async (req, res) => {
  // GET devuelve todos los empleados o filtra por Nombre si se proporciona query string
  try {
    const { Nombre } = req.query;
    let query = {};
    if (Nombre) {
      query.Nombre = { $regex: Nombre, $options: 'i' };
    }
    const listaEmpleados = await Empleado.find(query);
    res.json(listaEmpleados);
  } catch (error) {
    res.status(500).json({ error: "Error al buscar los empleados" });
  }
});

app.get('/api/empleados/:id', async (req, res) => {
  // GET por id devuelve un solo empleado
  try {
    const { id } = req.params;
    const empleado = await Empleado.findById(id);
    if (!empleado) return res.status(404).json({ error: "Empleado no encontrado" });
    res.json(empleado);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener empleado" });
  }
});

app.delete('/api/empleados/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Empleado.findByIdAndDelete(id);
    res.json({ mensaje: "Empleado eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar" });
  }
});

app.put('/api/empleados/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Empleado.findByIdAndUpdate(id, req.body, { new: true });
    res.json({ mensaje: "Empleado actualizado correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al actualizar" });
  }
});


// =========================================================================
// 3. MÓDULO DE CITAS 
// =========================================================================
// Definición del esquema y rutas REST para el recurso Citas
const CitaSchema = new mongoose.Schema({
  Paciente: String,
  Medico: String,
  Fecha: String,
  Hora: String,
  Motivo: String,
  Estado: String
});

const Cita = mongoose.model('Cita', CitaSchema);

// Rutas de Citas
app.post('/api/citas', async (req, res) => {
  try {
    const nuevaCita = new Cita(req.body);
    await nuevaCita.save();
    res.json({ mensaje: "Cita guardada en MongoDB correctamente" });
  } catch (error) {
    res.status(500).json({ error: "No se pudo registrar en la base de datos" });
  }
});

app.get('/api/citas', async (req, res) => {
  try {
    const { Paciente } = req.query;
    let query = {};
    if (Paciente) {
      query.Paciente = { $regex: Paciente, $options: 'i' };
    }
    const listaCitas = await Cita.find(query);
    res.json(listaCitas);
  } catch (error) {
    res.status(500).json({ error: "Error al buscar las citas" });
  }
});

app.get('/api/citas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const cita = await Cita.findById(id);
    if (!cita) return res.status(404).json({ error: "Cita no encontrada" });
    res.json(cita);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener cita" });
  }
});

app.delete('/api/citas/:id', async (req, res) => {
  // DELETE elimina la cita con el id dado
  try {
    const { id } = req.params;
    await Cita.findByIdAndDelete(id);
    res.json({ mensaje: "Cita eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar" });
  }
});

app.put('/api/citas/:id', async (req, res) => {
  // PUT actualiza los datos de una cita existente
  try {
    const { id } = req.params;
    await Cita.findByIdAndUpdate(id, req.body, { new: true });
    res.json({ mensaje: "Cita actualizada correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al actualizar" });
  }
});


// Configuración del Puerto de Escucha
// El servidor se pone a escuchar en el puerto definido y muestra la URL en consola.
const PORT = 5000; 
app.listen(PORT, () => console.log(`Servidor Backend corriendo en http://localhost:${PORT}`));