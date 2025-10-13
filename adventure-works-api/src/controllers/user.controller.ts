import type { Request, Response } from "express";

import type {
  ChangePasswordInput,
  CreateUserInput,
  UpdateUserInput,
  UserLoginInput,
  UserParams,
  UserQueryParams,
} from "../schemas/user.schema.ts";

import {
  AuthenticationError,
  changeUserPassword,
  createUser,
  deleteUser,
  getAllUsers,
  getUserById,
  loginUser,
  updateUser,
  UserError,
} from "../services/user.service.ts";

/**
 * Controlador para autenticar un usuario
 */
export async function login(req: Request, res: Response) {
  const credentials = req.body as UserLoginInput;

  try {
    const result = await loginUser(credentials);

    res.status(200).json({
      success: true,
      message: "Usuario autenticado exitosamente",
      data: result,
    });
  }
  catch (error) {
    if (error instanceof AuthenticationError) {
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
 * Controlador para crear un nuevo usuario
 */
export async function createUserController(req: Request, res: Response) {
  const data = req.body as CreateUserInput;

  try {
    const user = await createUser(data);

    res.status(201).json({
      success: true,
      message: "Usuario creado exitosamente",
      data: user,
    });
  }
  catch (error) {
    if (error instanceof UserError) {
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
 * Controlador para obtener todos los usuarios con paginación
 */
export async function getAllUsersController(req: Request, res: Response) {
  const query = req.query as unknown as UserQueryParams;

  try {
    const result = await getAllUsers(query);

    res.status(200).json({
      success: true,
      message: "Usuarios obtenidos exitosamente",
      data: result.data,
      pagination: result.pagination,
    });
  }
  catch (error) {
    if (error instanceof UserError) {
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
 * Controlador para obtener un usuario por ID
 */
export async function getUserByIdController(req: Request, res: Response) {
  const { id } = req.params as UserParams;

  try {
    const user = await getUserById(id);

    res.status(200).json({
      success: true,
      message: "Usuario obtenido exitosamente",
      data: user,
    });
  }
  catch (error) {
    if (error instanceof UserError) {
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
 * Controlador para actualizar un usuario
 */
export async function updateUserController(req: Request, res: Response) {
  const { id } = req.params as UserParams;
  const data = req.body as UpdateUserInput;

  try {
    const user = await updateUser(id, data);

    res.status(200).json({
      success: true,
      message: "Usuario actualizado exitosamente",
      data: user,
    });
  }
  catch (error) {
    if (error instanceof UserError) {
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
 * Controlador para cambiar la contraseña de un usuario
 */
export async function changePasswordController(req: Request, res: Response) {
  const { id } = req.params as UserParams;
  const data = req.body as ChangePasswordInput;

  try {
    await changeUserPassword(id, data);

    res.status(200).json({
      success: true,
      message: "Contraseña cambiada exitosamente",
      data: null,
    });
  }
  catch (error) {
    if (error instanceof UserError) {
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
 * Controlador para eliminar un usuario
 */
export async function deleteUserController(req: Request, res: Response) {
  const { id } = req.params as UserParams;

  try {
    await deleteUser(id);

    res.status(200).json({
      success: true,
      message: "Usuario eliminado exitosamente",
      data: null,
    });
  }
  catch (error) {
    if (error instanceof UserError) {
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
