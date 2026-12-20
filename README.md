# Aula Código — Cursos de programación

[![Pruebas](https://github.com/ARSCIAND/CURSOS_CAMILO/actions/workflows/pruebas.yml/badge.svg)](https://github.com/ARSCIAND/CURSOS_CAMILO/actions/workflows/pruebas.yml)

Plataforma de cursos de programación en español, con clases cortas, ejercicios que se ejecutan
en el navegador y exámenes por nivel. Curso disponible: **Python: de cero a avanzado**.

**Ver la página:** https://arsciand.github.io/CURSOS_CAMILO/

## Ejecutarla en tu computador

```
git clone https://github.com/ARSCIAND/CURSOS_CAMILO.git
cd CURSOS_CAMILO
python -m http.server 8000
```

Luego abre http://localhost:8000. En Windows también puedes hacer doble clic en `iniciar.bat`.

Pruebas: `node --test pruebas/curso.test.mjs` (Node 22+, sin dependencias).

Toda la documentación (estructura, cómo agregar cursos, cómo cambiar colores) está en [LEEME.md](LEEME.md).
