"use client";

import { Transaction } from "@/utils/dummyData";
import { cn } from "@/lib/utils";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";

interface TransactionListProps {
  title: string;
  transactions: Transaction[];
  loading?: boolean;
  type: "bank" | "system";
  onPageChange?: (paginatedTransactions: Transaction[]) => void;
}

const ITEMS_PER_PAGE = 500;

export function TransactionList({
  title,
  transactions,
  loading,
  type,
  onPageChange,
}: TransactionListProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(transactions.length / ITEMS_PER_PAGE);

  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    return transactions.slice(start, end);
  }, [transactions, currentPage]);

  // Notify parent of pagination change in effect to avoid setState during render
  useEffect(() => {
    if (onPageChange) {
      onPageChange(paginatedTransactions);
    }
  }, [paginatedTransactions, onPageChange]);

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div
        className={cn(
          "p-3 border-b border-gray-100 font-semibold text-sm flex justify-between items-center",
          type === "bank"
            ? "bg-[#6633cc]/5 text-[#6633cc]"
            : "bg-blue-50 text-blue-900",
        )}
      >
        <span>{title}</span>
        <div className="flex items-center gap-3">
          {totalPages > 1 && (
            <div className="flex items-center gap-1 text-[10px] text-gray-500">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className="p-0.5 hover:bg-white/50 rounded disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3 h-3" />
              </button>
              <span className="min-w-[60px] text-center">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                className="p-0.5 hover:bg-white/50 rounded disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}
          <span className="text-xs bg-white/50 px-2 py-0.5 rounded-full border border-black/5">
            {transactions.length} items
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-0 min-h-[400px] relative">
        <table className="w-full text-xs text-left">
          <thead className="bg-gray-50 sticky top-0 z-10 text-gray-500 font-medium">
            <tr>
              <th className="p-2 w-8"></th>
              <th className="p-2">Fecha</th>
              <th className="p-2">Concepto</th>
              <th className="p-2 text-right">Importe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            <AnimatePresence>
              {paginatedTransactions.map((t) => (
                <motion.tr
                  key={t.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: 1,
                    backgroundColor: t.selected
                      ? type === "bank"
                        ? "#6633cc15" // ~10% opacity
                        : "#EFF6FF"
                      : "transparent",
                  }}
                  exit={{ opacity: 0, height: 0 }}
                  className={cn(
                    "hover:bg-gray-50 transition-colors group",
                    t.selected && "font-medium",
                  )}
                >
                  <td className="p-2 text-center">
                    {t.selected ? (
                      <div
                        className={cn(
                          "w-4 h-4 rounded-full flex items-center justify-center",
                          type === "bank"
                            ? "bg-[#6633cc] text-white"
                            : "bg-blue-500 text-white",
                        )}
                      >
                        <Check className="w-3 h-3" />
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded border border-gray-300 group-hover:border-gray-400" />
                    )}
                  </td>
                  <td className="p-2 text-gray-600 whitespace-nowrap">
                    {t.date}
                  </td>
                  <td
                    className="p-2 text-gray-800 truncate max-w-[180px]"
                    title={t.description}
                  >
                    {t.description}
                  </td>
                  <td
                    className={cn(
                      "p-2 text-right font-mono",
                      t.type === "debit" ? "text-red-600" : "text-green-600",
                    )}
                  >
                    {t.type === "debit" ? "-" : ""}$
                    {t.amount.toLocaleString("es-AR", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>

            {paginatedTransactions.length === 0 && !loading && (
              <tr>
                <td
                  colSpan={4}
                  className="p-8 text-center text-gray-400 italic"
                >
                  No hay movimientos pendientes
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {loading && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex items-center justify-center z-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6633cc]"></div>
          </div>
        )}
      </div>
    </div>
  );
}
