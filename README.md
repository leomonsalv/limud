# Limud - Sistema de Gestión Escolar

**Limud** es una plataforma moderna para la administración y gestión académica e institucional de centros educativos.

---

## 🛠️ Tecnologías Utilizadas

- **Framework:** React 19 + TypeScript
- **Empaquetador y Servidor Dev:** Vite
- **Estilos:** Tailwind CSS v4
- **Componentes de Interfaz:** Shadcn UI (Radix UI)
- **Iconografía:** Lucide React
- **Idioma del Proyecto:** Español (100%)

---

## 📁 Estructura del Proyecto

El código fuente sigue una arquitectura modular y escalable dentro de `src/`:

```text
Limud/
├── public/                 # Archivos estáticos
├── src/
│   ├── assets/             # Recursos gráficos (imágenes, logos)
│   ├── components/         # Componentes de React
│   │   ├── layout/         # Componentes de diseño general (BarraNavegacion, BarraLateral)
│   │   ├── comunes/        # Componentes reutilizables de la aplicación
│   │   └── ui/             # Componentes base de Shadcn UI (Button, Card, Badge, Input, etc.)
│   ├── constantes/         # Constantes del sistema (roles, estados, periodos lectivos)
│   ├── contextos/          # Contextos de React (ContextoAutenticacion, ContextoTema)
│   ├── hooks/              # Hooks personalizados (useAutenticacion, useTema)
│   ├── lib/                # Utilidades y configuración de Shadcn (utils.ts)
│   ├── modulos/            # Módulos de dominio escolar (organizados por funcionalidad)
│   │   ├── autenticacion/  # Acceso, perfiles y recuperación de credenciales
│   │   ├── estudiantes/    # Expedientes, matrículas e información de alumnos
│   │   ├── docentes/       # Profesores, especialidades y departamentos
│   │   ├── cursos/         # Asignaturas, materias, grados y secciones
│   │   ├── calificaciones/ # Evaluaciones, notas por periodo y boletines
│   │   ├── asistencia/     # Control diario de presencia, tardanzas y justificaciones
│   │   ├── horarios/       # Planificación horaria y disponibilidad de aulas
│   │   ├── matriculas/     # Proceso de admisión e inscripción escolar
│   │   ├── comunicaciones/ # Circulares, mensajería y avisos a familias
│   │   ├── reportes/       # Estadísticas académicas y reportes institucionales
│   │   └── configuracion/  # Datos del colegio, años lectivos y parámetros
│   ├── servicios/          # Cliente API y servicios para conexión con backend
│   ├── tipos/              # Definiciones TypeScript de entidades escolares
│   ├── utilidades/         # Funciones de formateo (fechas, monedas) y validaciones
│   ├── App.tsx             # Componente raíz de la aplicación
│   ├── index.css           # Estilos globales y variables de tema (Tailwind CSS)
│   └── main.tsx            # Punto de entrada de la aplicación
├── components.json         # Configuración de Shadcn UI
├── vite.config.ts          # Configuración de Vite y alias '@'
├── tsconfig.json           # Configuración de TypeScript
└── package.json            # Dependencias y scripts del proyecto
```

---

## 🚀 Scripts Disponibles

En la raíz del proyecto (`Limud/`):

- **`npm run dev`**: Inicia el servidor de desarrollo local con recarga rápida (HMR).
- **`npm run build`**: Compila el proyecto con TypeScript y genera los archivos optimizados para producción en `dist/`.
- **`npm run preview`**: Previsualiza la compilación de producción localmente.
- **`npm run lint`**: Ejecuta ESLint para verificar calidad de código y buenas prácticas.

---

## 🎨 Alias de Importación

El proyecto tiene configurado el alias `@/` que apunta directamente a `./src/`:

```typescript
import { Button } from '@/components/ui/button'
import { useTema } from '@/hooks/useTema'
import { ROLES } from '@/constantes/roles'
```
