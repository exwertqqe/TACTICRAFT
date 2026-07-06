import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log(`[Request] ${req.method} ${req.originalUrl}`);
    console.log('[Headers]', JSON.stringify(req.headers));
    
    // Log response status when finished
    res.on('finish', () => {
      console.log(`[Response] ${req.method} ${req.originalUrl} -> ${res.statusCode}`);
    });

    next();
  }
}
