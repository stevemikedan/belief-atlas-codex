import {
  seedBranches,
  seedComments,
  seedCommunities,
  seedFollows,
  seedMemberships,
  seedModerationActions,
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

describe("db seed data", () => {
  it("covers public profiles and branchable systems", () => {
    expect(seedProfiles.map((profile) => profile.handle)).toEqual(
      expect.arrayContaining(["atlasadmin", "anika", "jules", "mira"]),
    );
    expect(seedSystems.map((system) => system.slug)).toEqual(
      expect.arrayContaining(["alt-theism", "civic-pluralism", "alt-theism-reform"]),
    );
    expect(seedBranches).toHaveLength(1);
  });

  it("keeps relational references internally consistent", () => {
    const userIds = new Set<string>(seedUsers.map((user) => user.id));
    const systemIds = new Set<string>(seedSystems.map((system) => system.id));
    const communityIds = new Set<string>(seedCommunities.map((community) => community.id));
    const pageIds = new Set<string>(seedPages.map((page) => page.id));
    const postIds = new Set<string>(seedPosts.map((post) => post.id));

    seedProfiles.forEach((profile) => expect(userIds.has(profile.userId)).toBe(true));
    seedMemberships.forEach((membership) => {
      expect(userIds.has(membership.userId)).toBe(true);
      expect(systemIds.has(membership.systemId)).toBe(true);
    });
    seedPages.forEach((page) => expect(systemIds.has(page.systemId)).toBe(true));
    seedPosts.forEach((post) => {
      expect(communityIds.has(post.communityId)).toBe(true);
      expect(userIds.has(post.authorId)).toBe(true);
    });
    seedComments.forEach((comment) => {
      expect(postIds.has(comment.postId)).toBe(true);
      expect(userIds.has(comment.authorId)).toBe(true);
    });
    seedRevisions.forEach((revision) => {
      expect(userIds.has(revision.editorId)).toBe(true);
      if (revision.targetType === "page") {
        expect(pageIds.has(revision.targetId)).toBe(true);
      } else {
        expect(typeof revision.targetId).toBe("string");
      }
    });
  });

  it("seeds activity data for follows, moderation, and notification deep links", () => {
    expect(seedFollows.length).toBeGreaterThan(0);
    expect(seedVotes.length).toBeGreaterThan(0);
    expect(seedReports.length).toBeGreaterThan(0);
    expect(seedModerationActions.length).toBeGreaterThan(0);
    expect(seedNotifications.every((notification) => {
      const href = (notification.payload as { href?: string }).href;
      return typeof href === "string" && href.startsWith("/");
    })).toBe(true);
  });
});
