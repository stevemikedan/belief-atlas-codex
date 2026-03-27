import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { clearSessionToken, setSessionToken } from "../lib/session";

export const useMe = () =>
  useQuery({
    queryKey: ["me"],
    queryFn: api.getMe,
    retry: false,
  });

export const useRegister = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.register,
    onSuccess: async (data) => {
      setSessionToken(data.token);
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
};

export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.login,
    onSuccess: async (data) => {
      setSessionToken(data.token);
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.logout,
    onSuccess: async () => {
      clearSessionToken();
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.updateProfile,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
};

export const useUpdatePrivacy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.updatePrivacy,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
};

export const useFeaturedSystems = () =>
  useQuery({
    queryKey: ["featured-systems"],
    queryFn: api.getFeaturedSystems,
  });

export const useSystems = () =>
  useQuery({
    queryKey: ["systems"],
    queryFn: api.getSystems,
  });

export const useCreateSystem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createSystem,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["systems"] }),
        queryClient.invalidateQueries({ queryKey: ["featured-systems"] }),
      ]);
    },
  });
};

export const useCreateForkSystem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createForkSystem,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["systems"] }),
        queryClient.invalidateQueries({ queryKey: ["featured-systems"] }),
        queryClient.invalidateQueries({ queryKey: ["system"] }),
      ]);
    },
  });
};

export const useFollowSystem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.followSystem,
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["system"] }),
        queryClient.invalidateQueries({ queryKey: ["systems"] }),
        queryClient.invalidateQueries({ queryKey: ["featured-systems"] }),
        queryClient.invalidateQueries({ queryKey: ["me"] }),
      ]);
    },
  });
};

export const useUnfollowSystem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.unfollowSystem,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["system"] }),
        queryClient.invalidateQueries({ queryKey: ["systems"] }),
        queryClient.invalidateQueries({ queryKey: ["featured-systems"] }),
        queryClient.invalidateQueries({ queryKey: ["me"] }),
      ]);
    },
  });
};

export const useCreatePage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createPage,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["systems"] }),
        queryClient.invalidateQueries({ queryKey: ["featured-systems"] }),
      ]);
    },
  });
};

export const useUpdatePage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.updatePage,
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["page", data.page.slug] }),
        queryClient.invalidateQueries({ queryKey: ["systems"] }),
        queryClient.invalidateQueries({ queryKey: ["featured-systems"] }),
      ]);
    },
  });
};

export const useCreateNode = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createNode,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["systems"] }),
        queryClient.invalidateQueries({ queryKey: ["featured-systems"] }),
      ]);
    },
  });
};

export const useUpdateNode = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.updateNode,
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["node", data.node.id] }),
        queryClient.invalidateQueries({ queryKey: ["systems"] }),
        queryClient.invalidateQueries({ queryKey: ["featured-systems"] }),
      ]);
    },
  });
};

export const useCreateLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createLink,
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["node", data.link.sourceNodeId] }),
        queryClient.invalidateQueries({ queryKey: ["atlas"] }),
        queryClient.invalidateQueries({ queryKey: ["system"] }),
      ]);
    },
  });
};

export const useUpdateLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.updateLink,
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["node", data.link.sourceNodeId] }),
        queryClient.invalidateQueries({ queryKey: ["atlas"] }),
        queryClient.invalidateQueries({ queryKey: ["system"] }),
      ]);
    },
  });
};

export const useDeleteLink = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sourceNodeId, linkId }: { sourceNodeId: string; linkId: string }) =>
      api.deleteLink(sourceNodeId, linkId),
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["node", data.link.sourceNodeId] }),
        queryClient.invalidateQueries({ queryKey: ["atlas"] }),
        queryClient.invalidateQueries({ queryKey: ["system"] }),
      ]);
    },
  });
};

export const useReports = () =>
  useQuery({
    queryKey: ["reports"],
    queryFn: api.getReports,
  });

export const useCreateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createReport,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
};

export const useCreateComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createComment,
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["post", data.comment.postId] }),
        queryClient.invalidateQueries({ queryKey: ["notifications"] }),
      ]);
    },
  });
};

export const useVoteOnPost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.voteOnPost,
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["post", data.postId] }),
        queryClient.invalidateQueries({ queryKey: ["communities"] }),
      ]);
    },
  });
};

export const useUpdateReportStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.updateReportStatus,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
};

export const useNotifications = (enabled = true) =>
  useQuery({
    queryKey: ["notifications"],
    queryFn: api.getNotifications,
    enabled,
  });

export const useMarkNotificationsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.markNotificationsRead,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

export const useCreatePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createPost,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["communities"] });
    },
  });
};

export const useFollowCommunity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.followCommunity,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["community"] }),
        queryClient.invalidateQueries({ queryKey: ["communities"] }),
      ]);
    },
  });
};

export const useUnfollowCommunity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.unfollowCommunity,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["community"] }),
        queryClient.invalidateQueries({ queryKey: ["communities"] }),
      ]);
    },
  });
};

export const useSystem = (slug: string) =>
  useQuery({
    queryKey: ["system", slug],
    queryFn: () => api.getSystem(slug),
  });

export const usePage = (slug: string) =>
  useQuery({
    queryKey: ["page", slug],
    queryFn: () => api.getPage(slug),
  });

export const useNode = (id: string) =>
  useQuery({
    queryKey: ["node", id],
    queryFn: () => api.getNode(id),
  });

export const useCommunities = () =>
  useQuery({
    queryKey: ["communities"],
    queryFn: api.getCommunities,
  });

export const useCommunity = (slug: string) =>
  useQuery({
    queryKey: ["community", slug],
    queryFn: () => api.getCommunity(slug),
  });

export const usePost = (id: string) =>
  useQuery({
    queryKey: ["post", id],
    queryFn: () => api.getPost(id),
  });

export const useProfile = (handle: string) =>
  useQuery({
    queryKey: ["profile", handle],
    queryFn: () => api.getProfile(handle),
  });

export const useSearch = (query: string) =>
  useQuery({
    queryKey: ["search", query],
    queryFn: () => api.search(query),
    enabled: query.trim().length > 0,
  });

export const useCompare = (left: string, right: string) =>
  useQuery({
    queryKey: ["compare", left, right],
    queryFn: () => api.compare(left, right),
    enabled: Boolean(left && right),
  });

export const useAtlas = () =>
  useQuery({
    queryKey: ["atlas"],
    queryFn: api.getAtlas,
  });
