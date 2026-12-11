import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import usePolling from "./usePolling";

// Placas sem Wi-Fi (Bluetooth via maquininha PAX): GET /confrapag/ble/status.
/** Mapa maquina_id -> situacao do Bluetooth, atualizado a cada 20 s. */
export default function useBluetoothStatus(clienteId, enabled = true) {
  const [porMaquina, setPorMaquina] = useState({});

  const carregar = useCallback(async () => {
    if (!enabled) return;
    try {
      const params = clienteId ? `?cliente_id=${encodeURIComponent(clienteId)}` : "";
      const { data } = await api.get(`/confrapag/ble/status${params}`);
      setPorMaquina(Object.fromEntries((data || []).map((item) => [item.maquina_id, item])));
    } catch {
      // Sem a rota (backend antigo) ou sem permissao: segue mostrando o Wi-Fi.
      setPorMaquina({});
    }
  }, [clienteId, enabled]);

  useEffect(() => {
    const timer = window.setTimeout(carregar, 0);
    return () => window.clearTimeout(timer);
  }, [carregar]);
  usePolling(carregar, 20000, enabled);

  return porMaquina;
}
