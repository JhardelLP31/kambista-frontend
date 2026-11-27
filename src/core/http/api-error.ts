import axios from "axios";


export interface ApiErrorPayload {
    statusCode?: number;
    error?: string;
    message?: string | string[];
    path?: string;
    timestamp?: string;
}

interface ApiErrorOptions {
    message: string;
    statusCode: number;
    code: string;
    details?: string[];
}

export class ApiError extends Error {
    public readonly statusCode: number;
    public readonly code: string;
    public readonly details: string[];

    constructor(options: ApiErrorOptions) {
        super(options.message);
        this.name = 'ApiError';
        this.statusCode = options.statusCode;
        this.code = options.code;
        this.details = options.details ?? [];
    }
}

function extractDetails(rawMessage: unknown): string[] {
    if (Array.isArray(rawMessage)) {
        return rawMessage
            .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
            .map((item) => item.trim());
    }

    if (typeof rawMessage === 'string' && rawMessage.trim().length > 0) {
        return [rawMessage.trim()];
    }

    return [];
}

export function normalizeApiError(error: unknown): ApiError {
    if (error instanceof ApiError) {
        return error;
    }

    if (axios.isAxiosError<ApiErrorPayload>(error)) {
        if (!error.response) {
            return new ApiError({
                message: 'No se pudo conectar con el servidor. Verifica que el backend esté activo.',
                statusCode: 0,
                code: 'NETWORK_ERROR',
            });
        }

        const { status, data } = error.response;
        const details = extractDetails(data?.message);

        let message = 'Ocurrió un error inesperado al procesar la solicitud.';
        if (status === 429) {
            message = 'Demasiados intentos. Espera un momento antes de volver a intentar.';
        } else if (details.length > 0) {
            message = details.join(', ');
        }

        return new ApiError({
            message,
            statusCode: status,
            code: typeof data?.error === 'string' && data.error.trim() ? data.error : 'HTTP_ERROR',
            details,
        });
    }

    if (error instanceof Error) {
        return new ApiError({
            message: error.message || 'Ocurrió un error inesperado.',
            statusCode: 0,
            code: 'UNKNOWN_ERROR',
        });
    }

    return new ApiError({
        message: 'Ocurrió un error inesperado.',
        statusCode: 0,
        code: 'UNKNOWN_ERROR',
    });
}