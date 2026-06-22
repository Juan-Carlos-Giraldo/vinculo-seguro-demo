# Quickstart: Correr y Desplegar Vínculo Seguro Demo

**Branch**: `001-login-bancario-vinculo-seguro` | **Fecha**: 2026-06-21

---

## Prerrequisitos

- Navegador moderno: Chrome 120+, Firefox 121+ o Edge 120+
- Git instalado
- Node.js (solo para servidor de desarrollo local con `npx serve`)
- Cuenta de GitHub con repositorio `vinculo-seguro-demo`

---

## Correr en local

### Opción A — Doble-clic (más simple)

1. Abrir la carpeta del proyecto en el explorador de archivos
2. Doble-clic en `index.html`
3. ⚠️ **Nota**: La cámara biométrica NO funcionará con `file://` (requisito de seguridad del navegador). Usar Opción B para probar biometría.

### Opción B — Servidor local (recomendado para demo completa)

```powershell
# Desde la raíz del proyecto
npx serve .

# Abrir en el navegador:
# http://localhost:3000
```

### Opción C — VS Code Live Server

1. Instalar extensión "Live Server" en VS Code
2. Click derecho en `index.html` → "Open with Live Server"
3. La cámara funcionará automáticamente (Live Server usa localhost)

---

## Deploy en GitHub Pages

### Paso 1 — Configurar el repositorio

```bash
# Asegurarse de que el remote origin apunta al repo correcto
git remote -v

# Si no existe, agregar:
git remote add origin https://github.com/[tu-usuario]/vinculo-seguro-demo.git
```

### Paso 2 — Habilitar GitHub Pages (primera vez)

1. Ir a `Settings` del repositorio en GitHub
2. Sección `Pages` → Source: `Deploy from a branch`
3. Branch: `gh-pages` | Folder: `/ (root)`
4. Guardar

### Paso 3 — Deploy automático via GitHub Actions

El archivo `.github/workflows/deploy-pages.yml` hace el deploy automáticamente en cada push a `master`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [master]

permissions:
  contents: write

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./
          exclude_assets: |
            .specify/**
            .github/agents/**
            .github/prompts/**
            specs/**
            .git/**
            .vscode/**
```

### Paso 4 — Flujo de trabajo diario

```bash
# Trabajar en la rama de feature
git checkout 001-login-bancario-vinculo-seguro

# Hacer cambios...
git add .
git commit -m "feat: implementar login biométrico facial"

# Cuando esté listo, merge a master
git checkout master
git merge 001-login-bancario-vinculo-seguro
git push origin master

# ← GitHub Actions hace el deploy automáticamente
# URL: https://[tu-usuario].github.io/vinculo-seguro-demo/
```

---

## URL de la Demo

Una vez configurado:

```
https://[tu-usuario].github.io/vinculo-seguro-demo/
```

---

## Verificar que el deploy funcionó

1. Ir a `Actions` en el repositorio de GitHub
2. Ver el workflow `Deploy to GitHub Pages` — debe mostrar ✅ verde
3. Ir a `Settings > Pages` — muestra la URL pública
4. Abrir la URL — debe aparecer la pantalla de bienvenida de Vínculo Seguro

---

## Solución de problemas comunes

| Problema | Causa | Solución |
|----------|-------|----------|
| Cámara no funciona | URL `file://` sin HTTPS | Usar `npx serve .` o GitHub Pages (HTTPS) |
| Voz no funciona | Navegador bloqueó audio | Hacer clic en la página primero (política autoplay) |
| Deploy falla | Sin permisos de escritura | Verificar que `GITHUB_TOKEN` tiene permisos `contents: write` |
| Página 404 en GitHub Pages | `gh-pages` branch no existe aún | Esperar primer deploy o crearlo manualmente |
| Fuente Inter no carga | Sin conexión / bloqueada | La tipografía cae a `system-ui` (aceptable) |
