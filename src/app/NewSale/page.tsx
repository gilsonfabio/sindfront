"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation"; // Next 15
import api from "@/server/api";

const NewSale = () => {
  const router = useRouter();
  const [cartao, setCartao] = useState("");

  const [idCnv, setIdCnv] = useState<string | null>(null);
  const [nomConvenio, setNomConvenio] = useState<string | null>(null);

  // Captura os parâmetros da URL no client
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    const nameParam = params.get("name");

    if (idParam) setIdCnv(idParam);
    if (nameParam) setNomConvenio(nameParam);
  }, []);

  const newLancamento = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (!idCnv || !nomConvenio) {
      alert(
        "Parâmetros inválidos. Tente acessar a página com ?id=xxx&name=yyy"
      );
      return;
    }

    if (!cartao) {
      alert("Informe o número do cartão.");
      return;
    }

    try {
      const response = await api.get(`verifUser/${cartao}`);
      if (response.data.length === 0) {
        await api.get(`gerSaldo/${cartao}`);
      }

      // Redirecionamento com encodeURIComponent
      router.push(
        `/CnfLancamento?convenio=${encodeURIComponent(
          idCnv
        )}&nomFantasia=${encodeURIComponent(
          nomConvenio
        )}&nroCartao=${encodeURIComponent(cartao)}`
      );
    } catch (err) {
      alert("Falha na busca de informações! Tente novamente.");
    }
  };

  // Enquanto os parâmetros não estiverem carregados, mostrar algo neutro
  if (!idCnv || !nomConvenio) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <section className="flex items-center justify-center h-full gradient-form bg-gray-200 md:h-screen">
      <div className="container py-12 px-6 h-full">
        <div className="flex justify-center items-center flex-wrap h-full g-6 text-gray-800">
          <div className="">
            <div className="block bg-white shadow-lg rounded-lg">
              <div className="lg:flex lg:flex-wrap g-0">
                <div className="px-4 md:px-0">
                  <div className="md:p-12 md:mx-6">
                    <div className="text-center">
                      <h4 className="text-xl font-semibold mt-1 mb-12 pb-1">
                        Formulário de Lançamento de Venda
                      </h4>
                    </div>
                    <form>
                      <p className="mb-4">
                        Por favor, informe o número do Cartão de Servidor
                      </p>
                      <div className="mb-4">
                        <input
                          type="text"
                          className="form-control block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                          placeholder="Informe número do cartão"
                          value={cartao}
                          onChange={(e) => setCartao(e.target.value)}
                        />
                      </div>
                      <div className="text-center pt-1 mb-12 pb-1">
                        <button
                          className="bg-green inline-block px-6 py-2.5 text-black font-medium text-xs leading-tight uppercase rounded shadow-md hover:bg-blue-700 hover:text-white hover:shadow-lg focus:shadow-lg focus:outline-none focus:ring-0 active:shadow-lg transition duration-150 ease-in-out w-full mb-3"
                          type="button"
                          onClick={newLancamento}
                        >
                          Lançar Venda
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewSale;
