# Instrucciones para subir el Frontend a GitHub

## ✅ Estado actual
- ✅ Repositorio Git inicializado en la carpeta padre
- ✅ Todos los archivos del Frontend dentro de la carpeta `Proyecto_CRM_Frontend/` agregados
- ✅ Commit inicial realizado con estructura de carpeta completa
- ✅ Solo se subirá la carpeta del Frontend (no el Backend ni otros archivos)

## 📋 Pasos para subir a GitHub

### 1. Crear un nuevo repositorio en GitHub

1. Ve a [GitHub](https://github.com) e inicia sesión
2. Haz clic en el botón **"+"** en la esquina superior derecha
3. Selecciona **"New repository"**
4. Completa el formulario:
   - **Repository name**: `crm-frontend` (o el nombre que prefieras)
   - **Description**: (opcional) "Frontend Angular para sistema CRM"
   - **Visibility**: Elige **Public** o **Private**
   - ⚠️ **NO marques** "Initialize this repository with a README"
   - ⚠️ **NO agregues** .gitignore ni licencia (ya los tienes)
5. Haz clic en **"Create repository"**

### 2. Conectar tu repositorio local con GitHub

Después de crear el repositorio en GitHub, copia la URL que aparece. Luego ejecuta estos comandos en la terminal:

```powershell
cd C:\Users\jorge\proyectoCRM

# Reemplaza TU_USUARIO y NOMBRE_REPO con tus datos
git remote add origin https://github.com/TU_USUARIO/NOMBRE_REPO.git

# O si prefieres usar SSH (si tienes configurada la clave SSH):
# git remote add origin git@github.com:TU_USUARIO/NOMBRE_REPO.git
```

### 3. Subir el código a GitHub

```powershell
# Renombra la rama a 'main' (si es necesario)
git branch -M main

# Sube el código
git push -u origin main
```

Si GitHub te pide autenticación, puedes usar:
- **Personal Access Token** (recomendado)
- O autenticarte mediante GitHub CLI

### 4. Verificar que se subió correctamente

Ve a tu repositorio en GitHub y verifica que todos los archivos están presentes.

---

## 🔧 Comandos rápidos (copia y pega)

Una vez que tengas la URL de tu repositorio en GitHub, ejecuta:

```powershell
cd C:\Users\jorge\proyectoCRM
git remote add origin [TU_URL_AQUI]
git branch -M main
git push -u origin main
```

---

## 📝 Notas importantes

- ✅ El repositorio está configurado para subir SOLO la carpeta `Proyecto_CRM_Frontend/` completa
- ✅ Cuando veas el repositorio en GitHub, verás la estructura con la carpeta `Proyecto_CRM_Frontend/` conteniendo todos los archivos del Frontend
- ✅ El Backend (`Proyecto_CRM_Backend/`) y otros archivos NO se incluirán (están excluidos por `.gitignore`)
- ✅ Los archivos en `node_modules/` y `.angular/cache/` están excluidos automáticamente
- ✅ Si necesitas ayuda con la autenticación, consulta: https://docs.github.com/en/authentication

---

## 🆘 Si tienes problemas

**Error: "remote origin already exists"**
```powershell
git remote remove origin
git remote add origin [TU_URL_AQUI]
```

**Error de autenticación:**
- Ve a GitHub → Settings → Developer settings → Personal access tokens
- Crea un nuevo token con permisos de `repo`
- Úsalo como contraseña al hacer `git push`

