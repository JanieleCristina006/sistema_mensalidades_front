import { toast } from "react-toastify";

import { isGuestUser } from "./authToken";

export const READ_ONLY_VISITOR_MESSAGE =
  "Modo visitante: acesso somente leitura. Você pode visualizar, mas não alterar dados.";

export const ensureCanMutate = () => {
  if (!isGuestUser()) {
    return true;
  }

  toast.info(READ_ONLY_VISITOR_MESSAGE);
  return false;
};
