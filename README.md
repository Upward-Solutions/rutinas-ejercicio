# Hola Mundo SPA

Una aplicación web simple que muestra "Hola Mundo" con capacidades de PWA (Progressive Web App).

## Características

- Aplicación de una sola página (SPA)
- Instalable como aplicación (PWA)
- Funciona offline
- Diseño responsive

## Estructura del Proyecto

```
/
├── index.html          # Página principal
├── styles.css          # Estilos CSS
├── app.js              # Lógica de la aplicación
├── service-worker.js   # Service Worker para capacidades offline
├── manifest.json       # Manifest para PWA
├── icons/              # Iconos para PWA
│   ├── favicon.ico     # Favicon
│   ├── icon-192x192.png # Icono 192x192 (pendiente)
│   └── icon-512x512.png # Icono 512x512 (pendiente)
└── README.md           # Este archivo
```

## Cómo Usar

1. Clona este repositorio
2. Agrega tus propios iconos en la carpeta `icons/`
3. Sirve la aplicación con un servidor web

## Cómo Servir la Aplicación

Puedes usar cualquier servidor web para servir esta aplicación. Por ejemplo:

```bash
# Usando Python
python -m http.server

# Usando Node.js (requiere instalar http-server)
npx http-server
```

## Notas

- Para que la PWA funcione correctamente, debes servir la aplicación a través de HTTPS o localhost
- Los iconos son necesarios para la instalación de la PWA
