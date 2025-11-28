import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Headers,
  UnauthorizedException,
  ForbiddenException,
  UseGuards,
  Request,
  Put,
  Req,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';



import { AuthService } from './auth.service';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';






@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  private generateJwt(payload: object): string {
    const secret = process.env.JWT_SECRET || 'secretKey';
    return jwt.sign(payload, secret, { expiresIn: '1h' });
  }

  @Post('signup')
  async signup(@Body() body) {
    const { name, email, password, role } = body;
    return this.authService.signup(name, email, password, role);
  }

  @Post('login')
  async login(@Body() body) {
    const { email, password } = body;
    return this.authService.login(email, password);
  }

  private verifyAuthAndGetPayload(authHeader: string): { id?: string; sub?: string; role?: string; [key: string]: any } {
    if (!authHeader) throw new UnauthorizedException('Missing Authorization header');
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') throw new UnauthorizedException('Invalid Authorization header');
    const token = parts[1];
    try {
      const secret = process.env.JWT_SECRET || 'secretKey';
      return jwt.verify(token, secret) as { id?: string; sub?: string; role?: string; [key: string]: any };
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  @Get('users')
  async getAllUsers(@Headers('authorization') auth: string) {
    const payload = this.verifyAuthAndGetPayload(auth);
    if (payload.role !== 'admin')
      throw new ForbiddenException('Admin role required');
    return this.authService.getAllUsers();
  }


  @Delete('delete/:id')
  async deleteUser(
    @Param('id') id: string,
    @Headers('authorization') auth: string,
  ) {
    const payload = this.verifyAuthAndGetPayload(auth);
    if (payload.role !== 'admin')
      throw new ForbiddenException('Admin role required');
    return this.authService.deleteUser(id);
  }



  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  async getProfile(@Request() req) {
    const user = await this.authService.findById(req.user.sub);
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
    };
  }

  @Put('update-profile')
  @UseGuards(AuthGuard('jwt'))
  @UseInterceptors(
    FileInterceptor('profileImage', {
      storage: diskStorage({
        destination: './uploads/profile',
        filename: (req, file, cb) => {
          const ext = path.extname(file.originalname);
          cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
        },
      }),
    }),
  )
  
  async updateProfile(
    @Req() req,
    @Body() body,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ token: string; profileImage?: string }> {
    const profileImage = file ? `/uploads/profile/${file.filename}` : undefined;
    const { name, email, password } = body;
    const userId = req.user.sub;

    const { user, token } = await this.authService.updateProfile(userId, {
      name,
      email,
      ...(password && { password: await this.hashPassword(password) }),
      ...(file && { profileImage }),
    });

    return { token, profileImage: user.profileImage };
  }

  @Post('change-password')
  async changePassword(@Body() body, @Headers('authorization') authHeader: string) {
    const payload = this.verifyAuthAndGetPayload(authHeader);
    const userId = payload.id || payload.sub;
    // ensure userId is present (narrow type so TS accepts passing to service)
    if (!userId) throw new UnauthorizedException('Invalid token payload');

    const { currentPassword, newPassword } = body;
    if (!currentPassword || !newPassword) {
      throw new UnauthorizedException('Current and new passwords are required');
    }
    return this.authService.changePassword(userId, currentPassword, newPassword);
  }


  
  @Post('create-user')
  async createUser(@Body() body, @Headers('authorization') authHeader: string) {
    // optional: verify admin from header using existing helper
    const payload = this.verifyAuthAndGetPayload(authHeader);
    if (payload.role !== 'admin') throw new ForbiddenException('Admin role required');
    const { name, email } = body;
    // delegate to service which will auto-generate password and create the user
    return this.authService.createUser(name, email);
  }

  @Post('register-admin')
  async registerAdmin(@Body() body, @Headers('authorization') authHeader: string) {
    // require caller to be an admin
    const payload = this.verifyAuthAndGetPayload(authHeader);
    if (payload.role !== 'admin') throw new ForbiddenException('Admin role required');

    const { name, email, password } = body;
    // reuse signup flow and force role = 'admin'
    return this.authService.signup(name, email, password, 'admin');
  }
}
