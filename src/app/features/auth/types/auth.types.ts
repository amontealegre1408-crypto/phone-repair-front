import {UserInterface} from '@features/user/interfaces/user.interface';

export interface LoginResponse {
  data: {
    user: UserInterface;
    token: string;
  };
  message: string;
  statusCode: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}
