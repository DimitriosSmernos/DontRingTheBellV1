# UI Upgrade Notes

This version removes the `VercelV0Chat` demo component from the landing page and replaces it with a centered premium fitness hero.

## Added / used

- `framer-motion` for landing animations.
- `lucide-react` for icons.
- Tailwind v4 setup remains available.
- `components/ui/textarea.tsx` remains as a reusable shadcn-style primitive.
- Global premium styling is centralized in `styles/styles.css`.

## Design system

All main pages now share the same visual language:

- dark cinematic background
- glassmorphism cards
- green/blue premium accent gradients
- rounded tables and forms
- responsive navbar
- polished buttons, inputs, selects and swiper controls

## Pages covered

- `/`
- `/login`
- `/register`
- `/dashboard`
- `/programme`
- `/admin`
- `/settime`
- `/upload-programme`
- `/allreports`
- `/view-programme`
