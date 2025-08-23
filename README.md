# Culinary Canvas

Esta es una aplicación para generar recetas personalizadas utilizando inteligencia artificial. Los usuarios pueden ingresar una lista de ingredientes y la aplicación generará una receta creativa y deliciosa.

## Características

- **Generación de recetas con IA:** Utiliza Genkit para generar recetas a partir de una lista de ingredientes.
- **Autenticación de usuarios:** Los usuarios pueden iniciar sesión utilizando su número de teléfono con la autenticación de Firebase.
- **Interfaz de usuario moderna:** Construida con Next.js y Tailwind CSS para una experiencia de usuario fluida y atractiva.

## Estructura del Proyecto

El proyecto está estructurado de la siguiente manera:

- **`src/app`**: Contiene las páginas principales de la aplicación, como la página de inicio y el diseño principal.
- **`src/components`**: Contiene componentes de React reutilizables, como tarjetas de recetas, modales de autenticación y elementos de la interfaz de usuario.
- **`src/lib`**: Contiene funciones de utilidad y datos, como la lista de códigos de país.
- **`src/ai`**: Contiene el código relacionado con la inteligencia artificial, incluidos los flujos de Genkit para generar recetas.
- **`src/hooks`**: Contiene hooks de React personalizados para manejar la lógica de la aplicación, como el manejo de la autenticación y el estado de la interfaz de usuario.

## Cómo Empezar

Sigue estos pasos para clonar el repositorio y ejecutar la aplicación localmente:

### 1. Clonar el repositorio

```bash
git clone https://github.com/tucodigofuente/culinary-canvas.git
cd culinary-canvas
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto y agrega las siguientes variables de entorno:

```
NEXT_PUBLIC_FIREBASE_API_KEY="tu_api_key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="tu_auth_domain"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="tu_project_id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="tu_storage_bucket"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="tu_messaging_sender_id"
NEXT_PUBLIC_FIREBASE_APP_ID="tu_app_id"
```

### 4. Ejecutar la aplicación

```bash
npm run dev
```

Ahora puedes abrir [http://localhost:3000](http://localhost:3000) en tu navegador para ver la aplicación.
