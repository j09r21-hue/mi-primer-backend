const express = require('express');
const sql = require('mssql');

const app = express();
const port = 3000;

// CONFIGURACIÓN
const config = {
    server: 'localhost',
    database: 'InventarioDB',
    options: {
        trustServerCertificate: true
    },
    authentication: {
        type: 'ntlm',
        options: {
            domain: 'DESKTOP-ICTB8BK',
            userName: 'user',
            password: 'mipipito'
        }
    }
};

app.use(express.static('public'));
app.use(express.json());

// CONEXIÓN GLOBAL
let pool;

sql.connect(config)
    .then(p => {
        pool = p;
        console.log("Conectado a SQL Server");
    })
    .catch(err => console.log("Error de conexión:", err));

// 🔍 OBTENER PRODUCTOS
app.get('/api/productos', async (req, res) => {
    try {
        const result = await pool.request().query("SELECT Id, Nombre, Precio FROM dbo.Productos");
        res.json(result.recordset);
    } catch (error) {
        console.log("ERROR GET:", error);
        res.status(500).send("Error al obtener productos");
    }
});

// ➕ AGREGAR PRODUCTO
app.post('/api/productos', async (req, res) => {
    try {
        const { nombre, precio } = req.body;

        await pool.request()
            .input('nombre', sql.VarChar, nombre)
            .input('precio', sql.Decimal(10,2), precio)
            .query("INSERT INTO dbo.Productos (Nombre, Precio) VALUES (@nombre, @precio)");

        res.json({ mensaje: "Producto agregado correctamente" });

    } catch (error) {
        console.log("ERROR INSERT:", error);
        res.status(500).send("Error al agregar producto");
    }
});

// INICIAR
app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});