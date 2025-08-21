# 📱 Phone Repair Front

<p align="center">
  <img src="https://img.shields.io/badge/Angular-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
</p>

---

## 🚀 Descripción

Frontend desarrollado con **Angular 20.1.5** y **Tailwind CSS** para la gestión de reparaciones de teléfonos. Interfaz moderna y responsiva que consume la API de clientes y teléfonos.

### ✨ Características

- 📱 **Responsive** con Tailwind CSS
- 🔄 **Reactive Forms** para formularios
- 🔍 **Búsqueda y filtros** de clientes/teléfonos
- 📊 **Paginación** de resultados
- 🔒 **Guards** de autenticación
- 🛡️ **Interceptors** HTTP

---

## 📦 Instalación

### Prerrequisitos
- Node.js >= 18.x
- Angular CLI >= 20.x

```bash
# Instalar Angular CLI
npm install -g @angular/cli

# Clonar e instalar
git clone <https://github.com/amontealegre1408-crypto/phone-repair-front.git>
cd phone-repair-front
npm install
```

---

## ▶️ Desarrollo

```bash
# Servidor de desarrollo
ng serve
```

🌐 **Aplicación**: http://localhost:4200

### Comandos útiles

```bash
# Generar componente
ng generate component features/customer

# Generar servicio
ng generate service core/services/customer

# Generar guard
ng generate guard core/guards/auth
```

---

## 🏗️ Build

```bash
# Desarrollo
ng build

# Producción
ng build --configuration production
```

---

## 🧪 Testing

```bash
# Tests unitarios
ng test

# Tests E2E
ng e2e

# Cobertura
ng test --code-coverage
```

---

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── core/                    # Servicios principales
│   │   ├── guards/             # Guards de autenticación
│   │   ├── interceptors/       # Interceptors HTTP
│   │   └── services/           # Servicios HTTP
│   ├── features/               # Módulos de funcionalidad
│   │   ├── auth/              # Autenticación
│   │   ├── customer/          # Gestión clientes
│   │   ├── repair/            # Reparaciones
│   │   └── user/              # Usuarios
│   ├── layout/                # Componentes de layout
│   │   ├── footer/
│   │   └── user/
│   └── shared/                # Componentes compartidos
│       ├── components/
│       ├── directives/
│       ├── interfaces/
│       └── pipes/
├── environments/              # Configuración entornos
└── styles.css               # Estilos globales con Tailwind
```

---

## ⚙️ Configuración

### Environment

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};
```

### Tailwind CSS

El proyecto usa Tailwind CSS para los estilos:

```css
/* styles.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## 🛠️ Tecnologías

- **Angular 20.1.5** - Framework principal
- **TypeScript** - Lenguaje de programación
- **Tailwind CSS** - Framework CSS
- **RxJS** - Programación reactiva
- **Angular Router** - Navegación
- **HTTP Client** - Peticiones API

---

## 📚 Recursos

- [Angular Docs](https://angular.io/docs)
- [Angular CLI](https://angular.io/cli)
- [Tailwind CSS](https://tailwindcss.com/)

---

<p align="center">
  Hecho con ❤️ usando Angular y Tailwind CSS
</p>
