/* final.js — Página especial "Final del curso": proyecto integrador CRUD con FastAPI */

const FINAL_PAGE = {
  id: 'proyecto-final',
  title: '🎓 Final del curso: Proyecto CRUD con FastAPI',
  blocks: [

    { type: 'html', content: `
      <p>Has recorrido los tres niveles del curso: fundamentos, programación orientada a objetos,
      manejo de archivos y errores, y temas avanzados como decoradores, bases de datos y buenas
      prácticas. El <strong>proyecto final</strong> reúne todo eso en una aplicación real: una
      <strong>API REST completa (CRUD)</strong> construida con <strong>Python y FastAPI</strong>, con
      persistencia en base de datos, documentación automática, un frontend que la consume y
      despliegue en la nube.</p>
      <div class="note tip">📄 Este proyecto está basado en la guía <em>"Construcción de un CRUD
      personalizado"</em>. Al final de esta página puedes <strong>descargar el documento completo</strong>
      y los enlaces para instalar todas las herramientas necesarias.</div>
      <h3>¿Qué es un CRUD?</h3>
      <p>CRUD son las siglas de las cuatro operaciones que se hacen sobre cualquier recurso de datos:
      <strong>C</strong>rear, <strong>L</strong>eer (Read), <strong>A</strong>ctualizar (Update) y
      <strong>E</strong>liminar (Delete). Casi cualquier aplicación —una tienda, una agenda, una red
      social— es, en el fondo, un conjunto de CRUDs sobre distintas entidades (productos, contactos,
      publicaciones...).</p>
      <h3>¿Qué vas a construir?</h3>
      <ul>
        <li>Una API REST con los 5 endpoints CRUD sobre una entidad "Producto".</li>
        <li>Persistencia en base de datos con SQLModel y SQLite.</li>
        <li>Documentación interactiva automática (Swagger UI) para probar la API sin escribir código.</li>
        <li>Un frontend en HTML y JavaScript que consume la API.</li>
        <li>Despliegue en la nube (Railway), con una URL pública.</li>
      </ul>
    `},

    { type: 'html', content: `
      <h2>1. Conocimientos del curso que vas a usar</h2>
      <p>El proyecto no introduce "otro lenguaje": usa exactamente el Python que ya aprendiste, aplicado
      a un contexto nuevo (una API web). Esta tabla conecta cada parte del proyecto con la lección del
      curso donde se explicó:</p>
      <table class="info-table">
        <tr><th>En el proyecto final...</th><th>...se apoya en lo aprendido en</th></tr>
        <tr>
          <td>Las funciones <code>crear()</code>, <code>listar()</code>, <code>obtener()</code>,
          <code>actualizar()</code>, <code>eliminar()</code> de cada endpoint</td>
          <td><a href="#b11-funciones">Básico 11 · Funciones</a></td>
        </tr>
        <tr>
          <td>Las clases <code>Producto</code>, <code>ProductoCrear</code>, <code>ProductoLeer</code>
          (modelos de SQLModel)</td>
          <td><a href="#i4-poo-basico">Intermedio 4 · Clases y objetos</a> y
          <a href="#i5-herencia">Intermedio 5 · Herencia</a></td>
        </tr>
        <tr>
          <td>Los tipos <code>Optional[str]</code>, <code>int</code>, <code>float</code> en los campos
          del modelo</td>
          <td><a href="#a10-buenas-practicas">Avanzado 10 · Tipado (type hints)</a></td>
        </tr>
        <tr>
          <td><code>raise HTTPException(status_code=404, ...)</code> cuando un producto no existe</td>
          <td><a href="#b12-errores">Básico 12</a> y
          <a href="#i7-excepciones-avanzado">Intermedio 7 · Excepciones</a></td>
        </tr>
        <tr>
          <td>Los decoradores <code>@router.post(...)</code>, <code>@router.get(...)</code>,
          <code>@asynccontextmanager</code></td>
          <td><a href="#i9-decoradores">Intermedio 9 · Decoradores</a></td>
        </tr>
        <tr>
          <td><code>with Session(engine) as session:</code> para abrir y cerrar la conexión a la base
          de datos automáticamente</td>
          <td><a href="#a2-context-managers">Avanzado 2 · Context managers</a></td>
        </tr>
        <tr>
          <td>Guardar y consultar productos en una base de datos (SQLModel + SQLite)</td>
          <td><a href="#a6-sqlite">Avanzado 6 · Bases de datos con sqlite3</a></td>
        </tr>
        <tr>
          <td>Los datos que viajan entre el navegador y la API en formato JSON</td>
          <td><a href="#i6-archivos">Intermedio 6 · Archivos y JSON</a></td>
        </tr>
        <tr>
          <td>Separar el código en <code>models.py</code>, <code>database.py</code>,
          <code>routers/</code>, <code>main.py</code></td>
          <td><a href="#a10-buenas-practicas">Avanzado 10 · Buenas prácticas</a> e
          <a href="#i3-modulos">Intermedio 3 · Módulos y paquetes</a></td>
        </tr>
      </table>
      <div class="note warn">⚠️ A diferencia del resto del curso, este proyecto <strong>no se ejecuta
      dentro de esta página</strong>: necesita un servidor real, un navegador de archivos y una terminal.
      Lo construirás en tu propio ordenador, con Python y VS Code instalados (enlaces de descarga al
      final de esta página).</div>
    `},

    { type: 'html', content: `
      <h2>2. Conceptos nuevos que aprenderás</h2>
      <h3>¿Qué es una API REST?</h3>
      <p>Una API (Interfaz de Programación de Aplicaciones) es un punto de entrada que permite que un
      programa (por ejemplo, una página web) le pida datos o acciones a otro (el servidor). Una API
      <strong>REST</strong> organiza esas peticiones alrededor de <em>recursos</em> (por ejemplo,
      "productos") y usa los verbos del protocolo HTTP para indicar la acción:</p>
      <table class="info-table">
        <tr><th>Verbo HTTP</th><th>Acción CRUD</th><th>Ejemplo</th></tr>
        <tr><td><code>GET</code></td><td>Leer</td><td>Obtener la lista de productos</td></tr>
        <tr><td><code>POST</code></td><td>Crear</td><td>Añadir un producto nuevo</td></tr>
        <tr><td><code>PATCH</code> / <code>PUT</code></td><td>Actualizar</td><td>Modificar un producto existente</td></tr>
        <tr><td><code>DELETE</code></td><td>Eliminar</td><td>Borrar un producto</td></tr>
      </table>
      <h3>Códigos de estado HTTP</h3>
      <p>Cada respuesta de la API incluye un código numérico que indica qué pasó:</p>
      <table class="info-table">
        <tr><th>Código</th><th>Significado</th><th>Cuándo aparece en el proyecto</th></tr>
        <tr><td><strong>200</strong></td><td>OK</td><td>Leer o actualizar con éxito</td></tr>
        <tr><td><strong>201</strong></td><td>Creado</td><td>Un producto se creó correctamente</td></tr>
        <tr><td><strong>204</strong></td><td>Sin contenido</td><td>Un producto se eliminó correctamente</td></tr>
        <tr><td><strong>404</strong></td><td>No encontrado</td><td>Se pidió un producto con un id que no existe</td></tr>
        <tr><td><strong>422</strong></td><td>Datos inválidos</td><td>Por ejemplo, un precio negativo</td></tr>
      </table>
      <h3>¿Qué es FastAPI?</h3>
      <p><strong>FastAPI</strong> es un framework de Python para construir APIs de forma rápida y
      moderna. Su gran ventaja es que, a partir de las anotaciones de tipo que ya conoces
      (<code>str</code>, <code>int</code>, <code>Optional[...]</code>), genera automáticamente:
      validación de los datos recibidos, documentación interactiva navegable (Swagger UI en
      <code>/docs</code>) y mensajes de error claros.</p>
      <h3>¿Qué es un ORM y qué es SQLModel?</h3>
      <p>Un ORM (Object-Relational Mapper) permite trabajar con una base de datos usando clases y
      objetos de Python, en vez de escribir SQL a mano. <strong>SQLModel</strong> es el ORM usado en
      este proyecto: una misma clase Python (por ejemplo <code>Producto</code>) sirve a la vez como
      tabla de la base de datos y como esquema de validación de datos.</p>
      <h3>CORS</h3>
      <p><strong>CORS</strong> (Cross-Origin Resource Sharing) es un mecanismo de seguridad de los
      navegadores que, por defecto, bloquea que una página web llame a una API alojada en otra
      dirección. Hay que habilitarlo explícitamente en el servidor para que el frontend pueda
      comunicarse con la API.</p>
      <h3>Despliegue en la nube</h3>
      <p>Desplegar significa publicar tu API en un servidor accesible desde internet, con una URL
      pública, en vez de tenerla corriendo solo en tu ordenador. La guía usa <strong>Railway</strong>,
      una plataforma gratuita para empezar y muy sencilla de configurar.</p>
    `},

    { type: 'html', content: `
      <h2>3. Stack tecnológico del proyecto</h2>
      <table class="info-table">
        <tr><th>Componente</th><th>Herramienta</th><th>Rol</th></tr>
        <tr><td>Lenguaje</td><td>Python 3.10+</td><td>Base del proyecto</td></tr>
        <tr><td>Framework API</td><td>FastAPI</td><td>Endpoints y validación automática</td></tr>
        <tr><td>Modelos / ORM</td><td>SQLModel</td><td>Un modelo sirve como tabla y como esquema</td></tr>
        <tr><td>Base de datos</td><td>SQLite (→ PostgreSQL en producción)</td><td>Almacenamiento de los datos</td></tr>
        <tr><td>Servidor</td><td>Uvicorn</td><td>Ejecuta la API</td></tr>
        <tr><td>Pruebas</td><td>Swagger UI (<code>/docs</code>)</td><td>Probar la API sin escribir código</td></tr>
      </table>
      <h3>Arquitectura en capas</h3>
      <p>El proyecto separa responsabilidades en archivos distintos, la práctica estándar en FastAPI:</p>
      <table class="info-table">
        <tr><th>Capa</th><th>Archivo</th><th>Responsabilidad</th></tr>
        <tr><td>Modelo / Esquemas</td><td><code>models.py</code></td><td>Definir la entidad y validar los datos</td></tr>
        <tr><td>Persistencia</td><td><code>database.py</code></td><td>Motor de la base de datos y sesiones</td></tr>
        <tr><td>Rutas (API)</td><td><code>routers/productos.py</code></td><td>Los cinco endpoints CRUD</td></tr>
        <tr><td>Aplicación</td><td><code>main.py</code></td><td>Ensamblar la app y crear las tablas</td></tr>
        <tr><td>Interfaz</td><td><code>frontend/index.html</code></td><td>Consumir la API desde el navegador</td></tr>
      </table>
      <h3>Plan de sesiones (3 sesiones de 2 horas)</h3>
      <table class="info-table">
        <tr><th>Sesión</th><th>Contenido</th><th>Entregable</th></tr>
        <tr><td>1</td><td>Entorno, estructura, modelo, base de datos, Crear y Leer</td><td>API que crea y lista productos en <code>/docs</code></td></tr>
        <tr><td>2</td><td>Actualizar, Eliminar, validación, errores 404, filtros y paginación</td><td>CRUD completo probado en Swagger</td></tr>
        <tr><td>3</td><td>CORS, frontend consumidor, personalización y despliegue</td><td>CRUD con interfaz, desplegado en la nube</td></tr>
      </table>
    `},

    { type: 'html', content: `<h2>4. Recorrido paso a paso (resumen)</h2>
      <p>Este es un resumen de la construcción; el documento descargable trae la guía completa con
      explicaciones detalladas de cada paso.</p>
      <h3>Módulo 0 · Preparación del entorno</h3>
      <p>Se crea un entorno virtual y se instalan las dependencias del proyecto.</p>
    `},
    { type: 'code', title: '0.1 Crear el proyecto y el entorno virtual', code: `mkdir crud-productos && cd crud-productos
python -m venv venv
source venv/bin/activate         # Windows: venv\\Scripts\\activate

pip install fastapi "uvicorn[standard]" sqlmodel` },
    { type: 'code', title: '0.2 Estructura del proyecto', code: `crud-productos/
├── main.py                 # ensambla la aplicación
├── database.py             # motor y sesión de la BD
├── models.py                # entidad y esquemas
├── routers/
│   └── productos.py        # endpoints CRUD
├── frontend/
│   └── index.html           # interfaz web
├── requirements.txt
└── crud.db                  # se crea solo al ejecutar` },

    { type: 'html', content: `<h3>Módulo 1 · Construcción de la API CRUD</h3>
      <p><strong>Paso 1 — El modelo de datos.</strong> Con SQLModel, una clase base define los campos
      comunes, y se derivan variantes: la tabla real, el esquema para crear, el de actualizar (con
      todos los campos opcionales) y el de leer.</p>
    `},
    { type: 'code', title: 'models.py', code: `from datetime import datetime
from typing import Optional
from sqlmodel import SQLModel, Field

class ProductoBase(SQLModel):
    nombre: str = Field(index=True, min_length=1, max_length=120)
    descripcion: Optional[str] = None
    precio: float = Field(gt=0)                 # debe ser > 0
    stock: int = Field(default=0, ge=0)         # no negativo
    categoria: Optional[str] = Field(default=None, index=True)

# Tabla real en la base de datos
class Producto(ProductoBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    creado_en: datetime = Field(default_factory=datetime.utcnow)

# Datos que envía el cliente al crear
class ProductoCrear(ProductoBase):
    pass

# Datos al actualizar (todos opcionales: actualización parcial)
class ProductoActualizar(SQLModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    precio: Optional[float] = None
    stock: Optional[int] = None
    categoria: Optional[str] = None

# Datos que devuelve la API
class ProductoLeer(ProductoBase):
    id: int
    creado_en: datetime` },

    { type: 'html', content: `<p><strong>Paso 2 — La base de datos.</strong> Crea el motor de conexión y una función que entrega sesiones.</p>` },
    { type: 'code', title: 'database.py', code: `from sqlmodel import SQLModel, create_engine, Session

SQLITE_URL = "sqlite:///crud.db"
engine = create_engine(SQLITE_URL, echo=False,
                       connect_args={"check_same_thread": False})

def crear_db_y_tablas():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session` },

    { type: 'html', content: `<p><strong>Paso 3 — La aplicación principal.</strong> Ensambla todo y crea las tablas al arrancar mediante el ciclo de vida <code>lifespan</code>.</p>` },
    { type: 'code', title: 'main.py', code: `from contextlib import asynccontextmanager
from fastapi import FastAPI
from database import crear_db_y_tablas
from routers import productos

@asynccontextmanager
async def lifespan(app: FastAPI):
    crear_db_y_tablas()          # crea las tablas al iniciar
    yield

app = FastAPI(title="CRUD de Productos", lifespan=lifespan)
app.include_router(productos.router)

@app.get("/")
def raiz():
    return {"mensaje": "API CRUD activa. Visita /docs"}` },

    { type: 'html', content: `<p><strong>Pasos 4 a 7 — Los cinco endpoints CRUD</strong> (crear, listar, obtener, actualizar, eliminar), todos en <code>routers/productos.py</code>:</p>` },
    { type: 'code', title: 'routers/productos.py', code: `from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select
from database import get_session
from models import (Producto, ProductoCrear,
                    ProductoActualizar, ProductoLeer)

router = APIRouter(prefix="/productos", tags=["productos"])

# CREATE
@router.post("/", response_model=ProductoLeer, status_code=201)
def crear(datos: ProductoCrear, session: Session = Depends(get_session)):
    producto = Producto.model_validate(datos)
    session.add(producto)
    session.commit()
    session.refresh(producto)      # recupera el id generado
    return producto

# READ ALL (paginado y filtrable)
@router.get("/", response_model=list[ProductoLeer])
def listar(session: Session = Depends(get_session),
           offset: int = 0,
           limit: int = Query(default=20, le=100),
           categoria: str | None = None):
    consulta = select(Producto)
    if categoria:
        consulta = consulta.where(Producto.categoria == categoria)
    return session.exec(consulta.offset(offset).limit(limit)).all()

# READ ONE
@router.get("/{producto_id}", response_model=ProductoLeer)
def obtener(producto_id: int, session: Session = Depends(get_session)):
    producto = session.get(Producto, producto_id)
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return producto

# UPDATE (parcial)
@router.patch("/{producto_id}", response_model=ProductoLeer)
def actualizar(producto_id: int, cambios: ProductoActualizar,
               session: Session = Depends(get_session)):
    producto = session.get(Producto, producto_id)
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    datos = cambios.model_dump(exclude_unset=True)
    for campo, valor in datos.items():
        setattr(producto, campo, valor)
    session.add(producto)
    session.commit()
    session.refresh(producto)
    return producto

# DELETE
@router.delete("/{producto_id}", status_code=204)
def eliminar(producto_id: int, session: Session = Depends(get_session)):
    producto = session.get(Producto, producto_id)
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    session.delete(producto)
    session.commit()` },

    { type: 'html', content: `<p>Con esto ya se puede ejecutar y probar la API en la documentación interactiva:</p>` },
    { type: 'code', title: 'Ejecutar el servidor', code: `uvicorn main:app --reload
# Abrir http://localhost:8000/docs en el navegador` },

    { type: 'html', content: `<h3>Módulo 2 · Personalización, interfaz y despliegue</h3>
      <p><strong>CORS</strong> se habilita en <code>main.py</code> para que el frontend pueda llamar a la API:</p>
    `},
    { type: 'code', title: 'main.py — habilitar CORS', code: `from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],        # en producción: la URL de tu frontend
    allow_methods=["*"],
    allow_headers=["*"],
)` },
    { type: 'html', content: `<p>Un frontend en HTML y JavaScript puro consume la API con <code>fetch</code>: un formulario para crear y una tabla que lista y elimina productos.</p>` },
    { type: 'code', title: 'frontend/index.html — fragmento JavaScript', code: `const API = "http://localhost:8000/productos/";

async function cargar() {
  const res = await fetch(API);
  const productos = await res.json();
  document.getElementById("cuerpo").innerHTML = productos.map(p => \`
    <tr>
      <td>\${p.id}</td><td>\${p.nombre}</td>
      <td>$\${p.precio}</td><td>\${p.stock}</td>
      <td><button onclick="eliminar(\${p.id})">Eliminar</button></td>
    </tr>\`).join("");
}

async function eliminar(id) {
  await fetch(API + id, { method: "DELETE" });
  cargar();
}

cargar();` },
    { type: 'html', content: `
      <p><strong>Personalizar el CRUD a tu propia entidad</strong> es sencillo: el patrón de las cinco
      operaciones no cambia, solo la entidad. Por ejemplo, para gestionar tareas en vez de productos,
      solo cambia el modelo:</p>
    `},
    { type: 'code', title: 'models.py — variante: Tarea', code: `from typing import Optional
from sqlmodel import SQLModel, Field

class TareaBase(SQLModel):
    titulo: str = Field(min_length=1, max_length=200)
    completada: bool = False
    prioridad: int = Field(default=3, ge=1, le=5)   # 1 = alta, 5 = baja

class Tarea(TareaBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)` },
    { type: 'html', content: `<p>Por último, el <strong>despliegue</strong>: se sube el proyecto a un repositorio Git y se conecta a Railway, indicando el comando de arranque.</p>` },
    { type: 'code', title: 'Despliegue en Railway', code: `pip freeze > requirements.txt
# Sube el proyecto a un repositorio Git y conéctalo en railway.app
# Comando de arranque en Railway:
uvicorn main:app --host 0.0.0.0 --port $PORT` },

    { type: 'html', content: `
      <h2>5. Rúbrica de evaluación</h2>
      <table class="info-table">
        <tr><th>Criterio</th><th>Peso</th><th>Descripción</th></tr>
        <tr><td>CRUD funcional</td><td>40%</td><td>Las cinco operaciones responden correctamente</td></tr>
        <tr><td>Validación y errores</td><td>20%</td><td>Respuestas 404 y 422 correctas</td></tr>
        <tr><td>Personalización</td><td>15%</td><td>Entidad propia bien modelada y funcional</td></tr>
        <tr><td>Frontend</td><td>15%</td><td>La interfaz consume la API sin errores</td></tr>
        <tr><td>Despliegue</td><td>10%</td><td>API publicada y accesible</td></tr>
      </table>
      <h3>Lista de verificación final</h3>
      <ul>
        <li>El servidor arranca con <code>uvicorn</code> sin errores.</li>
        <li>Los cinco endpoints funcionan en <code>/docs</code>.</li>
        <li>Un id inexistente devuelve 404; datos inválidos devuelven 422.</li>
        <li>El frontend crea, lista y elimina productos.</li>
        <li>El proyecto está desplegado y accesible por URL pública.</li>
      </ul>
    `},

    { type: 'html', content: `
      <h2>6. Descarga la guía completa y las herramientas</h2>
      <p>Descarga el documento con la guía paso a paso completa (incluye explicaciones detalladas,
      capturas sugeridas y ejemplos con <code>curl</code>), y las herramientas que necesitas instalar
      en tu ordenador para construir el proyecto.</p>
      <div class="level-cards">
        <div class="level-card">
          <h3>📄 Guía completa</h3>
          <p>CRUD_FastAPI_Guia.docx — la guía paso a paso completa del proyecto final.</p>
          <a class="btn primary" href="document/CRUD_FastAPI_Guia.docx" download>⬇ Descargar guía (.docx)</a>
        </div>
        <div class="level-card">
          <h3>🐍 Python 3.10+</h3>
          <p>Requisito base. En Windows, marca "Add python.exe to PATH" durante la instalación.</p>
          <a class="btn" href="https://www.python.org/downloads/" target="_blank" rel="noopener">Descargar Python</a>
        </div>
        <div class="level-card">
          <h3>🧩 Visual Studio Code</h3>
          <p>Editor recomendado. Instala también la extensión oficial "Python" de Microsoft.</p>
          <a class="btn" href="https://code.visualstudio.com/" target="_blank" rel="noopener">Descargar VS Code</a>
        </div>
        <div class="level-card">
          <h3>🔧 Git</h3>
          <p>Necesario para versionar tu proyecto y subirlo a un repositorio antes de desplegarlo.</p>
          <a class="btn" href="https://git-scm.com/downloads" target="_blank" rel="noopener">Descargar Git</a>
        </div>
        <div class="level-card">
          <h3>☁️ Railway</h3>
          <p>Plataforma en la nube usada en la guía para publicar tu API con una URL pública.</p>
          <a class="btn" href="https://railway.app/" target="_blank" rel="noopener">Ir a Railway</a>
        </div>
      </div>
      <div class="note tip">💡 Las librerías propias del proyecto (<code>fastapi</code>,
      <code>uvicorn</code>, <code>sqlmodel</code>) no se descargan por separado: se instalan dentro de
      tu entorno virtual con <code>pip install fastapi "uvicorn[standard]" sqlmodel</code>, como se
      explica en el Módulo 0 de la guía.</div>
    `},
  ]
};
