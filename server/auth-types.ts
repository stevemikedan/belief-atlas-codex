export type SessionRecord = {
  token: string;
  userId: string;
};

export type AuthUserRecord = {
  id: string;
  email: string;
  password: string;
  platformRole: "user" | "admin";
};

export type ProfileRecord = {
  userId: string;
  handle: string;
  displayName: string;
  bio: string | null;
  allowGeoAffinity: boolean;
  geoPrecision: string;
};

export type MeRecord = {
  user: {
    id: string;
    email: string;
    platformRole: "user" | "admin";
  };
  profile: {
    handle: string;
    displayName: string;
    bio: string | null;
    allowGeoAffinity: boolean;
    geoPrecision: string;
  };
  memberships: { systemId: string; role: string }[];
};

export type RegisterResult = {
  token: string;
  user: { id: string; email: string };
  profile: { handle: string; displayName: string };
};

export type LoginResult = {
  token: string;
  user: { id: string; email: string };
};

export type PublicProfileRecord = {
  handle: string;
  displayName: string;
  bio: string | null;
  memberships: { systemId: string; role: string }[];
};

export interface AuthService {
  register(input: {
    email: string;
    password: string;
    handle: string;
    displayName: string;
  }): Promise<RegisterResult>;
  login(input: { email: string; password: string }): Promise<LoginResult>;
  logout(token: string | null): Promise<{ ok: true }>;
  getMe(token: string | null): Promise<MeRecord | null>;
  requireUser(token: string | null): Promise<MeRecord>;
  addMembership(userId: string, systemId: string, role: string): Promise<void>;
  updateProfile(userId: string, input: {
    handle: string;
    displayName: string;
    bio: string;
  }): Promise<MeRecord["profile"]>;
  updatePrivacy(userId: string, input: {
    allowGeoAffinity: boolean;
    geoPrecision: string;
  }): Promise<MeRecord["profile"]>;
  getProfileByHandle(handle: string): Promise<PublicProfileRecord | null>;
}
