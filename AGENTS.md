# Regla de sincronización automática con GitHub y Vercel

Este proyecto se trabaja de forma híbrida entre mi PC (Antigravity local) y mi teléfono (Antigravity Web), sincronizado mediante GitHub (rama `main`) con despliegue automático en Vercel.

## 1. Al iniciar cualquier tarea nueva
- Antes de modificar archivos, ejecuta `git status` para verificar el estado local.
- Si no hay cambios pendientes sin guardar, ejecuta `git pull origin main` para descargar cualquier avance hecho desde el teléfono.
- Si existen cambios locales sin guardar o aparece un conflicto al hacer `pull`, detente y avísame antes de modificar o sobrescribir archivos.

## 2. Durante el desarrollo
- NO hagas `commit` ni `push` tras cada edición pequeña o archivo suelto, para no disparar despliegues innecesarios en Vercel.
- Nunca subas archivos de credenciales o variables de entorno (`.env`, llaves privadas) ni carpetas pesadas (`node_modules`, `dist`, `build`). Verifica que `.gitignore` los excluya.

## 3. Al terminar una tarea completa
- Antes de subir cambios, verifica que no haya errores y que el proyecto compile correctamente (si el proyecto tiene un script de `build` en `package.json`, ejecútalo para confirmar).
- Revisa `git status` para confirmar que solo se incluirán archivos válidos del proyecto.
- Ejecuta en orden:
  1. `git add .`
  2. `git commit -m "<resumen breve y claro de lo que se hizo>"`
  3. `git push origin main`
- Al finalizar, confírmame en una línea que el `push` se completó correctamente para que pueda revisar la actualización en Vercel.
