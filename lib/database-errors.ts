import { Prisma } from "@prisma/client";

const DATABASE_ERROR_CODES = new Set([
  "P1000",
  "P1001",
  "P1002",
  "P1008",
  "P1017",
]);

const DATABASE_ERROR_MESSAGES = [
  "can't reach database server",
  "database server is not running",
  "connection refused",
  "connect econnrefused",
  "econnreset",
  "timed out",
  "timeout",
  "connection terminated",
  "server has closed the connection",
];

export function getDatabaseErrorMessage() {
  return "La base de données est momentanément indisponible. Vérifie que PostgreSQL est démarré, puis réessaie.";
}

function getMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "";
}

function getErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return undefined;
}

export function isDatabaseConnectionError(error: unknown): boolean {
  return isDatabaseConnectionErrorInternal(error, new Set());
}

function isDatabaseConnectionErrorInternal(
  error: unknown,
  visited: Set<unknown>,
): boolean {
  if (!error || visited.has(error)) {
    return false;
  }

  visited.add(error);

  if (
    error instanceof Prisma.PrismaClientInitializationError ||
    error instanceof Prisma.PrismaClientRustPanicError
  ) {
    return true;
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    DATABASE_ERROR_CODES.has(error.code)
  ) {
    return true;
  }

  const code = getErrorCode(error);

  if (code && DATABASE_ERROR_CODES.has(code)) {
    return true;
  }

  const message = getMessage(error).toLowerCase();

  if (DATABASE_ERROR_MESSAGES.some((pattern) => message.includes(pattern))) {
    return true;
  }

  if (typeof error === "object" && error !== null) {
    const maybeNestedError = error as {
      cause?: unknown;
      error?: unknown;
      err?: unknown;
      errors?: unknown[];
    };

    if (
      isDatabaseConnectionErrorInternal(maybeNestedError.cause, visited) ||
      isDatabaseConnectionErrorInternal(maybeNestedError.error, visited) ||
      isDatabaseConnectionErrorInternal(maybeNestedError.err, visited)
    ) {
      return true;
    }

    if (
      Array.isArray(maybeNestedError.errors) &&
      maybeNestedError.errors.some((nestedError) =>
        isDatabaseConnectionErrorInternal(nestedError, visited),
      )
    ) {
      return true;
    }
  }

  return false;
}

export function getDatabaseActionError() {
  return {
    error: getDatabaseErrorMessage(),
  };
}

export function getDatabaseMutationError() {
  return {
    success: false,
    error: getDatabaseErrorMessage(),
  };
}

export function throwDatabaseUnavailableError(error: unknown): never {
  if (isDatabaseConnectionError(error)) {
    throw new Error(getDatabaseErrorMessage());
  }

  throw error;
}
