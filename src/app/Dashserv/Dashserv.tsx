"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import Header from "../../components/Header";
import Menubar from "../../components/Menubar";
import moment from "moment";
import api from "@/server/api";
import Footer from "@/components/Footer";

interface VendasProps {
  cmpId: number;
  cmpEmissao: string;
  cmpHorEmissao: string;
  cmpConvenio: number;
  cmpQtdParcela: number;
  cmpVlrCompra: number;
  cmpServidor: number;
  cmpCodSeguranca: string;
  cmpStatus: string;
  usrNome: string;
  cnvNomFantasia: string;
}

interface UserProps {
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

const Dashserv = () => {
  const [vendas, setVendas] = useState<VendasProps[]>([]);
  const [auxInicial, setAuxInicial] = useState("");
  const [auxFinal, setAuxFinal] = useState("");
  const [user, setUser] = useState<UserProps[]>([]);

  const router = useRouter();
  const searchParams = useSearchParams();

  const idSrv = searchParams.get("id");
  const nome = searchParams.get("name");
  const carServ = searchParams.get("cartao");

  useEffect(() => {
    if (!carServ || !idSrv) return;

    api.get(`dadServ/${carServ}`).then((resp) => setUser(resp.data));

    api
      .get(`/cmpServidor/${idSrv}`)
      .then((response) => setVendas(response.data))
      .catch(() =>
        alert("Não encontrou compras nesse período! Tente novamente.")
      );
  }, [carServ, idSrv]);

  function formatDate(date: string) {
    return (
      date.substring(6, 10) +
      "-" +
      date.substring(3, 5) +
      "-" +
      date.substring(0, 2)
    );
  }

  function handleEmissao() {
    if (!idSrv) return;
    router.push(
      `/RelEmiSer?id=${idSrv}&datIni=${formatDate(auxInicial)}&datFin=${formatDate(auxFinal)}`
    );
  }

  function handleVencto() {
    if (!idSrv) return;
    router.push(
      `/RelVctSer?id=${idSrv}&datIni=${formatDate(auxInicial)}&datFin=${formatDate(auxFinal)}`
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header fixo */}
      <div className="flex flex-col w-full shadow-md bg-white sticky top-0 z-10">
        <Menubar />
        <Header />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Dados do servidor */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          {user.map((row) => (
            <div key={row.usrId} className="grid md:grid-cols-2 gap-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  {row.usrNome}
                </h2>
                <p className="text-gray-500">Matrícula: {row.usrMatricula}</p>
                <p
                  className={`font-semibold ${
                    row.usrStatus === "ATIVO"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  Status: {row.usrStatus}
                </p>
              </div>
              <div className="flex flex-col items-end justify-center">
                <p className="text-gray-600 text-sm">
                  Saldo referente a: {row.usrMes}/{row.usrAno}
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(row.usrVlrDisponivel)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Relatórios */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              Relatório por Emissão
            </h3>
            <div className="flex gap-3">
              <input
                type="text"
                className="flex-1 px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Data Inicial (dd/mm/aaaa)"
                value={auxInicial}
                onChange={(e) => setAuxInicial(e.target.value)}
              />
              <input
                type="text"
                className="flex-1 px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Data Final (dd/mm/aaaa)"
                value={auxFinal}
                onChange={(e) => setAuxFinal(e.target.value)}
              />
            </div>
            <button
              onClick={handleEmissao}
              className="mt-4 w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Gerar Relatório
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
              Relatório por Vencimento
            </h3>
            <div className="flex gap-3">
              <input
                type="text"
                className="flex-1 px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Data Inicial (dd/mm/aaaa)"
                value={auxInicial}
                onChange={(e) => setAuxInicial(e.target.value)}
              />
              <input
                type="text"
                className="flex-1 px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Data Final (dd/mm/aaaa)"
                value={auxFinal}
                onChange={(e) => setAuxFinal(e.target.value)}
              />
            </div>
            <button
              onClick={handleVencto}
              className="mt-4 w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition"
            >
              Gerar Relatório
            </button>
          </div>
        </div>

        {/* Últimas compras */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Últimas Compras de <span className="text-green-600">{nome}</span>
          </h2>
          <p className="text-sm text-gray-500 mt-1">Cartão: {carServ}</p>
        </div>

        <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          {vendas.map((row) => (
            <Link
              key={row.cmpId}
              href={`/CmpDetalhes/${row.cmpId}`}
              className="bg-white rounded-xl shadow-md hover:shadow-lg p-4 transition border border-gray-100"
            >
              <div className="mb-2">
                <p className="text-sm text-gray-500 font-medium">Convênio</p>
                <p className="text-green-600 font-bold">{row.cnvNomFantasia}</p>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <div>
                  <p className="font-medium">Data</p>
                  <p>{moment(row.cmpEmissao).format("DD/MM/YYYY")}</p>
                </div>
                <div>
                  <p className="font-medium">Hora</p>
                  <p>{moment(row.cmpHorEmissao).format("HH:mm")}</p>
                </div>
              </div>
              <div className="flex justify-between mt-3">
                <div>
                  <p className="text-sm font-medium">Parcelas</p>
                  <p>{row.cmpQtdParcela}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Valor</p>
                  <p className="font-bold text-gray-800">
                    {Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(row.cmpVlrCompra)}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Dashserv;

