import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err, user, info) {
    if (err || !user) {
      console.log('JwtAuthGuard Failed!');
      console.log('Error:', err);
      console.log('Info:', info); // Specific failure reason (e.g. "invalid signature")
      throw err || new UnauthorizedException();
    }
    return user;
  }
}
