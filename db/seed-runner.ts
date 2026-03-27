import type { BeliefAtlasDb } from "./client";
import {
  seedBranches,
  seedComments,
  seedCommunities,
  seedFollows,
  seedLinks,
  seedMemberships,
  seedModerationActions,
  seedNodes,
  seedNotifications,
  seedPages,
  seedPosts,
  seedProfiles,
  seedReports,
  seedRevisions,
  seedSystems,
  seedUsers,
  seedVotes,
} from "./seed-data";
import {
  branches,
  comments,
  communities,
  follows,
  links,
  moderationActions,
  nodes,
  notifications,
  pages,
  posts,
  profiles,
  reports,
  revisions,
  systemMemberships,
  systems,
  users,
  votes,
} from "./schema";

export async function seedDatabase(db: BeliefAtlasDb) {
  await db.insert(users).values(seedUsers).onConflictDoNothing();
  await db.insert(profiles).values(seedProfiles).onConflictDoNothing();
  await db.insert(systems).values(seedSystems).onConflictDoNothing();
  await db.insert(systemMemberships).values(seedMemberships).onConflictDoNothing();
  await db.insert(pages).values(seedPages).onConflictDoNothing();
  await db.insert(nodes).values(seedNodes).onConflictDoNothing();
  await db.insert(revisions).values(seedRevisions).onConflictDoNothing();
  await db.insert(links).values(seedLinks).onConflictDoNothing();
  await db.insert(communities).values(seedCommunities).onConflictDoNothing();
  await db.insert(posts).values(seedPosts).onConflictDoNothing();
  await db.insert(comments).values(seedComments).onConflictDoNothing();
  await db.insert(branches).values(seedBranches).onConflictDoNothing();
  await db.insert(follows).values(seedFollows).onConflictDoNothing();
  await db.insert(votes).values(seedVotes).onConflictDoNothing();
  await db.insert(reports).values(seedReports).onConflictDoNothing();
  await db.insert(moderationActions).values(seedModerationActions).onConflictDoNothing();
  await db.insert(notifications).values(seedNotifications).onConflictDoNothing();
}

export async function resetDatabase(db: BeliefAtlasDb) {
  await db.delete(notifications);
  await db.delete(moderationActions);
  await db.delete(reports);
  await db.delete(votes);
  await db.delete(follows);
  await db.delete(branches);
  await db.delete(comments);
  await db.delete(posts);
  await db.delete(communities);
  await db.delete(links);
  await db.delete(nodes);
  await db.delete(pages);
  await db.delete(revisions);
  await db.delete(systemMemberships);
  await db.delete(systems);
  await db.delete(profiles);
  await db.delete(users);
}
