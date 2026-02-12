"use client";

import { useState } from "react";
import { Calendar, HelpCircle, Sparkles } from "lucide-react";
import { ReconciliationModal } from "../reconciliation/ReconciliationModal"; // To be implemented

export function TreasuryView() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="p-6 bg-gray-50/50 min-h-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Tesorería</h1>

        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors shadow-sm">
            <Calendar className="w-4 h-4" />
            <span>Calendario de vencimientos</span>
          </button>
        </div>
      </div>

      {/* Cuentas Section */}
      <div className="space-y-6">
        {/* Helper Bar */}
        <div className="bg-purple-50 border border-purple-100 p-3 rounded-md flex justify-between items-center text-sm text-purple-900">
          <div className="flex gap-8 font-medium">
            <span>Lista de Cajas/Bancos</span>
            <HelpCircle className="w-4 h-4 text-purple-400" />
          </div>
          <div className="flex gap-12 pr-12 text-gray-500 uppercase text-xs font-semibold tracking-wide">
            <span>Saldo / Ingresos / Egresos Cta Cte Banco Galicia</span>
          </div>
          <div className="flex gap-2">
            <HelpCircle className="w-4 h-4 text-purple-400" />
            <span>Reportes</span>
          </div>
        </div>

        {/* Account Card: Banco Galicia */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5 relative overflow-hidden group hover:border-purple-200 transition-colors">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg text-gray-800">
                Cta Cte Banco Galicia
              </h3>
              <p className="text-gray-500 text-sm">
                CBU: 0070000000000000000000
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-800">$-1.309.178,86</p>
              <p className="text-sm text-gray-500">
                Saldo conciliado: $-1.364.178,86
              </p>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button className="px-4 py-1.5 border border-gray-300 rounded text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors">
              Editar
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-1.5 bg-[#6633cc]/10 text-[#6633cc] border border-[#6633cc]/20 rounded hover:bg-[#6633cc]/20 text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Conciliar
            </button>
          </div>

          {/* Visual graph placeholder on right */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-gray-50 to-transparent pointer-events-none opacity-50" />
        </div>

        {/* Account Card: Mercado Pago */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5 relative overflow-hidden group hover:border-purple-200 transition-colors">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg text-gray-800">
                Mercado Pago
              </h3>
              <p className="text-gray-500 text-sm">
                CVU: 0000000000000000000000
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-800">$957.469,62</p>
              <p className="text-sm text-gray-500">
                Saldo conciliado: $1.438.985,52
              </p>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button className="px-4 py-1.5 border border-gray-300 rounded text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors">
              Editar
            </button>
            <button
              className="px-4 py-1.5 border border-gray-300 rounded text-gray-400 cursor-not-allowed text-sm font-medium"
              disabled
            >
              Conciliar
            </button>
            <span className="text-xs text-orange-500 self-center font-medium bg-orange-50 px-2 py-1 rounded">
              Requiere conexión
            </span>
          </div>
        </div>
      </div>

      {/* Modal */}
      <ReconciliationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
