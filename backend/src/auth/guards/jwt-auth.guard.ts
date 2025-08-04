import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private authService: AuthService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = this.extractTokenFromHeader(request);

        console.log('JWT Guard: Checking request', {
            url: request.url,
            method: request.method,
            hasToken: !!token,
            token: token ? token.substring(0, 20) + '...' : 'none'
        });

        if (!token) {
            console.log('JWT Guard: No token provided');
            throw new UnauthorizedException('No token provided');
        }

        try {
            // For now, we'll use a simple token validation
            // In production, you should use proper JWT validation
            const user = await this.authService.validateToken(token);
            console.log('JWT Guard: Token validated successfully', { userId: user._id });
            request.user = user;
            return true;
        } catch (error) {
            console.log('JWT Guard: Token validation failed', { error: error.message });
            throw new UnauthorizedException('Invalid token');
        }
    }

    private extractTokenFromHeader(request: any): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
} 