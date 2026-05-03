<p align="center">
  <img src="assets/logo.png" alt="Zap" width="1000" />
</p>

<p align="center">
  Compartí archivos de forma segura, sin que el archivo pase por tu servidor.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-26-orange?style=flat-square&logo=openjdk" />
  <img src="https://img.shields.io/badge/Spring_Boot-4-6DB33F?style=flat-square&logo=springboot&logoColor=white" />
  <img src="https://img.shields.io/badge/Astro-5-FF5D01?style=flat-square&logo=astro&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-blue?style=flat-square&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/AWS_S3-232F3E?style=flat-square&logo=amazons3&logoColor=white" />
</p>

---

## ¿Qué es Zap?

Zap es una plataforma de compartición de archivos que usa **S3 presigned URLs** para que los archivos vayan directamente de tu navegador a S3 — sin pasar nunca por la API. El backend sólo maneja metadatos, tokens y autenticación.

## Stack

| Capa | Tecnología |
|------|------------|
| API | Java 26 · Spring Boot 4 · Gradle · PostgreSQL · AWS S3 SDK v2 |
| UI | Astro 5 · React · Tailwind v4 · TypeScript · pnpm |
| Infra | Docker (PostgreSQL) · MinIO compatible (S3) |

## Estructura del monorepo

```
zap/
├── api/   → Spring Boot REST API (Clean Architecture + DDD)
└── ui/    → Astro + React frontend (Atomic Design)
```

## Levantar localmente

```bash
# 1. Base de datos
docker-compose up -d

# 2. API  →  http://localhost:8080
cd api && ./gradlew bootRun

# 3. UI   →  http://localhost:4321
cd ui && pnpm dev
```

## Variables de entorno (API)

```env
JWT_SECRET=

MAIL_HOST=
MAIL_PORT=
MAIL_USERNAME=
MAIL_PASSWORD=

AWS_ACCESS_KEY=
AWS_SECRET_KEY=
AWS_REGION=
S3_BUCKET=
AWS_ENDPOINT=   # Para MinIO / S3 local
```

---

## Flujos principales

### Auth
1. `POST /api/auth/send-code` → envía OTP al email
2. `POST /api/auth/verify` → devuelve JWT
3. El frontend guarda el JWT en `sessionStorage` como `zap_token`

### Subir un archivo
1. `POST /api/files/upload` → devuelve S3 presigned PUT URL
2. El frontend hace PUT directo a S3 (el archivo **nunca pasa por la API**)
3. `POST /api/files/confirm` → marca el archivo como `CONFIRMED` y crea el `ShareToken` (7 días)

### Compartir y descargar
- `POST /api/files/share/{fileId}` → `{ token, downloadUrl, expiresAt }`
- URL de descarga: `/download?token={token}`
- `GET /api/files/download/{token}` → `{ url }` (S3 presigned, TTL 10 min)
- Límite: **10 descargas por token**. La API retorna `410 Gone` al agotar el límite o al expirar, `404` si el token no existe.

**Cache en el frontend**: la URL de S3 se guarda en `localStorage` como `zap:dl:{token}` con TTL de 9 min. Un F5 en el mismo browser no gasta una descarga.

---

## Arquitectura
```mermaid
sequenceDiagram
    actor User as 👤 Usuario
    participant Frontend as 🖥️ Frontend
    participant API as 🚀 Spring Boot API
    participant DB as 💾 PostgreSQL
    participant S3 as ☁️ AWS S3
    participant Other as 🤝 Cualquier Persona

    Note over User, S3: 🔵 FASE 1: SUBIR ARCHIVO (solo metadatos)
    
    User->>Frontend: Selecciona archivo
    Frontend->>API: POST /upload (nombre, tipo, tamaño)
    API->>DB: Verificar usuario (opcional)
    API->>S3: Solicitar Pre-signed URL (PUT)
    S3-->>API: URL prefirmada (expira: 5 min)
    API->>DB: Guarda metadata (status: "uploading")
    API-->>Frontend: 200 OK + Pre-signed URL
    
    Note over Frontend, S3: El archivo pesado NO pasa por la API
    
    Frontend->>S3: PUT archivo directo (usando la URL)
    S3-->>Frontend: 200 OK (subida exitosa)
    Frontend->>API: Notificar subida completada
    API->>DB: Actualiza status: "uploaded"

    Note over User, Other: 🟢 FASE 2: COMPARTIR ARCHIVO
    
    User->>API: GET /share/{fileId}?expiresIn=7
    API->>DB: Verificar dueño del archivo
    API->>DB: Crear token único + expiración
    API->>S3: Solicitar Pre-signed URL (GET, expira: 1 hora)
    S3-->>API: URL para descarga
    API-->>User: { downloadUrl, token, expiresAt }
    User->>Other: Comparte el link (por email, WhatsApp, etc.)

    Note over Other, S3: 🟡 FASE 3: DESCARGAR (sin autenticación)
    
    Other->>API: GET /download/{token}
    API->>DB: Validar token + verificar expiración
    API->>S3: Solicitar nueva Pre-signed URL (GET)
    S3-->>API: URL fresca (expira: 10 min)
    API-->>Other: Redirección a URL de S3
    Other->>S3: GET archivo (descarga directa)
    S3-->>Other: ✅ Archivo listo

    Note over API, S3: 🔐 SEGURIDAD IMPLEMENTADA
    Note over API, S3: • Credenciales AWS solo en backend
    Note over API, S3: • Tokens de compartición en DB
    Note over API, S3: • URLs con expiración múltiple
    Note over API, S3: • El archivo nunca viaja por tu API     
```

---

## Decisiones de diseño

**¿Por qué presigned URLs?** El archivo va directo del cliente a S3, sin saturar la API. La API sólo mueve metadatos — puede escalar independientemente del tamaño de los archivos.

**¿Por qué JSON en el endpoint de descarga y no un 302?** El frontend usa `fetch` para verificar el status antes de navegar. Con `redirect: manual`, todos los 302 devuelven status `0` (opaque) y no se pueden distinguir de errores reales.

**¿Por qué cachear la URL de S3 en localStorage?** Las URLs de S3 expiran en 10 min. Cachear 9 min evita que un F5 consuma una descarga adicional del límite de 10.
