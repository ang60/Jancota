import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    async register(@Body() registerDto: { username: string; email: string; password: string; fullName?: string; role?: string }) {
        console.log('AuthController: Register request', {
            username: registerDto.username,
            email: registerDto.email,
            fullName: registerDto.fullName,
            role: registerDto.role
        });

        return this.authService.register(
            registerDto.username,
            registerDto.email,
            registerDto.password,
            registerDto.fullName,
            registerDto.role
        );
    }

    @Post('login')
    async login(@Body() loginDto: { username: string; password: string }) {
        console.log('AuthController: Login request', { username: loginDto.username });

        return this.authService.login(loginDto.username, loginDto.password);
    }

    @Get('users')
    async getAllUsers() {
        console.log('AuthController: Get all users request');
        return this.authService.getAllUsers();
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    async getCurrentUser(@Request() req) {
        console.log('AuthController: Get current user request', { userId: req.user._id });
        return req.user;
    }
} 