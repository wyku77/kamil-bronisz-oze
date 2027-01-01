/**
 * Dane, które klient już podał i które do mnie dotarły. Jeden formularz przekazuje je drugiemu, żeby nie pytać
 * dwa razy o to samo. Tylko w pamięci strony: po zamknięciu albo odświeżeniu znikają.
 */
export type KnownContact = { name: string; phone: string; email?: string; timeframe?: string }
