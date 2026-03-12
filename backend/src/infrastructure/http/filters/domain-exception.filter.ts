import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import {
  DomainException,
  InsufficientBalanceException,
  InvalidSignatureException,
  InvalidBlockException,
  InvalidChainException,
} from '../../../domain/exceptions';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;

    if (
      exception instanceof InsufficientBalanceException ||
      exception instanceof InvalidSignatureException
    ) {
      statusCode = HttpStatus.BAD_REQUEST;
    } else if (
      exception instanceof InvalidBlockException ||
      exception instanceof InvalidChainException
    ) {
      statusCode = HttpStatus.UNPROCESSABLE_ENTITY;
    }

    response.status(statusCode).json({
      statusCode,
      message: exception.message,
      error: exception.name,
    });
  }
}
