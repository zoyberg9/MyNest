import { Injectable } from '@nestjs/common';
import { User } from './user.interfaces';

@Injectable()
export class UserRepository {
  private readonly users = new Map<string, User>();

  create(user: User): User {
    this.users.set(user.id, user);
    return user;
  }

  findById(id: string): User | undefined {
    return this.users.get(id);
  }

  findByLogin(login: string): User | undefined {
    for (const user of this.users.values()) {
      if (user.login === login) {
        return user;
      }
    }

    return undefined;
  }

  findAll(): User[] {
    return [...this.users.values()];
  }

  updatePassword(user: User, password: string): User {
    user.password = password;
    user.updatedAt = Date.now();
    return user;
  }

  delete(id: string): void {
    this.users.delete(id);
  }
}