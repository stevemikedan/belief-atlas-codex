import { eq } from "drizzle-orm";
import { createDb } from "../db/client";
import { loadEnvironment } from "../db/env";
import { profiles as profilesTable, systemMemberships, users as usersTable } from "../db/schema";
import type {
  LoginInput,
  RegisterInput,
  UpdatePrivacyInput,
  UpdateProfileInput,
} from "../src/lib/validation";
import type {
  AuthService,
  AuthUserRecord,
  MeRecord,
  ProfileRecord,
  PublicProfileRecord,
  SessionRecord,
} from "./auth-types";

const mockUsers: AuthUserRecord[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    email: "admin@beliefatlas.local",
    password: "development-only",
    platformRole: "admin",
  },
];

const mockProfiles: ProfileRecord[] = [
  {
    userId: "00000000-0000-4000-8000-000000000001",
    handle: "atlasadmin",
    displayName: "Belief Atlas Admin",
    bio: null,
    allowGeoAffinity: false,
    geoPrecision: "region",
  },
];

const sessionStore = new Map<string, SessionRecord>();
const mockMembershipStore = new Map<string, { systemId: string; role: string }[]>();

export function createAuthService(): AuthService {
  loadEnvironment();

  if (!process.env.DATABASE_URL) {
    return createMockAuthService();
  }

  return createDatabaseAuthService();
}

function createMockAuthService() {
  return {
    async register(input: RegisterInput) {
      if (mockUsers.some((user) => user.email === input.email)) {
        throw new Error("An account with that email already exists.");
      }

      if (mockProfiles.some((profile) => profile.handle === input.handle)) {
        throw new Error("That handle is already taken.");
      }

      const userId = crypto.randomUUID();
      const user: AuthUserRecord = {
        id: userId,
        email: input.email,
        password: input.password,
        platformRole: "user",
      };
      const profile: ProfileRecord = {
        userId,
        handle: input.handle,
        displayName: input.displayName,
        bio: null,
        allowGeoAffinity: false,
        geoPrecision: "region",
      };

      mockUsers.push(user);
      mockProfiles.push(profile);

      const token = createSession(userId);

      return {
        token,
        user: { id: user.id, email: user.email },
        profile: { handle: profile.handle, displayName: profile.displayName },
      };
    },
    async login(input: LoginInput) {
      const user = mockUsers.find(
        (candidate) => candidate.email === input.email && candidate.password === input.password,
      );

      if (!user) {
        throw new Error("Invalid email or password.");
      }

      const token = createSession(user.id);

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
        },
      };
    },
    async logout(token: string | null) {
      if (token) {
        sessionStore.delete(token);
      }

      return { ok: true as const };
    },
    async getMe(token: string | null): Promise<MeRecord | null> {
      const session = token ? sessionStore.get(token) : undefined;
      if (!session) {
        return null;
      }

      const user = mockUsers.find((candidate) => candidate.id === session.userId);
      const profile = mockProfiles.find((candidate) => candidate.userId === session.userId);

      if (!user || !profile) {
        return null;
      }

      return {
        user: {
          id: user.id,
          email: user.email,
          platformRole: user.platformRole,
        },
        profile: {
          handle: profile.handle,
          displayName: profile.displayName,
          bio: profile.bio,
          allowGeoAffinity: profile.allowGeoAffinity,
          geoPrecision: profile.geoPrecision,
        },
        memberships: mockMembershipStore.get(session.userId) ?? [],
      };
    },
    async requireUser(token: string | null) {
      const user = await this.getMe(token);
      if (!user) {
        throw new Error("You are not logged in.");
      }
      return user;
    },
    async addMembership(userId: string, systemId: string, role: string) {
      const current = mockMembershipStore.get(userId) ?? [];
      if (!current.some((membership) => membership.systemId === systemId && membership.role === role)) {
        current.push({ systemId, role });
        mockMembershipStore.set(userId, current);
      }
    },
    async updateProfile(userId: string, input: UpdateProfileInput) {
      const duplicate = mockProfiles.find(
        (profile) => profile.handle === input.handle && profile.userId !== userId,
      );
      if (duplicate) {
        throw new Error("That handle is already taken.");
      }

      const profile = mockProfiles.find((candidate) => candidate.userId === userId);
      if (!profile) {
        throw new Error("Profile not found.");
      }

      profile.handle = input.handle;
      profile.displayName = input.displayName;
      profile.bio = input.bio || null;

      return {
        handle: profile.handle,
        displayName: profile.displayName,
        bio: profile.bio,
        allowGeoAffinity: profile.allowGeoAffinity,
        geoPrecision: profile.geoPrecision,
      };
    },
    async updatePrivacy(userId: string, input: UpdatePrivacyInput) {
      const profile = mockProfiles.find((candidate) => candidate.userId === userId);
      if (!profile) {
        throw new Error("Profile not found.");
      }

      profile.allowGeoAffinity = input.allowGeoAffinity;
      profile.geoPrecision = input.geoPrecision;

      return {
        handle: profile.handle,
        displayName: profile.displayName,
        bio: profile.bio,
        allowGeoAffinity: profile.allowGeoAffinity,
        geoPrecision: profile.geoPrecision,
      };
    },
    async getProfileByHandle(handle: string): Promise<PublicProfileRecord | null> {
      const profile = mockProfiles.find((candidate) => candidate.handle === handle);
      if (!profile) {
        return null;
      }

      return {
        handle: profile.handle,
        displayName: profile.displayName,
        bio: profile.bio,
        memberships: mockMembershipStore.get(profile.userId) ?? [],
      };
    },
  };
}

function createDatabaseAuthService() {
  const db = createDb();

  return {
    async register(input: RegisterInput) {
      const [existingEmail, existingHandle] = await Promise.all([
        db.query.users.findFirst({ where: eq(usersTable.email, input.email) }),
        db.query.profiles.findFirst({ where: eq(profilesTable.handle, input.handle) }),
      ]);

      if (existingEmail) {
        throw new Error("An account with that email already exists.");
      }

      if (existingHandle) {
        throw new Error("That handle is already taken.");
      }

      const insertedUsers = await db
        .insert(usersTable)
        .values({
          email: input.email,
          passwordHash: input.password,
          platformRole: "user",
        })
        .returning({
          id: usersTable.id,
          email: usersTable.email,
        });

      const user = insertedUsers[0];

      await db.insert(profilesTable).values({
        userId: user.id,
        handle: input.handle,
        displayName: input.displayName,
      });

      const token = createSession(user.id);

      return {
        token,
        user,
        profile: {
          handle: input.handle,
          displayName: input.displayName,
        },
      };
    },
    async login(input: LoginInput) {
      const user = await db.query.users.findFirst({
        where: eq(usersTable.email, input.email),
      });

      if (!user || user.passwordHash !== input.password) {
        throw new Error("Invalid email or password.");
      }

      const token = createSession(user.id);

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
        },
      };
    },
    async logout(token: string | null) {
      if (token) {
        sessionStore.delete(token);
      }

      return { ok: true as const };
    },
    async getMe(token: string | null): Promise<MeRecord | null> {
      const session = token ? sessionStore.get(token) : undefined;
      if (!session) {
        return null;
      }

      const [user, profile, memberships] = await Promise.all([
        db.query.users.findFirst({ where: eq(usersTable.id, session.userId) }),
        db.query.profiles.findFirst({ where: eq(profilesTable.userId, session.userId) }),
        db
          .select({
            systemId: systemMemberships.systemId,
            role: systemMemberships.role,
          })
          .from(systemMemberships)
          .where(eq(systemMemberships.userId, session.userId)),
      ]);

      if (!user || !profile) {
        return null;
      }

      return {
        user: {
          id: user.id,
          email: user.email,
          platformRole: user.platformRole,
        },
        profile: {
          handle: profile.handle,
          displayName: profile.displayName,
          bio: profile.bio,
          allowGeoAffinity: profile.allowGeoAffinity,
          geoPrecision: profile.geoPrecision,
        },
        memberships: memberships.map((membership) => ({
          systemId: membership.systemId,
          role: membership.role,
        })),
      };
    },
    async requireUser(token: string | null) {
      const user = await this.getMe(token);
      if (!user) {
        throw new Error("You are not logged in.");
      }
      return user;
    },
    async addMembership(userId: string, systemId: string, role: string) {
      await db
        .insert(systemMemberships)
        .values({
          userId,
          systemId,
          role: role as "member" | "contributor" | "editor" | "moderator" | "steward",
        })
        .onConflictDoNothing();
    },
    async updateProfile(userId: string, input: UpdateProfileInput) {
      const duplicate = await db.query.profiles.findFirst({
        where: eq(profilesTable.handle, input.handle),
      });

      if (duplicate && duplicate.userId !== userId) {
        throw new Error("That handle is already taken.");
      }

      const updated = await db
        .update(profilesTable)
        .set({
          handle: input.handle,
          displayName: input.displayName,
          bio: input.bio || null,
          updatedAt: new Date(),
        })
        .where(eq(profilesTable.userId, userId))
        .returning({
          handle: profilesTable.handle,
          displayName: profilesTable.displayName,
          bio: profilesTable.bio,
          allowGeoAffinity: profilesTable.allowGeoAffinity,
          geoPrecision: profilesTable.geoPrecision,
        });

      if (!updated[0]) {
        throw new Error("Profile not found.");
      }

      return updated[0];
    },
    async updatePrivacy(userId: string, input: UpdatePrivacyInput) {
      const updated = await db
        .update(profilesTable)
        .set({
          allowGeoAffinity: input.allowGeoAffinity,
          geoPrecision: input.geoPrecision,
          updatedAt: new Date(),
        })
        .where(eq(profilesTable.userId, userId))
        .returning({
          handle: profilesTable.handle,
          displayName: profilesTable.displayName,
          bio: profilesTable.bio,
          allowGeoAffinity: profilesTable.allowGeoAffinity,
          geoPrecision: profilesTable.geoPrecision,
        });

      if (!updated[0]) {
        throw new Error("Profile not found.");
      }

      return updated[0];
    },
    async getProfileByHandle(handle: string): Promise<PublicProfileRecord | null> {
      const profile = await db.query.profiles.findFirst({
        where: eq(profilesTable.handle, handle),
      });

      if (!profile) {
        return null;
      }

      const memberships = await db
        .select({
          systemId: systemMemberships.systemId,
          role: systemMemberships.role,
        })
        .from(systemMemberships)
        .where(eq(systemMemberships.userId, profile.userId));

      return {
        handle: profile.handle,
        displayName: profile.displayName,
        bio: profile.bio,
        memberships: memberships.map((membership) => ({
          systemId: membership.systemId,
          role: membership.role,
        })),
      };
    },
  };
}

function createSession(userId: string) {
  const token = crypto.randomUUID();
  sessionStore.set(token, { token, userId });
  return token;
}
