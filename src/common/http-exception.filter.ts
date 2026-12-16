import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { randomUUID } from "node:crypto";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const body = exception instanceof HttpException ? exception.getResponse() : null;
    const message = typeof body === "string" ? body : (body && typeof body === "object" && "message" in body ? (body as {message: unknown}).message : "Внутрішня помилка сервера");
    response.status(status).json({
      statusCode: status,
      code: status === 409 ? "MEMBERSHIP_ALREADY_EXISTS" : status === 400 ? "VALIDATION_ERROR" : "REQUEST_ERROR",
      message,
      requestId: ctx.getRequest().headers["x-request-id"] ?? randomUUID()
    });
  }
}