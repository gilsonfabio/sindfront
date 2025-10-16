"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/server/api";

interface userProps {
  usrId: number;
  usrNome: string;
  usrMatricula: number;
  usrMes: number;
  usrAno: number;
  usrVlrDisponivel: number;
  usrStatus: string;
  tipId: number;
  tipDescricao: string;
  tipParcelas: number;
}

const CnfLancamento = () => {
  const [password, setPassword] = useState("");
  const [vlrCompra, setVlrCompra] = useState("");
  const [qtdParcelas, setQtdParcelas] = useState("");
  const [user, setUser] = useState<userProps[]>([]);
  const [servidor, setServidor] = useState("");
  const [saldo, setSaldo] = useState("");
  const [statusUsr, setStatusUsr] = useState("");
  const [contrato, setContrato] = useState("");
  const [maxParc, setMaxParc] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

  const idCrt = searchParams.get("nroCartao");
  const cnvId = searchParams.get("convenio");

  async function handleCnfLanc(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (!idCrt) {
        alert("Cartão inválido");
        setLoading(false);
        return;
      }

      const response = await api.get(`loginUsr/${idCrt}/${password}`);
      const vlrParcela = parseFloat(vlrCompra) / parseInt(qtdParcelas);

      if (parseFloat(saldo) < vlrParcela) {
        alert(`Falha na confirmação da compra! Código 55 - Vlr: ${vlrParcela}`);
        setLoading(false);
        return;
      }

      if (statusUsr !== "A") {
        alert("Falha na confirmação da compra! Código 54");
        setLoading(false);
        return;
      }

      if (parseInt(maxParc) < parseInt(qtdParcelas)) {
        alert("Falha na confirmação da compra! Código 56");
        setLoading(false);
        return;
      }

      const data = new Date();
      const dataString = data.toISOString().split("T")[0];
      const horaString = data.toTimeString().split(" ")[0];

      const codSeguranca =
        data.getFullYear() + "" + cnvId + data.getMinutes() + data.getSeconds();

      await api.post("newcompra", {
        cmpEmissao: dataString,
        cmpHorEmissao: horaString,
        cmpConvenio: cnvId,
        cmpQtdParcela: parseInt(qtdParcelas),
        cmpVlrCompra: parseFloat(vlrCompra),
        cmpServidor: servidor,
        cmpCodSeguranca: codSeguranca,
        cmpStatus: "A",
        cmpCartao: idCrt,
      });

      alert("Compra cadastrada com sucesso!");
      router.push(`/Dashboard?id=${cnvId}`);
    } catch (err) {
      alert("Falha na confirmação da compra!");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!idCrt) return;

    api.get(`findUser/${idCrt}`).then((resp) => {
      setUser(resp.data);
      setServidor(resp.data[0].usrId);
      setSaldo(resp.data[0].usrVlrDisponivel);
      setStatusUsr(resp.data[0].usrStatus);
      setContrato(resp.data[0].tipDescricao);
    });

    if (cnvId) {
      api.get(`maxParcelas/${cnvId}`).then((res) => {
        setMaxParc(res.data[0].cnvQtdParc);
      });
    }
  }, [idCrt, cnvId]);

  return (
    <section className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-6">
      <div className="container mx-auto max-w-6xl">
        {/* GRID 2 COLUNAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* DADOS DO SERVIDOR */}
          <div className="bg-white shadow-xl rounded-2xl p-8">
            <h4 className="text-2xl font-bold text-green-600 mb-6 border-b pb-2 text-center">
              Dados do Servidor(a)
            </h4>
            {user.map((row) => (
              <div key={row.usrId} className="space-y-3 text-gray-700">
                <div><span className="font-semibold">Nome:</span> {row.usrNome}</div>
                <div><span className="font-semibold">Matrícula:</span> {row.usrMatricula}</div>
                <div><span className="font-semibold">Contrato:</span> {row.tipDescricao} - {row.usrStatus}</div>
                <div><span className="font-semibold">Mês/Ano Saldo:</span> {row.usrMes} / {row.usrAno}</div>
                <div className="text-green-600 font-bold text-lg">
                  Saldo Disponível:{" "}
                  {Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(row.usrVlrDisponivel)}
                </div>
                <div><span className="font-semibold">Máximo de Parcelas:</span> {maxParc}</div>
              </div>
            ))}
          </div>

          {/* FORMULÁRIO */}
          <div className="bg-white shadow-xl rounded-2xl p-8">
            <h4 className="text-2xl font-bold text-green-600 mb-6 border-b pb-2 text-center">
              Confirmação de Venda
            </h4>
            <form onSubmit={handleCnfLanc} className="space-y-5">
              <input
                type="number"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
                placeholder="Informe Valor da Compra"
                value={vlrCompra}
                onChange={(e) => setVlrCompra(e.target.value)}
                disabled={loading}
              />

              <select
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
                value={qtdParcelas}
                onChange={(e) => setQtdParcelas(e.target.value)}
                disabled={loading}
              >
                <option value="">Selecione a qtde Parcelas</option>
                {Array.from({ length: 48 }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num === 1 ? "PARCELA ÚNICA" : `${num} X PARCELAS`}
                  </option>
                ))}
              </select>

              <input
                type="password"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
                placeholder="Informe a Senha"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                  loading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700 shadow-md"
                }`}
              >
                {loading ? "Confirmando..." : "Cadastrar"}
              </button>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
};

export default CnfLancamento;
