import { useUser } from "@clerk/nextjs";

export function useAppUser() {
  return useUser();
}

export { useUser };

