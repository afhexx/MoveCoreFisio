<![CDATA[<div align="center">

# ⚡ MoveCoreFisio

### Plataforma Digital de Rehabilitación Física & Fisioterapia

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Kotlin](https://img.shields.io/badge/Kotlin-Jetpack_Compose-7F52FF?logo=kotlin&logoColor=white)](https://kotlinlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-BaaS-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Vite](https://img.shields.io/badge/Vite-5.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Hilt](https://img.shields.io/badge/Hilt-DI-4285F4?logo=android&logoColor=white)](https://dagger.dev/hilt/)
[![Gemini AI](https://img.shields.io/badge/Gemini-3.5_Flash-886FBF?logo=googlegemini&logoColor=white)](https://ai.google.dev/)

---

**MoveCoreFisio** es una plataforma multiplataforma de salud digital diseñada para optimizar la rehabilitación física, facilitar la prescripción de ejercicios kinesiológicos y realizar el seguimiento continuo de pacientes. Desarrollada como proyecto de tesis de nivel superior.

La plataforma integra un **atlas anatómico interactivo multicapa** con visualización por capas (piel, músculos, huesos, nervios, vasos), un **chatbot de IA** impulsado por Google Gemini, y un sistema completo de **gestión de rutinas de rehabilitación** con seguimiento de progreso en tiempo real.

</div>

---

## 📑 Tabla de Contenidos

- [Arquitectura del Sistema](#-arquitectura-del-sistema)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Stack Tecnológico](#-stack-tecnológico)
- [Características Principales](#-características-principales)
- [Atlas Anatómico Interactivo](#-atlas-anatómico-interactivo)
- [Módulos de la Plataforma](#-módulos-de-la-plataforma)
- [Estructura Android (Jetpack Compose)](#-estructura-android-jetpack-compose)
- [Instalación y Uso Local](#-instalación-y-uso-local)
- [Seguridad y Reglas de Firebase](#-seguridad-y-reglas-de-firebase)
- [Licencia](#-licencia)

---

## 🏗 Arquitectura del Sistema

El sistema sigue una arquitectura **cliente-servidor** con Firebase como Backend-as-a-Service (BaaS), conectando dos clientes independientes (Web y Android) a servicios compartidos en la nube.

```mermaid
graph TD
    subgraph Web["🌐 Plataforma Web — React 18 + TypeScript"]
        W1["AnatomyAtlas.tsx<br/>PublicExercises.tsx"]
        W2["AdminDashboard.tsx<br/>AdminExercises.tsx"]
        W3["PatientDashboard.tsx<br/>WorkoutSession.tsx"]
    end

    subgraph Android["📱 App Nativa Android — Kotlin + Jetpack Compose"]
        A1["PatientDashboardScreen.kt<br/>WorkoutSessionScreen.kt"]
        A2["PhysioDashboardScreen.kt<br/>ExpedienteScreen.kt"]
        A3["Bobby IA — Chatbot de Rehabilitación"]
    end

    subgraph Firebase["☁️ Firebase BaaS Services"]
        F1[("Cloud Firestore<br/>Base NoSQL Tiempo Real")]
        F2["Firebase Authentication<br/>RBAC por Roles"]
        F3["Cloud Storage<br/>Videos MP4 / Imágenes"]
        F4["Cloud Messaging<br/>Notificaciones Push"]
    end

    subgraph IA["🤖 Servicio de IA"]
        IA1["Google Gemini 3.5 Flash API"]
    end

    %% Conexiones Web
    W1 -->|getDocs / queries| F1
    W2 -->|onSnapshot / CRUD| F1
    W3 -->|progreso en tiempo real| F1
    W2 -->|HTTPS auth| F2
    W2 -->|uploadBytes| F3

    %% Conexiones Android
    A1 -->|onSnapshot| F1
    A1 -->|HTTPS auth| F2
    A1 -->|ExoPlayer streaming| F3
    A2 -->|CRUD expedientes| F1
    A1 ---|FCM| F4

    %% Conexión IA
    A3 -->|SDK Generativo| IA1

    style Web fill:#1a1a2e,stroke:#61DAFB,stroke-width:2px,color:#e0e0e0
    style Android fill:#1a1a2e,stroke:#7F52FF,stroke-width:2px,color:#e0e0e0
    style Firebase fill:#1a1a2e,stroke:#FFCA28,stroke-width:2px,color:#e0e0e0
    style IA fill:#1a1a2e,stroke:#886FBF,stroke-width:2px,color:#e0e0e0
```

---

## 📂 Estructura del Proyecto

El repositorio está organizado como un **monorepo multimodular** con tres dominios principales:

```text
MoveCoreFisio/
│
├── 🌐 web/                              # Aplicación web (React + TypeScript + Vite)
│   ├── public/
│   │   ├── atlas/                       # 🖼️ Imágenes anatómicas multicapa (57 PNGs)
│   │   │   ├── body-front-skin.png      #     Vista completa frontal
│   │   │   ├── body-back-skin.png       #     Vista completa posterior
│   │   │   ├── cabeza/                  #     5 capas: skin, muscles, bones, nerves, vessels
│   │   │   ├── cuello/                  #     ↳ Idem por cada región anatómica
│   │   │   ├── hombro/
│   │   │   ├── codo/
│   │   │   ├── muneca/
│   │   │   ├── dorsal/
│   │   │   ├── lumbar/
│   │   │   ├── cadera/
│   │   │   ├── rodilla/
│   │   │   ├── tobillo/
│   │   │   └── pie/
│   │   ├── images/                      #     body-front.png, body-back.png (hotspot maps)
│   │   └── hero-bg.mp4                  #     Video de fondo para la landing page
│   ├── src/
│   │   ├── components/
│   │   │   ├── atlas/                   # 🔬 Motor del Atlas Anatómico
│   │   │   │   ├── AnatomyAtlas.tsx     #     Componente principal del atlas
│   │   │   │   ├── AnatomyOverlay.tsx   #     Overlay interactivo de hotspots
│   │   │   │   ├── FullBodyView.tsx     #     Vista de cuerpo completo (frontal/posterior)
│   │   │   │   ├── RegionDetailView.tsx #     Vista detalle por región con capas
│   │   │   │   ├── LayerSelector.tsx    #     Selector de capas anatómicas
│   │   │   │   ├── SearchPanel.tsx      #     Buscador de regiones/condiciones
│   │   │   │   ├── ViewsPanel.tsx       #     Panel de vistas (frontal/posterior)
│   │   │   │   ├── AtlasToolbar.tsx     #     Barra de herramientas del atlas
│   │   │   │   └── PublicOnboardingModal.tsx  # Modal de onboarding público
│   │   │   ├── AdminAtlasManager.tsx    # 🔧 CRUD completo del atlas (admin)
│   │   │   ├── InteractiveEduCards.tsx  # 📚 Tarjetas educativas interactivas
│   │   │   ├── DailyTip.tsx            # 💡 Tips diarios de salud
│   │   │   ├── NotificationCenter.tsx   # 🔔 Centro de notificaciones
│   │   │   └── ProtectedRoute.tsx       # 🔒 Guard de rutas por rol
│   │   ├── pages/
│   │   │   ├── LandingPage.tsx          # 🏠 Página de inicio con video hero
│   │   │   ├── Login.tsx                # 🔑 Autenticación (pacientes y admins)
│   │   │   ├── PublicExercises.tsx       # 🏋️ Vitrina pública de ejercicios
│   │   │   ├── Revista.tsx              # 📰 Revista digital de salud
│   │   │   ├── AdminDashboard.tsx       # 📊 Panel de control del fisioterapeuta
│   │   │   ├── AdminExercises.tsx       # 🎯 Gestión CRUD de ejercicios
│   │   │   ├── AdminRevista.tsx         # ✍️ Editor de artículos de la revista
│   │   │   ├── AdminRoutineAssigner.tsx # 📋 Asignador de rutinas a pacientes
│   │   │   ├── AdminAtlasPage.tsx       # 🗺️ Gestión del atlas anatómico
│   │   │   ├── PatientDashboard.tsx     # 🩺 Dashboard del paciente
│   │   │   ├── PatientCompleteProfile.tsx # 📝 Completar perfil del paciente
│   │   │   ├── PatientOnboarding.tsx    # 👋 Onboarding del paciente
│   │   │   ├── WorkoutSession.tsx       # 💪 Sesión de ejercicios guiada
│   │   │   └── PrivacyPolicy.tsx        # 📄 Política de privacidad
│   │   ├── services/
│   │   │   ├── aiContentService.ts      # 🤖 Generación de contenido con IA
│   │   │   ├── aiRoutineService.ts      # 🤖 Generación de rutinas con IA
│   │   │   ├── atlasService.ts          # 🔬 Servicio de datos del atlas
│   │   │   ├── notificationService.ts   # 🔔 Servicio de notificaciones
│   │   │   └── dataCache.ts             # ⚡ Caché de datos Firestore
│   │   ├── data/
│   │   │   ├── atlasRegions.ts          # 📍 Definiciones de 12 regiones anatómicas
│   │   │   └── painDictionary.ts        # 📖 Diccionario de patologías por zona
│   │   ├── context/
│   │   │   └── AuthContext.tsx           # 🔐 Context de autenticación global
│   │   ├── layouts/
│   │   │   ├── PublicLayout.tsx          # 🖼️ Layout público con navbar
│   │   │   └── AdminSidebar.tsx          # 📐 Sidebar lateral para admins
│   │   ├── utils/
│   │   │   ├── generatePdfReport.ts     # 📄 Generación de reportes PDF (jsPDF)
│   │   │   └── validationUtils.ts       # ✅ Utilidades de validación
│   │   ├── firebase/                    #     Configuración de Firebase SDK
│   │   ├── App.tsx                       # 🚦 Router principal con rutas protegidas
│   │   └── main.tsx                      #     Punto de entrada React
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── 📱 android/                           # App móvil nativa (Kotlin + Jetpack Compose)
│   └── app/src/main/java/com/example/movecorefisio/
│       ├── model/                       # 📦 Modelos de datos Firestore
│       │   ├── Usuario.kt
│       │   ├── Ejercicio.kt
│       │   ├── ProgresoPaciente.kt
│       │   └── ArticuloRevista.kt
│       ├── data/repository/             # 🗄️ Repositorios (patrón Repository)
│       │   ├── AuthRepository.kt
│       │   ├── UserRepository.kt
│       │   ├── ExerciseRepository.kt
│       │   ├── ProgressRepository.kt
│       │   ├── PainReportRepository.kt
│       │   ├── PreconsultaRepository.kt
│       │   ├── ArticleRepository.kt
│       │   └── NotificationRepository.kt
│       ├── di/
│       │   └── AppModule.kt             # 💉 Proveedores de inyección Hilt
│       ├── service/
│       │   └── MoveCoreMessagingService.kt  # 📨 FCM Push Notifications
│       ├── ui/
│       │   ├── auth/                    # 🔑 Autenticación
│       │   │   ├── LoginScreen.kt
│       │   │   ├── RegisterScreen.kt
│       │   │   ├── AuthViewModel.kt
│       │   │   └── AuthState.kt
│       │   ├── patient/                 # 🩺 Módulo del Paciente
│       │   │   ├── PatientDashboardScreen.kt
│       │   │   ├── PatientDashboardViewModel.kt
│       │   │   ├── PatientRoutineScreen.kt
│       │   │   ├── PatientProgressScreen.kt
│       │   │   ├── PatientProfileScreen.kt
│       │   │   ├── PatientOnboardingScreen.kt
│       │   │   ├── PatientRevistaScreen.kt
│       │   │   ├── PatientNotificationsScreen.kt
│       │   │   ├── WorkoutSessionScreen.kt
│       │   │   ├── WorkoutSessionViewModel.kt
│       │   │   └── components/
│       │   │       ├── PatientBottomNavBar.kt
│       │   │       └── PatientScaffold.kt
│       │   ├── physio/                  # 👨‍⚕️ Módulo del Fisioterapeuta
│       │   │   ├── PhysioDashboardScreen.kt
│       │   │   ├── PhysioDashboardViewModel.kt
│       │   │   ├── ExpedienteScreen.kt
│       │   │   ├── ExpedienteViewModel.kt
│       │   │   ├── ExerciseManagerScreen.kt
│       │   │   ├── ExerciseManagerViewModel.kt
│       │   │   ├── CreateExerciseScreen.kt
│       │   │   ├── RevistaEditorScreen.kt
│       │   │   ├── RevistaViewModel.kt
│       │   │   └── components/
│       │   │       ├── PhysioBottomNavBar.kt
│       │   │       └── PhysioDrawer.kt
│       │   ├── components/              # 🧩 Componentes reutilizables
│       │   │   ├── AnatomicalZoneSelector.kt
│       │   │   ├── EvaPainSlider.kt     #     Escala visual analógica del dolor
│       │   │   ├── ExerciseCard.kt
│       │   │   ├── GlassComponents.kt   #     Glassmorphism UI
│       │   │   ├── KpiCard.kt
│       │   │   └── Animations.kt
│       │   ├── navigation/
│       │   │   └── AppNavigation.kt     # 🚦 Router con 15+ pantallas
│       │   └── theme/                   # 🎨 Tema Material 3 + Glassmorphism
│       │       ├── Color.kt
│       │       ├── Theme.kt
│       │       └── Type.kt
│       └── util/
│           └── ValidationUtils.kt
│
├── 🔥 firebase/                          # Configuración y reglas de Firebase
│   ├── firestore.rules                  # 📜 Reglas de seguridad RBAC (199 líneas)
│   ├── storage.rules                    # 📜 Reglas de acceso a Storage
│   ├── firestore.indexes.json           # 📇 Índices compuestos
│   ├── firebase.json                    # ⚙️ Configuración de despliegue
│   └── .firebaserc                      # 🔗 Alias del proyecto
│
├── 🎬 videosnofirebase/                  # Videos de ejercicios de ejemplo (6 MP4s)
│
├── 📐 diagrama1_arquitectura.mmd        # Diagrama de arquitectura (Mermaid)
├── 📐 diagrama1_arquitectura.drawio     # Diagrama de arquitectura (Draw.io)
├── 📐 diagrama2_estructura_android.mmd  # Diagrama de estructura Android (Mermaid)
├── 📐 diagrama2_estructura_android.drawio # Diagrama de estructura Android (Draw.io)
│
└── 📄 README.md                          # Este archivo
```

---

## 🛠 Stack Tecnológico

### 🌐 Frontend Web (`/web`)

| Tecnología | Versión | Propósito |
|:---|:---:|:---|
| **React** | 18.3 | Framework UI con hooks y componentes funcionales |
| **TypeScript** | 5.2 | Tipado estático para mayor robustez |
| **Vite** | 5.2 | Bundler ultrarrápido con HMR instantáneo |
| **Tailwind CSS** | 3.4 | Utility-first CSS con diseño dark mode nativo |
| **React Router DOM** | 6.23 | Enrutamiento SPA con rutas protegidas y anidadas |
| **Lucide React** | 0.395 | Iconografía SVG moderna y ligera |
| **Recharts** | 3.8 | Gráficas de progreso y métricas KPI |
| **jsPDF** | 4.2 | Generación de reportes PDF del progreso del paciente |
| **Floating UI** | 0.27 | Tooltips y popovers inteligentes |
| **Google Generative AI** | 0.24 | Integración con Gemini para contenido IA |

### 📱 App Android (`/android`)

| Tecnología | Versión | Propósito |
|:---|:---:|:---|
| **Kotlin** | — | Lenguaje principal, nativo de Android |
| **Jetpack Compose** | BOM | UI declarativa con Material 3 |
| **Hilt (Dagger)** | — | Inyección de dependencias con KSP |
| **Navigation Compose** | — | Navegación declarativa entre pantallas |
| **ExoPlayer (Media3)** | 1.5.1 | Reproducción de videos de ejercicios |
| **Coil** | 2.7.0 | Carga de imágenes asíncrona |
| **DataStore** | 1.1.4 | Persistencia local de preferencias |
| **Firebase Messaging** | — | Notificaciones push FCM |
| **Google Fonts (Compose)** | 1.7.8 | Tipografía consistente |
| **Credentials API** | 1.3.0 | Inicio de sesión con Google (One Tap) |

### ☁️ Backend & Base de Datos (`/firebase`)

| Servicio | Propósito |
|:---|:---|
| **Firebase Authentication** | Autenticación con email/contraseña + Google Sign-In, RBAC por roles (`paciente`, `fisioterapeuta`, `admin`) |
| **Cloud Firestore** | Base de datos NoSQL en tiempo real con listeners `onSnapshot` |
| **Cloud Storage** | Almacenamiento de videos MP4 de ejercicios y recursos multimedia |
| **Cloud Messaging (FCM)** | Notificaciones push nativas en Android |

### 🤖 Inteligencia Artificial

| Servicio | Propósito |
|:---|:---|
| **Google Gemini 3.5 Flash** | Chatbot "Bobby IA" para asistencia de rehabilitación, generación de contenido educativo y sugerencia de rutinas |

---

## ✨ Características Principales

### 🔬 Atlas Anatómico Interactivo

> Módulo central de la plataforma que permite explorar el cuerpo humano con detalle clínico.

- **Visualización multicapa** — 5 capas por región: Piel, Músculos, Huesos, Nervios, Vasos sanguíneos
- **12 regiones anatómicas** — Cabeza, Cuello, Hombro, Codo, Muñeca, Dorsal, Lumbar, Cadera, Rodilla, Tobillo, Pie
- **57 imágenes anatómicas** de alta resolución organizadas por región y capa
- **Mapa de cuerpo completo** con vistas Frontal y Posterior interactivas
- **Hotspots interactivos** con microanimaciones "+" para selección de zonas de dolor
- **Panel de búsqueda** por región, condición o patología
- **Diccionario de patologías** vinculado a cada zona anatómica
- **Modal de onboarding** para guiar a usuarios nuevos

### 🩺 Dashboard del Paciente

- **Rutina personalizada** asignada por el fisioterapeuta con ejercicios guiados
- **Sesión de entrenamiento** con reproductor de video ExoPlayer/Media3
- **Registro de progreso diario** con seguimiento en tiempo real vía Firestore
- **Escala EVA del dolor** — Componente visual analógico interactivo para reportar dolor
- **Reporte de dolor** por zona anatómica con selector corporal
- **Pre-consulta digital** — Cuestionario antes de la cita presencial
- **Gráficas de progreso** con Recharts (web) y composables nativos (Android)
- **Generación de reportes PDF** del progreso para compartir con el profesional
- **Revista de salud** — Artículos educativos de divulgación

### 👨‍⚕️ Panel del Fisioterapeuta / Admin

- **Dashboard con KPIs** — Métricas de pacientes, ejercicios, adherencia
- **Gestión CRUD de ejercicios** — Crear, editar, eliminar con carga de videos a Cloud Storage
- **Asignador de rutinas** — Asignar rutinas personalizadas a pacientes
- **Expediente digital** — Historial clínico por paciente
- **Editor de la Revista** — CRUD de artículos de divulgación
- **Gestor del Atlas** — CRUD completo del atlas anatómico (76KB de código)
- **Notificaciones push** — Envío de recordatorios y alertas a pacientes

### 🤖 Bobby IA — Asistente de Rehabilitación

- **Chatbot inteligente** impulsado por Google Gemini 3.5 Flash
- **Contexto clínico** — Conoce la rutina y progreso del paciente
- **Generación de contenido** — Tips diarios, tarjetas educativas
- **Sugerencia de rutinas** — Recomendaciones basadas en la zona de dolor

### 🔔 Sistema de Notificaciones

- **Push notifications** vía Firebase Cloud Messaging (FCM)
- **Centro de notificaciones** in-app (web y Android)
- **Recordatorios de rutina** y alertas de progreso

---

## 🗺 Atlas Anatómico Interactivo

El atlas es el componente insignia de MoveCoreFisio. A continuación se detalla su estructura de capas y regiones:

| Región | Capas disponibles | Vinculación |
|:---|:---:|:---|
| 🧠 Cabeza | Piel · Músculos · Huesos · Nervios · Vasos | Cefaleas, ATM |
| 🦴 Cuello | Piel · Músculos · Huesos · Nervios · Vasos | Cervicalgia, hernia cervical |
| 💪 Hombro | Piel · Músculos · Huesos · Nervios · Vasos | Manguito rotador, luxación |
| 🦾 Codo | Piel · Músculos · Huesos · Nervios · Vasos | Epicondilitis, bursitis |
| 🤚 Muñeca | Piel · Músculos · Huesos · Nervios · Vasos | Túnel carpiano, tendinitis |
| 🔙 Dorsal | Piel · Músculos · Huesos · Nervios · Vasos | Dorsalgia, contracturas |
| ⬇️ Lumbar | Piel · Músculos · Huesos · Nervios · Vasos | Lumbalgia, hernia discal |
| 🦴 Cadera | Piel · Músculos · Huesos · Nervios · Vasos | Coxartrosis, bursitis trocantérea |
| 🦵 Rodilla | Piel · Músculos · Huesos · Nervios · Vasos | LCA, meniscopatía |
| 🦶 Tobillo | Piel · Músculos · Huesos · Nervios · Vasos | Esguince, tendinitis aquílea |
| 👣 Pie | Piel · Músculos · Huesos · Nervios · Vasos | Fascitis plantar, hallux valgus |

---

## 📦 Módulos de la Plataforma

### Mapa de Rutas — Web

```mermaid
graph LR
    subgraph Public["🌐 Rutas Públicas"]
        LP["/ — Landing Page"]
        LG["/login — Autenticación"]
        EJ["/ejercicios — Vitrina Pública"]
        EJR["/ejercicios/:regionId"]
        RV["/revista — Revista de Salud"]
        PP["/politica-privacidad"]
    end

    subgraph Patient["🩺 Paciente — Rutas Protegidas"]
        PD["/paciente/dashboard"]
        PC["/paciente/completar-perfil"]
        PW["/paciente/workout"]
    end

    subgraph Admin["👨‍⚕️ Fisioterapeuta — Rutas Protegidas"]
        AD["/fisioterapeuta/dashboard"]
        AE["/fisioterapeuta/ejercicios"]
        AR["/fisioterapeuta/revista"]
        AU["/fisioterapeuta/rutinas"]
        AA["/fisioterapeuta/atlas"]
    end

    LP --> LG
    LG -->|rol: paciente| PD
    LG -->|rol: fisioterapeuta| AD

    style Public fill:#0d1b2a,stroke:#61DAFB,color:#e0e0e0
    style Patient fill:#0d1b2a,stroke:#10B981,color:#e0e0e0
    style Admin fill:#0d1b2a,stroke:#F59E0B,color:#e0e0e0
```

### Mapa de Pantallas — Android

```mermaid
graph LR
    subgraph Auth["🔑 Autenticación"]
        L["LoginScreen"]
        R["RegisterScreen"]
    end

    subgraph PatientNav["🩺 Paciente — Bottom Nav"]
        PD["Dashboard"]
        PR["Rutina"]
        PP["Progreso"]
        PPR["Perfil"]
        PW["Workout Session"]
        PN["Notificaciones"]
        PRV["Revista"]
    end

    subgraph PhysioNav["👨‍⚕️ Fisioterapeuta — Drawer Nav"]
        PHD["Dashboard"]
        PHE["Expedientes"]
        PHEM["Ejercicios"]
        PHCE["Crear Ejercicio"]
        PHR["Revista Editor"]
    end

    L -->|paciente| PD
    L -->|fisioterapeuta| PHD
    R --> L
    PD --> PW
    PD --> PR
    PD --> PP
    PD --> PPR
    PD --> PN
    PD --> PRV
    PHEM --> PHCE

    style Auth fill:#1a1a2e,stroke:#7F52FF,color:#e0e0e0
    style PatientNav fill:#1a1a2e,stroke:#10B981,color:#e0e0e0
    style PhysioNav fill:#1a1a2e,stroke:#F59E0B,color:#e0e0e0
```

---

## 📱 Estructura Android (Jetpack Compose)

La app Android sigue una arquitectura **MVVM + Repository Pattern** con inyección de dependencias vía **Hilt**.

```mermaid
graph TD
    Root["com.example.movecorefisio"]

    Model["📦 model/<br/>Usuario.kt · Ejercicio.kt<br/>ProgresoPaciente.kt · ArticuloRevista.kt"]
    DI["💉 di/<br/>AppModule.kt — Proveedores Hilt"]

    Repo["🗄️ data/repository/<br/>AuthRepository · UserRepository<br/>ExerciseRepository · ProgressRepository<br/>PainReportRepository · PreconsultaRepository<br/>ArticleRepository · NotificationRepository"]

    UI["🎨 ui/"]
    Auth["🔑 auth/<br/>LoginScreen · RegisterScreen<br/>AuthViewModel · AuthState"]
    Patient["🩺 patient/<br/>Dashboard · Routine · Progress<br/>Profile · Workout · Onboarding<br/>Revista · Notifications"]
    Physio["👨‍⚕️ physio/<br/>Dashboard · Expediente<br/>ExerciseManager · CreateExercise<br/>RevistaEditor"]
    Components["🧩 components/<br/>EvaPainSlider · AnatomicalZoneSelector<br/>ExerciseCard · GlassComponents<br/>KpiCard · Animations"]
    Nav["🚦 navigation/<br/>AppNavigation.kt — 15+ rutas"]
    Theme["🎨 theme/<br/>Color · Theme · Type<br/>Material 3 + Glassmorphism"]

    Root --> Model
    Root --> DI
    Root --> Repo
    Root --> UI
    UI --> Auth
    UI --> Patient
    UI --> Physio
    UI --> Components
    UI --> Nav
    UI --> Theme

    style Root fill:#1a1a2e,stroke:#7F52FF,stroke-width:2px,color:#e0e0e0
    style UI fill:#1e293b,stroke:#61DAFB,color:#e0e0e0
```

> **Configuración clave del proyecto Android:**
> - `compileSdk`: 36 · `minSdk`: 24 · `targetSdk`: 36
> - Compose con BOM · Hilt + KSP · Firebase BOM
> - Google Sign-In via Credentials API

---

## 🚀 Instalación y Uso Local

### 📋 Requisitos Previos

| Herramienta | Versión mínima | Propósito |
|:---|:---:|:---|
| [Node.js](https://nodejs.org/) | 18+ | Runtime para la web |
| [Git](https://git-scm.com/) | 2.x | Control de versiones |
| [Android Studio](https://developer.android.com/studio) | Ladybug+ | IDE para la app Android |
| JDK | 11+ | Compilación Kotlin |

---

### 1️⃣ Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/MoveCoreFisio.git
```

### 2️⃣ Configurar y Ejecutar la Web (`/web`)

```bash
# Navegar a la carpeta web
cd MoveCoreFisio/web

# Instalar dependencias
npm install
```

Crea un archivo `.env` en la raíz de `web/`:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_auth_domain
VITE_FIREBASE_PROJECT_ID=tu_project_id
VITE_FIREBASE_STORAGE_BUCKET=tu_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_messaging_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

```bash
# Iniciar servidor de desarrollo
npm run dev
# → http://localhost:3000 o http://localhost:3001

# Compilar para producción
npm run build

# Previsualizar build de producción
npm run preview
```

### 3️⃣ Configurar y Ejecutar la App Android (`/android`)

1. Abre la carpeta `android/` en **Android Studio**.
2. Agrega tu archivo `google-services.json` en `android/app/`.
3. Sincroniza Gradle y ejecuta en un emulador o dispositivo con **API 24+**.

### 4️⃣ Configurar Firebase (`/firebase`)

```bash
# Instalar CLI de Firebase
npm install -g firebase-tools

# Iniciar sesión
firebase login

# Desplegar reglas y configuración
cd MoveCoreFisio/firebase
firebase deploy --only firestore    # Reglas + índices de Firestore
firebase deploy --only storage      # Reglas de Cloud Storage
```

---

## 🔒 Seguridad y Reglas de Firebase

Las reglas de Firestore implementan un modelo de seguridad **RBAC (Role-Based Access Control)** con tres roles:

| Rol | Permisos |
|:---|:---|
| `paciente` | Leer su propio perfil y progreso · Escribir su progreso y reportes de dolor · Leer ejercicios públicos y artículos de la revista |
| `fisioterapeuta` | Todo lo del paciente + Leer todos los perfiles · Crear/editar ejercicios · Asignar rutinas · Gestionar expedientes |
| `admin` | Todos los permisos del fisioterapeuta + Gestión completa del atlas · Gestión de usuarios |

```mermaid
graph LR
    A["🔑 Firebase Auth"] --> B{"¿Rol del usuario?"}
    B -->|paciente| C["📖 Lectura propia<br/>✏️ Escritura propia"]
    B -->|fisioterapeuta| D["📖 Lectura global<br/>✏️ CRUD ejercicios<br/>📋 Asignar rutinas"]
    B -->|admin| E["🔓 Acceso completo<br/>🗺️ Gestión del atlas<br/>👥 Gestión de usuarios"]

    style A fill:#FFCA28,stroke:#F57C00,color:#000
    style C fill:#10B981,stroke:#059669,color:#fff
    style D fill:#3B82F6,stroke:#2563EB,color:#fff
    style E fill:#EF4444,stroke:#DC2626,color:#fff
```

---

## 📄 Licencia

Este proyecto es desarrollado con fines **académicos y de investigación** para la obtención del título profesional.

Todos los derechos reservados © 2024-2026.

---

<div align="center">

Hecho con ❤️ para la rehabilitación física

**MoveCoreFisio** — *Movimiento es medicina*

</div>
]]>
