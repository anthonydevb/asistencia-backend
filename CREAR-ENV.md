# 📝 Cómo crear el archivo .env

## Paso 1: Crear el archivo

1. Ve a la carpeta `asistencia-backend` (donde está `package.json`)
2. Crea un archivo nuevo llamado exactamente `.env` (con el punto al inicio)
3. Si Windows no te deja crear archivos que empiezan con punto:
   - Abre el Bloc de notas
   - Guarda como: `.env` (con comillas: `".env"`)
   - O usa el comando: `New-Item -Path .env -ItemType File`

## Paso 2: Agregar el contenido

Abre el archivo `.env` y pega esto:

```env
GMAIL_USER=tu-email@gmail.com
GMAIL_APP_PASSWORD=tu-contraseña-de-aplicacion
```

## Paso 3: Reemplazar los valores

### Para GMAIL_USER:
- Reemplaza `tu-email@gmail.com` con tu email de Gmail completo
- Ejemplo: `GMAIL_USER=anthonyalejandrosanchez2005@gmail.com`

### Para GMAIL_APP_PASSWORD:
- **IMPORTANTE:** NO uses tu contraseña normal de Gmail
- Debes generar una "Contraseña de aplicación":
  1. Ve a: https://myaccount.google.com/apppasswords
  2. Si no tienes verificación en 2 pasos, actívala primero
  3. Selecciona "Correo" y "Otro (nombre personalizado)"
  4. Escribe "Sistema de Asistencia"
  5. Copia la contraseña de 16 caracteres
  6. Pégala en el .env (puedes quitar los espacios si quieres)

## Paso 4: Guardar y reiniciar

1. Guarda el archivo `.env`
2. **REINICIA el servidor backend** (detén y vuelve a iniciar)
3. Deberías ver en los logs: `📧 Email configurado para: tu-email@gmail.com`

## Ejemplo de archivo .env completo:

```env
GMAIL_USER=anthonyalejandrosanchez2005@gmail.com
GMAIL_APP_PASSWORD=abcd efgh ijkl mnop
```

O sin espacios:

```env
GMAIL_USER=anthonyalejandrosanchez2005@gmail.com
GMAIL_APP_PASSWORD=abcdefghijklmnop
```

## ⚠️ Problemas comunes:

1. **Archivo no se crea:** Usa comillas al guardar: `".env"`
2. **Sigue dando error:** Verifica que no haya espacios extra: `GMAIL_USER=email` (no `GMAIL_USER = email`)
3. **No funciona después de crear:** **REINICIA el servidor**
4. **Error de autenticación:** Asegúrate de usar "Contraseña de aplicación", NO tu contraseña normal

