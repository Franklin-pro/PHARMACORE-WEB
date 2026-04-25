import 'package:flutter/material.dart';

/// Mirrors the CSS custom properties defined in the web app's `index.css`.
/// Primary brand color is HSL(142, 76%, 36%) — Tailwind's emerald/green-600.
class AppColors {
  AppColors._();

  // Brand
  static const Color primary = Color(0xFF16A34A);
  static const Color primaryDark = Color(0xFF15803D);
  static const Color primaryLight = Color(0xFF22C55E);
  static const Color primaryFg = Color(0xFFFFFFFF);

  // Neutral surfaces (light mode)
  static const Color background = Color(0xFFFFFFFF);
  static const Color foreground = Color(0xFF334155);
  static const Color card = Color(0xFFFFFFFF);
  static const Color muted = Color(0xFFF1F5F9);
  static const Color mutedFg = Color(0xFF64748B);
  static const Color border = Color(0xFFE2E8F0);
  static const Color input = Color(0xFFE2E8F0);

  // Dark mode surfaces
  static const Color backgroundDark = Color(0xFF1F2937);
  static const Color foregroundDark = Color(0xFFFFFFFF);
  static const Color cardDark = Color(0xFF1F2937);
  static const Color mutedDark = Color(0xFF334155);
  static const Color mutedFgDark = Color(0xFFA1A1AA);
  static const Color borderDark = Color(0xFF334155);

  // Semantic
  static const Color success = Color(0xFF10B981);
  static const Color warning = Color(0xFFF59E0B);
  static const Color destructive = Color(0xFFEF4444);
  static const Color info = Color(0xFF3B82F6);

  // Sync states
  static const Color syncSynced = Color(0xFF10B981);
  static const Color syncPending = Color(0xFFF59E0B);
  static const Color syncFailed = Color(0xFFEF4444);
  static const Color syncOffline = Color(0xFF64748B);
}
