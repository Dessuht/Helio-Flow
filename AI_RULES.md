# AI Assistant Rules for Blood & Bamboo

This document outlines the technical stack and guidelines for making changes to the codebase.

## Tech Stack Overview

*   **React**: The core JavaScript library for building user interfaces.
*   **TypeScript**: A superset of JavaScript that adds static typing, enhancing code quality and maintainability.
*   **Vite**: A fast build tool that provides an instant development server and optimized builds.
*   **Tailwind CSS**: A utility-first CSS framework for rapidly styling components with pre-defined classes.
*   **shadcn/ui**: A collection of reusable UI components built with Radix UI and styled with Tailwind CSS.
*   **React Router**: Used for declarative client-side routing within the application.
*   **React Query (`@tanstack/react-query`)**: For managing server state, including data fetching, caching, and synchronization.
*   **Lucide React**: A library providing a set of beautiful, customizable SVG icons.
*   **Zod & React Hook Form**: For robust form management and validation.
*   **Sonner**: A modern toast notification library for displaying ephemeral messages.
*   **Leaflet & Mapbox GL**: For interactive map displays, with Leaflet for general map functionality and Mapbox GL for base maps (requires a token).

## Library Usage Guidelines

To maintain consistency and best practices, please adhere to the following guidelines when implementing features or making changes:

*   **UI Components**: Always prioritize `shadcn/ui` components. If a specific component is not available, create a new, small, and focused custom component using Tailwind CSS.
*   **Styling**: Use Tailwind CSS exclusively for all styling. Avoid inline styles; prefer utility classes.
*   **Routing**: All client-side routing should be handled using `react-router-dom`. Keep route definitions centralized in `src/App.tsx`.
*   **Server State Management**: For any data fetching, caching, or server-side state synchronization, use `@tanstack/react-query`.
*   **Icons**: Integrate icons using the `lucide-react` library.
*   **Forms & Validation**: Implement forms using `react-hook-form` and validate inputs with `zod` schemas, integrated via `@hookform/resolvers`.
*   **Notifications**: Use `sonner` for displaying toast notifications to the user.
*   **Maps**: For interactive maps, utilize `leaflet` and `react-leaflet`. If a Mapbox token is available, `mapbox-gl` can be used for map styles.
*   **Date Handling**: For any date manipulation or formatting tasks, use `date-fns`.
*   **Utility Functions**: Leverage `clsx` and `tailwind-merge` (via the `cn` utility in `src/lib/utils.ts`) for conditionally combining Tailwind CSS classes.

## File Structure

*   **`src/pages/`**: Contains top-level views or pages of the application.
*   **`src/components/`**: Houses reusable UI components.
*   **`src/components/game/`**: Dedicated to game-specific components.
*   **`src/data/`**: Stores initial game state or static data.
*   **`src/types/`**: Defines TypeScript type interfaces and enums.
*   **`src/hooks/`**: For custom React hooks.
*   **`src/lib/`**: For general utility functions.