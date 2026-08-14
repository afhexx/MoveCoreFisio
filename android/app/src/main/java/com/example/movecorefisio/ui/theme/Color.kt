package com.example.movecorefisio.ui.theme

import androidx.compose.ui.graphics.Color

// ============================================================
// MoveCoreFisio Light Theme — Aligned with Web (Teal / Mint)
// ============================================================

// Surface hierarchy (Light Mint)
val Surface = Color(0xFFF4FBF8)       // Main app background — mint suave
val SurfaceDim = Color(0xFFEDF5F1)
val SurfaceBright = Color(0xFFFFFFFF)
val SurfaceContainerLowest = Color(0xFFFFFFFF)
val SurfaceContainerLow = Color(0xFFFAFDFB)
val SurfaceContainer = Color(0xFFFFFFFF)        // Cards — blanco puro
val SurfaceContainerHigh = Color(0xFFF8FAFC)    // Elevated surfaces — slate-50
val SurfaceContainerHighest = Color(0xFFF1F5F9) // slate-100
val SurfaceVariant = Color(0xFFF1F5F9)
// Alias for direct references in screens
val SurfaceColor = Surface

// Primary — Teal 500 (#14B8A6)
val Primary = Color(0xFF14B8A6)
val PrimaryContainer = Color(0xFF14B8A6)
val OnPrimary = Color(0xFFFFFFFF)
val OnPrimaryContainer = Color(0xFFFFFFFF)
val InversePrimary = Color(0xFF0D9488)

// Secondary — Teal 600 (#0D9488)
val Secondary = Color(0xFF0D9488)
val SecondaryContainer = Color(0xFFF0FDFA) // teal-50
val OnSecondary = Color(0xFFFFFFFF)
val OnSecondaryContainer = Color(0xFF0D9488)

// Tertiary — Emerald 500
val Tertiary = Color(0xFF10B981)
val TertiaryContainer = Color(0xFFECFDF5) // emerald-50
val OnTertiary = Color(0xFFFFFFFF)
val OnTertiaryContainer = Color(0xFF065F46) // emerald-800

// Text
val TextPrimary = Color(0xFF1E293B)   // slate-800
val TextSecondary = Color(0xFF64748B) // slate-500
val OnSurface = Color(0xFF1E293B)
val OnSurfaceVariant = Color(0xFF475569) // slate-600

// Outline
val Outline = Color(0xFFCBD5E1)       // slate-300
val OutlineVariant = Color(0xFFE2E8F0) // slate-200

// Semantic
val Success = Color(0xFF10B981)       // emerald-500
val Warning = Color(0xFFF59E0B)       // amber-500
val Danger = Color(0xFFF43F5E)        // rose-500
val Error = Color(0xFFF43F5E)
val ErrorContainer = Color(0xFFFFF1F2) // rose-50
val OnError = Color(0xFFFFFFFF)
val OnErrorContainer = Color(0xFFBE123C) // rose-700

// Semantic Tints (light backgrounds for badges)
val Teal50 = Color(0xFFF0FDFA)
val Rose50 = Color(0xFFFFF1F2)
val Sky50 = Color(0xFFF0F9FF)
val Amber50 = Color(0xFFFFFBEB)
val Emerald50 = Color(0xFFECFDF5)

// Semantic Text (dark foregrounds for badges)
val Teal700 = Color(0xFF0F766E)
val Rose700 = Color(0xFFBE123C)
val Sky600 = Color(0xFF0284C7)
val Amber700 = Color(0xFFB45309)

// Glass (Light Glassmorphism with Teal Accent Borders)
val GlassFill = Color(0xE0FFFFFF)       // rgba(255,255,255,0.88)
val GlassStroke = Color(0xFF14B8A6).copy(alpha = 0.40f)     // Distinct Teal 500 outline stroke for high contrast

// Inverse
val InverseSurface = Color(0xFF1E293B)
val InverseOnSurface = Color(0xFFF8FAFC)
val SurfaceTint = Color(0xFF14B8A6)