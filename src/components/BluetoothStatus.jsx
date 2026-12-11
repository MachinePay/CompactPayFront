import { Bluetooth, BluetoothOff, BluetoothSearching } from "lucide-react";
import { brasiliaDate } from "../utils/dateTime";

// Maquinas ConfraPag com placa sem Wi-Fi (firmware CP0001_BLE_PAX): a placa fala
// por Bluetooth com a maquininha PAX, que leva tudo ao sistema pelo 4G dela.
// GET /confrapag/ble/status diz, por maquina, se a placa esta conectada a PAX,
// o sinal do Bluetooth e quem caiu (placa ou maquininha).

const SITUACOES = {
  ok: { label: "Conectada", color: "text-emerald-700", bar: "bg-emerald-500", Icon: Bluetooth },
  placa_desconectada: { label: "Placa caiu", color: "text-rose-700", bar: "bg-rose-500", Icon: BluetoothOff },
  pax_sem_contato: { label: "Maquininha sem contato", color: "text-amber-700", bar: "bg-amber-500", Icon: BluetoothOff },
  aguardando: { label: "Conectando", color: "text-slate-500", bar: "bg-slate-300", Icon: BluetoothSearching },
};

export default function BluetoothStatus({ status, compact = false }) {
  const meta = SITUACOES[status?.situacao] || SITUACOES.aguardando;
  const { Icon } = meta;
  // Number(null) = 0: sem medicao (app sem leitura do sinal) nao vira "0%".
  const temNumero = (valor) => valor !== null && valor !== undefined && Number.isFinite(Number(valor));
  const qualidade = status?.situacao === "ok" && temNumero(status?.qualidade) ? Number(status.qualidade) : null;
  const largura = qualidade !== null ? `${Math.max(qualidade, 12)}%` : status?.situacao === "ok" ? "100%" : "20%";
  const desde = status?.desde ? brasiliaDate(status.desde).format("DD/MM HH:mm") : null;

  return (
    <div className="min-w-0" title={status?.descricao || "Placa por Bluetooth via maquininha"}>
      <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold ${meta.color}`}>
        <Icon size={compact ? 14 : 16} className="shrink-0" />
        <span className="truncate">{meta.label}</span>
        {qualidade !== null ? <span className="shrink-0">{qualidade}%</span> : null}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all ${meta.bar}`} style={{ width: largura }} />
      </div>
      <div className="mt-1 text-[11px] font-semibold text-[var(--color-text-soft)]">
        {status?.situacao === "ok" && temNumero(status?.rssi)
          ? `Bluetooth via maquininha · ${status.rssi} dBm`
          : status?.situacao === "placa_desconectada" && desde
            ? `Desligada ou fora de alcance desde ${desde}`
            : status?.situacao === "pax_sem_contato"
              ? "Maquininha desligada ou sem internet"
              : "Bluetooth via maquininha"}
      </div>
    </div>
  );
}
