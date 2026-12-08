import { parseInvitation } from "./parseInvitation";
import { getAuthenticatedAuth, postAuthenticatedAuth } from "./postAuthenticatedAuth";

export function listAccounts() {
  return getAuthenticatedAuth("accounts", 200);
}

// proof = { password, code }: reautenticación exigida por el backend.
export function deactivateAccount(id, proof) {
  return postAuthenticatedAuth("accounts/deactivate", { id, ...proof }, 200);
}

export function changeAccountRole(id, role, proof) {
  return postAuthenticatedAuth("accounts/role", { id, role, ...proof }, 200);
}

export async function reactivateAccount(id, proof) {
  return parseInvitation(
    await postAuthenticatedAuth("accounts/reactivate", { id, ...proof }, 200),
  );
}
