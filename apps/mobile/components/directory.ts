import { useQuery } from "@tanstack/react-query";
import { getDirectory } from "@utsavly/shared";
import sample from "../../api/app/catalog.json";
const base =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
export function useDirectory() {
  const result = useQuery({
    queryKey: ["directory", base],
    queryFn: ({ signal }) => getDirectory(base, signal),
    retry: false,
  });
  return result.data ?? sample;
}
