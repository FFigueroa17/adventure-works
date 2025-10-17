import type { Request, Response, NextFunction } from "express";

import { tokenHeaderSchema } from "../schemas/auth.schema.ts";
import { AuthError, verifyToken, getUserRole } from "../services/auth.service.ts";

/**
 * Middleware para verificar la autenticación JWT
 */
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  try {
    // Verificar que el header Authorization esté presente
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      res.status(401).json({
        success: false,
        message: "Token de autorización requerido",
        data: null,
      });
      return;
    }

    // Validar formato del header
    const validation = tokenHeaderSchema.safeParse({ authorization: authHeader });
    
    if (!validation.success) {
      res.status(401).json({
        success: false,
        message: "Formato de token inválido. Debe ser 'Bearer <token>'",
        data: null,
      });
      return;
    }

    // Extraer el token
    const token = authHeader.replace("Bearer ", "");

    // Verificar el token
    const payload = verifyToken(token);

    // Agregar información del usuario al request para uso posterior
    (req as any).user = {
      id: payload.userId,
      email: payload.email,
    };

    next();
  } catch (error) {
    if (error instanceof AuthError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
        data: null,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Error interno del servidor",
      data: null,
    });
  }
}

/**
 * Middleware opcional para verificar autenticación (no falla si no hay token)
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      next();
      return;
    }

    const validation = tokenHeaderSchema.safeParse({ authorization: authHeader });
    
    if (!validation.success) {
      next();
      return;
    }

    const token = authHeader.replace("Bearer ", "");
    const payload = verifyToken(token);

    (req as any).user = {
      id: payload.userId,
      email: payload.email,
    };

    next();
  } catch (error) {
    // En caso de error, continuar sin autenticación
    next();
  }
}

/**
 * Middleware para verificar autorización basada en roles
 * @param allowedRoles - Array de roles permitidos
 * @param restrictedRoutes - Array de rutas restringidas para ciertos roles
 */
export function authorize(allowedRoles: string[] = [], restrictedRoutes: string[] = []) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Verificar que el usuario esté autenticado
      if (!(req as any).user) {
        res.status(401).json({
          success: false,
          message: "Token de autorización requerido",
          data: null,
        });
        return;
      }

      const userId = (req as any).user.id;
      const userRole = await getUserRole(userId);

      // Si no tiene rol, denegar acceso
      if (!userRole) {
        res.status(403).json({
          success: false,
          message: "Usuario sin rol asignado",
          data: null,
        });
        return;
      }

      // Verificar si el rol está en la lista de roles permitidos
      if (allowedRoles.length > 0 && !allowedRoles.includes(userRole.name)) {
        res.status(403).json({
          success: false,
          message: "No tienes permisos para acceder a este recurso",
          data: null,
        });
        return;
      }

      // Verificar rutas restringidas para ciertos roles
      if (restrictedRoutes.length > 0) {
        const currentPath = req.path;
        const isRestrictedRoute = restrictedRoutes.some(route => 
          currentPath.startsWith(route)
        );

        if (isRestrictedRoute && !allowedRoles.includes(userRole.name)) {
          res.status(403).json({
            success: false,
            message: "No tienes permisos para acceder a este recurso",
            data: null,
          });
          return;
        }
      }

      // Agregar información del rol al request
      (req as any).user.role = userRole.name;
      next();
    } catch (error) {
      if (error instanceof AuthError) {
        res.status(error.status).json({
          success: false,
          message: error.message,
          data: null,
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: "Error interno del servidor",
        data: null,
      });
    }
  };
}

/**
 * Middleware para permitir acceso solo a usuarios con rol ADMIN
 */
export function requireAdmin() {
  return authorize(["ADMIN"]);
}

/**
 * Middleware para permitir acceso a usuarios con rol ADMIN o VENDEDOR
 * pero restringir ciertas rutas solo para ADMIN
 */
export function requireAdminOrVendor(restrictedRoutes: string[] = []) {
  return authorize(["ADMIN", "VENDEDOR"], restrictedRoutes);
}
