import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel, IUser } from '../users/user.model';
import { env } from '../../config/env';
import { RegisterInput, LoginInput, AuthResponseData, AuthTokens } from './auth.types';
import { ConflictError, UnauthorizedError } from '../../utils/errors';

export class AuthService {
  private generateTokens(userId: string, email: string, role: string): AuthTokens {
    const accessToken = jwt.sign(
      { userId, email, role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as any }
    );
    const refreshToken = jwt.sign(
      { userId, email, role },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN as any }
    );
    return { accessToken, refreshToken };
  }

  public async register(input: RegisterInput): Promise<AuthResponseData> {
    const existing = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (existing) {
      throw new ConflictError('Email address is already registered');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(input.password, salt);

    const user = await UserModel.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role || 'user'
    });

    const tokens = this.generateTokens(user._id.toString(), user.email, user.role);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role
      },
      tokens
    };
  }

  public async login(input: LoginInput): Promise<AuthResponseData> {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const tokens = this.generateTokens(user._id.toString(), user.email, user.role);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role
      },
      tokens
    };
  }

  public async refreshTokens(refreshTokenStr: string): Promise<AuthTokens> {
    try {
      const decoded = jwt.verify(refreshTokenStr, env.JWT_REFRESH_SECRET) as {
        userId: string;
        email: string;
        role: string;
      };

      const user = await UserModel.findById(decoded.userId);
      if (!user || user.refreshToken !== refreshTokenStr) {
        throw new UnauthorizedError('Invalid refresh token');
      }

      const tokens = this.generateTokens(user._id.toString(), user.email, user.role);
      user.refreshToken = tokens.refreshToken;
      await user.save();

      return tokens;
    } catch (error) {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
  }

  public async logout(userId: string): Promise<void> {
    await UserModel.findByIdAndUpdate(userId, { $unset: { refreshToken: 1 } });
  }
}

export const authService = new AuthService();
