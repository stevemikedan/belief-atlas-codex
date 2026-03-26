import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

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
